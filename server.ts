import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { evaluateEmergencySigns } from './src/utils/emergencyScreening.ts';
import { runMedicalResearchPipeline } from './server/medicalResearch.ts';
import type { AnonymizedClinicalInput } from './server/medicalResearch.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Minimal security headers compatible with AI Studio iframe embedding
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Service status and public client config endpoint (never exposes private keys)
  app.get('/api/health', (_req, res) => {
    const geminiKey = process.env.GEMINI_API_KEY;
    const supabaseUrl =
      process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
    const supabaseAnon =
      process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
    const googleClientId =
      process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '';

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

    res.json({
      geminiConfigured: Boolean(
        geminiKey && geminiKey !== 'MY_GEMINI_API_KEY' && geminiKey.trim().length > 8
      ),
      supabaseConfigured,
      googleOneTapConfigured,
      pubmedAvailable: true,
      ...(supabaseConfigured
        ? { supabaseUrl: supabaseUrl.trim(), supabaseAnonKey: supabaseAnon.trim() }
        : {}),
      ...(googleOneTapConfigured
        ? { googleClientId: googleClientId.trim() }
        : {}),
    });
  });

  // Evidence-grounded medical research endpoint
  app.post('/api/research', async (req, res) => {
    try {
      const body = req.body as Partial<AnonymizedClinicalInput>;

      if (
        !body ||
        typeof body.ageYears !== 'number' ||
        typeof body.weightKg !== 'number' ||
        typeof body.heightCm !== 'number' ||
        typeof body.sleepHours !== 'number' ||
        !body.region ||
        !body.subLocationId ||
        !Array.isArray(body.selectedSymptoms)
      ) {
        res.status(400).json({
          error: 'Invalid or incomplete clinical assessment payload.',
        });
        return;
      }

      const validRegion =
        body.region === 'head' ||
        body.region === 'torso' ||
        body.region === 'lower_body' ||
        body.region === 'whole_body'
          ? body.region
          : 'head';

      const validSex =
        body.biologicalSex === 'male' ||
        body.biologicalSex === 'female' ||
        body.biologicalSex === 'prefer_not_to_say'
          ? body.biologicalSex
          : 'prefer_not_to_say';

      const validOrgans = new Set([
        'uterus',
        'ovaries',
        'cervix',
        'vagina',
        'penis',
        'testicles',
        'prostate',
      ]);
      const rawAnatomy = (body.anatomyStatus || {}) as Record<string, unknown>;
      const anatomyStatus: AnonymizedClinicalInput['anatomyStatus'] = {};
      for (const [organ, status] of Object.entries(rawAnatomy)) {
        if (
          validOrgans.has(organ) &&
          (status === 'present' || status === 'absent' || status === 'not_sure')
        ) {
          anatomyStatus[organ as keyof typeof anatomyStatus] = status;
        }
      }

      const rawRepro = (body.reproductiveHistory || {}) as Record<string, unknown>;
      const reproductiveHistory: AnonymizedClinicalInput['reproductiveHistory'] = {
        hasMenstrualPeriods:
          rawRepro.hasMenstrualPeriods === 'yes' ||
          rawRepro.hasMenstrualPeriods === 'no' ||
          rawRepro.hasMenstrualPeriods === 'not_sure'
            ? rawRepro.hasMenstrualPeriods
            : '',
        lastPeriodText: String(rawRepro.lastPeriodText || '').slice(0, 120),
        pregnancyPossible:
          rawRepro.pregnancyPossible === 'yes' ||
          rawRepro.pregnancyPossible === 'no' ||
          rawRepro.pregnancyPossible === 'not_sure' ||
          rawRepro.pregnancyPossible === 'not_applicable'
            ? rawRepro.pregnancyPossible
            : '',
        reproductiveOrGenderAffirmingSurgery: String(
          rawRepro.reproductiveOrGenderAffirmingSurgery || ''
        ).slice(0, 300),
      };

      const clinicalInput: AnonymizedClinicalInput = {
        biologicalSex: validSex,
        anatomyStatus,
        reproductiveHistory,
        anatomicalNotes: String(body.anatomicalNotes || '').slice(0, 400),
        ageYears: Math.min(120, Math.max(1, body.ageYears)),
        weightKg: Math.min(350, Math.max(10, body.weightKg)),
        heightCm: Math.min(250, Math.max(50, body.heightCm)),
        sleepHours: Math.min(24, Math.max(0, body.sleepHours)),
        region: validRegion,
        subLocationId: String(body.subLocationId).slice(0, 64),
        subLocationLabel: String(body.subLocationLabel || body.subLocationId).slice(0, 100),
        bodyView: body.bodyView === 'back' ? 'back' : 'front',
        selectedSymptoms: body.selectedSymptoms
          .slice(0, 20)
          .map((s) => String(s).slice(0, 140)),
        freeTextDescription: String(body.freeTextDescription || '').slice(0, 1500),
        severity:
          body.severity === 'mild' ||
          body.severity === 'moderate' ||
          body.severity === 'severe'
            ? body.severity
            : 'moderate',
        onset: String(body.onset || '1_3_days').slice(0, 40),
        symptomFrequency: String(body.symptomFrequency || '').slice(0, 120),
        medicalHistory: String(body.medicalHistory || '').slice(0, 800),
        medications: String(body.medications || '').slice(0, 500),
        familyHistory: String(body.familyHistory || '').slice(0, 500),
        conditionsAndAllergies: String(body.conditionsAndAllergies || '').slice(0, 800),
      };

      // Non-blocking acute indicator check runs alongside the full clinical pipeline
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

      const report = await runMedicalResearchPipeline(clinicalInput);
      const enrichedReport =
        emergency.isEmergency && !report.urgentAlert
          ? { ...report, urgentAlert: emergency }
          : report;

      res.json({
        report: enrichedReport,
        ...(emergency.isEmergency ? { emergency } : {}),
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Medical research service encountered an unexpected error.';
      const statusCode = message.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(statusCode).json({ error: message });
    }
  });

  // Account & health data deletion endpoint (for Supabase-authenticated users)
  app.post('/api/account/delete', async (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';

    const supabaseUrl =
      process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      res.status(501).json({
        error:
          'Server-side Supabase account deletion requires VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
      });
      return;
    }

    if (!token) {
      res.status(401).json({ error: 'Missing authenticated session token.' });
      return;
    }

    try {
      const adminClient = createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false },
      });

      const { data: userData, error: userErr } = await adminClient.auth.getUser(
        token
      );

      if (userErr || !userData?.user) {
        res.status(401).json({ error: 'Invalid or expired user session.' });
        return;
      }

      const userId = userData.user.id;
      await adminClient.from('health_reports').delete().eq('user_id', userId);
      await adminClient.from('user_consents').delete().eq('user_id', userId);
      const { error: deleteErr } = await adminClient.auth.admin.deleteUser(
        userId
      );

      if (deleteErr) {
        res.status(500).json({ error: deleteErr.message });
        return;
      }

      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Account deletion failed.',
      });
    }
  });

  // Always return JSON for unmatched /api/* requests or Express JSON body errors
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith('/api')) {
        const msg =
          err instanceof Error ? err.message : 'Invalid API request payload.';
        res.status(400).json({ error: msg });
        return;
      }
      next(err);
    }
  );

  const rootDir = process.cwd();
  const distDir = path.resolve(rootDir, 'dist');
  const distIndexFile = path.join(distDir, 'index.html');
  const standaloneHtmlFile = path.join(rootDir, 'claritymed.html');

  // Serve standalone self-contained HTML build when directly requested
  app.get('/claritymed.html', (_req, res, next) => {
    if (fs.existsSync(standaloneHtmlFile)) {
      res.sendFile(standaloneHtmlFile);
      return;
    }
    next();
  });

  if (!isProduction) {
    const viteReady = import('vite')
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          server: { middlewareMode: true },
          appType: 'spa',
        })
      )
      .catch((err) => {
        console.error('Failed to initialize Vite dev server:', err);
        return null;
      });

    // Wait for Vite middleware before routing non-API requests so initial hits never get 404 Cannot GET /
    app.use(async (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }

      const vite = await viteReady;
      if (!vite) {
        if (fs.existsSync(standaloneHtmlFile)) {
          res.sendFile(standaloneHtmlFile);
          return;
        }
        res.status(503).send('Development server is unavailable.');
        return;
      }

      if (
        process.env.DISABLE_HMR !== 'false' &&
        req.path === '/@vite/client'
      ) {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (result?.code) {
            const safeCode = result.code.replace(
              /await wsTransport\.connect\(handlers\);/g,
              'return;'
            );
            res.setHeader(
              'Content-Type',
              'application/javascript; charset=utf-8'
            );
            res.send(safeCode);
            return;
          }
        } catch (err) {
          next(err);
          return;
        }
      }

      vite.middlewares(req, res, next);
    });
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (fs.existsSync(distIndexFile)) {
        res.sendFile(distIndexFile);
      } else if (fs.existsSync(standaloneHtmlFile)) {
        res.sendFile(standaloneHtmlFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ClarityMed server running on http://localhost:${PORT}`);
  });
}

startServer();
