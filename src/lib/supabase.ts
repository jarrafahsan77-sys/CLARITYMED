import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { StoredHealthReport } from '../types/health';

let runtimeSupabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) || '';
let runtimeSupabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '';

const LOCAL_REPORTS_KEY = 'claritymed_consented_reports_v1';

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
  useCloud?: boolean
): Promise<{ savedLocation: 'supabase' | 'local' | 'ephemeral'; error?: string }> {
  if (!entry.input.storageConsent) {
    return { savedLocation: 'ephemeral' };
  }

  if (useCloud && userId) {
    const client = getSupabaseClient();
    if (client) {
      const { error: consentErr } = await client.from('user_consents').upsert({
        user_id: userId,
        storage_consent_granted: true,
        consent_updated_at: new Date().toISOString(),
      });

      const { error: reportErr } = await client.from('health_reports').insert({
        id: entry.id,
        user_id: userId,
        title: entry.title,
        region_label: entry.regionLabel,
        sub_location_label: entry.subLocationLabel,
        assessment_input: entry.input,
        research_report: entry.report,
        created_at: entry.createdAt,
      });

      if (!consentErr && !reportErr) {
        return { savedLocation: 'supabase' };
      }
      return {
        savedLocation: 'local',
        error: reportErr?.message || consentErr?.message,
      };
    }
  }

  try {
    const existing = loadLocalReports();
    const updated = [entry, ...existing.filter((item) => item.id !== entry.id)].slice(
      0,
      20
    );
    window.localStorage.setItem(LOCAL_REPORTS_KEY, JSON.stringify(updated));
    return { savedLocation: 'local' };
  } catch {
    return { savedLocation: 'ephemeral' };
  }
}

export function loadLocalReports(): StoredHealthReport[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_REPORTS_KEY);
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
  accessToken?: string;
}): Promise<{ ok: boolean; message: string }> {
  try {
    window.localStorage.removeItem(LOCAL_REPORTS_KEY);
  } catch {
    // ignore storage errors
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
  try {
    const existing = loadLocalReports();
    const filtered = existing.filter((item) => item.id !== params.id);
    window.localStorage.setItem(LOCAL_REPORTS_KEY, JSON.stringify(filtered));
  } catch {
    // ignore storage errors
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
