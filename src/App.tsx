import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  BODY_REGION_META,
  BODY_SUB_LOCATIONS,
  createFictionalTestCase,
} from './data/medicalCatalog';
import {
  auth,
  deleteAllFirebaseUserDataAndAccount,
  deleteSingleReportFromFirestore,
  fetchHealthReportsFromFirestore,
  isFirebaseConfigured,
  saveHealthReportToFirestore,
  signOutFirebase,
} from './lib/firebase';
import {
  configureSupabaseRuntime,
  deleteAllStoredReportsAndAccount,
  deleteSingleReport,
  fetchCloudReports,
  getSupabaseClient,
  loadLocalReports,
  saveHealthReport,
  signOutSupabase,
} from './lib/supabase';
import {
  AuthSession,
  BackendCapabilities,
  BodyRegion,
  EmergencyScreeningResult,
  MedicalResearchReport,
  PatientAssessmentInput,
  StoredHealthReport,
} from './types/health';
import {
  buildAnonymizedResearchPayload,
  summarizeReportTitle,
  validateAssessmentInput,
} from './utils/clinicalFormatting';
import { postApiJson } from './utils/apiClient';
import { evaluateEmergencySigns } from './utils/emergencyScreening';
import { AppScreen, TopNav } from './components/TopNav';
import { WelcomeScreen } from './components/WelcomeScreen';
import { BodySelectorScreen } from './components/BodySelectorScreen';
import { PatientFormScreen } from './components/PatientFormScreen';
import { ResearchLoadingScreen } from './components/ResearchLoadingScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { ReportViewScreen } from './components/ReportViewScreen';
import { HistoryScreen } from './components/HistoryScreen';

const THEME_STORAGE_KEY = 'claritymed_theme_v1';

type ThemeMode = 'light' | 'dark';

function loadInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function createEmptyAssessmentInput(): PatientAssessmentInput {
  return {
    biologicalSex: '',
    anatomyStatus: {},
    reproductiveHistory: {
      hasMenstrualPeriods: '',
      lastPeriodText: '',
      pregnancyPossible: '',
      reproductiveOrGenderAffirmingSurgery: '',
    },
    anatomicalNotes: '',
    age: '',
    weightKg: '',
    heightCm: '',
    sleepHours: '',
    region: 'head',
    subLocationId: 'forehead_temples',
    subLocationLabel: 'Forehead & Temples',
    bodyView: 'front',
    selectedSymptoms: [],
    freeTextDescription: '',
    severity: 'moderate',
    onset: '1_3_days',
    symptomFrequency: '',
    medicalHistory: '',
    medications: '',
    familyHistory: '',
    conditionsAndAllergies: '',
    storageConsent: false,
  };
}

export default function App() {
  const [capabilities, setCapabilities] = useState<BackendCapabilities>({
    geminiConfigured: true,
    supabaseConfigured: false,
    googleOneTapConfigured: false,
    pubmedAvailable: true,
  });

  const [session, setSession] = useState<AuthSession | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return {
        mode: 'local_preview',
        userId: 'preview-user',
        displayName: 'Preview Patient',
      };
    }
    return null;
  });

  const [screen, setScreen] = useState<AppScreen>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'body';
    }
    return 'welcome';
  });

  const [input, setInput] = useState<PatientAssessmentInput>(() =>
    createEmptyAssessmentInput()
  );
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [researchError, setResearchError] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<MedicalResearchReport | null>(
    null
  );
  const [activeEntry, setActiveEntry] = useState<StoredHealthReport | null>(
    null
  );
  const [savedEntries, setSavedEntries] = useState<StoredHealthReport[]>(() =>
    loadLocalReports()
  );
  const [theme, setTheme] = useState<ThemeMode>(() => loadInitialTheme());
  const [formResetNonce, setFormResetNonce] = useState(0);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#020617' : '#F8FAFC');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Load backend capability status and attach Firebase or Supabase auth listener
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const useFirebase = isFirebaseConfigured();

    if (useFirebase) {
      unsubscribe = onAuthStateChanged(auth, (user) => {
        if (!active) return;
        if (user) {
          const nextSession: AuthSession = {
            mode: 'firebase_google',
            userId: user.uid,
            displayName: user.displayName || user.email || 'Patient',
            email: user.email || undefined,
          };
          setSession(nextSession);
          setScreen((prev) => (prev === 'welcome' ? 'body' : prev));
          fetchHealthReportsFromFirestore(user.uid)
            .then((rows) => {
              if (active) setSavedEntries(rows);
            })
            .catch((err) => {
              console.error('Failed to fetch Firestore health reports:', err);
            });
        } else {
          setSession((prev) =>
            prev?.mode === 'firebase_google' ? null : prev
          );
        }
      });
    }

    const attachSupabaseAuth = () => {
      if (useFirebase) return;
      const client = getSupabaseClient();
      if (!client || !active) return;

      client.auth.getSession().then(({ data }) => {
        const user = data.session?.user;
        if (user && active) {
          const nextSession: AuthSession = {
            mode: 'supabase_google',
            userId: user.id,
            displayName:
              (user.user_metadata?.full_name as string) ||
              user.email ||
              'Patient',
            email: user.email,
            accessToken: data.session?.access_token,
          };
          setSession(nextSession);
          setScreen((prev) => (prev === 'welcome' ? 'body' : prev));
          fetchCloudReports(user.id).then((rows) => {
            if (rows.length > 0 && active) setSavedEntries(rows);
          });
        }
      });

      const { data: listener } = client.auth.onAuthStateChange(
        (_event, nextAuth) => {
          if (nextAuth?.user && active) {
            const user = nextAuth.user;
            setSession({
              mode: 'supabase_google',
              userId: user.id,
              displayName:
                (user.user_metadata?.full_name as string) ||
                user.email ||
                'Patient',
              email: user.email,
              accessToken: nextAuth.access_token,
            });
            setScreen((prev) => (prev === 'welcome' ? 'body' : prev));
            fetchCloudReports(user.id).then((rows) => {
              if (rows.length > 0 && active) setSavedEntries(rows);
            });
          }
        }
      );

      unsubscribe = () => listener.subscription.unsubscribe();
    };

    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: BackendCapabilities | null) => {
        if (!active) return;
        if (data) {
          setCapabilities(data);
          configureSupabaseRuntime(data.supabaseUrl, data.supabaseAnonKey);
        }
        attachSupabaseAuth();
      })
      .catch(() => {
        attachSupabaseAuth();
      });

    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleContinuePreview = (loadFictionalSample: boolean) => {
    setSession({
      mode: 'local_preview',
      userId: 'preview-user',
      displayName: 'Preview Patient',
    });
    if (loadFictionalSample) {
      setInput(createFictionalTestCase());
      setScreen('patient');
    } else {
      setInput(createEmptyAssessmentInput());
      setScreen('body');
    }
    setValidationErrors([]);
    setResearchError(null);
  };

  const handleRegionChange = (region: BodyRegion) => {
    const matchingView = BODY_SUB_LOCATIONS.find(
      (loc) => loc.region === region && loc.views.includes(input.bodyView)
    );
    const firstSub =
      matchingView || BODY_SUB_LOCATIONS.find((loc) => loc.region === region);
    setInput((prev) => ({
      ...prev,
      region,
      subLocationId: firstSub?.id || '',
      subLocationLabel: firstSub?.label || '',
    }));
  };

  const handleSubLocationChange = (id: string, label: string) => {
    const matched = BODY_SUB_LOCATIONS.find((loc) => loc.id === id);
    setInput((prev) => ({
      ...prev,
      region: matched ? matched.region : prev.region,
      subLocationId: id,
      subLocationLabel: label,
    }));
  };

  const saveEntryToStorage = async (entry: StoredHealthReport) => {
    if (session) {
      if (session.mode === 'firebase_google') {
        await saveHealthReportToFirestore(entry, session.userId);
      } else {
        await saveHealthReport(
          entry,
          session.userId,
          session.mode === 'supabase_google'
        );
      }
    }
    setSavedEntries((prev) => [
      entry,
      ...prev.filter((item) => item.id !== entry.id),
    ]);
  };

  const resetActiveAssessmentState = () => {
    setInput(createEmptyAssessmentInput());
    setValidationErrors([]);
    setResearchError(null);
    setActiveReport(null);
    setActiveEntry(null);
    setFormResetNonce((n) => n + 1);
  };

  const handleStartNew = () => {
    resetActiveAssessmentState();
    setScreen('body');
  };

  const handleCloseAndSaveToHistory = async () => {
    if (activeEntry) {
      try {
        await saveEntryToStorage(activeEntry);
      } catch (err) {
        console.error('Failed to save report to history:', err);
      }
    }
    resetActiveAssessmentState();
    setScreen('history');
  };

  const handleStartFresh = () => {
    resetActiveAssessmentState();
    setScreen('body');
  };

  const handleSignOut = async () => {
    if (session?.mode === 'firebase_google') {
      await signOutFirebase();
    } else {
      await signOutSupabase();
    }
    setSession(null);
    setScreen('welcome');
  };

  const handleSubmitAssessment = async () => {
    setValidationErrors([]);
    setResearchError(null);

    // 1. Non-blocking acute indicator check (attaches urgent warning alongside results, never cancels)
    const immediateCheck = evaluateEmergencySigns({
      selectedSymptoms: input.selectedSymptoms,
      freeTextDescription: input.freeTextDescription,
      severity: input.severity,
      subLocationId: input.subLocationId,
    });

    // 2. Standard clinical input validation
    const validation = validateAssessmentInput(input);
    if (!validation.valid) {
      setValidationErrors(validation.errors);
      return;
    }

    // 3. Call secure backend research pipeline with anonymized data
    setScreen('loading');
    try {
      const payload = buildAnonymizedResearchPayload(input);
      const apiRes = await postApiJson<{
        emergency?: EmergencyScreeningResult;
        report?: MedicalResearchReport;
        error?: string;
      }>('/api/research', payload, 90000);

      if (!apiRes.ok || !apiRes.data) {
        setResearchError(
          apiRes.errorMessage ||
            'Unable to reach the medical research engine right now. Please try again.'
        );
        setScreen('patient');
        return;
      }

      const data = apiRes.data;

      if (!data.report) {
        setResearchError('Received an unexpected empty response from server.');
        setScreen('patient');
        return;
      }

      const resolvedUrgentAlert =
        data.report.urgentAlert ||
        (data.emergency?.isEmergency ? data.emergency : undefined) ||
        (immediateCheck.isEmergency ? immediateCheck : undefined);

      const report: MedicalResearchReport =
        resolvedUrgentAlert?.isEmergency && !data.report.urgentAlert
          ? { ...data.report, urgentAlert: resolvedUrgentAlert }
          : data.report;

      const entry: StoredHealthReport = {
        id: report.reportId,
        createdAt: report.generatedAt,
        title: summarizeReportTitle(input, report),
        regionLabel: BODY_REGION_META[input.region].label,
        subLocationLabel: input.subLocationLabel,
        input: { ...input },
        report,
      };

      setActiveReport(report);
      setActiveEntry(entry);

      if (input.storageConsent && session) {
        await saveEntryToStorage(entry);
      }

      setScreen('results');
    } catch (err) {
      console.error('Research submission error:', err);
      setResearchError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to complete the research request. Please try again.'
      );
      setScreen('patient');
    }
  };

  const handleDeleteEntry = async (id: string) => {
    if (session?.mode === 'firebase_google') {
      await deleteSingleReportFromFirestore(session.userId, id);
    } else {
      await deleteSingleReport({
        id,
        userId: session?.userId,
        useCloud: session?.mode === 'supabase_google',
      });
    }
    setSavedEntries((prev) => prev.filter((item) => item.id !== id));
    if (activeEntry?.id === id) {
      setActiveEntry(null);
      setActiveReport(null);
    }
  };

  const handleDeleteAllData = async () => {
    if (!session) {
      return { ok: false, message: 'No active session.' };
    }
    if (session?.mode === 'firebase_google') {
      await deleteAllStoredReportsAndAccount({ mode: 'local_preview' });
      const result = await deleteAllFirebaseUserDataAndAccount(session.userId);
      setSavedEntries([]);
      setActiveEntry(null);
      setActiveReport(null);
      if (result.ok) {
        setSession(null);
        setScreen('welcome');
      }
      return result;
    }
    const result = await deleteAllStoredReportsAndAccount({
      mode: session.mode,
      accessToken: session.accessToken,
    });
    setSavedEntries([]);
    setActiveEntry(null);
    setActiveReport(null);
    if (session.mode === 'supabase_google' && result.ok) {
      setSession(null);
      setScreen('welcome');
    }
    return result;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopNav
        currentScreen={screen}
        session={session}
        hasResults={Boolean(activeReport)}
        savedCount={savedEntries.length}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onNavigate={(next) => setScreen(next)}
        onStartNew={handleStartNew}
        onSignOut={handleSignOut}
      />

      {screen === 'welcome' && (
        <WelcomeScreen
          capabilities={capabilities}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onContinuePreview={handleContinuePreview}
        />
      )}

      {screen === 'body' && (
        <BodySelectorScreen
          selectedRegion={input.region}
          selectedSubLocationId={input.subLocationId}
          bodyView={input.bodyView}
          onChangeRegion={handleRegionChange}
          onChangeSubLocation={handleSubLocationChange}
          onChangeBodyView={(bodyView) =>
            setInput((prev) => ({ ...prev, bodyView }))
          }
          onContinue={() => setScreen('patient')}
        />
      )}

      {screen === 'patient' && (
        <PatientFormScreen
          key={formResetNonce}
          input={input}
          validationErrors={validationErrors}
          researchError={researchError}
          onChange={setInput}
          onBackToBody={() => setScreen('body')}
          onLoadFictionalProfile={() => {
            setInput(createFictionalTestCase());
            setValidationErrors([]);
            setResearchError(null);
          }}
          onSubmit={handleSubmitAssessment}
        />
      )}

      {screen === 'loading' && <ResearchLoadingScreen />}

      {screen === 'results' && activeReport && (
        <ResultsScreen
          input={input}
          report={activeReport}
          onOpenFullReport={() => setScreen('report')}
          onEditInputs={() => setScreen('patient')}
          onCloseAndSaveToHistory={handleCloseAndSaveToHistory}
          onStartFresh={handleStartFresh}
        />
      )}

      {screen === 'report' && session && (
        <ReportViewScreen
          activeEntry={activeEntry}
          savedEntries={savedEntries}
          session={session}
          onSelectEntry={(entry) => {
            setActiveEntry(entry);
            setActiveReport(entry.report);
            setInput(entry.input);
          }}
          onDeleteAllData={handleDeleteAllData}
          onStartNew={handleStartNew}
        />
      )}

      {screen === 'history' && session && (
        <HistoryScreen
          entries={savedEntries}
          session={session}
          onOpenReport={(entry) => {
            setActiveEntry(entry);
            setActiveReport(entry.report);
            setInput(entry.input);
            setScreen('report');
          }}
          onDeleteEntry={handleDeleteEntry}
          onStartNew={handleStartNew}
        />
      )}
    </div>
  );
}
