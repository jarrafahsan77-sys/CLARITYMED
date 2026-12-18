import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  MedicalResearchReport,
  PatientAssessmentInput,
  StoredHealthReport,
} from '../types/health';

function cleanEnvVal(val: unknown): string {
  const s = typeof val === 'string' ? val.trim() : '';
  return s && s !== '42069' && s !== 'undefined' && s !== 'null' ? s : '';
}

let runtimeSupabaseUrl = cleanEnvVal(import.meta.env?.VITE_SUPABASE_URL);
let runtimeSupabaseAnonKey = cleanEnvVal(import.meta.env?.VITE_SUPABASE_ANON_KEY);

const LOCAL_REPORTS_KEY_PREFIX = 'claritymed_reports_v1_';
const WORKSPACE_KEY_PREFIX = 'claritymed_workspace_v1_';
const ACTIVE_GUEST_SESSION_KEY = 'claritymed_active_guest_v1';

export type PersistableWorkspaceScreen =
  | 'body'
  | 'patient'
  | 'results'
  | 'report'
  | 'history';

export interface UserWorkspaceSnapshot {
  screen: PersistableWorkspaceScreen;
  input: PatientAssessmentInput;
  activeReport: MedicalResearchReport | null;
  activeEntry: StoredHealthReport | null;
}

function getScopedLocalStorageKey(userId?: string): string {
  const cleanId = (userId || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleanId ? `${LOCAL_REPORTS_KEY_PREFIX}${cleanId}` : '';
}

function getScopedWorkspaceKey(userId?: string): string {
  const cleanId = (userId || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleanId ? `${WORKSPACE_KEY_PREFIX}${cleanId}` : '';
}

let supabaseInstance: SupabaseClient | null = null;

export function configureSupabaseRuntime(url?: string, anonKey?: string): void {
  if (url && url.trim().startsWith('http') && anonKey && anonKey.trim().length > 10) {
    if (runtimeSupabaseUrl !== url.trim() || runtimeSupabaseAnonKey !== anonKey.trim()) {
      runtimeSupabaseUrl = url.trim();
      runtimeSupabaseAnonKey = anonKey.trim();
      supabaseInstance = null;
    }
  }
}

export function isSupabaseClientConfigured(): boolean {
  return Boolean(
    runtimeSupabaseUrl &&
      runtimeSupabaseUrl.trim().startsWith('http') &&
      runtimeSupabaseAnonKey &&
      runtimeSupabaseAnonKey.trim().length > 10
  );
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseClientConfigured()) {
    return null;
  }
  if (!supabaseInstance) {
    supabaseInstance = createClient(runtimeSupabaseUrl, runtimeSupabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return supabaseInstance;
}

export async function signInWithGoogleOAuth(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      error:
        'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Settings > Secrets, enable Google in Supabase Authentication > Providers, and allow this app URL under Redirect URLs.',
    };
  }

  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function signOutSupabase(): Promise<void> {
  const client = getSupabaseClient();
  if (client) {
    await client.auth.signOut();
  }
}

export async function saveHealthReport(
  entry: StoredHealthReport,
  userId?: string,
  useCloud?: boolean,
  forceSave = false
): Promise<{ savedLocation: 'supabase' | 'local' | 'ephemeral'; error?: string }> {
  if (!entry.input.storageConsent && !forceSave) {
    return { savedLocation: 'ephemeral' };
  }

  if (useCloud && userId) {
    const client = getSupabaseClient();
    if (client) {
      const { error: consentErr } = await client.from('user_consents').upsert(
        {
          user_id: userId,
          storage_consent_granted: true,
          consent_updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

      const { error: reportErr } = await client.from('health_reports').upsert(
        {
          id: entry.id,
          user_id: userId,
          title: entry.title,
          region_label: entry.regionLabel,
          sub_location_label: entry.subLocationLabel,
          assessment_input: entry.input,
          research_report: entry.report,
          created_at: entry.createdAt,
        },
        { onConflict: 'id' }
      );

      if (!consentErr && !reportErr) {
        return { savedLocation: 'supabase' };
      }
      return {
        savedLocation: 'ephemeral',
        error: reportErr?.message || consentErr?.message,
      };
    }
  }

  // Only persist to device-local scoped storage for non-cloud guest sessions
  const storageKey = !useCloud ? getScopedLocalStorageKey(userId) : '';
  if (!storageKey) {
    return { savedLocation: 'ephemeral' };
  }

  try {
    const existing = loadLocalReports(userId);
    const updated = [entry, ...existing.filter((item) => item.id !== entry.id)].slice(
      0,
      20
    );
    window.localStorage.setItem(storageKey, JSON.stringify(updated));
    return { savedLocation: 'local' };
  } catch {
    return { savedLocation: 'ephemeral' };
  }
}

export function loadLocalReports(userId?: string): StoredHealthReport[] {
  const storageKey = getScopedLocalStorageKey(userId);
  if (!storageKey) return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function fetchCloudReports(
  userId: string
): Promise<StoredHealthReport[]> {
  const client = getSupabaseClient();
  if (!client) return [];

  const { data, error } = await client
    .from('health_reports')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error || !data) return [];

  return data.map((row) => ({
    id: String(row.id),
    createdAt: String(row.created_at),
    title: String(row.title),
    regionLabel: String(row.region_label),
    subLocationLabel: String(row.sub_location_label),
    input: row.assessment_input,
    report: row.research_report,
  }));
}

export async function deleteAllStoredReportsAndAccount(params: {
  mode: 'supabase_google' | 'local_preview';
  userId?: string;
  accessToken?: string;
}): Promise<{ ok: boolean; message: string }> {
  const storageKey = getScopedLocalStorageKey(params.userId);
  if (storageKey) {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore storage errors
    }
  }

  if (params.mode === 'supabase_google' && params.accessToken) {
    const response = await fetch('/api/account/delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.accessToken}`,
      },
    });

    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      return {
        ok: false,
        message:
          payload.error ||
          'Local records cleared, but server account deletion requires SUPABASE_SERVICE_ROLE_KEY.',
      };
    }

    return {
      ok: true,
      message: 'Your account and all stored health reports have been deleted.',
    };
  }

  return {
    ok: true,
    message: 'All locally saved session health reports have been permanently deleted.',
  };
}

export async function deleteSingleReport(params: {
  id: string;
  userId?: string;
  useCloud?: boolean;
}): Promise<void> {
  const storageKey = getScopedLocalStorageKey(params.userId);
  if (storageKey) {
    try {
      const existing = loadLocalReports(params.userId);
      const filtered = existing.filter((item) => item.id !== params.id);
      window.localStorage.setItem(storageKey, JSON.stringify(filtered));
    } catch {
      // ignore storage errors
    }
  }

  if (params.useCloud && params.userId) {
    const client = getSupabaseClient();
    if (client) {
      await client
        .from('health_reports')
        .delete()
        .eq('id', params.id)
        .eq('user_id', params.userId);
    }
  }
}

export function setGuestSessionActive(active: boolean): void {
  try {
    if (active) {
      window.localStorage.setItem(ACTIVE_GUEST_SESSION_KEY, '1');
    } else {
      window.localStorage.removeItem(ACTIVE_GUEST_SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function isGuestSessionActive(): boolean {
  try {
    return window.localStorage.getItem(ACTIVE_GUEST_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveUserWorkspaceSnapshot(
  userId: string,
  snapshot: UserWorkspaceSnapshot
): void {
  const key = getScopedWorkspaceKey(userId);
  if (!key) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(snapshot));
  } catch {
    // ignore storage errors
  }
}

export function loadUserWorkspaceSnapshot(
  userId: string
): UserWorkspaceSnapshot | null {
  const key = getScopedWorkspaceKey(userId);
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserWorkspaceSnapshot> | null;
    if (!parsed || !parsed.input || !parsed.screen) return null;
    const validScreens = new Set<PersistableWorkspaceScreen>([
      'body',
      'patient',
      'results',
      'report',
      'history',
    ]);
    if (!validScreens.has(parsed.screen)) return null;
    return {
      screen: parsed.screen,
      input: parsed.input,
      activeReport: parsed.activeReport ?? null,
      activeEntry: parsed.activeEntry ?? null,
    };
  } catch {
    return null;
  }
}

export function clearUserWorkspaceSnapshot(userId?: string): void {
  const key = getScopedWorkspaceKey(userId);
  if (!key) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}
