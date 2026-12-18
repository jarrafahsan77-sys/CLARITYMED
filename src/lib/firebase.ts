import { getApps, initializeApp } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  deleteUser,
  getAuth,
  GoogleAuthProvider,
  reauthenticateWithPopup,
  setPersistence,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import type { Auth } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  MedicalResearchReport,
  PatientAssessmentInput,
  StoredHealthReport,
} from '../types/health';

function pickRealEnv(envVal: unknown, minLength = 1): string {
  const s = typeof envVal === 'string' ? envVal.trim() : '';
  if (!s || s === '42069' || s === 'undefined' || s === 'null' || s.length < minLength) {
    return '';
  }
  return s;
}

const resolvedFirebaseConfig = {
  ...firebaseConfig,
  apiKey:
    pickRealEnv(import.meta.env?.VITE_FIREBASE_API_KEY, 9) ||
    firebaseConfig.apiKey ||
    '',
  projectId:
    pickRealEnv(import.meta.env?.VITE_FIREBASE_PROJECT_ID) ||
    firebaseConfig.projectId ||
    '',
  appId:
    pickRealEnv(import.meta.env?.VITE_FIREBASE_APP_ID) ||
    firebaseConfig.appId ||
    '',
  authDomain:
    pickRealEnv(import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN) ||
    firebaseConfig.authDomain ||
    '',
  firestoreDatabaseId:
    pickRealEnv(import.meta.env?.VITE_FIREBASE_DATABASE_ID) ||
    firebaseConfig.firestoreDatabaseId ||
    '',
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    resolvedFirebaseConfig.projectId &&
      resolvedFirebaseConfig.projectId !== 'remixed-project-id' &&
      resolvedFirebaseConfig.apiKey &&
      resolvedFirebaseConfig.apiKey.trim().length > 8
  );
}

let app: FirebaseApp | null = null;
export let db: Firestore | null = null;
export let auth: Auth | null = null;

function ensureFirebaseInitialized(): boolean {
  if (!isFirebaseConfigured()) {
    return false;
  }
  if (!app) {
    app = getApps().length ? getApps()[0] : initializeApp(resolvedFirebaseConfig);
  }
  if (!db) {
    db = getFirestore(app, resolvedFirebaseConfig.firestoreDatabaseId);
  }
  if (!auth) {
    auth = getAuth(app);
    setPersistence(auth, browserLocalPersistence).catch(() => {
      // Ignore persistence fallback errors in restricted contexts
    });
  }
  return true;
}

export function configureFirebaseRuntime(apiKey?: string): boolean {
  const cleanKey = apiKey?.trim() || '';
  if (cleanKey.length > 8 && resolvedFirebaseConfig.apiKey !== cleanKey) {
    resolvedFirebaseConfig.apiKey = cleanKey;
    app = null;
    db = null;
    auth = null;
  }
  return ensureFirebaseInitialized();
}

ensureFirebaseInitialized();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
if (isFirebaseConfigured()) {
  testConnection();
}

export function getFirebaseAuthorizedDomainsUrl(): string {
  const projectId = resolvedFirebaseConfig.projectId || 'gen-lang-client-0669151659';
  return `https://console.firebase.google.com/project/${projectId}/authentication/settings`;
}

export async function signInWithFirebaseGoogle(): Promise<{
  ok: boolean;
  error?: string;
  unauthorizedHost?: string;
}> {
  if (!isFirebaseConfigured() || !auth) {
    return {
      ok: false,
      error:
        'Firebase sign-in requires VITE_FIREBASE_API_KEY in your environment settings, or continue with Start Health Assessment below.',
    };
  }
  try {
    await setPersistence(auth, browserLocalPersistence).catch(() => {
      // Proceed even if storage partition limits persistence mode
    });
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
    return { ok: true };
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : 'Google Sign-In failed.';
    if (msg.includes('popup-closed-by-user')) {
      return { ok: false, error: 'Sign-in window was closed before completing.' };
    }
    if (msg.includes('unauthorized-domain')) {
      const host =
        typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      return {
        ok: false,
        unauthorizedHost: host,
        error: `Domain "${host}" must be added to Firebase Authorized domains before Google Sign-In can run from this host.`,
      };
    }
    return { ok: false, error: msg };
  }
}

export async function signOutFirebase(): Promise<void> {
  if (auth) {
    await signOut(auth);
  }
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export async function saveHealthReportToFirestore(
  entry: StoredHealthReport,
  userId: string
): Promise<void> {
  if (!db) return;
  const userPath = `users/${userId}`;
  const userRef = doc(db, 'users', userId);
  try {
    const existingUser = await getDoc(userRef);
    if (existingUser.exists()) {
      await updateDoc(userRef, {
        storageConsentGranted: true,
        consentUpdatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(userRef, {
        uid: userId,
        storageConsentGranted: true,
        createdAt: serverTimestamp(),
        consentUpdatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  const safeReportId =
    entry.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128) ||
    `report_${Date.now()}`;
  const reportPath = `users/${userId}/healthReports/${safeReportId}`;
  const reportRef = doc(db, 'users', userId, 'healthReports', safeReportId);
  try {
    const existingReport = await getDoc(reportRef);
    if (existingReport.exists()) {
      return;
    }
    await setDoc(reportRef, {
      id: safeReportId,
      userId,
      title: (entry.title || 'Health Assessment').slice(0, 200),
      regionLabel: (entry.regionLabel || 'Body').slice(0, 80),
      subLocationLabel: (entry.subLocationLabel || 'Area').slice(0, 120),
      createdAt: serverTimestamp(),
      assessmentInput: stripUndefined(entry.input),
      researchReport: stripUndefined(entry.report),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, reportPath);
  }
}

export async function fetchHealthReportsFromFirestore(
  userId: string
): Promise<StoredHealthReport[]> {
  if (!db) return [];
  const listPath = `users/${userId}/healthReports`;
  try {
    const q = query(
      collection(db, 'users', userId, 'healthReports'),
      where('userId', '==', userId),
      limit(50)
    );
    const snap = await getDocs(q);
    const mapped = snap.docs.map((docSnap) => {
      const data = docSnap.data();
      const ts = data.createdAt as Timestamp | undefined;
      const createdIso = ts?.toDate
        ? ts.toDate().toISOString()
        : new Date().toISOString();
      return {
        id: String(data.id || docSnap.id),
        createdAt: createdIso,
        title: String(data.title || 'Health Report'),
        regionLabel: String(data.regionLabel || ''),
        subLocationLabel: String(data.subLocationLabel || ''),
        input: data.assessmentInput as PatientAssessmentInput,
        report: data.researchReport as MedicalResearchReport,
      };
    });
    return mapped.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, listPath);
  }
}

export async function deleteSingleReportFromFirestore(
  userId: string,
  reportId: string
): Promise<void> {
  if (!db) return;
  const safeId = reportId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const reportPath = `users/${userId}/healthReports/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'healthReports', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, reportPath);
  }
}

export async function deleteAllFirebaseUserDataAndAccount(
  userId: string
): Promise<{ ok: boolean; message: string }> {
  if (!db) {
    return { ok: true, message: 'Local session cleared.' };
  }
  const listPath = `users/${userId}/healthReports`;
  try {
    const q = query(
      collection(db, 'users', userId, 'healthReports'),
      where('userId', '==', userId)
    );
    const snap = await getDocs(q);
    const batch = writeBatch(db);
    snap.docs.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });
    batch.delete(doc(db, 'users', userId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, listPath);
  }

  if (auth?.currentUser) {
    try {
      await deleteUser(auth.currentUser);
      return {
        ok: true,
        message: 'Your Google account session and all stored health reports have been permanently deleted.',
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('requires-recent-login')) {
        try {
          const provider = new GoogleAuthProvider();
          await reauthenticateWithPopup(auth.currentUser, provider);
          await deleteUser(auth.currentUser);
          return {
            ok: true,
            message: 'Your account record and all stored health reports have been permanently deleted.',
          };
        } catch {
          await signOut(auth);
          return {
            ok: true,
            message: 'All stored health reports have been deleted and you have been signed out.',
          };
        }
      }
      await signOut(auth);
    }
  }

  return {
    ok: true,
    message: 'All stored health reports have been permanently deleted.',
  };
}
