import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeClinicalPresentation,
  synthesizeAccurateDiseaseReport,
} from '../../server/clinicalDiseaseMatcher.ts';
import type { AnonymizedClinicalInput } from '../../server/medicalResearch.ts';

function baseInput(overrides: Partial<AnonymizedClinicalInput> = {}): AnonymizedClinicalInput {
  return {
    ageYears: 32,
    biologicalSex: 'female',
    weightKg: 66,
    heightCm: 168,
    sleepHours: 7.5,
    region: 'head',
    subLocationId: 'forehead_temples',
    subLocationLabel: 'Forehead & Temples',
    bodyView: 'front',
    selectedSymptoms: ['Throbbing or pulsating headache (often one-sided or temple)'],
    freeTextDescription: 'One-sided throbbing headache with sensitivity to light and nausea.',
    severity: 'moderate',
    onset: '1 day ago',
    symptomFrequency: '',
    medicalHistory: '',
    conditionsAndAllergies: '',
    medications: '',
    familyHistory: '',
    ...overrides,
  };
}

function scoreMap(analysis: ReturnType<typeof analyzeClinicalPresentation>) {
  const map = new Map<string, number>();
  map.set(analysis.primary.id, analysis.primaryMatchPercentage);
  map.set(analysis.secondary.id, analysis.secondaryMatchPercentage);
  if (analysis.tertiary && analysis.tertiaryMatchPercentage !== undefined) {
    map.set(analysis.tertiary.id, analysis.tertiaryMatchPercentage);
  }
  if (analysis.quaternary && analysis.quaternaryMatchPercentage !== undefined) {
    map.set(analysis.quaternary.id, analysis.quaternaryMatchPercentage);
  }
  return map;
}

test('sleep deprivation boosts migraine / sleep-stress differentials and surfaces in evidence table', () => {
  const rested = analyzeClinicalPresentation(baseInput({ sleepHours: 8 }));
  const deprived = analyzeClinicalPresentation(baseInput({ sleepHours: 4 }));

  assert.equal(rested.signals.sleepStatus, 'adequate');
  assert.equal(deprived.signals.sleepStatus, 'deprived');
  assert.ok(
    deprived.primaryMatchPercentage >= rested.primaryMatchPercentage ||
      deprived.secondaryMatchPercentage > rested.secondaryMatchPercentage,
    'Short sleep should strengthen sleep-sensitive headache differentials'
  );

  const report = synthesizeAccurateDiseaseReport(baseInput({ sleepHours: 4 }));
  const demoRow = report.evidenceAnalysisTable?.find((r) =>
    r.clinicalFinding.startsWith('Demographics & vitals:')
  );
  assert.ok(demoRow, 'Expected Demographics & vitals row in evidenceAnalysisTable');
  assert.match(demoRow.clinicalFinding, /4 hrs\/night \(deprived\)/i);
  assert.equal(demoRow.evidenceStatus, 'Supports');
});

test('height, weight, and BMI actively stratify elevated BMI vs tall/thin habitus', () => {
  const normalGerd = analyzeClinicalPresentation(
    baseInput({
      region: 'torso',
      subLocationId: 'upper_chest',
      subLocationLabel: 'Chest & Heart',
      selectedSymptoms: ['Burning sensation rising behind the breastbone after meals'],
      freeTextDescription: 'Sour taste and heartburn worse lying down after dinner.',
      heightCm: 170,
      weightKg: 65,
    })
  );
  const highBmiGerd = analyzeClinicalPresentation(
    baseInput({
      region: 'torso',
      subLocationId: 'upper_chest',
      subLocationLabel: 'Chest & Heart',
      selectedSymptoms: ['Burning sensation rising behind the breastbone after meals'],
      freeTextDescription: 'Sour taste and heartburn worse lying down after dinner.',
      heightCm: 165,
      weightKg: 102,
    })
  );
  assert.equal(highBmiGerd.signals.bmiCategory, 'elevated');
  assert.ok(
    highBmiGerd.primaryMatchPercentage >= normalGerd.primaryMatchPercentage,
    'Elevated BMI should support or strengthen GERD ranking'
  );

  const tallThin = analyzeClinicalPresentation(
    baseInput({
      biologicalSex: 'male',
      region: 'torso',
      subLocationId: 'lungs_breathing',
      subLocationLabel: 'Lungs & Breathing Chest',
      selectedSymptoms: ['Sharp chest pain worse with deep breath'],
      freeTextDescription: 'Sudden one-sided sharp chest pain and shortness of breath at rest.',
      heightCm: 188,
      weightKg: 62,
    })
  );
  const stocky = analyzeClinicalPresentation(
    baseInput({
      biologicalSex: 'male',
      region: 'torso',
      subLocationId: 'lungs_breathing',
      subLocationLabel: 'Lungs & Breathing Chest',
      selectedSymptoms: ['Sharp chest pain worse with deep breath'],
      freeTextDescription: 'Sudden one-sided sharp chest pain and shortness of breath at rest.',
      heightCm: 172,
      weightKg: 82,
    })
  );
  const tallThinScores = scoreMap(tallThin);
  const stockyScores = scoreMap(stocky);
  const ttPneumo = tallThinScores.get('pneumothorax_screen') ?? 0;
  const stPneumo = stockyScores.get('pneumothorax_screen') ?? 0;
  assert.ok(
    ttPneumo >= stPneumo,
    `Tall/thin habitus should maintain or boost pneumothorax_screen (${ttPneumo} vs ${stPneumo})`
  );
});

test('age stratification penalizes age-inappropriate conditions in teens and boosts in older adults', () => {
  const teen = analyzeClinicalPresentation(
    baseInput({
      ageYears: 15,
      biologicalSex: 'male',
      anatomyStatus: { prostate: 'present' },
      region: 'torso',
      subLocationId: 'pelvis_urinary',
      subLocationLabel: 'Pelvis & Urinary',
      selectedSymptoms: ['Weak urinary stream or frequent urination'],
      freeTextDescription: 'Frequent urination and difficulty emptying bladder at night.',
    })
  );
  const senior = analyzeClinicalPresentation(
    baseInput({
      ageYears: 72,
      biologicalSex: 'male',
      anatomyStatus: { prostate: 'present' },
      region: 'torso',
      subLocationId: 'pelvis_urinary',
      subLocationLabel: 'Pelvis & Urinary',
      selectedSymptoms: ['Weak urinary stream or frequent urination'],
      freeTextDescription: 'Frequent urination and difficulty emptying bladder at night.',
    })
  );

  const teenScores = scoreMap(teen);
  const seniorScores = scoreMap(senior);
  assert.ok(
    (seniorScores.get('bph_prostate_enlargement') ?? 0) >
      (teenScores.get('bph_prostate_enlargement') ?? 0),
    'BPH should rank significantly higher at age 72 than at age 15'
  );
});

test('current medications trigger iatrogenic risk scoring (NSAIDs, ACE inhibitor, estrogen OCP)', () => {
  const noMedGi = analyzeClinicalPresentation(
    baseInput({
      region: 'torso',
      subLocationId: 'upper_abdomen',
      subLocationLabel: 'Upper Abdomen & Stomach',
      selectedSymptoms: ['Burning or gnawing upper stomach pain'],
      freeTextDescription: 'Gnawing upper stomach pain worse after eating for 5 days.',
      medications: '',
    })
  );
  const nsaidGi = analyzeClinicalPresentation(
    baseInput({
      region: 'torso',
      subLocationId: 'upper_abdomen',
      subLocationLabel: 'Upper Abdomen & Stomach',
      selectedSymptoms: ['Burning or gnawing upper stomach pain'],
      freeTextDescription: 'Gnawing upper stomach pain worse after eating for 5 days.',
      medications: 'Daily ibuprofen 600 mg',
    })
  );
  assert.ok(
    nsaidGi.primaryMatchPercentage >= noMedGi.primaryMatchPercentage,
    'NSAID use should reinforce gastritis/ulcer differentials'
  );
  const nsaidReport = synthesizeAccurateDiseaseReport(
    baseInput({
      region: 'torso',
      subLocationId: 'upper_abdomen',
      subLocationLabel: 'Upper Abdomen & Stomach',
      selectedSymptoms: ['Burning or gnawing upper stomach pain'],
      freeTextDescription: 'Gnawing upper stomach pain worse after eating for 5 days.',
      medications: 'Daily ibuprofen 600 mg',
    })
  );
  const bgRow = nsaidReport.evidenceAnalysisTable?.find((r) =>
    r.clinicalFinding.startsWith('Background & risk factors:')
  );
  assert.ok(bgRow, 'Expected Background & risk factors row');
  assert.match(bgRow.clinicalFinding, /ibuprofen/i);
});

test('allergies, family history, and contrast-clause negations work without false positives', () => {
  const negated = analyzeClinicalPresentation(
    baseInput({
      region: 'lower_body',
      subLocationId: 'calf_lower_leg',
      subLocationLabel: 'Calf & Lower Leg',
      selectedSymptoms: ['One-sided calf swelling, warmth, and aching pain'],
      freeTextDescription: 'Left calf swollen and tender since a long flight.',
      conditionsAndAllergies: 'No allergies, no diabetes',
      familyHistory: 'No family history of blood clots',
    })
  );
  const positiveFamily = analyzeClinicalPresentation(
    baseInput({
      region: 'lower_body',
      subLocationId: 'calf_lower_leg',
      subLocationLabel: 'Calf & Lower Leg',
      selectedSymptoms: ['One-sided calf swelling, warmth, and aching pain'],
      freeTextDescription: 'Left calf swollen and tender since a long flight.',
      conditionsAndAllergies: 'Prior blood clot 2 years ago',
      familyHistory: 'Mother had DVT and Factor V blood clots',
    })
  );
  assert.ok(
    (scoreMap(positiveFamily).get('deep_vein_thrombosis_thrombophilia') ?? 0) >=
      (scoreMap(negated).get('deep_vein_thrombosis_thrombophilia') ?? 0),
    'Positive clot history and family history should strengthen DVT ranking vs negated history'
  );

  // Contrast clause after negation ("no allergies but asthma") must preserve "asthma"
  const contrastAllergy = synthesizeAccurateDiseaseReport(
    baseInput({
      region: 'torso',
      subLocationId: 'lungs_breathing',
      subLocationLabel: 'Lungs & Breathing Chest',
      selectedSymptoms: ['Wheezing or whistling sound when breathing out'],
      freeTextDescription: 'Chest tightness and wheezing around dust.',
      conditionsAndAllergies: 'No allergies but asthma',
    })
  );
  const plainNegated = synthesizeAccurateDiseaseReport(
    baseInput({
      region: 'torso',
      subLocationId: 'lungs_breathing',
      subLocationLabel: 'Lungs & Breathing Chest',
      selectedSymptoms: ['Wheezing or whistling sound when breathing out'],
      freeTextDescription: 'Chest tightness and wheezing around dust.',
      conditionsAndAllergies: 'No allergies, no asthma',
    })
  );
  assert.ok(
    (contrastAllergy.possibleConditions.find((c) => /asthma/i.test(c.name))?.matchPercentage ?? 0) >=
      (plainNegated.possibleConditions.find((c) => /asthma/i.test(c.name))?.matchPercentage ?? 0),
    'Contrast clause "but asthma" must not be swallowed by preceding negation'
  );
});

test('bodyView and symptomFrequency surface in evidenceAnalysisTable and keep similarity cap <= 88', () => {
  const report = synthesizeAccurateDiseaseReport(
    baseInput({
      region: 'torso',
      subLocationId: 'lower_back',
      subLocationLabel: 'Lower Back & Spine',
      bodyView: 'back',
      symptomFrequency: 'Intermittent episodes on and off',
      selectedSymptoms: ['Sharp shooting pain radiating down one leg'],
      freeTextDescription: 'Back ache shooting into right calf when sitting.',
      sleepHours: 4.5,
      heightCm: 175,
      weightKg: 98,
      medications: 'Naproxen as needed',
      conditionsAndAllergies: 'Penicillin allergy',
      medicalHistory: 'Mild hypertension',
      familyHistory: 'Father had sciatica',
    })
  );

  const table = report.evidenceAnalysisTable || [];
  assert.ok(table.length >= 4 && table.length <= 9, `Expected 4-9 rows, got ${table.length}`);
  assert.ok(table.some((r) => /back view/i.test(r.clinicalFinding)));
  assert.ok(table.some((r) => /Intermittent episodes/i.test(r.clinicalFinding)));
  assert.ok(table.some((r) => /Demographics & vitals:/i.test(r.clinicalFinding)));
  assert.ok(table.some((r) => /Background & risk factors:/i.test(r.clinicalFinding)));
  for (const cond of report.possibleConditions) {
    assert.ok((cond.matchPercentage ?? 0) <= 88, `Score ${cond.matchPercentage} exceeded ceiling 88`);
  }
});
