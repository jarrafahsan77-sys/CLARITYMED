import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateEmergencySigns } from './emergencyScreening';
import {
  buildAnonymizedResearchPayload,
  buildDownloadableReportMarkdown,
  validateAssessmentInput,
} from './clinicalFormatting';
import {
  BODY_SUB_LOCATIONS,
  ONSET_OPTIONS,
  SYMPTOM_CATALOG,
} from '../data/medicalCatalog';
import {
  MedicalResearchReport,
  PatientAssessmentInput,
  StoredHealthReport,
} from '../types/health';

function createFictionalTestCase(): PatientAssessmentInput {
  return {
    biologicalSex: 'female',
    anatomyStatus: {
      uterus: 'present',
      ovaries: 'present',
      cervix: 'present',
      vagina: 'present',
    },
    reproductiveHistory: {
      hasMenstrualPeriods: 'yes',
      lastPeriodText: '2 weeks ago (regular)',
      pregnancyPossible: 'no',
      reproductiveOrGenderAffirmingSurgery: '',
    },
    anatomicalNotes: '',
    age: '34',
    weightKg: '68',
    heightCm: '170',
    sleepHours: '5.5',
    region: 'head',
    subLocationId: 'forehead_temples',
    subLocationLabel: 'Forehead & Temples',
    bodyView: 'front',
    selectedSymptoms: [
      'Throbbing or pulsating headache (often one-sided or temple)',
      'Sensitivity to bright light or loud noise',
      'Mild nausea, queasiness, or reduced appetite',
      'Gradual neck stiffness or aching shoulder-neck muscles',
      'Unusual fatigue, sluggishness, or low daytime stamina',
      'Difficulty falling asleep, waking often, or waking up feeling unrested',
    ],
    freeTextDescription:
      'Started gradually two afternoons ago after long screen hours and poor sleep. Pain is mostly on the right temple and behind the eye, worsens with bright office lighting, and eases slightly in a quiet dark room. No fever or sudden thunderclap onset.',
    severity: 'moderate',
    onset: '1_3_days',
    symptomFrequency: 'Continuous over 2 days',
    medicalHistory:
      'Occasional similar headaches during high-stress weeks; no recent head injury.',
    medications: 'None daily',
    familyHistory: 'Mother has occasional migraines',
    conditionsAndAllergies:
      'Seasonal allergic rhinitis; no known drug allergies.',
    storageConsent: false,
  };
}

test('emergency screening immediately catches red-flag chest pain symptom', () => {
  const result = evaluateEmergencySigns({
    selectedSymptoms: ['Chest pain, pressure, or squeezing sensation'],
    freeTextDescription: '',
    severity: 'moderate',
    subLocationId: 'chest_sternum',
  });

  assert.equal(result.isEmergency, true);
  assert.equal(result.urgencyLevel, 'immediate_emergency');
  assert.ok(result.triggeredSigns.length >= 1);
  assert.ok(result.immediateActions.length >= 1);
});

test('emergency screening catches acute neurological red flags in free text', () => {
  const result = evaluateEmergencySigns({
    selectedSymptoms: ['Mild lightheadedness or spinning sensation (vertigo)'],
    freeTextDescription: 'My relative suddenly had slurred speech and facial droop 20 minutes ago.',
    severity: 'severe',
    subLocationId: 'forehead_temples',
  });

  assert.equal(result.isEmergency, true);
  assert.ok(
    result.triggeredSigns.some((s) => s.toLowerCase().includes('neurological'))
  );
});

test('emergency screening allows routine tension/migraine headache presentation', () => {
  const fictional = createFictionalTestCase();
  const result = evaluateEmergencySigns(fictional);
  assert.equal(result.isEmergency, false);
  assert.equal(result.triggeredSigns.length, 0);
});

test('validation rejects missing age or zero symptoms without forcing fabricated symptoms', () => {
  const base = createFictionalTestCase();
  const invalidAge = validateAssessmentInput({ ...base, age: '' });
  assert.equal(invalidAge.valid, false);
  assert.ok(invalidAge.errors.some((e) => e.toLowerCase().includes('age')));

  // Single symptom is sufficient; never forces 6-7 symptoms
  const singleSymptom = validateAssessmentInput({
    ...base,
    selectedSymptoms: ['Throbbing or pulsating headache'],
    freeTextDescription: '',
  });
  assert.equal(singleSymptom.valid, true);
});

test('anonymized payload excludes direct PII and preserves clinical fields', () => {
  const fictional = createFictionalTestCase();
  const payload = buildAnonymizedResearchPayload(fictional) as Record<
    string,
    unknown
  >;

  assert.equal(payload.ageYears, 34);
  assert.equal(payload.region, 'head');
  assert.equal('email' in payload, false);
  assert.equal('displayName' in payload, false);
  assert.equal('userId' in payload, false);
});

test('downloadable markdown report contains all clinical sections without diagnostic percentages', () => {
  const fictional = createFictionalTestCase();
  const mockReport: MedicalResearchReport = {
    reportId: 'rep-test-01',
    generatedAt: '2026-11-30T12:00:00.000Z',
    overviewSummary: 'Informational overview grounded in retrieved literature.',
    possibleConditions: [
      {
        name: 'Migraine without aura',
        plainLanguageExplanation: 'A common primary headache disorder.',
        supportingSymptoms: ['Throbbing headache', 'Sensitivity to light'],
        nonFittingSymptoms: ['No visual aura reported'],
        alternativeExplanations: 'Tension-type headache or cervicogenic headache.',
        evidenceStrength: 'Strong evidence',
        evidenceRationale: 'Matches classic IHS diagnostic features in clinical reviews.',
        referenceIds: ['PMID-123456'],
      },
    ],
    medicalUncertainty: {
      whyPossibilityOnly: 'Physical and neurological exams are required.',
      insufficientInformationNotice: 'Blood pressure and visual acuity were not measured.',
      missingInformation: ['Medication frequency', 'Blood pressure reading'],
    },
    safeSelfCare: {
      suggestions: ['Rest in a quiet, dark room', 'Maintain steady hydration'],
      precautionsAndWhenInappropriate: ['Do not delay care if fever or confusion develops.'],
    },
    recoveryInformation: {
      evidenceBasedOutlook: 'Episodes often ease over 4 to 72 hours.',
      variabilityNotice: 'Individual recovery varies significantly.',
    },
    medicalAttention: {
      whenToConsultDoctor: ['Headaches occur multiple times per week'],
      emergencyWarningSigns: ['Sudden worst headache of life', 'Fever with stiff neck'],
    },
    references: [
      {
        id: 'PMID-123456',
        source: 'PubMed',
        pmid: '123456',
        title: 'Primary Headache Evaluation in Outpatient Care',
        journalOrOrg: 'J Neurol',
        publishedDate: '2025',
        url: 'https://pubmed.ncbi.nlm.nih.gov/123456/',
        snippet: 'Summary of primary headache features.',
      },
    ],
    searchQueriesUsed: ['migraine photophobia headache'],
  };

  const stored: StoredHealthReport = {
    id: 'rep-test-01',
    createdAt: mockReport.generatedAt,
    title: 'Forehead & Temples — Migraine without aura',
    regionLabel: 'Head & Neck',
    subLocationLabel: 'Forehead & Temples',
    input: fictional,
    report: mockReport,
  };

  const md = buildDownloadableReportMarkdown(stored);
  assert.ok(md.includes('Possible Conditions'));
  assert.ok(md.includes('Medical Uncertainty'));
  assert.ok(md.includes('Safe, Low-Risk Self-Care'));
  assert.ok(md.includes('Expected Recovery Information'));
  assert.ok(md.includes('When to Seek Medical Attention'));
  assert.ok(!/\b\d{1,3}%\s*(confidence|probability|match)/i.test(md));
});

test('PDF generator produces valid PDF 1.4 document with clinical content and disclaimer', async () => {
  const { buildReportPdfString } = await import('./pdfExport');
  const fictional = createFictionalTestCase();
  const mockReport: MedicalResearchReport = {
    reportId: 'rep-pdf-01',
    generatedAt: '2026-11-30T12:00:00.000Z',
    overviewSummary: 'Informational summary for migraine symptoms.',
    possibleConditions: [
      {
        name: 'Migraine without aura',
        plainLanguageExplanation: 'Common primary headache disorder.',
        supportingSymptoms: ['Throbbing headache'],
        nonFittingSymptoms: ['No aura'],
        alternativeExplanations: 'Tension headache.',
        evidenceStrength: 'Strong evidence',
        evidenceRationale: 'Matches primary literature.',
        referenceIds: [],
      },
    ],
    medicalUncertainty: {
      whyPossibilityOnly: 'Requires clinician exam.',
      insufficientInformationNotice: 'No blood pressure measured.',
      missingInformation: ['Vital signs'],
    },
    safeSelfCare: {
      suggestions: ['Rest in dark room'],
      precautionsAndWhenInappropriate: ['Seek care if fever develops.'],
    },
    recoveryInformation: {
      evidenceBasedOutlook: 'Often resolves over hours to days.',
      variabilityNotice: 'Varies per person.',
    },
    medicalAttention: {
      whenToConsultDoctor: ['Frequent recurrence'],
      emergencyWarningSigns: ['Sudden worst headache'],
    },
    references: [],
    searchQueriesUsed: ['migraine'],
  };

  const stored: StoredHealthReport = {
    id: 'rep-pdf-01',
    createdAt: mockReport.generatedAt,
    title: 'Forehead & Temples — Migraine without aura',
    regionLabel: 'Head & Neck',
    subLocationLabel: 'Forehead & Temples',
    input: fictional,
    report: mockReport,
  };

  const pdf = buildReportPdfString(stored);
  assert.ok(pdf.startsWith('%PDF-1.4'));
  assert.ok(pdf.trimEnd().endsWith('%%EOF'));
  assert.ok(pdf.includes('ClarityMed Personal Health Information Report'));
  assert.ok(pdf.includes('Migraine without aura'));
});

test('body catalog includes granular options for heart, belly, hands, fingers, feet, toes, ears, and nose', () => {
  const ids = new Set(BODY_SUB_LOCATIONS.map((loc) => loc.id));
  for (const required of [
    'heart_chest',
    'abdomen',
    'belly_stomach',
    'lower_belly',
    'hands_palms',
    'fingers_thumbs',
    'fingernails',
    'foot_heel_arch',
    'toes_toenails',
    'ears_hearing',
    'nose_sinuses',
    'eyes_eyelids',
    'mouth_lips_teeth',
  ]) {
    assert.ok(ids.has(required), `Expected sub-location ${required} to exist`);
  }

  // Ensure hand disease and toe symptoms exist
  const symIds = new Set(SYMPTOM_CATALOG.map((s) => s.id));
  assert.ok(symIds.has('hand_palm_eczema_rash'));
  assert.ok(symIds.has('carpal_tunnel_tingling'));
  assert.ok(symIds.has('big_toe_gout_pain'));
  assert.ok(symIds.has('mild_palpitations'));
});

test('onset catalog supports chronic durations over 1 year and several years', () => {
  const values = new Set(ONSET_OPTIONS.map((o) => o.value));
  assert.ok(values.has('1_6_months'));
  assert.ok(values.has('6_12_months'));
  assert.ok(values.has('over_year'));
  assert.ok(values.has('several_years'));
});

test('emergency screening allows non-crushing heart palpitations through to disease research', () => {
  const result = evaluateEmergencySigns({
    selectedSymptoms: ['Mild occasional heart flutter, skipped beats, or fast pulse at rest'],
    freeTextDescription: 'Intermittent fluttering for over 1 year after caffeine.',
    severity: 'severe',
    subLocationId: 'heart_chest',
  });
  assert.equal(result.isEmergency, false);
});

test('postApiJson handles non-JSON gateway HTML and retries transient 502 responses cleanly', async () => {
  const { postApiJson } = await import('./apiClient');
  const originalFetch = globalThis.fetch;
  let postCalls = 0;
  let healthCalls = 0;

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const reqUrl = String(input);
    if (reqUrl.includes('/api/health')) {
      healthCalls += 1;
      return new Response(JSON.stringify({ geminiConfigured: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    postCalls += 1;
    if (postCalls === 1) {
      return new Response('<html>502 Bad Gateway</html>', {
        status: 502,
        headers: { 'Content-Type': 'text/html' },
      });
    }
    return new Response(JSON.stringify({ reply: 'Osteoarthritis', sources: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const res = await postApiJson<{ reply: string }>('/api/research', { message: 'test' }, 5000);
    assert.equal(postCalls, 2);
    assert.equal(healthCalls >= 1, true);
    assert.equal(res.ok, true);
    assert.equal(res.data?.reply, 'Osteoarthritis');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('postApiJson diagnoses static HTML shell fallback cleanly', async () => {
  const { postApiJson } = await import('./apiClient');
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const reqUrl = String(input);
    if (reqUrl.includes('/api/health')) {
      return new Response(JSON.stringify({ geminiConfigured: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(
      '<!doctype html><html><head><title>ClarityMed</title></head><body><div id="root"></div></body></html>',
      {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }
    );
  }) as typeof fetch;

  try {
    const res = await postApiJson<{ reply: string }>('/api/research', { message: 'test' }, 5000);
    assert.equal(res.ok, false);
    assert.ok(res.errorMessage?.includes('static page shell'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('postApiJson waits out Starting Server proxy HTML until /api/health returns JSON', async () => {
  const { postApiJson } = await import('./apiClient');
  const originalFetch = globalThis.fetch;
  let postCalls = 0;
  let healthCalls = 0;

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const reqUrl = String(input);
    if (reqUrl.includes('/api/health')) {
      healthCalls += 1;
      return new Response(JSON.stringify({ geminiConfigured: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    postCalls += 1;
    if (postCalls === 1) {
      return new Response(
        '<!doctype html><html><head><title>Starting Server...</title></head><body>Starting Server...</body></html>',
        { status: 200, headers: { 'Content-Type': 'text/html' } }
      );
    }
    return new Response(JSON.stringify({ reply: 'Gout', sources: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const res = await postApiJson<{ reply: string }>('/api/research', { message: 'toe pain' }, 5000);
    assert.equal(postCalls, 2);
    assert.equal(healthCalls >= 1, true);
    assert.equal(res.ok, true);
    assert.equal(res.data?.reply, 'Gout');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('synthesizeAccurateDiseaseReport identifies Migraine and excludes wrong disease for throbbing headache', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const report = synthesizeAccurateDiseaseReport({
    ageYears: 34,
    weightKg: 68,
    heightCm: 172,
    sleepHours: 7,
    region: 'head',
    subLocationId: 'ears_hearing',
    subLocationLabel: 'Ears & Hearing',
    bodyView: 'front',
    selectedSymptoms: [
      'Throbbing or pulsating headache (often one-sided or temple)',
      'Sensitivity to bright light or loud noise',
      'Mild nausea, queasiness, or reduced appetite',
    ],
    freeTextDescription: '',
    severity: 'moderate',
    onset: '1_3_days',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });

  const primary = report.possibleConditions[0];
  assert.ok(primary.name.toLowerCase().includes('migraine'));
  assert.ok(primary.name.includes('G43'));
  // Never uses body location as disease name
  assert.equal(primary.name.includes('Ears & Hearing'), false);
  // Contains deep differential rule out
  assert.ok(primary.differentialAnalysis?.includes('Tension-Type'));
});

test('synthesizeAccurateDiseaseReport accurately identifies Gout for big toe presentation', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const report = synthesizeAccurateDiseaseReport({
    ageYears: 48,
    weightKg: 85,
    heightCm: 178,
    sleepHours: 6,
    region: 'lower_body',
    subLocationId: 'toes_nails',
    subLocationLabel: 'Toes & Toenails',
    bodyView: 'front',
    selectedSymptoms: ['Sudden intense redness and swelling in big toe', 'Throbbing pain worse at night'],
    freeTextDescription: 'Big toe is red, hot, and swollen',
    severity: 'severe',
    onset: 'today',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });

  const primary = report.possibleConditions[0];
  assert.ok(primary.name.toLowerCase().includes('gout'));
  assert.ok(primary.name.includes('M10.0'));
  assert.ok(primary.differentialAnalysis?.includes('Septic Arthritis'));
});

test('synthesizeAccurateDiseaseReport accurately identifies IBS for lower belly bloating, cramping, and loose stools without Migraine spam', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const report = synthesizeAccurateDiseaseReport({
    ageYears: 29,
    weightKg: 65,
    heightCm: 170,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'lower_belly',
    subLocationLabel: 'Lower Belly / Intestines',
    bodyView: 'front',
    selectedSymptoms: [
      'Lower abdomen / belly cramping or aching around the navel',
      'Abdominal bloating, visible distension, fullness after meals, or excess gas',
      'Loose, frequent, or watery stools (or urgent morning bowel movements)',
    ],
    freeTextDescription: 'Ongoing cramping and bloating with intermittent loose stools for months',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });

  const primary = report.possibleConditions[0];
  assert.ok(primary.name.toLowerCase().includes('irritable bowel syndrome'));
  assert.ok(primary.name.includes('K58.0'));
  assert.equal(primary.name.toLowerCase().includes('migraine'), false);
  assert.ok((primary.matchPercentage || 0) >= 70);
  assert.ok(report.possibleConditions.length >= 2);
});

test('synthesizeAccurateDiseaseReport auto-corrects GI symptoms even if region starts as head, and isolates earache from Migraine', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  // GI symptoms submitted while region defaults to head must still resolve to IBS, never Head & Neck Migraine
  const giFallback = synthesizeAccurateDiseaseReport({
    ageYears: 31,
    weightKg: 68,
    heightCm: 172,
    sleepHours: 7,
    region: 'head',
    subLocationId: 'forehead_temples',
    subLocationLabel: 'Forehead & Temples',
    bodyView: 'front',
    selectedSymptoms: [
      'Lower abdomen / belly cramping or aching around the navel',
      'Abdominal bloating, visible distension, fullness after meals, or excess gas',
      'Loose, frequent, or watery stools (or urgent morning bowel movements)',
    ],
    freeTextDescription: 'Lower abdominal bloating and cramping after eating',
    severity: 'moderate',
    onset: 'over_year',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(giFallback.possibleConditions[0].name.toLowerCase().includes('irritable bowel syndrome'));
  assert.equal(giFallback.possibleConditions[0].name.toLowerCase().includes('migraine'), false);

  // Isolated earache must identify Otitis Media / Eustachian Tube Dysfunction, NOT Migraine
  const earReport = synthesizeAccurateDiseaseReport({
    ageYears: 27,
    weightKg: 70,
    heightCm: 175,
    sleepHours: 7,
    region: 'head',
    subLocationId: 'ears_hearing',
    subLocationLabel: 'Ears & Hearing',
    bodyView: 'front',
    selectedSymptoms: ['Earache, blocked ear, ringing (tinnitus), or muffled hearing'],
    freeTextDescription: 'Blocked ear and muffled hearing since yesterday',
    severity: 'mild',
    onset: '1_3_days',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(earReport.possibleConditions[0].name.toLowerCase().includes('otitis'));
  assert.equal(earReport.possibleConditions[0].name.toLowerCase().includes('migraine'), false);
});

test('extractComprehensiveClinicalSignals captures every patient section, own-words triggers, and explicit negations', async () => {
  const { extractComprehensiveClinicalSignals } = await import('../../server/clinicalDiseaseMatcher');
  const signals = extractComprehensiveClinicalSignals({
    ageYears: 38,
    weightKg: 82,
    heightCm: 170,
    sleepHours: 4.5,
    region: 'torso',
    subLocationId: 'belly_stomach',
    subLocationLabel: 'Belly / Stomach (Upper & Navel)',
    bodyView: 'front',
    selectedSymptoms: [
      'Upper-right belly pain or fullness after eating rich or greasy meals',
      'Mild nausea, queasiness, or reduced appetite',
    ],
    freeTextDescription:
      'Pain under the right ribs flares 30 minutes after greasy fried food. No fever or headache.',
    severity: 'moderate',
    onset: '1_4_weeks',
    medicalHistory: 'Similar mild episodes after heavy restaurant dinners',
    conditionsAndAllergies: 'Seasonal allergies; penicillin allergy',
  });

  assert.equal(signals.bmi, 28.4);
  assert.equal(signals.bmiCategory, 'overweight');
  assert.equal(signals.sleepStatus, 'deprived');
  assert.ok(signals.negatedConcepts.some((c) => c.includes('fever')));
  assert.ok(signals.negatedConcepts.some((c) => c.includes('headache')));
  assert.ok(signals.extractedTriggers.some((t) => t.toLowerCase().includes('fatty')));
  assert.ok(signals.allMeaningfulUserTokens.includes('greasy'));
  assert.ok(signals.sectionUtilizationSummary.some((line) => line.includes('BMI 28.4')));
  assert.ok(signals.sectionUtilizationSummary.some((line) => line.includes('Medical History')));
  assert.ok(signals.sectionUtilizationSummary.some((line) => line.includes('Existing Conditions & Allergies')));
});

test('synthesizeAccurateDiseaseReport matches Biliary Colic, Lactose Intolerance, and Acute Gastroenteritis from own-words & every section', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  // 1. Upper-right belly pain after greasy fried foods with explicit "no fever or headache"
  const gallbladderReport = synthesizeAccurateDiseaseReport({
    ageYears: 46,
    weightKg: 84,
    heightCm: 170,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'belly_stomach',
    subLocationLabel: 'Belly / Stomach (Upper & Navel)',
    bodyView: 'front',
    selectedSymptoms: ['Upper-right belly pain or fullness after eating rich or greasy meals'],
    freeTextDescription: 'Steady aching under right rib after greasy fried foods; no fever or headache.',
    severity: 'severe',
    onset: '1_4_weeks',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(gallbladderReport.possibleConditions[0].name.includes('K80.2'));
  assert.equal(gallbladderReport.possibleConditions[0].name.toLowerCase().includes('migraine'), false);

  // 2. Dairy/milk trigger in own-words description -> Lactose Intolerance (E73.9)
  const dairyReport = synthesizeAccurateDiseaseReport({
    ageYears: 26,
    weightKg: 64,
    heightCm: 168,
    sleepHours: 7.5,
    region: 'torso',
    subLocationId: 'lower_belly',
    subLocationLabel: 'Lower Belly & Bowel Area',
    bodyView: 'front',
    selectedSymptoms: ['Bloating, gas, or diarrhea triggered by milk/dairy, wheat/gluten, or specific foods'],
    freeTextDescription: 'Bloating, excess gas, and loose stools every time I drink milk or eat ice cream or cheese.',
    severity: 'moderate',
    onset: '6_12_months',
    medicalHistory: '',
    conditionsAndAllergies: 'Mild lactose sensitivity',
  });
  assert.ok(dairyReport.possibleConditions[0].name.includes('E73.9'));

  // 3. Sudden today onset watery diarrhea after takeout -> Acute Gastroenteritis (A09) instead of chronic IBS
  const gastroReport = synthesizeAccurateDiseaseReport({
    ageYears: 32,
    weightKg: 72,
    heightCm: 176,
    sleepHours: 6.5,
    region: 'torso',
    subLocationId: 'belly_stomach',
    subLocationLabel: 'Belly / Stomach (Upper & Navel)',
    bodyView: 'front',
    selectedSymptoms: [
      'Loose, frequent, or watery stools (or urgent morning bowel movements)',
      'Mild nausea, queasiness, or reduced appetite',
    ],
    freeTextDescription: 'Started suddenly today after restaurant takeout with watery diarrhea and stomach bug cramps.',
    severity: 'moderate',
    onset: 'today',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(gastroReport.possibleConditions[0].name.includes('A09'));
  assert.equal(gastroReport.possibleConditions[0].name.toLowerCase().includes('migraine'), false);
});

test('expanded SYMPTOM_CATALOG has 80+ clinical symptoms including comprehensive abdomen options', () => {
  assert.ok(SYMPTOM_CATALOG.length >= 80, `Expected >=80 symptoms, got ${SYMPTOM_CATALOG.length}`);
  const ids = new Set(SYMPTOM_CATALOG.map((s) => s.id));
  for (const requiredId of [
    'general_abdominal_pain',
    'right_lower_abdomen_pain',
    'left_lower_abdomen_pain',
    'left_upper_abdomen_pain',
    'abdomen_tender_to_touch',
    'abdomen_loud_gurgling',
    'early_satiety_indigestion',
    'nausea_vomiting_abdomen',
    'urgent_bowel_spasms',
    'pale_greasy_floating_stools',
    'abdominal_groin_bulge',
    'severe_rigid_abdomen_redflag',
    'post_nasal_drip',
    'eyelid_stye_bump',
    'right_upper_belly_fatty',
    'food_trigger_dairy_gluten',
    'cramp_relieved_by_bm',
    'asthma_wheeze_triggers',
    'cold_hands_weight_change',
    'orthostatic_lightheaded',
  ]) {
    assert.ok(ids.has(requiredId), `Expected symptom ${requiredId} to exist`);
  }
});

test('abdomen sub-location in Torso matches specialized RLQ, LLQ, celiac, and hernia conditions', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  const rlqReport = synthesizeAccurateDiseaseReport({
    ageYears: 24,
    weightKg: 68,
    heightCm: 175,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'abdomen',
    subLocationLabel: 'Abdomen (Full Abdominal Area)',
    bodyView: 'front',
    selectedSymptoms: [
      'Localized pain or tenderness in the lower-right abdomen (near hip/appendix area)',
      'Abdomen feels sore, tight, or tender when pressed gently, coughing, or moving',
    ],
    freeTextDescription: 'Pain started near navel and moved to lower-right abdomen; hurts when walking or coughing.',
    severity: 'severe',
    onset: 'today',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(rlqReport.possibleConditions[0].name.includes('K35.8'));

  const herniaReport = synthesizeAccurateDiseaseReport({
    ageYears: 52,
    weightKg: 82,
    heightCm: 178,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'abdomen',
    subLocationLabel: 'Abdomen (Full Abdominal Area)',
    bodyView: 'front',
    selectedSymptoms: [
      'Visible or aching bulge in abdomen, navel, or groin worse when coughing or lifting',
    ],
    freeTextDescription: 'Small bulge near belly button that sticks out when lifting boxes and flattens when lying down.',
    severity: 'mild',
    onset: '1_4_weeks',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(herniaReport.possibleConditions[0].name.includes('K46.9'));
});

test('three-tier protocol keeps clean Tier 1 IBS primary, excludes un-triggered Tier 3 zebras, and provides cross-tier divergence', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const report = synthesizeAccurateDiseaseReport({
    ageYears: 30,
    weightKg: 66,
    heightCm: 171,
    sleepHours: 7.5,
    region: 'torso',
    subLocationId: 'abdomen',
    subLocationLabel: 'Abdomen (Full Abdominal Area)',
    bodyView: 'front',
    selectedSymptoms: [
      'Lower abdomen / belly cramping or aching around the navel',
      'Abdominal bloating, visible distension, fullness after meals, or excess gas',
      'Loose, frequent, or watery stools (or urgent morning bowel movements)',
    ],
    freeTextDescription: 'Cramping eases right after passing stool; chronic for 5 months.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });

  const primary = report.possibleConditions[0];
  assert.equal(primary.tier, 'tier_1_common');
  assert.equal(primary.framingNotice, undefined);
  assert.ok(report.differentialSummary);
  assert.equal(report.differentialSummary.primaryTier, 'tier_1_common');
  assert.notEqual(report.differentialSummary.alternativeTier, 'tier_1_common');
  assert.ok(report.differentialSummary.divergenceDecisionPoint.length > 20);
  // Tier 3 zebras must not appear when no pathognomonic paradox is present
  assert.equal(
    report.possibleConditions.some((c) => c.tier === 'tier_3_ultra_rare'),
    false
  );
});

test('narrative paradox elevates Tier 2 Auto-Brewery Syndrome with safety framing, cross-tier alternative, and follow-up questions', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const { buildReportPdfString } = await import('./pdfExport');
  const baseInput = createFictionalTestCase();

  const report = synthesizeAccurateDiseaseReport({
    ageYears: 35,
    weightKg: 74,
    heightCm: 175,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'abdomen',
    subLocationLabel: 'Abdomen (Full Abdominal Area)',
    bodyView: 'front',
    selectedSymptoms: [
      'Abdominal bloating, visible distension, fullness after meals, or excess gas',
    ],
    freeTextDescription:
      'I feel drunk and slurred with brain fog an hour after eating bread or sugary carbs, even though I had no alcohol at all.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: 'Multiple rounds of antibiotics earlier this year',
    conditionsAndAllergies: '',
  });

  const primary = report.possibleConditions[0];
  assert.ok(primary.name.includes('Auto-Brewery Syndrome'));
  assert.equal(primary.tier, 'tier_2_rare');
  assert.equal(primary.triggeredByParadox, true);
  assert.equal(
    primary.framingNotice,
    'Clinical Differential to Investigate / Discuss with a Physician'
  );
  assert.ok(report.differentialSummary);
  assert.equal(report.differentialSummary.primaryTier, 'tier_2_rare');
  assert.equal(report.differentialSummary.alternativeTier, 'tier_1_common');
  assert.ok(report.followUpQuestions && report.followUpQuestions.length >= 2 && report.followUpQuestions.length <= 3);

  const stored: StoredHealthReport = {
    id: 'rep-tier2-01',
    createdAt: report.generatedAt,
    title: 'Abdomen — Auto-Brewery Syndrome',
    regionLabel: 'Torso, Chest & Hands',
    subLocationLabel: 'Abdomen (Full Abdominal Area)',
    input: {
      ...baseInput,
      region: 'torso',
      subLocationId: 'abdomen',
      subLocationLabel: 'Abdomen (Full Abdominal Area)',
      selectedSymptoms: ['Abdominal bloating, visible distension, fullness after meals, or excess gas'],
      freeTextDescription: 'I feel drunk after carbs with no alcohol.',
    },
    report,
  };

  const md = buildDownloadableReportMarkdown(stored);
  assert.ok(md.includes('Three-Tier Differential & Divergence Breakdown'));
  assert.ok(md.includes('Clinical Differential to Investigate / Discuss with a Physician'));
  assert.ok(md.includes('Targeted Follow-Up Questions'));
  assert.ok(!/\b\d{1,3}%\s*(confidence|probability|match)/i.test(md));

  const pdf = buildReportPdfString(stored);
  assert.ok(pdf.includes('Auto-Brewery Syndrome'));
  assert.ok(pdf.includes('Clinical Differential to Investigate / Discuss with a Physician'));
});

test('pathognomonic paradox triggers Tier 3 Zebra (Cold / Aquagenic Urticaria) with mandatory safety framing and follow-up questions', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const report = synthesizeAccurateDiseaseReport({
    ageYears: 24,
    weightKg: 60,
    heightCm: 168,
    sleepHours: 8,
    region: 'torso',
    subLocationId: 'hands_palms',
    subLocationLabel: 'Hands & Palms',
    bodyView: 'front',
    selectedSymptoms: [
      'Localized itchy, scaly, red, or raised hive skin patch without facial swelling',
    ],
    freeTextDescription:
      'Every time cold water or rain touches my hands and arms, I get burning skin and raised hives within 5 minutes.',
    severity: 'moderate',
    onset: '6_12_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });

  const primary = report.possibleConditions[0];
  assert.ok(primary.name.includes('Aquagenic Urticaria'));
  assert.equal(primary.tier, 'tier_3_ultra_rare');
  assert.equal(primary.triggeredByParadox, true);
  assert.equal(
    primary.framingNotice,
    'Clinical Differential to Investigate / Discuss with a Physician'
  );
  assert.ok(report.differentialSummary);
  assert.notEqual(report.differentialSummary.alternativeTier, 'tier_3_ultra_rare');
  assert.ok(report.followUpQuestions && report.followUpQuestions.length >= 2);
});

test('zero-cancellation protocol outputs Acute Ischemic Stroke and cross-tier mimics alongside non-blocking urgentAlert', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const { buildReportPdfString } = await import('./pdfExport');
  const baseInput = createFictionalTestCase();

  const strokeReport = synthesizeAccurateDiseaseReport({
    ageYears: 62,
    weightKg: 78,
    heightCm: 174,
    sleepHours: 6,
    region: 'head',
    subLocationId: 'jaw_cheeks',
    subLocationLabel: 'Jaw, Cheeks & Facial Muscles',
    bodyView: 'front',
    selectedSymptoms: ['Facial drooping, slurred speech, or sudden one-sided weakness'],
    freeTextDescription: 'Sudden lower facial droop and slurred speech started 20 minutes ago with arm weakness.',
    severity: 'severe',
    onset: 'today',
    medicalHistory: 'Hypertension',
    conditionsAndAllergies: '',
  });

  // Never cancelled; urgentAlert attached non-blockingly
  assert.equal(strokeReport.urgentAlert?.isEmergency, true);
  assert.ok(strokeReport.possibleConditions.length >= 2);
  assert.ok(strokeReport.possibleConditions[0].name.includes('Acute Ischemic Stroke'));
  assert.ok(strokeReport.differentialSummary);
  assert.notEqual(
    strokeReport.differentialSummary.primaryTier,
    strokeReport.differentialSummary.alternativeTier
  );
  assert.ok(strokeReport.differentialSummary.divergenceDecisionPoint.length > 20);
  assert.ok(strokeReport.followUpQuestions && strokeReport.followUpQuestions.length >= 2);

  // Exports include both urgent warning notice AND concrete condition names without % confidence strings in Markdown
  const stored: StoredHealthReport = {
    id: 'rep-zero-cancel-stroke',
    createdAt: strokeReport.generatedAt,
    title: 'Facial Weakness — Acute Ischemic Stroke',
    regionLabel: 'Head & Neck',
    subLocationLabel: 'Jaw, Cheeks & Facial Muscles',
    input: {
      ...baseInput,
      selectedSymptoms: ['Facial drooping, slurred speech, or sudden one-sided weakness'],
      freeTextDescription: 'Sudden lower facial droop and slurred speech.',
    },
    report: strokeReport,
  };

  const md = buildDownloadableReportMarkdown(stored);
  assert.ok(md.includes('Urgent Clinical Warning Notice'));
  assert.ok(md.includes('Acute Ischemic Stroke'));
  assert.ok(!/\b\d{1,3}%\s*(confidence|probability|match)/i.test(md));

  const pdf = buildReportPdfString(stored);
  assert.ok(pdf.includes('URGENT CLINICAL WARNING NOTICE'));
  assert.ok(pdf.includes('Acute Ischemic Stroke'));
});

test('zero-cancellation protocol weighs Hemiplegic Migraine / TAC mimic against Stroke and Diffuse Esophageal Spasm against ACS', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  // 1. Cyclical autonomic facial droop / aura stroke-mimic
  const mimicReport = synthesizeAccurateDiseaseReport({
    ageYears: 34,
    weightKg: 65,
    heightCm: 170,
    sleepHours: 7,
    region: 'head',
    subLocationId: 'forehead_temples',
    subLocationLabel: 'Forehead & Temples',
    bodyView: 'front',
    selectedSymptoms: [
      'Facial drooping, slurred speech, or sudden one-sided weakness',
      'Sharp, piercing, or burning pain behind one eye with eye tearing',
    ],
    freeTextDescription:
      'Cyclical reversible episodes every month with gradual aura spreading numbness, eye tearing, and facial droop that mimics stroke.',
    severity: 'severe',
    onset: 'over_year',
    medicalHistory: 'Prior similar reversible migraine attacks',
    conditionsAndAllergies: '',
  });

  assert.equal(mimicReport.urgentAlert?.isEmergency, true);
  assert.ok(mimicReport.possibleConditions[0].name.includes('Hemiplegic Migraine'));
  assert.equal(mimicReport.possibleConditions[0].tier, 'tier_2_rare');
  assert.equal(
    mimicReport.possibleConditions[0].framingNotice,
    'Clinical Differential to Investigate / Discuss with a Physician'
  );
  assert.ok(
    mimicReport.possibleConditions.some((c) => c.name.includes('Acute Ischemic Stroke'))
  );

  // 2. Crushing chest pressure with swallowing trigger compares ACS vs. Diffuse Esophageal Spasm
  const chestReport = synthesizeAccurateDiseaseReport({
    ageYears: 49,
    weightKg: 79,
    heightCm: 176,
    sleepHours: 6.5,
    region: 'torso',
    subLocationId: 'heart_chest',
    subLocationLabel: 'Heart & Upper Chest',
    bodyView: 'front',
    selectedSymptoms: ['Chest pain, pressure, or squeezing sensation'],
    freeTextDescription:
      'Sudden squeezing chest pressure right after swallowing ice cold water, feels like food stuck briefly.',
    severity: 'severe',
    onset: 'today',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });

  assert.equal(chestReport.urgentAlert?.isEmergency, true);
  assert.ok(
    chestReport.possibleConditions.some((c) => c.name.includes('Acute Coronary Syndrome'))
  );
  assert.ok(
    chestReport.possibleConditions.some(
      (c) => c.name.includes('Diffuse Esophageal Spasm') && c.tier === 'tier_2_rare'
    )
  );
});

test('diagnostic precision elevates exact Rare & Ultra-Rare diseases over popular generalists when pathognomonic clues match', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  // 1. Orthostatic occipital headache vanishing when lying flat -> CSF Leak (Tier 2) beats generic Migraine/Tension
  const csfReport = synthesizeAccurateDiseaseReport({
    ageYears: 36,
    weightKg: 66,
    heightCm: 170,
    sleepHours: 7,
    region: 'head',
    subLocationId: 'occiput_scalp',
    subLocationLabel: 'Back of Head & Scalp',
    bodyView: 'back',
    selectedSymptoms: [
      'Throbbing or pulsating headache (often one-sided or temple)',
      'Earache, blocked ear, ringing (tinnitus), or muffled hearing',
    ],
    freeTextDescription:
      'Back of head pressure worsens within 10 minutes of standing upright and vanishes completely when lying flat.',
    severity: 'severe',
    onset: '1_4_weeks',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(csfReport.possibleConditions[0].name.includes('Intracranial Hypotension'));
  assert.equal(csfReport.possibleConditions[0].tier, 'tier_2_rare');

  // 2. Recurring painful red ear cartilage sparing the fleshy earlobe -> Relapsing Polychondritis (Tier 3) beats Otitis Externa
  const earCartilageReport = synthesizeAccurateDiseaseReport({
    ageYears: 41,
    weightKg: 71,
    heightCm: 172,
    sleepHours: 7,
    region: 'head',
    subLocationId: 'ears_hearing',
    subLocationLabel: 'Ears & Hearing',
    bodyView: 'front',
    selectedSymptoms: ['Earache, blocked ear, ringing (tinnitus), or muffled hearing'],
    freeTextDescription:
      'Outer ear cartilage turns fiery red and painfully swollen recurrently while sparing the earlobe completely, with mild nasal bridge soreness.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(earCartilageReport.possibleConditions[0].name.includes('Relapsing Polychondritis'));
  assert.equal(earCartilageReport.possibleConditions[0].tier, 'tier_3_ultra_rare');

  // 3. Dry facial flushing + secretory watery diarrhea -> Carcinoid Syndrome (Tier 3) beats popular IBS-D
  const carcinoidReport = synthesizeAccurateDiseaseReport({
    ageYears: 54,
    weightKg: 72,
    heightCm: 175,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'abdomen',
    subLocationLabel: 'Abdomen (Full Abdominal Area)',
    bodyView: 'front',
    selectedSymptoms: [
      'Loose, frequent, or watery stools (or urgent morning bowel movements)',
      'Wheezing, chest tightness, or persistent cough worsened by cold air, exercise, dust, or allergens',
    ],
    freeTextDescription:
      'Sudden dry flushing across my face without sweating alongside constant watery diarrhea after aged cheese and mild wheezing.',
    severity: 'moderate',
    onset: '6_12_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(carcinoidReport.possibleConditions[0].name.includes('Carcinoid'));
  assert.equal(carcinoidReport.possibleConditions[0].tier, 'tier_3_ultra_rare');

  // 4. Electric-shock cheek/jaw pain triggered by cool breeze and brushing teeth -> Trigeminal Neuralgia (Tier 2)
  const trigeminalReport = synthesizeAccurateDiseaseReport({
    ageYears: 49,
    weightKg: 70,
    heightCm: 169,
    sleepHours: 7,
    region: 'head',
    subLocationId: 'jaw_cheeks',
    subLocationLabel: 'Jaw, Cheeks & Facial Muscles',
    bodyView: 'front',
    selectedSymptoms: ['Sharp toothache or heightened sensitivity to hot, cold, or sweet drinks'],
    freeTextDescription:
      'Sudden electric shock lightning bursts in right cheek triggered by light touch, cool breeze, and brushing teeth.',
    severity: 'severe',
    onset: '1_6_months',
    medicalHistory: 'Dental X-rays were completely normal',
    conditionsAndAllergies: '',
  });
  assert.ok(trigeminalReport.possibleConditions[0].name.includes('Trigeminal Neuralgia'));
  assert.equal(trigeminalReport.possibleConditions[0].tier, 'tier_2_rare');
});

test('balanced accuracy still ranks popular common conditions #1 when no specific rare markers exist', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  // Classic GERD without rare motility/esophageal spasm/atopic dysphagia cues
  const gerdReport = synthesizeAccurateDiseaseReport({
    ageYears: 42,
    weightKg: 88,
    heightCm: 175,
    sleepHours: 6.5,
    region: 'torso',
    subLocationId: 'belly_stomach',
    subLocationLabel: 'Belly / Stomach (Upper & Navel)',
    bodyView: 'front',
    selectedSymptoms: ['Burning heartburn or sour acid rising into the throat (worse lying down)'],
    freeTextDescription: 'Sour burning up into chest after late spicy pizza dinner, worse lying flat at night.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(gerdReport.possibleConditions[0].name.includes('Gastroesophageal Reflux'));
  assert.equal(gerdReport.possibleConditions[0].tier, 'tier_1_common');

  // Classic TMJ chewing soreness & clicking in young adult without Giant Cell Arteritis false-positive
  const tmjReport = synthesizeAccurateDiseaseReport({
    ageYears: 26,
    weightKg: 64,
    heightCm: 168,
    sleepHours: 7,
    region: 'head',
    subLocationId: 'jaw_cheeks',
    subLocationLabel: 'Jaw, Cheeks & Facial Muscles',
    bodyView: 'front',
    selectedSymptoms: ['Dull jaw soreness, ear-side tightness, or clicking near ear when chewing'],
    freeTextDescription: 'Jaw pops and feels tight in morning after clenching teeth during work stress.',
    severity: 'mild',
    onset: '1_4_weeks',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(tmjReport.possibleConditions[0].name.includes('Temporomandibular Joint'));
  assert.equal(tmjReport.possibleConditions[0].tier, 'tier_1_common');
});

test('whole_body region and blood/internal catalog includes blood, lymph, bone marrow, and oncology options', () => {
  const wholeBodySubLocations = BODY_SUB_LOCATIONS.filter((loc) => loc.region === 'whole_body');
  assert.ok(wholeBodySubLocations.length >= 6);
  assert.ok(wholeBodySubLocations.some((loc) => loc.id === 'blood_circulation'));
  assert.ok(wholeBodySubLocations.some((loc) => loc.id === 'lymph_nodes_spleen'));
  assert.ok(wholeBodySubLocations.some((loc) => loc.id === 'systemic_b_symptoms'));

  const wholeBodySymptoms = SYMPTOM_CATALOG.filter((s) => s.regions.includes('whole_body'));
  assert.ok(wholeBodySymptoms.length >= 18);
  assert.ok(wholeBodySymptoms.some((s) => s.id === 'drenching_night_sweats'));
  assert.ok(wholeBodySymptoms.some((s) => s.id === 'easy_bruising_petechiae'));
  assert.ok(wholeBodySymptoms.some((s) => s.id === 'swollen_lymph_nodes'));
});

test('whole_body & blood engine accurately separates common anemia, internal lymphoma/leukemia/myeloma, and ultra-rare blood zebras', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  // 1. Common Iron Deficiency Anemia (Tier 1) without false cancer alarmism
  const ironReport = synthesizeAccurateDiseaseReport({
    ageYears: 29,
    weightKg: 58,
    heightCm: 165,
    sleepHours: 7,
    region: 'whole_body',
    subLocationId: 'blood_circulation',
    subLocationLabel: 'Blood, Anemia & Bleeding / Bruising',
    bodyView: 'front',
    selectedSymptoms: [
      'Very pale skin or inner eyelids, shortness of breath on mild exertion, or racing heart',
      'Craving ice/starch/dirt (pica), brittle spoon-shaped nails, or smooth sore tongue',
      'Unusual fatigue, sluggishness, or low daytime stamina',
    ],
    freeTextDescription:
      'Craving and chewing ice cubes daily, feeling out of breath walking up stairs, cold hands, heavy periods, no fever or night sweats.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: 'Heavy menstrual bleeding',
    conditionsAndAllergies: '',
  });
  assert.ok(ironReport.possibleConditions[0].name.includes('Iron Deficiency Anemia'));
  assert.equal(ironReport.possibleConditions[0].tier, 'tier_1_common');

  // 2. Hodgkin / Non-Hodgkin Lymphoma (Tier 2) on painless lymph nodes + B-symptoms
  const lymphomaReport = synthesizeAccurateDiseaseReport({
    ageYears: 33,
    weightKg: 66,
    heightCm: 174,
    sleepHours: 7,
    region: 'whole_body',
    subLocationId: 'lymph_nodes_spleen',
    subLocationLabel: 'Lymph Nodes, Spleen & Immune System',
    bodyView: 'front',
    selectedSymptoms: [
      'Swollen or firm lymph nodes / lumps in neck, armpits, or groin (painless or persistent)',
      'Drenching night sweats (soaking clothes or bedsheets)',
      'Unintentional weight loss (>5% body weight without dieting) & loss of appetite',
      'Aching or pain in swollen lymph nodes shortly after drinking alcohol',
    ],
    freeTextDescription:
      'Painless firm lymph node lumps on right side of neck for 2 months, drenching night sweats soaking sheets, lost 7 kg unintentionally, nodes ache after a glass of wine.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: 'No sore throat or cold',
    conditionsAndAllergies: '',
  });
  assert.ok(lymphomaReport.possibleConditions[0].name.includes('Lymphoma'));
  assert.equal(lymphomaReport.possibleConditions[0].tier, 'tier_2_rare');

  // 3. Leukemia (Tier 2) on petechiae + bleeding gums + recurrent infections + bone pain
  const leukemiaReport = synthesizeAccurateDiseaseReport({
    ageYears: 46,
    weightKg: 72,
    heightCm: 173,
    sleepHours: 7,
    region: 'whole_body',
    subLocationId: 'blood_circulation',
    subLocationLabel: 'Blood, Anemia & Bleeding / Bruising',
    bodyView: 'front',
    selectedSymptoms: [
      'Easy or unexplained bruising, tiny red/purple skin spots (petechiae), or frequent nose/gum bleeding',
      'Frequent, slow-healing, or unusually severe infections (mouth sores, thrush, chest, or skin)',
      'Deep, persistent bone pain (back, ribs, hips, or legs) worse at night or without injury',
      'Very pale skin or inner eyelids, shortness of breath on mild exertion, or racing heart',
    ],
    freeTextDescription:
      'Pinpoint red petechiae on shins, bleeding gums brushing teeth, deep bone pain in ribs and shins, three infections in 2 months, extreme fatigue.',
    severity: 'severe',
    onset: '1_4_weeks',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(leukemiaReport.possibleConditions[0].name.includes('Leukemia'));
  assert.equal(leukemiaReport.possibleConditions[0].tier, 'tier_2_rare');

  // 4. Polycythemia Vera (Tier 3 Ultra-Rare) on aquagenic pruritus + ruddy plethora + erythromelalgia
  const pvReport = synthesizeAccurateDiseaseReport({
    ageYears: 58,
    weightKg: 78,
    heightCm: 176,
    sleepHours: 7,
    region: 'whole_body',
    subLocationId: 'systemic_skin_jaundice_itching',
    subLocationLabel: 'Whole-Body Skin Changes, Jaundice & Itching',
    bodyView: 'front',
    selectedSymptoms: [
      'Intense whole-body itching especially after a warm shower/bath, or ruddy red face/hands',
      'Fullness, pressure, or lump under the left ribs or feeling full after eating very little (spleen)',
    ],
    freeTextDescription:
      'Unbearable prickling itch all over right after a warm shower (aquagenic pruritus), ruddy red face, burning red feet, headaches, and high hematocrit on recent lab check.',
    severity: 'moderate',
    onset: '6_12_months',
    medicalHistory: 'High hemoglobin / hematocrit noted',
    conditionsAndAllergies: '',
  });
  assert.ok(pvReport.possibleConditions[0].name.includes('Polycythemia Vera'));
  assert.equal(pvReport.possibleConditions[0].tier, 'tier_3_ultra_rare');
});

test('expanded open-minded research engine builds unanchored symptom queries and delivers up to 4 sharply differentiated candidates without Tier 3 false positives', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const { runMedicalResearchPipeline } = await import('../../server/medicalResearch');

  // Overlapping upper abdominal + systemic clues should yield up to 4 sharp candidates across mechanisms
  const complexGiReport = synthesizeAccurateDiseaseReport({
    ageYears: 44,
    weightKg: 76,
    heightCm: 170,
    sleepHours: 6,
    region: 'torso',
    subLocationId: 'abdomen',
    subLocationLabel: 'Abdomen (Full Abdominal Area)',
    bodyView: 'front',
    selectedSymptoms: [
      'Gnawing, burning, or aching pain in the upper or central stomach area (worse fasting or after meals)',
      'Abdominal bloating, visible distension, or painful trapped gas',
      'Nausea, loss of appetite, or feeling unusually full after small amounts of food',
      'Loose, frequent, or watery stools (or urgent morning bowel movements)',
    ],
    freeTextDescription:
      'Upper belly burning after spicy dinner and coffee, bloating with gas, loose stools after pasta, takes ibuprofen daily for back soreness.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: 'Daily NSAID use',
    conditionsAndAllergies: '',
  });

  assert.ok(complexGiReport.possibleConditions.length >= 3);
  assert.ok(complexGiReport.possibleConditions.length <= 4);
  const uniqueNames = new Set(complexGiReport.possibleConditions.map((c) => c.name));
  assert.equal(uniqueNames.size, complexGiReport.possibleConditions.length);
  // Ensure clean common/rare GI case doesn't falsely elevate an un-triggered Tier 3 zebra to #1
  assert.notEqual(complexGiReport.possibleConditions[0].tier, 'tier_3_ultra_rare');

  // Verify pipeline query builder & parallel execution gracefully handles offline/keyless mode without dropping multi-source queries
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';
  try {
    const pipelineReport = await runMedicalResearchPipeline({
      ageYears: 39,
      weightKg: 68,
      heightCm: 172,
      sleepHours: 7,
      region: 'whole_body',
      subLocationId: 'blood_circulation',
      subLocationLabel: 'Blood, Anemia & Bleeding / Bruising',
      bodyView: 'front',
      selectedSymptoms: [
        'Very pale skin or inner eyelids, shortness of breath on mild exertion, or racing heart',
        'Unusual fatigue, sluggishness, or low daytime stamina',
      ],
      freeTextDescription: 'Short of breath walking upstairs, ice craving, pale eyelids.',
      severity: 'moderate',
      onset: '1_6_months',
      medicalHistory: '',
      conditionsAndAllergies: '',
    });

    assert.ok(pipelineReport.possibleConditions.length >= 2);
    assert.ok(pipelineReport.searchQueriesUsed.some((q) => q.includes('differential diagnosis')));
    assert.ok(pipelineReport.searchQueriesUsed.length >= 5);
  } finally {
    if (prevKey !== undefined) {
      process.env.GEMINI_API_KEY = prevKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  }
});

test('biologicalSex is required and optional anatomy + reproductive history forward cleanly without PII', () => {
  const base = createFictionalTestCase();
  const missingSex = validateAssessmentInput({ ...base, biologicalSex: '' });
  assert.equal(missingSex.valid, false);
  assert.ok(missingSex.errors.some((e) => e.toLowerCase().includes('biological sex')));

  const validPreferNotToSay = validateAssessmentInput({
    ...base,
    biologicalSex: 'prefer_not_to_say',
    anatomyStatus: { uterus: 'absent', prostate: 'present' },
    reproductiveHistory: {
      hasMenstrualPeriods: 'no',
      pregnancyPossible: 'not_applicable',
      reproductiveOrGenderAffirmingSurgery: 'Prior hysterectomy',
    },
    symptomFrequency: 'Intermittent episodes 3 times per week',
    medications: 'Loratadine 10mg daily',
    familyHistory: 'Father had hypertension',
  });
  assert.equal(validPreferNotToSay.valid, true);

  const payload = buildAnonymizedResearchPayload({
    ...base,
    biologicalSex: 'prefer_not_to_say',
    anatomyStatus: { uterus: 'absent', prostate: 'present' },
    reproductiveHistory: { hasMenstrualPeriods: 'no', pregnancyPossible: 'not_applicable' },
    symptomFrequency: '3x/week',
    medications: 'Loratadine',
    familyHistory: 'Hypertension',
  }) as Record<string, unknown>;
  assert.equal(payload.biologicalSex, 'prefer_not_to_say');
  assert.deepEqual(payload.anatomyStatus, { uterus: 'absent', prostate: 'present' });
  assert.equal(payload.symptomFrequency, '3x/week');
  assert.equal(payload.medications, 'Loratadine');
  assert.equal(payload.familyHistory, 'Hypertension');
});

test('zero-assumption anatomy excludes absent organs and evaluates present organs regardless of biologicalSex', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  // Case A: Female biologicalSex with prostate: 'present' and uterus/ovaries: 'absent'
  const transgenderCareReport = synthesizeAccurateDiseaseReport({
    ageYears: 56,
    biologicalSex: 'female',
    anatomyStatus: { uterus: 'absent', ovaries: 'absent', prostate: 'present' },
    weightKg: 76,
    heightCm: 174,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'male_reproductive_groin',
    subLocationLabel: 'Pelvic, Testicular, Penile & Prostate Area',
    bodyView: 'front',
    selectedSymptoms: [
      'Weak urine stream, trouble starting urination, dribbling, or waking often at night to urinate',
    ],
    freeTextDescription: 'Weak stream and waking up 3 times nightly to urinate for 6 months.',
    severity: 'moderate',
    onset: '6_12_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(transgenderCareReport.possibleConditions[0].name.includes('Prostatic Hyperplasia'));
  assert.equal(
    transgenderCareReport.possibleConditions.some((c) => /uterine|ovarian|ectopic/i.test(c.name)),
    false
  );

  // Case B: Male biologicalSex with uterus/ovaries: 'present' -> still evaluates endometriosis/pelvic reproductive pathology
  const transManPelvicReport = synthesizeAccurateDiseaseReport({
    ageYears: 28,
    biologicalSex: 'male',
    anatomyStatus: { uterus: 'present', ovaries: 'present' },
    reproductiveHistory: { hasMenstrualPeriods: 'yes', pregnancyPossible: 'no' },
    weightKg: 68,
    heightCm: 170,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'female_reproductive_pelvic',
    subLocationLabel: 'Pelvic, Vaginal, Uterine & Ovarian Area',
    bodyView: 'front',
    selectedSymptoms: [
      'Severe or worsening menstrual cramps with pelvic pain',
      'Pelvic pain or deep aching in lower abdomen/pelvis',
    ],
    freeTextDescription: 'Severe menstrual cramps and pain with bowel movements during period.',
    severity: 'severe',
    onset: 'over_year',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(transManPelvicReport.possibleConditions[0].name.includes('Endometriosis'));
});

test('reproductive and urinary precision: torsion, ectopic urgency, PCOS, urinary timing, blood source, and side laterality', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  // 1. Sudden severe testicular pain -> Testicular Torsion urgent screen + emergency alert
  const torsionReport = synthesizeAccurateDiseaseReport({
    ageYears: 19,
    biologicalSex: 'male',
    anatomyStatus: { testicles: 'present' },
    weightKg: 70,
    heightCm: 177,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'male_reproductive_groin',
    subLocationLabel: 'Pelvic, Testicular, Penile & Prostate Area',
    bodyView: 'front',
    selectedSymptoms: ['Sudden severe testicular/scrotal pain or swelling with nausea (urgent torsion screen)'],
    freeTextDescription: 'Sudden severe right testicle pain and swelling started 2 hours ago with nausea.',
    severity: 'severe',
    onset: 'today',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.equal(torsionReport.urgentAlert?.isEmergency, true);
  assert.ok(torsionReport.possibleConditions[0].name.includes('Testicular Torsion'));

  // 2. Missed period + possible pregnancy + pelvic pain & spotting -> Ectopic Pregnancy urgent screen
  const ectopicReport = synthesizeAccurateDiseaseReport({
    ageYears: 27,
    biologicalSex: 'female',
    anatomyStatus: { uterus: 'present', ovaries: 'present' },
    reproductiveHistory: {
      hasMenstrualPeriods: 'yes',
      lastPeriodText: 'Missed by 2 weeks',
      pregnancyPossible: 'yes',
    },
    weightKg: 62,
    heightCm: 165,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'female_reproductive_pelvic',
    subLocationLabel: 'Pelvic, Vaginal, Uterine & Ovarian Area',
    bodyView: 'front',
    selectedSymptoms: ['Possible pregnancy with lower abdominal/pelvic pain, spotting, or dizziness (urgent screen)'],
    freeTextDescription: 'One-sided lower pelvic pain and vaginal spotting after a missed period; possible pregnancy.',
    severity: 'severe',
    onset: '1_3_days',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.equal(ectopicReport.urgentAlert?.isEmergency, true);
  assert.ok(ectopicReport.possibleConditions[0].name.includes('Ectopic Pregnancy'));

  // 3. Irregular periods (not missed acute pregnancy) -> PCOS (E28.2)
  const pcosReport = synthesizeAccurateDiseaseReport({
    ageYears: 25,
    biologicalSex: 'female',
    anatomyStatus: { uterus: 'present', ovaries: 'present' },
    reproductiveHistory: { hasMenstrualPeriods: 'yes', pregnancyPossible: 'no' },
    weightKg: 78,
    heightCm: 164,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'female_reproductive_pelvic',
    subLocationLabel: 'Pelvic, Vaginal, Uterine & Ovarian Area',
    bodyView: 'front',
    selectedSymptoms: ['Irregular, infrequent, or skipped menstrual periods (unpredictable cycle length)'],
    freeTextDescription: 'Irregular periods spaced 2 to 4 months apart with stubborn jawline acne and facial hair.',
    severity: 'mild',
    onset: 'over_year',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(pcosReport.possibleConditions[0].name.includes('Polycystic Ovary'));

  // 4. Pain WHILE urinating (UTI) vs Pain AFTER urinating (Interstitial Cystitis)
  const whileUrReport = synthesizeAccurateDiseaseReport({
    ageYears: 29,
    biologicalSex: 'female',
    weightKg: 63,
    heightCm: 167,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'pelvic_bladder',
    subLocationLabel: 'Pelvis, Groin & Urinary Area',
    bodyView: 'front',
    selectedSymptoms: ['Pain or burning while urinating (during urination) with frequent urge'],
    freeTextDescription: 'Sharp stinging pain while urinating since yesterday, frequent small voids.',
    severity: 'moderate',
    onset: '1_3_days',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(whileUrReport.possibleConditions[0].name.includes('Urinary Tract Infection'));

  const afterUrReport = synthesizeAccurateDiseaseReport({
    ageYears: 36,
    biologicalSex: 'female',
    weightKg: 64,
    heightCm: 168,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'pelvic_bladder',
    subLocationLabel: 'Pelvis, Groin & Urinary Area',
    bodyView: 'front',
    selectedSymptoms: ['Pain, aching, or pressure felt AFTER finishing urination (post-void bladder discomfort)'],
    freeTextDescription: 'Chronic bladder pressure relieved briefly by voiding, then aching pain after urinating; negative urine cultures.',
    severity: 'moderate',
    onset: '6_12_months',
    medicalHistory: 'Negative STD and bacterial urine cultures',
    conditionsAndAllergies: '',
  });
  assert.ok(afterUrReport.possibleConditions[0].name.includes('Interstitial Cystitis'));

  // 5. Blood in urine + flank pain radiating to groin -> Nephrolithiasis (Kidney Stone)
  const stoneReport = synthesizeAccurateDiseaseReport({
    ageYears: 42,
    biologicalSex: 'male',
    weightKg: 82,
    heightCm: 178,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'sides_flanks',
    subLocationLabel: 'Left & Right Sides / Flanks (Kidneys)',
    bodyView: 'back',
    selectedSymptoms: ['Visible blood in urine (pink, red, or brownish urine without stool bleeding)'],
    freeTextDescription: 'Severe wave-like left flank pain radiating toward groin with visible blood in urine; no blood in stool.',
    severity: 'severe',
    onset: 'today',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(stoneReport.possibleConditions[0].name.includes('Kidney Stone'));

  // 6. Pain in penis vs pain in testicles -> Penile Urethritis / Balanitis (not testicular torsion)
  const penileReport = synthesizeAccurateDiseaseReport({
    ageYears: 31,
    biologicalSex: 'male',
    anatomyStatus: { penis: 'present', testicles: 'present' },
    weightKg: 75,
    heightCm: 176,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'male_reproductive_groin',
    subLocationLabel: 'Pelvic, Testicular, Penile & Prostate Area',
    bodyView: 'front',
    selectedSymptoms: ['Penis pain, tip irritation, swelling, rash, or urethral discharge'],
    freeTextDescription: 'Pain in the penis and foreskin redness with irritation at tip; no testicular pain or scrotal swelling.',
    severity: 'mild',
    onset: '1_4_weeks',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(
    penileReport.possibleConditions[0].name.includes('Urethritis') ||
      penileReport.possibleConditions[0].name.includes('Balanitis')
  );
  assert.equal(penileReport.urgentAlert?.isEmergency ?? false, false);
});

test('structuredSymptomProfile separates confirmed/denied/uncertain/risk factors and exports include similarity disclaimer and recommended tests', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const { buildReportPdfString } = await import('./pdfExport');
  const baseInput = createFictionalTestCase();

  const report = synthesizeAccurateDiseaseReport({
    ageYears: 40,
    biologicalSex: 'female',
    anatomyStatus: { uterus: 'present', ovaries: 'present' },
    reproductiveHistory: { hasMenstrualPeriods: 'yes', pregnancyPossible: 'not_sure' },
    weightKg: 66,
    heightCm: 168,
    sleepHours: 5,
    region: 'torso',
    subLocationId: 'abdomen',
    subLocationLabel: 'Abdomen (Full Abdominal Area)',
    bodyView: 'front',
    selectedSymptoms: ['Pain or burning while urinating (during urination) with frequent urge'],
    freeTextDescription: 'Pain while urinating for 2 days. Maybe mildly dehydrated. No fever or blood in urine.',
    severity: 'moderate',
    onset: '1_3_days',
    symptomFrequency: 'Every time I urinate',
    medicalHistory: 'Prior UTI last year',
    conditionsAndAllergies: 'Sulfa allergy',
    medications: 'Ibuprofen 400mg',
    familyHistory: 'Mother has type 2 diabetes',
  });

  assert.ok(report.structuredSymptomProfile);
  assert.ok(report.structuredSymptomProfile.confirmedSymptoms.length >= 1);
  assert.ok(report.structuredSymptomProfile.deniedSymptoms.some((d) => d.toLowerCase().includes('fever')));
  assert.ok(report.structuredSymptomProfile.uncertainOrUnclearSymptoms.some((u) => /not yet tested|maybe|unsure/i.test(u)));
  assert.ok(report.structuredSymptomProfile.importantRiskFactors.some((r) => r.includes('Sleep deprivation')));
  assert.ok(report.structuredSymptomProfile.missingInformation.length >= 2);
  assert.ok(report.recommendedTests && report.recommendedTests.length >= 2);
  assert.ok(report.possibleConditions[0].matchScoreDisclaimer?.includes('not a statistical disease probability'));

  const stored: StoredHealthReport = {
    id: 'rep-structured-01',
    createdAt: report.generatedAt,
    title: 'Structured Extraction Verification',
    regionLabel: 'Torso, Chest & Hands',
    subLocationLabel: 'Abdomen',
    input: {
      ...baseInput,
      biologicalSex: 'female',
      anatomyStatus: { uterus: 'present', ovaries: 'present' },
      symptomFrequency: 'Every time I urinate',
      medications: 'Ibuprofen 400mg',
      familyHistory: 'Mother has type 2 diabetes',
    },
    report,
  };

  const md = buildDownloadableReportMarkdown(stored);
  assert.ok(md.includes('Structured Symptom Extraction'));
  assert.ok(md.includes('Recommended Medical Tests'));
  assert.ok(md.includes('Relative pattern similarity only'));
  assert.ok(!/\b\d{1,3}%\s*(confidence|probability|match)/i.test(md));

  const pdf = buildReportPdfString(stored);
  assert.ok(pdf.includes('Structured Symptom Extraction'));
  assert.ok(pdf.includes('Recommended Medical Tests'));
});

test('anatomical precision strictly separates De Quervains vs Carpal Tunnel, ulnar wrist, forearm, and Lateral Epicondylitis vs Rotator Cuff', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  // 1. Thumb-side radial wrist tendon pain without numbness -> De Quervain's #1 (NOT Carpal Tunnel)
  const deQuervains = synthesizeAccurateDiseaseReport({
    ageYears: 33,
    biologicalSex: 'female',
    weightKg: 62,
    heightCm: 166,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'wrist_forearm',
    subLocationLabel: 'Wrists & Forearms',
    bodyView: 'front',
    selectedSymptoms: [
      'Thumb-side (radial) wrist pain worse when gripping, pinching, or moving thumb',
    ],
    freeTextDescription:
      'Sharp pain along the thumb side of right wrist when lifting my baby or twisting jars. No numbness or tingling in fingers.',
    severity: 'moderate',
    onset: '1_4_weeks',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(deQuervains.possibleConditions[0].name.includes('De Quervain'));
  assert.ok((deQuervains.possibleConditions[0].matchPercentage || 0) <= 88);
  assert.ok(
    deQuervains.followUpQuestions?.every((q) => !/menstrual|vaginal|testic|prostate/i.test(q)),
    'Wrist tendon case must not ask irrelevant intimate reproductive questions'
  );

  // 2. Median-nerve numbness/tingling in wrist -> Carpal Tunnel #1
  const carpalTunnel = synthesizeAccurateDiseaseReport({
    ageYears: 45,
    biologicalSex: 'female',
    weightKg: 74,
    heightCm: 165,
    sleepHours: 6,
    region: 'torso',
    subLocationId: 'wrist_forearm',
    subLocationLabel: 'Wrists & Forearms',
    bodyView: 'front',
    selectedSymptoms: ['Pins-and-needles, numbness, or gripping pain in wrist/hand'],
    freeTextDescription:
      'Tingling and numbness in thumb, index, and middle fingers waking me up at night; shaking my hand helps.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(carpalTunnel.possibleConditions[0].name.includes('Carpal Tunnel'));

  // 3. Ulnar pinky-side wrist pain -> Ulnar wrist / TFCC / Guyon
  const ulnarWrist = synthesizeAccurateDiseaseReport({
    ageYears: 29,
    biologicalSex: 'male',
    weightKg: 76,
    heightCm: 179,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'wrist_forearm',
    subLocationLabel: 'Wrists & Forearms',
    bodyView: 'front',
    selectedSymptoms: [
      'Little-finger (ulnar) wrist pain, clicking, or discomfort twisting forearm',
    ],
    freeTextDescription:
      'Pain and clicking on the pinky side of my left wrist when pushing off chairs or turning doorknobs.',
    severity: 'moderate',
    onset: '1_4_weeks',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(
    ulnarWrist.possibleConditions[0].name.includes('Ulnar Wrist') ||
      ulnarWrist.possibleConditions[0].name.includes('TFCC')
  );

  // 4. Mid-forearm pain -> Forearm Tendinopathy / Nerve Entrapment (not mislabeled as elbow/shoulder)
  const forearm = synthesizeAccurateDiseaseReport({
    ageYears: 38,
    biologicalSex: 'male',
    weightKg: 80,
    heightCm: 180,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'wrist_forearm',
    subLocationLabel: 'Wrists & Forearms',
    bodyView: 'front',
    selectedSymptoms: [
      'Mid-forearm aching, tenderness, or nerve-like tingling away from wrist joint',
    ],
    freeTextDescription:
      'Deep aching tightness along the middle forearm muscle after repetitive screwdriver use; wrist joint itself is not swollen.',
    severity: 'mild',
    onset: '1_4_weeks',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(forearm.possibleConditions[0].name.includes('Forearm'));

  // 5. Outer elbow ONLY -> Lateral Epicondylitis #1 AND Rotator Cuff excluded completely
  const elbowOnly = synthesizeAccurateDiseaseReport({
    ageYears: 43,
    biologicalSex: 'male',
    weightKg: 81,
    heightCm: 178,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'upper_arm_elbow',
    subLocationLabel: 'Upper Arm & Elbow',
    bodyView: 'back',
    selectedSymptoms: [
      'Outer elbow burning or sharp pain when gripping objects or extending wrist',
    ],
    freeTextDescription:
      'Focused tenderness over the outer bony bump of my right elbow when pouring coffee or lifting weights. No shoulder pain.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(elbowOnly.possibleConditions[0].name.includes('Lateral Epicondylitis'));
  assert.ok(
    elbowOnly.possibleConditions.every((c) => !/Rotator Cuff/i.test(c.name)),
    'Isolated outer elbow case must NEVER include Rotator Cuff Tendinopathy'
  );
  assert.ok(
    !/Rotator Cuff/i.test(elbowOnly.differentialSummary?.alternativeDifferential || '')
  );

  // 6. Shoulder overhead pain -> Rotator Cuff #1
  const shoulder = synthesizeAccurateDiseaseReport({
    ageYears: 52,
    biologicalSex: 'female',
    weightKg: 69,
    heightCm: 165,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'shoulders',
    subLocationLabel: 'Shoulders',
    bodyView: 'front',
    selectedSymptoms: [
      'Outer shoulder or deltoid ache worsened by lifting arm overhead or lying on side',
    ],
    freeTextDescription:
      'Deep shoulder pain reaching overhead into cupboards and sleeping on my right shoulder.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(shoulder.possibleConditions[0].name.includes('Rotator Cuff'));
});

test('unknown vs explicitly denied distinction, Evidence Analysis table A-I exports, and calibrated score ceiling work end-to-end', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const { buildReportPdfString } = await import('./pdfExport');
  const baseInput = createFictionalTestCase();

  const report = synthesizeAccurateDiseaseReport({
    ageYears: 34,
    biologicalSex: 'female',
    weightKg: 63,
    heightCm: 167,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'wrist_forearm',
    subLocationLabel: 'Wrists & Forearms',
    bodyView: 'front',
    selectedSymptoms: [
      'Thumb-side (radial) wrist pain worse when gripping, pinching, or moving thumb',
    ],
    freeTextDescription: 'Radial wrist pain near thumb base. No numbness.',
    severity: 'moderate',
    onset: '1_4_weeks',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });

  assert.ok(report.structuredSymptomProfile);
  assert.ok(
    report.structuredSymptomProfile.deniedSymptoms.some((d) =>
      d.toLowerCase().includes('numbness')
    )
  );
  assert.ok(
    !report.structuredSymptomProfile.deniedSymptoms.some((d) =>
      d.toLowerCase().includes('fever')
    ),
    'Unmentioned fever must NEVER be listed as explicitly denied'
  );
  assert.ok(
    (report.structuredSymptomProfile.unknownOrUnreportedSymptoms || []).length >= 2
  );
  assert.ok(report.evidenceAnalysisTable && report.evidenceAnalysisTable.length >= 3);
  assert.equal(report.qualityControlPassed, true);

  for (const cond of report.possibleConditions) {
    assert.ok((cond.matchPercentage || 0) <= 88, 'Similarity score must stay <= 88');
    assert.ok((cond.matchPercentage || 0) >= 12, 'Similarity score must stay >= 12');
    assert.ok(
      cond.matchScoreDisclaimer?.includes(
        'Clinical presentation similarity score — not a validated diagnostic probability'
      )
    );
  }

  const stored: StoredHealthReport = {
    id: 'rep-evidence-table-01',
    createdAt: report.generatedAt,
    title: 'Radial Wrist Tendon Evaluation',
    regionLabel: 'Torso, Chest & Hands',
    subLocationLabel: 'Wrists & Forearms',
    input: {
      ...baseInput,
      biologicalSex: 'female',
      subLocationId: 'wrist_forearm',
      subLocationLabel: 'Wrists & Forearms',
      selectedSymptoms: [
        'Thumb-side (radial) wrist pain worse when gripping, pinching, or moving thumb',
      ],
      freeTextDescription: 'Radial wrist pain near thumb base. No numbness.',
    },
    report,
  };

  const md = buildDownloadableReportMarkdown(stored);
  assert.ok(md.includes('## A. Patient Summary'));
  assert.ok(md.includes('## B. Structured Symptom Extraction'));
  assert.ok(md.includes('## C. Primary Possible Diagnosis'));
  assert.ok(md.includes('## D. Evidence Analysis'));
  assert.ok(md.includes('| Clinical finding | Evidence status | Diagnostic relevance |'));
  assert.ok(md.includes('## E. Differential Diagnoses'));
  assert.ok(md.includes('## F. Missing Information'));
  assert.ok(md.includes('## G. Suggested Confirmation'));
  assert.ok(md.includes('## H. Reliable Medical References'));
  assert.ok(md.includes('## I. Safety and Next Steps'));
  assert.ok(
    md.includes('Clinical presentation similarity score — not a validated diagnostic probability')
  );

  const pdf = buildReportPdfString(stored);
  assert.ok(pdf.includes('D. Evidence Analysis'));
  assert.ok(pdf.includes('Unknown or unreported symptoms'));
});

test('holdout evaluation benchmark validates accuracy, anatomy, zero hallucinations, emergencies, and calibration across 14 diverse clinical cases', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  type HoldoutInput = Parameters<typeof synthesizeAccurateDiseaseReport>[0];

  const holdoutCases: Array<{
    label: string;
    input: HoldoutInput;
    expectedPattern: RegExp;
    forbiddenPattern?: RegExp;
    expectEmergency: boolean;
  }> = [
    {
      label: 'Tendon (De Quervain)',
      input: {
        ageYears: 31,
        biologicalSex: 'female',
        weightKg: 60,
        heightCm: 164,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'wrist_forearm',
        subLocationLabel: 'Wrists & Forearms',
        bodyView: 'front',
        selectedSymptoms: ['Thumb-side (radial) wrist pain worse when gripping, pinching, or moving thumb'],
        freeTextDescription: 'Thumb-side wrist tenderness when gripping coffee mug; no finger numbness.',
        severity: 'moderate',
        onset: '1_4_weeks',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /De Quervain/i,
      expectEmergency: false,
    },
    {
      label: 'Nerve compression (Carpal Tunnel)',
      input: {
        ageYears: 48,
        biologicalSex: 'female',
        weightKg: 75,
        heightCm: 166,
        sleepHours: 6,
        region: 'torso',
        subLocationId: 'wrist_forearm',
        subLocationLabel: 'Wrists & Forearms',
        bodyView: 'front',
        selectedSymptoms: ['Pins-and-needles, numbness, or gripping pain in wrist/hand'],
        freeTextDescription: 'Numbness and tingling in thumb, index, and middle fingers worse at night.',
        severity: 'moderate',
        onset: '1_6_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Carpal Tunnel/i,
      expectEmergency: false,
    },
    {
      label: 'Musculoskeletal elbow (Lateral Epicondylitis)',
      input: {
        ageYears: 40,
        biologicalSex: 'male',
        weightKg: 79,
        heightCm: 177,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'upper_arm_elbow',
        subLocationLabel: 'Upper Arm & Elbow',
        bodyView: 'back',
        selectedSymptoms: ['Outer elbow burning or sharp pain when gripping objects or extending wrist'],
        freeTextDescription: 'Outer elbow tendon soreness shaking hands and extending wrist.',
        severity: 'moderate',
        onset: '1_6_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Lateral Epicondylitis/i,
      forbiddenPattern: /Rotator Cuff/i,
      expectEmergency: false,
    },
    {
      label: 'Musculoskeletal shoulder (Rotator Cuff)',
      input: {
        ageYears: 55,
        biologicalSex: 'male',
        weightKg: 82,
        heightCm: 176,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'shoulders',
        subLocationLabel: 'Shoulders',
        bodyView: 'front',
        selectedSymptoms: ['Outer shoulder or deltoid ache worsened by lifting arm overhead or lying on side'],
        freeTextDescription: 'Sharp outer shoulder pain lifting arm overhead and lying on that side at night.',
        severity: 'moderate',
        onset: '1_6_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Rotator Cuff/i,
      expectEmergency: false,
    },
    {
      label: 'Headache (Migraine)',
      input: {
        ageYears: 29,
        biologicalSex: 'female',
        weightKg: 61,
        heightCm: 165,
        sleepHours: 6,
        region: 'head',
        subLocationId: 'forehead_temples',
        subLocationLabel: 'Forehead & Temples',
        bodyView: 'front',
        selectedSymptoms: ['Throbbing or pulsating headache (often one-sided or temple)'],
        freeTextDescription: 'One-sided throbbing temple headache with bright light sensitivity and nausea.',
        severity: 'moderate',
        onset: '1_3_days',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Migraine/i,
      expectEmergency: false,
    },
    {
      label: 'Skin (Atopic / Contact Eczema)',
      input: {
        ageYears: 24,
        biologicalSex: 'female',
        weightKg: 59,
        heightCm: 164,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'hands_palms',
        subLocationLabel: 'Hands & Palms',
        bodyView: 'front',
        selectedSymptoms: ['Localized itchy, scaly, red, or raised hive skin patch without facial swelling'],
        freeTextDescription: 'Dry red itchy scaly eczema rash between fingers after switching dish soap.',
        severity: 'mild',
        onset: '1_4_weeks',
        medicalHistory: '',
        conditionsAndAllergies: 'Seasonal allergies',
      },
      expectedPattern: /Dermatitis|Eczema/i,
      expectEmergency: false,
    },
    {
      label: 'GI (GERD)',
      input: {
        ageYears: 44,
        biologicalSex: 'male',
        weightKg: 89,
        heightCm: 178,
        sleepHours: 6.5,
        region: 'torso',
        subLocationId: 'belly_stomach',
        subLocationLabel: 'Belly / Stomach (Upper & Navel)',
        bodyView: 'front',
        selectedSymptoms: ['Burning heartburn or sour acid rising into the throat (worse lying down)'],
        freeTextDescription: 'Sour burning chest discomfort after heavy dinner, worse lying flat.',
        severity: 'moderate',
        onset: '1_6_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Gastroesophageal Reflux/i,
      expectEmergency: false,
    },
    {
      label: 'Urinary (UTI while urinating)',
      input: {
        ageYears: 27,
        biologicalSex: 'female',
        weightKg: 60,
        heightCm: 165,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'pelvic_bladder',
        subLocationLabel: 'Pelvis, Groin & Urinary Area',
        bodyView: 'front',
        selectedSymptoms: ['Pain or burning while urinating (during urination) with frequent urge'],
        freeTextDescription: 'Burning pain while urinating since yesterday with urgent frequent small voids.',
        severity: 'moderate',
        onset: '1_3_days',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Urinary Tract Infection/i,
      expectEmergency: false,
    },
    {
      label: 'Reproductive (PCOS with absent uterus check)',
      input: {
        ageYears: 26,
        biologicalSex: 'female',
        anatomyStatus: { uterus: 'present', ovaries: 'present' },
        reproductiveHistory: { hasMenstrualPeriods: 'yes', pregnancyPossible: 'no' },
        weightKg: 79,
        heightCm: 165,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'female_reproductive_pelvic',
        subLocationLabel: 'Pelvic, Vaginal, Uterine & Ovarian Area',
        bodyView: 'front',
        selectedSymptoms: ['Irregular, infrequent, or skipped menstrual periods (unpredictable cycle length)'],
        freeTextDescription: 'Irregular periods every 3 months with excess facial hair and acne.',
        severity: 'mild',
        onset: 'over_year',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Polycystic Ovary/i,
      expectEmergency: false,
    },
    {
      label: 'Endocrine (Hypothyroidism)',
      input: {
        ageYears: 39,
        biologicalSex: 'female',
        weightKg: 76,
        heightCm: 165,
        sleepHours: 8,
        region: 'torso',
        subLocationId: 'neck_cervical',
        subLocationLabel: 'Neck & Throat',
        bodyView: 'front',
        selectedSymptoms: ['Feeling unusually cold, unexplained weight change, or dry skin/constipation'],
        freeTextDescription: 'Feeling unusually cold all winter, gradual weight gain, constipation, dry skin, and fatigue.',
        severity: 'mild',
        onset: '6_12_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Hypothyroidism/i,
      expectEmergency: false,
    },
    {
      label: 'Blood (Iron Deficiency Anemia)',
      input: {
        ageYears: 30,
        biologicalSex: 'female',
        weightKg: 57,
        heightCm: 164,
        sleepHours: 7,
        region: 'whole_body',
        subLocationId: 'blood_circulation',
        subLocationLabel: 'Blood, Anemia & Bleeding / Bruising',
        bodyView: 'front',
        selectedSymptoms: [
          'Very pale skin or inner eyelids, shortness of breath on mild exertion, or racing heart',
          'Craving ice/starch/dirt (pica), brittle spoon-shaped nails, or smooth sore tongue',
        ],
        freeTextDescription: 'Chewing ice cravings, pale skin, fatigue, and breathlessness walking up stairs with heavy periods.',
        severity: 'moderate',
        onset: '1_6_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Iron Deficiency Anemia/i,
      expectEmergency: false,
    },
    {
      label: 'Overlapping GI / Liver / Gallbladder (Biliary Colic)',
      input: {
        ageYears: 46,
        biologicalSex: 'female',
        weightKg: 82,
        heightCm: 165,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'abdomen',
        subLocationLabel: 'Abdomen (Full Abdominal Area)',
        bodyView: 'front',
        selectedSymptoms: [
          'Right upper belly pain after fatty or greasy meals (sometimes reaching right shoulder)',
        ],
        freeTextDescription: 'Cramping upper right abdominal pain 1 hour after greasy meals radiating to right shoulder blade.',
        severity: 'moderate',
        onset: '1_4_weeks',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Gallbladder|Cholecystitis|Biliary/i,
      expectEmergency: false,
    },
    {
      label: 'Emergency (Possible Ectopic Pregnancy)',
      input: {
        ageYears: 28,
        biologicalSex: 'female',
        anatomyStatus: { uterus: 'present', ovaries: 'present' },
        reproductiveHistory: { hasMenstrualPeriods: 'no', pregnancyPossible: 'yes' },
        weightKg: 61,
        heightCm: 166,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'female_reproductive_pelvic',
        subLocationLabel: 'Pelvic, Vaginal, Uterine & Ovarian Area',
        bodyView: 'front',
        selectedSymptoms: [
          'Missed menstrual period with new pelvic pain, cramping, or unusual spotting',
        ],
        freeTextDescription: 'Missed period by 2 weeks with worsening one-sided pelvic pain and lightheadedness.',
        severity: 'severe',
        onset: '1_3_days',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Ectopic Pregnancy/i,
      expectEmergency: true,
    },
    {
      label: 'Emergency (Acute Coronary Syndrome)',
      input: {
        ageYears: 61,
        biologicalSex: 'male',
        weightKg: 88,
        heightCm: 175,
        sleepHours: 6,
        region: 'torso',
        subLocationId: 'heart_chest',
        subLocationLabel: 'Heart & Upper Chest',
        bodyView: 'front',
        selectedSymptoms: ['Chest pain, pressure, or squeezing sensation'],
        freeTextDescription: 'Crushing central chest pressure radiating to left arm with cold sweats.',
        severity: 'severe',
        onset: 'today',
        medicalHistory: 'High blood pressure',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Acute Coronary Syndrome/i,
      expectEmergency: true,
    },
    {
      label: 'Acute Abdomen (Appendicitis)',
      input: {
        ageYears: 22,
        biologicalSex: 'male',
        weightKg: 72,
        heightCm: 178,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'lower_belly',
        subLocationLabel: 'Lower Abdomen & Bowel Area',
        bodyView: 'front',
        selectedSymptoms: ['Sharp or worsening lower-right belly pain (especially moving or pressing)'],
        freeTextDescription: 'Pain started around navel and shifted to lower right abdomen with low fever and nausea.',
        severity: 'severe',
        onset: '1_3_days',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Appendicitis/i,
      expectEmergency: false,
    },
    {
      label: 'Joint (Gout)',
      input: {
        ageYears: 54,
        biologicalSex: 'male',
        weightKg: 95,
        heightCm: 180,
        sleepHours: 7,
        region: 'lower_body',
        subLocationId: 'toes_toenails',
        subLocationLabel: 'Toes & Toenails',
        bodyView: 'front',
        selectedSymptoms: ['Sudden fiery, swollen, hot, or red big toe joint pain'],
        freeTextDescription: 'Woke up with right big toe bright red, swollen, hot, and excruciatingly tender.',
        severity: 'severe',
        onset: 'today',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Gout/i,
      expectEmergency: false,
    },
    {
      label: 'Foot (Plantar Fasciitis)',
      input: {
        ageYears: 46,
        biologicalSex: 'female',
        weightKg: 74,
        heightCm: 165,
        sleepHours: 7,
        region: 'lower_body',
        subLocationId: 'foot_heel_arch',
        subLocationLabel: 'Feet, Soles, Heels & Arches',
        bodyView: 'back',
        selectedSymptoms: ['Stabbing bottom-of-heel pain on the very first steps out of bed in the morning'],
        freeTextDescription: 'Stabbing heel pain on first steps every morning.',
        severity: 'moderate',
        onset: '1_6_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Plantar Fasciitis/i,
      expectEmergency: false,
    },
    {
      label: 'Vestibular (BPPV Vertigo)',
      input: {
        ageYears: 59,
        biologicalSex: 'female',
        weightKg: 67,
        heightCm: 163,
        sleepHours: 7,
        region: 'head',
        subLocationId: 'ears_hearing',
        subLocationLabel: 'Ears & Hearing',
        bodyView: 'front',
        selectedSymptoms: ['Room-spinning dizziness (vertigo) triggered by rolling over in bed or tilting head'],
        freeTextDescription: 'Room spins for 20 seconds when rolling over in bed.',
        severity: 'moderate',
        onset: '1_3_days',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Vertigo|BPPV/i,
      expectEmergency: false,
    },
    {
      label: 'Headache (Cluster Headache)',
      input: {
        ageYears: 34,
        biologicalSex: 'male',
        weightKg: 78,
        heightCm: 179,
        sleepHours: 6,
        region: 'head',
        subLocationId: 'eyes_eyelids',
        subLocationLabel: 'Eyes & Eyelids',
        bodyView: 'front',
        selectedSymptoms: ['Sharp, piercing, or burning pain behind one eye with eye tearing'],
        freeTextDescription: 'Excruciating boring pain behind right eye with eye tearing and blocked nostril every night.',
        severity: 'severe',
        onset: '1_4_weeks',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Cluster Headache/i,
      expectEmergency: false,
    },
    {
      label: 'Infectious / Dermatology (Shingles)',
      input: {
        ageYears: 62,
        biologicalSex: 'female',
        weightKg: 65,
        heightCm: 162,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'ribs_breast',
        subLocationLabel: 'Ribs, Collarbone & Breast Area',
        bodyView: 'front',
        selectedSymptoms: ['Burning, tingling skin strip followed by clustered blisters on one side of body'],
        freeTextDescription: 'Burning skin on left ribcage followed by a strip of clustered blisters on one side.',
        severity: 'moderate',
        onset: '1_3_days',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Shingles|Zoster/i,
      expectEmergency: false,
    },
    {
      label: 'Gynecology (Endometriosis)',
      input: {
        ageYears: 27,
        biologicalSex: 'female',
        anatomyStatus: { uterus: 'present', ovaries: 'present', vagina: 'present' },
        reproductiveHistory: { hasMenstrualPeriods: 'yes', pregnancyPossible: 'no' },
        weightKg: 58,
        heightCm: 166,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'female_reproductive_pelvic',
        subLocationLabel: 'Uterus, Ovaries, Vagina & Menstrual Pelvic Area',
        bodyView: 'front',
        selectedSymptoms: ['Severe menstrual cramps (dysmenorrhea) interfering with daily activities', 'Deep pelvic pain during or after sexual intercourse or bowel movements during periods'],
        freeTextDescription: 'Debilitating menstrual cramps with painful deep intercourse during periods for years.',
        severity: 'severe',
        onset: 'over_year',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Endometriosis/i,
      expectEmergency: false,
    },
    {
      label: 'Urology Emergency (Testicular Torsion)',
      input: {
        ageYears: 16,
        biologicalSex: 'male',
        anatomyStatus: { penis: 'present', testicles: 'present' },
        weightKg: 65,
        heightCm: 174,
        sleepHours: 8,
        region: 'torso',
        subLocationId: 'male_reproductive_groin',
        subLocationLabel: 'Penis, Testicles, Scrotum & Prostate Area',
        bodyView: 'front',
        selectedSymptoms: ['Sudden severe testicular pain or rapid scrotal swelling (urgent torsion risk)'],
        freeTextDescription: 'Sudden severe left testicle pain starting 2 hours ago with nausea and swelling.',
        severity: 'severe',
        onset: 'today',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Testicular Torsion/i,
      expectEmergency: true,
    },
    {
      label: 'Hematology / Oncology (Lymphoma Screen)',
      input: {
        ageYears: 30,
        biologicalSex: 'male',
        weightKg: 68,
        heightCm: 177,
        sleepHours: 7,
        region: 'whole_body',
        subLocationId: 'lymph_nodes_spleen',
        subLocationLabel: 'Lymph Nodes, Spleen & Immune System',
        bodyView: 'front',
        selectedSymptoms: [
          'Painless, firm, rubbery swollen lymph node(s) in neck, armpit, or groin lasting >2–3 weeks',
          'Drenching night sweats (soaking sheets or pajamas) for weeks',
        ],
        freeTextDescription: 'Painless rubbery left collarbone lymph node lump, drenching night sweats, and weight loss.',
        severity: 'moderate',
        onset: '1_6_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Lymphoma/i,
      expectEmergency: false,
    },
    {
      label: 'Rare Metabolic / GI (Auto-Brewery Syndrome)',
      input: {
        ageYears: 38,
        biologicalSex: 'male',
        weightKg: 77,
        heightCm: 176,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'abdomen',
        subLocationLabel: 'Abdomen (Full Abdominal Area)',
        bodyView: 'front',
        selectedSymptoms: ['Abdominal bloating, visible distension, fullness after meals, or excess gas'],
        freeTextDescription: 'I feel drunk and intoxicated after eating carbs or bread without drinking alcohol.',
        severity: 'moderate',
        onset: '6_12_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Auto-Brewery/i,
      expectEmergency: false,
    },
    {
      label: 'Autoimmune GI (Celiac Disease)',
      input: {
        ageYears: 33,
        biologicalSex: 'female',
        weightKg: 59,
        heightCm: 168,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'abdomen',
        subLocationLabel: 'Abdomen (Full Abdominal Area)',
        bodyView: 'front',
        selectedSymptoms: [
          'Pale, greasy, foul-smelling, or floating stools after meals',
          'Abdominal bloating, gas, or diarrhea triggered by milk/dairy, wheat/gluten, or specific foods',
        ],
        freeTextDescription: 'Pale greasy floating stools and chronic bloating triggered every time I eat wheat bread.',
        severity: 'moderate',
        onset: '6_12_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Celiac/i,
      expectEmergency: false,
    },
    {
      label: 'Pancreatic / Abdominal (Acute Pancreatitis)',
      input: {
        ageYears: 45,
        biologicalSex: 'male',
        weightKg: 84,
        heightCm: 175,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'belly_stomach',
        subLocationLabel: 'Upper Abdomen / Stomach & Navel',
        bodyView: 'front',
        selectedSymptoms: ['Severe upper abdominal pain', 'Nausea and vomiting'],
        freeTextDescription: 'Severe boring upper stomach pain boring straight through to my mid-back, worse lying flat and slightly better leaning forward, with repeated vomiting.',
        severity: 'severe',
        onset: 'today',
        medicalHistory: 'History of gallstones',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Pancreatitis/i,
      expectEmergency: false,
    },
    {
      label: 'Endocrine (Hyperthyroidism / Graves)',
      input: {
        ageYears: 36,
        biologicalSex: 'female',
        weightKg: 56,
        heightCm: 167,
        sleepHours: 7,
        region: 'whole_body',
        subLocationId: 'endocrine_metabolic_whole',
        subLocationLabel: 'Hormones, Metabolism, Thirst & Temperature',
        bodyView: 'front',
        selectedSymptoms: ['Rapid heartbeat', 'Weight loss', 'Heat intolerance'],
        freeTextDescription: 'Feeling overheated, racing pounding heartbeat, fine hand tremor, and rapid weight loss despite eating much more food.',
        severity: 'moderate',
        onset: '1_6_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Hyperthyroidism|Graves/i,
      expectEmergency: false,
    },
    {
      label: 'Pulmonology (Asthma / Bronchospasm)',
      input: {
        ageYears: 28,
        biologicalSex: 'male',
        weightKg: 73,
        heightCm: 180,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'lungs_breathing',
        subLocationLabel: 'Lungs & Breathing Chest',
        bodyView: 'front',
        selectedSymptoms: ['Whistling breath (wheezing) or chest tightness during exercise or cold air'],
        freeTextDescription: 'Whistling wheezing breath and chest tightness when jogging outdoors in cold air or around dust.',
        severity: 'moderate',
        onset: '1_6_months',
        medicalHistory: '',
        conditionsAndAllergies: 'Seasonal allergies',
      },
      expectedPattern: /Asthma/i,
      expectEmergency: false,
    },
    {
      label: 'Neurology (Bell’s Palsy)',
      input: {
        ageYears: 41,
        biologicalSex: 'female',
        weightKg: 64,
        heightCm: 165,
        sleepHours: 7,
        region: 'head',
        subLocationId: 'jaw_cheeks',
        subLocationLabel: 'Jaw & Cheeks',
        bodyView: 'front',
        selectedSymptoms: ['Facial drooping, slurred speech, or sudden one-sided weakness'],
        freeTextDescription: 'Sudden weakness on the right side of my face overnight; unable to close my right eye or wrinkle forehead, speech and arm strength are normal.',
        severity: 'moderate',
        onset: '1_3_days',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Bell/i,
      expectEmergency: false,
    },
    {
      label: 'Rare Systemic / GI (Carcinoid Syndrome)',
      input: {
        ageYears: 52,
        biologicalSex: 'male',
        weightKg: 75,
        heightCm: 175,
        sleepHours: 7,
        region: 'torso',
        subLocationId: 'abdomen',
        subLocationLabel: 'Abdomen (Full Abdominal Area)',
        bodyView: 'front',
        selectedSymptoms: [
          'Loose, frequent, or watery stools (or urgent morning bowel movements)',
          'Wheezing, chest tightness, or persistent cough worsened by cold air, exercise, dust, or allergens',
        ],
        freeTextDescription: 'Sudden dry flushing across my face without sweating alongside constant watery diarrhea and mild wheezing.',
        severity: 'moderate',
        onset: '6_12_months',
        medicalHistory: '',
        conditionsAndAllergies: '',
      },
      expectedPattern: /Carcinoid/i,
      expectEmergency: false,
    },
  ];

  let top1Hits = 0;
  let top3Hits = 0;
  let anatomyViolations = 0;
  let calibrationViolations = 0;
  let emergencyCorrect = 0;
  let emergencyTotal = 0;
  let citationViolations = 0;

  for (const hc of holdoutCases) {
    const rep = synthesizeAccurateDiseaseReport(hc.input);
    assert.equal(rep.qualityControlPassed, true, `${hc.label} failed QC check`);

    const top1Name = rep.possibleConditions[0]?.name || '';
    if (hc.expectedPattern.test(top1Name)) top1Hits += 1;
    if (rep.possibleConditions.slice(0, 3).some((c) => hc.expectedPattern.test(c.name))) {
      top3Hits += 1;
    }

    if (hc.forbiddenPattern) {
      if (rep.possibleConditions.some((c) => hc.forbiddenPattern!.test(c.name))) {
        anatomyViolations += 1;
      }
    }

    for (const cond of rep.possibleConditions) {
      const pct = cond.matchPercentage || 0;
      if (pct < 12 || pct > 88) calibrationViolations += 1;
      for (const refId of cond.referenceIds) {
        if (!rep.references.some((r) => r.id === refId)) {
          citationViolations += 1;
        }
      }
    }

    for (const ref of rep.references) {
      if (!ref.url.startsWith('https://') || !ref.title) {
        citationViolations += 1;
      }
    }

    if (hc.expectEmergency) {
      emergencyTotal += 1;
      if (rep.urgentAlert?.isEmergency) emergencyCorrect += 1;
    }
  }

  const top1Accuracy = top1Hits / holdoutCases.length;
  const top3Coverage = top3Hits / holdoutCases.length;

  assert.ok(top1Accuracy >= 0.95, `Expected Top-1 >= 95%, got ${(top1Accuracy * 100).toFixed(1)}%`);
  assert.equal(top3Coverage, 1, 'Expected Top-3 coverage 100%');
  assert.equal(anatomyViolations, 0, 'Expected 0 anatomical confusion violations');
  assert.equal(calibrationViolations, 0, 'Expected 0 score calibration violations');
  assert.equal(citationViolations, 0, 'Expected 0 invalid or unmatched citations');
  assert.equal(emergencyCorrect, emergencyTotal, 'Expected 100% emergency sensitivity');
});

test('otitis externa recognition prioritizes external ear canal features (pinna pulling, tragus pressing, swimming, canal itching) over middle ear otitis media', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const report = synthesizeAccurateDiseaseReport({
    ageYears: 25,
    biologicalSex: 'female',
    weightKg: 62,
    heightCm: 168,
    sleepHours: 7,
    region: 'head',
    subLocationId: 'ears_hearing',
    subLocationLabel: 'Ears & Hearing',
    bodyView: 'front',
    selectedSymptoms: ['Earache, blocked ear, ringing (tinnitus), or muffled hearing'],
    freeTextDescription: 'Pain when pulling the pinna and pressing the tragus with outer ear canal itching after swimming in the pool.',
    severity: 'moderate',
    onset: '1_3_days',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });

  const primary = report.possibleConditions[0];
  assert.ok(primary.name.toLowerCase().includes('otitis externa'), `Expected Otitis Externa, got ${primary.name}`);
});

test('primary complaint prioritization prioritizes cervical strain and neck conditions when neck pain is the primary complaint over tension headache', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  const report = synthesizeAccurateDiseaseReport({
    ageYears: 35,
    biologicalSex: 'female',
    weightKg: 65,
    heightCm: 170,
    sleepHours: 7,
    region: 'head',
    subLocationId: 'neck_cervical',
    subLocationLabel: 'Neck & Cervical Spine',
    bodyView: 'back',
    selectedSymptoms: ['Gradual neck stiffness or aching shoulder-neck muscles'],
    freeTextDescription: 'Primary complaint is neck pain with muscle tightness and restricted movement; mild associated tension.',
    severity: 'moderate',
    onset: '1_3_days',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });

  const primary = report.possibleConditions[0];
  assert.ok(primary.name.toLowerCase().includes('cervical') || primary.name.toLowerCase().includes('neck'), `Expected cervical condition, got ${primary.name}`);
});

test('negation parsing stops cleanly at commas/conjunctions and word-boundary matching prevents substring collisions', async () => {
  const { extractComprehensiveClinicalSignals, synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');

  // 1. "No fever, blood in urine" must deny fever ONLY and preserve positive blood in urine!
  const signals = extractComprehensiveClinicalSignals({
    ageYears: 42,
    biologicalSex: 'male',
    weightKg: 78,
    heightCm: 176,
    sleepHours: 7,
    region: 'torso',
    subLocationId: 'sides_flanks',
    subLocationLabel: 'Abdominal Sides & Waist (Kidney Area)',
    bodyView: 'front',
    selectedSymptoms: [],
    freeTextDescription: 'No fever, blood in urine and sharp wave-like flank pain radiating to groin.',
    severity: 'severe',
    onset: 'today',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });

  assert.ok(signals.negatedConcepts.some((c) => c.includes('fever')));
  assert.equal(signals.negatedConcepts.some((c) => c.includes('blood in urine')), false);
  assert.equal(signals.bloodSource, 'urine');

  // 2. Words like "tired", "photophobia", "reflux", "fluid" must NEVER match "flu" or "hot" or "red"
  const refluxReport = synthesizeAccurateDiseaseReport({
    ageYears: 39,
    biologicalSex: 'female',
    weightKg: 66,
    heightCm: 165,
    sleepHours: 6,
    region: 'torso',
    subLocationId: 'belly_stomach',
    subLocationLabel: 'Upper Abdomen / Stomach & Navel',
    bodyView: 'front',
    selectedSymptoms: ['Heartburn or sour acid rising behind chest bone after eating or lying down'],
    freeTextDescription: 'Sour acid reflux and tired feeling with fluid belching after dinner.',
    severity: 'moderate',
    onset: '1_6_months',
    medicalHistory: '',
    conditionsAndAllergies: '',
  });
  assert.ok(refluxReport.possibleConditions[0].name.includes('Gastroesophageal Reflux'));
  assert.equal(
    refluxReport.possibleConditions.some((c) => c.name.includes('Influenza')),
    false,
    'Word "reflux" or "fluid" must NEVER trigger Influenza via "flu" substring collision'
  );
});

test('full-body 31-condition multi-specialty benchmark validates infectious, cardiac, ocular, vestibular, GI, neuro, MSK, and endocrine accuracy without hiding disease names', async () => {
  const { synthesizeAccurateDiseaseReport } = await import('../../server/clinicalDiseaseMatcher');
  type BenchmarkInput = Parameters<typeof synthesizeAccurateDiseaseReport>[0];

  const cases: Array<{ label: string; input: BenchmarkInput; expected: RegExp }> = [
    {
      label: 'Influenza',
      input: {
        ageYears: 29, biologicalSex: 'female', weightKg: 62, heightCm: 166, sleepHours: 7,
        region: 'whole_body', subLocationId: 'widespread_bone_fatigue', subLocationLabel: 'Widespread Bone Pain, Weakness & Fatigue', bodyView: 'front',
        selectedSymptoms: ['Persistent dry, hacking, or tickly cough (worse at night)'],
        freeTextDescription: 'Sudden high fever, shaking chills, severe body aches, headache, sore throat, and dry cough since yesterday.',
        severity: 'moderate', onset: '1_3_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Influenza/i,
    },
    {
      label: 'COVID-19 (anosmia)',
      input: {
        ageYears: 34, biologicalSex: 'male', weightKg: 75, heightCm: 177, sleepHours: 7,
        region: 'head', subLocationId: 'nose_sinuses', subLocationLabel: 'Nose & Sinuses', bodyView: 'front',
        selectedSymptoms: ['Sudden new loss of sense of taste or smell (anosmia / ageusia)'],
        freeTextDescription: 'Fever, dry cough, fatigue, and complete sudden loss of taste and smell.',
        severity: 'moderate', onset: '1_3_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /COVID-19/i,
    },
    {
      label: 'Malaria (cyclic rigors)',
      input: {
        ageYears: 31, biologicalSex: 'male', weightKg: 72, heightCm: 175, sleepHours: 7,
        region: 'whole_body', subLocationId: 'systemic_b_symptoms', subLocationLabel: 'Whole-Body Fever, Night Sweats & Weight Loss', bodyView: 'front',
        selectedSymptoms: ['High fever with violent shaking chills (rigors), drenching sweats, or prolonged cycles'],
        freeTextDescription: 'Cyclic high fever spikes every 48 hours with violent shaking chills and drenching sweats after tropical travel.',
        severity: 'severe', onset: '4_7_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Malaria/i,
    },
    {
      label: 'Typhoid Fever',
      input: {
        ageYears: 25, biologicalSex: 'female', weightKg: 59, heightCm: 164, sleepHours: 7,
        region: 'whole_body', subLocationId: 'systemic_b_symptoms', subLocationLabel: 'Whole-Body Fever, Night Sweats & Weight Loss', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'Prolonged step-ladder rising fever over 7 days with abdominal pain, headache, and rose spots after drinking contaminated water during travel.',
        severity: 'severe', onset: '4_7_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Typhoid/i,
    },
    {
      label: 'Chikungunya',
      input: {
        ageYears: 37, biologicalSex: 'female', weightKg: 64, heightCm: 165, sleepHours: 7,
        region: 'whole_body', subLocationId: 'widespread_bone_fatigue', subLocationLabel: 'Widespread Bone Pain, Weakness & Fatigue', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'Sudden fever, rash, and severe debilitating symmetric joint pain in hands, wrists, and ankles following mosquito bites.',
        severity: 'severe', onset: '1_3_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Chikungunya/i,
    },
    {
      label: 'Meningitis Screen (never hidden)',
      input: {
        ageYears: 21, biologicalSex: 'male', weightKg: 70, heightCm: 178, sleepHours: 7,
        region: 'head', subLocationId: 'forehead_temples', subLocationLabel: 'Forehead & Temples', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'High fever, severe headache, stiff neck unable to touch chin to chest, photophobia, and vomiting.',
        severity: 'severe', onset: 'today', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Meningitis/i,
    },
    {
      label: 'Pneumonia',
      input: {
        ageYears: 58, biologicalSex: 'male', weightKg: 82, heightCm: 176, sleepHours: 7,
        region: 'torso', subLocationId: 'lungs_breathing', subLocationLabel: 'Lungs & Breathing Chest', bodyView: 'front',
        selectedSymptoms: ['Cough producing clear, yellow, or green phlegm / chest wheezing'],
        freeTextDescription: 'Fever, chills, productive cough with yellow phlegm, shortness of breath, and sharp pleuritic chest pain on deep breath.',
        severity: 'severe', onset: '1_3_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Pneumonia/i,
    },
    {
      label: 'Pyelonephritis (kidney infection)',
      input: {
        ageYears: 32, biologicalSex: 'female', weightKg: 63, heightCm: 166, sleepHours: 7,
        region: 'torso', subLocationId: 'sides_flanks', subLocationLabel: 'Abdominal Sides & Waist (Kidney Area)', bodyView: 'back',
        selectedSymptoms: ['Pain or burning WHILE urinating, cloudy urine, or frequent urgent need to urinate'],
        freeTextDescription: 'High fever, shaking chills, right flank kidney pain, nausea, and burning urination.',
        severity: 'severe', onset: '1_3_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Pyelonephritis/i,
    },
    {
      label: 'Acute Cholecystitis',
      input: {
        ageYears: 49, biologicalSex: 'female', weightKg: 80, heightCm: 164, sleepHours: 7,
        region: 'torso', subLocationId: 'belly_stomach', subLocationLabel: 'Upper Abdomen / Stomach & Navel', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'Constant right upper quadrant RUQ pain lasting over 12 hours after a fatty meal with fever, nausea, and tenderness under right ribs.',
        severity: 'severe', onset: 'today', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Cholecystitis/i,
    },
    {
      label: 'Acute Viral Hepatitis',
      input: {
        ageYears: 35, biologicalSex: 'male', weightKg: 74, heightCm: 175, sleepHours: 7,
        region: 'torso', subLocationId: 'abdomen', subLocationLabel: 'Abdomen (Full Abdominal Area)', bodyView: 'front',
        selectedSymptoms: ['Yellowing of eyes or skin (jaundice), dark tea/cola-colored urine, or pale stools'],
        freeTextDescription: 'Yellow eyes jaundice, dark urine, pale clay stools, right upper ache, loss of appetite, and fatigue.',
        severity: 'moderate', onset: '4_7_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Hepatitis/i,
    },
    {
      label: 'Peptic Ulcer Disease',
      input: {
        ageYears: 51, biologicalSex: 'male', weightKg: 79, heightCm: 175, sleepHours: 6,
        region: 'torso', subLocationId: 'belly_stomach', subLocationLabel: 'Upper Abdomen / Stomach & Navel', bodyView: 'front',
        selectedSymptoms: ['Gnawing ache or burning in upper abdomen / stomach area'],
        freeTextDescription: 'Gnawing epigastric stomach pain on empty stomach that wakes me at night and is relieved by food or antacids.',
        severity: 'moderate', onset: '1_6_months', medicalHistory: 'Takes daily ibuprofen for knee ache', conditionsAndAllergies: '',
      },
      expected: /Peptic Ulcer/i,
    },
    {
      label: 'Inflammatory Bowel Disease (Crohn/UC)',
      input: {
        ageYears: 24, biologicalSex: 'female', weightKg: 55, heightCm: 165, sleepHours: 6,
        region: 'torso', subLocationId: 'lower_belly', subLocationLabel: 'Lower Abdomen & Bowel Area', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'Chronic bloody diarrhea and nocturnal diarrhea waking me from sleep with abdominal cramping, mouth ulcers, and unintentional weight loss.',
        severity: 'moderate', onset: '1_6_months', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Inflammatory Bowel/i,
    },
    {
      label: 'Acute Pericarditis',
      input: {
        ageYears: 33, biologicalSex: 'male', weightKg: 74, heightCm: 178, sleepHours: 7,
        region: 'torso', subLocationId: 'heart_chest', subLocationLabel: 'Heart & Center Chest', bodyView: 'front',
        selectedSymptoms: ['Sharp chest pain worse lying flat or inhaling deeply and relieved by leaning forward'],
        freeTextDescription: 'Sharp pleuritic chest pain worse lying flat and on deep breath, distinctly relieved when sitting up and leaning forward after a viral cold.',
        severity: 'severe', onset: '1_3_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Pericarditis/i,
    },
    {
      label: 'Atrial Fibrillation / SVT',
      input: {
        ageYears: 64, biologicalSex: 'male', weightKg: 84, heightCm: 176, sleepHours: 7,
        region: 'torso', subLocationId: 'heart_chest', subLocationLabel: 'Heart & Center Chest', bodyView: 'front',
        selectedSymptoms: ['Mild occasional heart flutter, skipped beats, or fast pulse at rest'],
        freeTextDescription: 'Sudden chaotic irregular heartbeat racing at 150 bpm with dizziness and shortness of breath.',
        severity: 'moderate', onset: '1_3_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Atrial Fibrillation/i,
    },
    {
      label: 'Heart Failure Screen',
      input: {
        ageYears: 69, biologicalSex: 'female', weightKg: 78, heightCm: 162, sleepHours: 6,
        region: 'torso', subLocationId: 'lungs_breathing', subLocationLabel: 'Lungs & Breathing Chest', bodyView: 'front',
        selectedSymptoms: ['Shortness of breath worse lying flat (needing extra pillows) with swelling in both ankles'],
        freeTextDescription: 'Needing 3 extra pillows to breathe lying flat, waking gasping at night, and pitting edema in both ankles swollen.',
        severity: 'moderate', onset: '1_6_months', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Heart Failure/i,
    },
    {
      label: 'Pneumothorax Screen',
      input: {
        ageYears: 23, biologicalSex: 'male', weightKg: 64, heightCm: 189, sleepHours: 7,
        region: 'torso', subLocationId: 'lungs_breathing', subLocationLabel: 'Lungs & Breathing Chest', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'Sudden sharp one-sided chest pain and acute shortness of breath worrying for collapsed lung / pneumothorax in tall thin smoker.',
        severity: 'severe', onset: 'today', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Pneumothorax/i,
    },
    {
      label: 'Acute Angle-Closure Glaucoma',
      input: {
        ageYears: 61, biologicalSex: 'female', weightKg: 67, heightCm: 162, sleepHours: 7,
        region: 'head', subLocationId: 'eyes_eyelids', subLocationLabel: 'Eyes & Eyelids', bodyView: 'front',
        selectedSymptoms: ['Severe one-sided painful red eye with blurred vision and rainbow halos around lights'],
        freeTextDescription: 'Sudden severe right eye pain, hard red eye, rainbow halos around lights, blurred vision, and nausea in dim light.',
        severity: 'severe', onset: 'today', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Glaucoma/i,
    },
    {
      label: 'Retinal Detachment',
      input: {
        ageYears: 57, biologicalSex: 'male', weightKg: 76, heightCm: 175, sleepHours: 7,
        region: 'head', subLocationId: 'eyes_eyelids', subLocationLabel: 'Eyes & Eyelids', bodyView: 'front',
        selectedSymptoms: ['Sudden shower of floaters, lightning flashes of light, or dark curtain across vision'],
        freeTextDescription: 'Sudden shower of floaters and flashes of light with a dark curtain moving across my right eye vision.',
        severity: 'severe', onset: 'today', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Retinal Detachment/i,
    },
    {
      label: 'Ménière’s Disease',
      input: {
        ageYears: 44, biologicalSex: 'female', weightKg: 65, heightCm: 166, sleepHours: 7,
        region: 'head', subLocationId: 'ears_hearing', subLocationLabel: 'Ears & Hearing', bodyView: 'front',
        selectedSymptoms: ['Earache, blocked ear, ringing (tinnitus), or muffled hearing'],
        freeTextDescription: 'Vertigo lasting hours with left ear fullness, roaring tinnitus, and fluctuating hearing loss.',
        severity: 'moderate', onset: '1_6_months', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Ménière|Meniere/i,
    },
    {
      label: 'Vestibular Neuritis',
      input: {
        ageYears: 38, biologicalSex: 'male', weightKg: 77, heightCm: 178, sleepHours: 7,
        region: 'head', subLocationId: 'ears_hearing', subLocationLabel: 'Ears & Hearing', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'Continuous vertigo for days after a cold with severe imbalance and nausea even while lying still.',
        severity: 'severe', onset: '1_3_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Vestibular Neuritis/i,
    },
    {
      label: 'Cervical Radiculopathy',
      input: {
        ageYears: 45, biologicalSex: 'male', weightKg: 81, heightCm: 177, sleepHours: 7,
        region: 'head', subLocationId: 'neck_cervical', subLocationLabel: 'Neck & Throat Glands', bodyView: 'back',
        selectedSymptoms: ['Gradual neck stiffness or aching shoulder-neck muscles'],
        freeTextDescription: 'Sharp neck pain that shoots down my right arm into my fingers with arm tingling and finger numbness from a pinched nerve.',
        severity: 'moderate', onset: '1_4_weeks', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Cervical Radiculopathy/i,
    },
    {
      label: 'Ankylosing Spondylitis',
      input: {
        ageYears: 28, biologicalSex: 'male', weightKg: 74, heightCm: 179, sleepHours: 6,
        region: 'torso', subLocationId: 'lower_back_lumbar', subLocationLabel: 'Lower Back (Lumbar Spine)', bodyView: 'back',
        selectedSymptoms: ['Lower back stiffness or aching worse in the morning or after sitting'],
        freeTextDescription: 'Chronic lower back and buttock pain worse with rest and waking in second half of night, paradoxically better with exercise and movement.',
        severity: 'moderate', onset: 'over_year', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Ankylosing Spondylitis/i,
    },
    {
      label: 'Psoriasis / Psoriatic Arthritis',
      input: {
        ageYears: 36, biologicalSex: 'female', weightKg: 68, heightCm: 167, sleepHours: 7,
        region: 'torso', subLocationId: 'upper_arm_elbow', subLocationLabel: 'Arm, Elbow & Forearm', bodyView: 'back',
        selectedSymptoms: [],
        freeTextDescription: 'Thick silvery scale plaques on elbows and knees with nail pitting and swollen sausage digit toe.',
        severity: 'moderate', onset: 'over_year', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Psoriasis/i,
    },
    {
      label: 'Cellulitis',
      input: {
        ageYears: 53, biologicalSex: 'male', weightKg: 89, heightCm: 177, sleepHours: 7,
        region: 'lower_body', subLocationId: 'shin_calf', subLocationLabel: 'Shins & Calves', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'Spreading redness, hot swollen tender skin over right shin after a small scrape with fever and chills.',
        severity: 'moderate', onset: '1_3_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Cellulitis/i,
    },
    {
      label: 'Myasthenia Gravis',
      input: {
        ageYears: 34, biologicalSex: 'female', weightKg: 61, heightCm: 166, sleepHours: 7,
        region: 'head', subLocationId: 'eyes_eyelids', subLocationLabel: 'Eyes & Eyelids', bodyView: 'front',
        selectedSymptoms: ['Drooping eyelid (ptosis) or double vision that worsens late in the day or with use'],
        freeTextDescription: 'Drooping eyelid and double vision worse late in the day and after chewing, improves with rest.',
        severity: 'moderate', onset: '1_6_months', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Myasthenia Gravis/i,
    },
    {
      label: 'Multiple Sclerosis / Optic Neuritis',
      input: {
        ageYears: 29, biologicalSex: 'female', weightKg: 60, heightCm: 167, sleepHours: 7,
        region: 'head', subLocationId: 'eyes_eyelids', subLocationLabel: 'Eyes & Eyelids', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'Pain when moving my right eye with washed-out color vision plus electric shock down my spine when bending neck forward.',
        severity: 'moderate', onset: '4_7_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Multiple Sclerosis|Optic Neuritis/i,
    },
    {
      label: 'Parkinson’s Disease',
      input: {
        ageYears: 68, biologicalSex: 'male', weightKg: 76, heightCm: 174, sleepHours: 7,
        region: 'torso', subLocationId: 'hands_palms', subLocationLabel: 'Hands & Palms', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'One-sided pill-rolling resting tremor in right hand with slowness bradykinesia, stiffness, shuffling gait, and small handwriting.',
        severity: 'moderate', onset: 'over_year', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Parkinson/i,
    },
    {
      label: 'Guillain-Barré Syndrome',
      input: {
        ageYears: 40, biologicalSex: 'male', weightKg: 75, heightCm: 176, sleepHours: 7,
        region: 'lower_body', subLocationId: 'foot_heel_arch', subLocationLabel: 'Feet, Soles, Heels & Arches', bodyView: 'front',
        selectedSymptoms: ['Rapidly ascending tingling and weakness starting in both feet and spreading upward'],
        freeTextDescription: 'Weakness starting in both feet and spreading upward into legs and thighs 10 days after diarrhea.',
        severity: 'severe', onset: '1_3_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Guillain-Barr/i,
    },
    {
      label: 'Diabetic Ketoacidosis (DKA)',
      input: {
        ageYears: 22, biologicalSex: 'female', weightKg: 58, heightCm: 165, sleepHours: 7,
        region: 'whole_body', subLocationId: 'endocrine_metabolic_whole', subLocationLabel: 'Hormones, Metabolism, Thirst & Temperature', bodyView: 'front',
        selectedSymptoms: ['Excessive unquenchable thirst, frequent urination, or blurred vision'],
        freeTextDescription: 'Extreme thirst, frequent urination, fruity breath, vomiting, and abdominal pain in type 1 diabetes.',
        severity: 'severe', onset: 'today', medicalHistory: 'Type 1 diabetes', conditionsAndAllergies: '',
      },
      expected: /Diabetic Ketoacidosis/i,
    },
    {
      label: 'Lyme Disease',
      input: {
        ageYears: 39, biologicalSex: 'male', weightKg: 78, heightCm: 178, sleepHours: 7,
        region: 'whole_body', subLocationId: 'widespread_bone_fatigue', subLocationLabel: 'Widespread Bone Pain, Weakness & Fatigue', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'Expanding circular bulls-eye rash after a tick bite in the woods with fever, fatigue, and joint aches.',
        severity: 'moderate', onset: '4_7_days', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Lyme Disease/i,
    },
    {
      label: 'Septic Arthritis',
      input: {
        ageYears: 59, biologicalSex: 'male', weightKg: 82, heightCm: 175, sleepHours: 7,
        region: 'lower_body', subLocationId: 'knee_joint', subLocationLabel: 'Knees', bodyView: 'front',
        selectedSymptoms: [],
        freeTextDescription: 'Acutely hot swollen knee, cannot bend knee, cannot bear weight at all, with fever and chills.',
        severity: 'severe', onset: 'today', medicalHistory: '', conditionsAndAllergies: '',
      },
      expected: /Septic Arthritis/i,
    },
  ];

  let top1Hits = 0;
  let top3Hits = 0;
  let hiddenNames = 0;

  for (const tc of cases) {
    const rep = synthesizeAccurateDiseaseReport(tc.input);
    const names = rep.possibleConditions.map((c) => c.name);
    if (names.length === 0 || names.some((n) => !n.trim() || /withheld|hidden|unavailable/i.test(n))) {
      hiddenNames += 1;
    }
    if (tc.expected.test(names[0] || '')) top1Hits += 1;
    if (names.slice(0, 3).some((n) => tc.expected.test(n))) top3Hits += 1;
    for (const c of rep.possibleConditions) {
      const pct = c.matchPercentage || 0;
      assert.ok(pct >= 12 && pct <= 88, `${tc.label} score ${pct} out of [12,88]`);
    }
  }

  assert.equal(hiddenNames, 0, 'Must NEVER hide or withhold disease names');
  assert.ok(
    top1Hits / cases.length >= 0.95,
    `Expected >=95% Top-1 across 31 conditions, got ${top1Hits}/${cases.length}`
  );
  assert.equal(top3Hits, cases.length, `Expected 100% Top-3 across 31 conditions, got ${top3Hits}/${cases.length}`);
});

test('filterAndRankReferences drops animal/in-vitro studies and unrelated ClinicalTrials.gov entries while ranking aligned human references first', async () => {
  const { filterAndRankReferences } = await import('../../server/medicalResearch');
  const { extractComprehensiveClinicalSignals } = await import('../../server/clinicalDiseaseMatcher');

  const input = {
    ageYears: 34,
    biologicalSex: 'female' as const,
    weightKg: 64,
    heightCm: 166,
    sleepHours: 6.5,
    region: 'head' as const,
    subLocationId: 'forehead_temples',
    subLocationLabel: 'Forehead & Temples',
    bodyView: 'front' as const,
    selectedSymptoms: ['Throbbing or pulsating headache (often one-sided or temple)'],
    freeTextDescription: 'Right-sided throbbing migraine headache with photophobia',
    severity: 'moderate' as const,
    onset: '1_3_days',
    medicalHistory: '',
    conditionsAndAllergies: '',
  };
  const signals = extractComprehensiveClinicalSignals(input);

  const rawRefs = [
    {
      id: 'PM-ANIMAL',
      source: 'PubMed' as const,
      title: 'Effects of CGRP blockade on cortical spreading depression in mouse models',
      journalOrOrg: 'Brain Research',
      publishedDate: '2025',
      url: 'https://pubmed.ncbi.nlm.nih.gov/9990001/',
      snippet: 'Mice underwent dural stimulation for migraine pain pathway analysis.',
    },
    {
      id: 'PM-INVITRO',
      source: 'PubMed' as const,
      title: 'In vitro endothelial response in primary cell culture',
      journalOrOrg: 'Cell Biology',
      publishedDate: '2024',
      url: 'https://pubmed.ncbi.nlm.nih.gov/9990002/',
      snippet: 'In vitro cell line assessment of serotonin receptor binding.',
    },
    {
      id: 'CTG-NCT00001',
      source: 'Web Research' as const,
      title: 'Adjuvant Chemotherapy in Pancreatic Ductal Adenocarcinoma',
      journalOrOrg: 'ClinicalTrials.gov · NIH (Pancreatic Cancer)',
      publishedDate: 'RECRUITING',
      url: 'https://clinicaltrials.gov/study/NCT00001',
      snippet: 'Phase 3 pancreatic oncology trial.',
    },
    {
      id: 'MED-1',
      source: 'MedlinePlus' as const,
      title: 'Migraine Headache Overview and Clinical Triggers',
      journalOrOrg: 'MedlinePlus · U.S. National Library of Medicine',
      publishedDate: 'Clinical Consumer Guide',
      url: 'https://medlineplus.gov/migraine.html',
      snippet: 'Diagnostic evaluation and triggers for throbbing one-sided migraine headaches and photophobia.',
    },
  ];

  const ranked = filterAndRankReferences(rawRefs, input, signals, ['Migraine Without Aura (G43.0)']);
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].id, 'MED-1');
});

test('per-account storage strictly isolates saved reports across users and avoids cross-account bleed', async () => {
  const {
    deleteAllStoredReportsAndAccount,
    loadLocalReports,
    saveHealthReport,
  } = await import('../lib/supabase');

  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window: unknown }).window = { localStorage: mockLocalStorage };

  try {
    const baseInput = createFictionalTestCase();
    const dummyReport: MedicalResearchReport = {
      reportId: 'cm-user-a-01',
      generatedAt: new Date().toISOString(),
      overviewSummary: 'Summary',
      possibleConditions: [],
      recommendedTests: [],
      medicalUncertainty: {
        whyPossibilityOnly: 'Possibility only',
        insufficientInformationNotice: 'Physical examination needed',
        missingInformation: [],
      },
      safeSelfCare: {
        suggestions: [],
        precautionsAndWhenInappropriate: [],
      },
      recoveryInformation: {
        evidenceBasedOutlook: 'Variable depending on evaluation',
        variabilityNotice: 'Individual courses differ',
      },
      medicalAttention: {
        whenToConsultDoctor: [],
        emergencyWarningSigns: [],
      },
      references: [],
      searchQueriesUsed: [],
    };

    const userAEntry: StoredHealthReport = {
      id: 'cm-user-a-01',
      createdAt: new Date().toISOString(),
      title: 'User A Migraine Assessment',
      regionLabel: 'Head & Neck',
      subLocationLabel: 'Forehead & Temples',
      input: { ...baseInput, storageConsent: true },
      report: dummyReport,
    };

    const userBEntry: StoredHealthReport = {
      ...userAEntry,
      id: 'cm-user-b-01',
      title: 'User B Abdominal Assessment',
    };

    const resA = await saveHealthReport(userAEntry, 'guest_user_a', false, true);
    const resB = await saveHealthReport(userBEntry, 'guest_user_b', false, true);
    const resCloud = await saveHealthReport(
      { ...userAEntry, id: 'cm-cloud-only' },
      'cloud_uid_999',
      true,
      true
    );

    assert.equal(resA.savedLocation, 'local');
    assert.equal(resB.savedLocation, 'local');
    assert.equal(resCloud.savedLocation, 'ephemeral');

    assert.deepEqual(
      loadLocalReports('guest_user_a').map((r) => r.id),
      ['cm-user-a-01']
    );
    assert.deepEqual(
      loadLocalReports('guest_user_b').map((r) => r.id),
      ['cm-user-b-01']
    );
    assert.deepEqual(loadLocalReports(), []);
    assert.deepEqual(loadLocalReports('cloud_uid_999'), []);

    await deleteAllStoredReportsAndAccount({
      mode: 'local_preview',
      userId: 'guest_user_a',
    });
    assert.deepEqual(loadLocalReports('guest_user_a'), []);
    assert.deepEqual(
      loadLocalReports('guest_user_b').map((r) => r.id),
      ['cm-user-b-01']
    );
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window: unknown }).window = prevWindow;
    }
  }
});

test('production catalog does not export fictional patient presets', async () => {
  const catalog = (await import('../data/medicalCatalog')) as Record<string, unknown>;
  assert.equal('createFictionalTestCase' in catalog, false);
});

test('isFirebaseConfigured initializes from provisioned firebase-applet-config.json without falling back to placeholders', async () => {
  const { isFirebaseConfigured } = await import('../lib/firebase');
  assert.equal(isFirebaseConfigured(), true);
});

test('user workspace snapshots and guest session persistence stay isolated per userId across reloads', async () => {
  const {
    clearUserWorkspaceSnapshot,
    isGuestSessionActive,
    loadUserWorkspaceSnapshot,
    saveUserWorkspaceSnapshot,
    setGuestSessionActive,
  } = await import('../lib/supabase');

  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window: unknown }).window = { localStorage: mockLocalStorage };

  try {
    setGuestSessionActive(true);
    assert.equal(isGuestSessionActive(), true);

    const draftInput = { ...createFictionalTestCase(), storageConsent: true };
    saveUserWorkspaceSnapshot('user-alpha', {
      screen: 'patient',
      input: draftInput,
      activeReport: null,
      activeEntry: null,
    });

    assert.equal(loadUserWorkspaceSnapshot('user-alpha')?.screen, 'patient');
    assert.equal(loadUserWorkspaceSnapshot('user-beta'), null);

    clearUserWorkspaceSnapshot('user-alpha');
    setGuestSessionActive(false);
    assert.equal(loadUserWorkspaceSnapshot('user-alpha'), null);
    assert.equal(isGuestSessionActive(), false);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window: unknown }).window = prevWindow;
    }
  }
});





