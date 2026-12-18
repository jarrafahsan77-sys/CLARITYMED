import { getApps, initializeApp } from 'firebase/app';
import {
  deleteUser,
  getAuth,
  GoogleAuthProvider,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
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
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  MedicalResearchReport,
  PatientAssessmentInput,
  StoredHealthReport,
} from '../types/health';

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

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
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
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
testConnection();

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig?.projectId &&
      firebaseConfig.projectId !== 'remixed-project-id' &&
      firebaseConfig.apiKey
  );
}

export async function signInWithFirebaseGoogle(): Promise<{
  ok: boolean;
  error?: string;
}> {
  if (!isFirebaseConfigured()) {
    return { ok: false, error: 'Firebase configuration is missing.' };
  }
  try {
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
    return { ok: false, error: msg };
  }
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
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
  try {
    await setDoc(doc(db, 'users', userId, 'healthReports', safeReportId), {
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

  if (auth.currentUser) {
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
