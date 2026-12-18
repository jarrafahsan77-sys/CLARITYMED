import { createClient } from '@supabase/supabase-js';
import { evaluateEmergencySigns } from './src/utils/emergencyScreening.ts';
import {
  normalizeClinicalInputPayload,
  runMedicalResearchPipeline,
} from './server/medicalResearch.ts';
import type { AnonymizedClinicalInput } from './server/medicalResearch.ts';

interface WorkerEnv {
  GEMINI_API_KEY?: string;
  VITE_FIREBASE_API_KEY?: string;
  FIREBASE_API_KEY?: string;
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  VITE_GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_ID?: string;
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function jsonResponse(payload: unknown, status = 200): Response {
  return withSecurityHeaders(
    new Response(JSON.stringify(payload), {
      status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
    })
  );
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname === '/api/health' && request.method === 'GET') {
      const geminiKey = env.GEMINI_API_KEY || '';
      const firebaseApiKey =
        env.VITE_FIREBASE_API_KEY || env.FIREBASE_API_KEY || '';
      const supabaseUrl = env.VITE_SUPABASE_URL || env.SUPABASE_URL || '';
      const supabaseAnon =
        env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || '';
      const googleClientId =
        env.VITE_GOOGLE_CLIENT_ID || env.GOOGLE_CLIENT_ID || '';

      const firebaseConfigured = Boolean(
        firebaseApiKey && firebaseApiKey.trim().length > 8
      );

      const supabaseConfigured = Boolean(
        supabaseUrl &&
          supabaseUrl.startsWith('http') &&
          supabaseAnon &&
          supabaseAnon.trim().length > 10
      );

      const googleOneTapConfigured = Boolean(
        googleClientId &&
          googleClientId.trim().endsWith('.apps.googleusercontent.com')
      );

      return jsonResponse({
        geminiConfigured: Boolean(
          geminiKey &&
            geminiKey !== 'MY_GEMINI_API_KEY' &&
            geminiKey.trim().length > 8
        ),
        firebaseConfigured,
        supabaseConfigured,
        googleOneTapConfigured,
        pubmedAvailable: true,
        ...(firebaseConfigured
          ? { firebaseApiKey: firebaseApiKey.trim() }
          : {}),
        ...(supabaseConfigured
          ? {
              supabaseUrl: supabaseUrl.trim(),
              supabaseAnonKey: supabaseAnon.trim(),
            }
          : {}),
        ...(googleOneTapConfigured
          ? { googleClientId: googleClientId.trim() }
          : {}),
      });
    }

    if (pathname === '/api/research' && request.method === 'POST') {
      try {
        const body = (await request.json().catch(() => null)) as Partial<
          AnonymizedClinicalInput
        > | null;
        const normalized = normalizeClinicalInputPayload(body);

        if (!normalized.valid) {
          return jsonResponse({ error: normalized.error }, 400);
        }

        const clinicalInput = normalized.input;
        const emergency = evaluateEmergencySigns({
          selectedSymptoms: clinicalInput.selectedSymptoms,
          freeTextDescription: [
            clinicalInput.freeTextDescription,
            clinicalInput.reproductiveHistory?.pregnancyPossible === 'yes'
              ? 'pregnancy possible'
              : '',
          ]
            .filter(Boolean)
            .join(' '),
          severity: clinicalInput.severity,
          subLocationId: clinicalInput.subLocationId,
        });

        const report = await runMedicalResearchPipeline(
          clinicalInput,
          env.GEMINI_API_KEY
        );
        const enrichedReport =
          emergency.isEmergency && !report.urgentAlert
            ? { ...report, urgentAlert: emergency }
            : report;

        return jsonResponse({
          report: enrichedReport,
          ...(emergency.isEmergency ? { emergency } : {}),
        });
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Medical research service encountered an unexpected error.';
        const statusCode = message.includes('GEMINI_API_KEY') ? 503 : 500;
        return jsonResponse({ error: message }, statusCode);
      }
    }

    if (pathname === '/api/account/delete' && request.method === 'POST') {
      const authHeader = request.headers.get('authorization');
      const token = authHeader?.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';

      const supabaseUrl = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
      const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !serviceRoleKey) {
        return jsonResponse(
          {
            error:
              'Server-side Supabase account deletion requires VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
          },
          501
        );
      }

      if (!token) {
        return jsonResponse({ error: 'Missing authenticated session token.' }, 401);
      }

      try {
        const adminClient = createClient(supabaseUrl, serviceRoleKey, {
          auth: { persistSession: false },
        });

        const { data: userData, error: userErr } = await adminClient.auth.getUser(
          token
        );

        if (userErr || !userData?.user) {
          return jsonResponse({ error: 'Invalid or expired user session.' }, 401);
        }

        const userId = userData.user.id;
        await adminClient.from('health_reports').delete().eq('user_id', userId);
        await adminClient.from('user_consents').delete().eq('user_id', userId);
        const { error: deleteErr } = await adminClient.auth.admin.deleteUser(
          userId
        );

        if (deleteErr) {
          return jsonResponse({ error: deleteErr.message }, 500);
        }

        return jsonResponse({ ok: true });
      } catch (err) {
        return jsonResponse(
          {
            error: err instanceof Error ? err.message : 'Account deletion failed.',
          },
          500
        );
      }
    }

    if (pathname.startsWith('/api/') || pathname === '/api') {
      return jsonResponse({ error: 'API endpoint not found.' }, 404);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetResponse);
  },
};
