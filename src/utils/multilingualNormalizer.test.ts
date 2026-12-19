import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeMultilingualText,
  detectMultilingualFields,
} from './multilingualNormalizer.ts';
import { evaluateEmergencySigns } from './emergencyScreening.ts';
import { normalizeClinicalInputLanguage } from '../../server/medicalResearch.ts';
import {
  extractComprehensiveClinicalSignals,
  extractStructuredSymptomProfile,
} from '../../server/clinicalDiseaseMatcher.ts';

test('Banglish mixed examples ("amr anxious feel hochilo", "amr bhoi/chinta hochilo") normalize accurately', () => {
  const a = normalizeMultilingualText('amr anxious feel hochilo');
  assert.equal(a.needsTranslation, true);
  assert.match(a.normalizedEnglish.toLowerCase(), /anxious/);
  assert.ok(!/hochilo|amr/i.test(a.normalizedEnglish), `Left untranslated tokens: ${a.normalizedEnglish}`);

  const b = normalizeMultilingualText('amr bhoi/chinta hochilo');
  assert.equal(b.needsTranslation, true);
  assert.ok(
    b.extractedConcepts.includes('anxiety'),
    `Expected anxiety concept, got: ${b.extractedConcepts.join(', ')}`
  );
  assert.match(b.normalizedEnglish.toLowerCase(), /anxiety|fear|worry/);

  const c = normalizeMultilingualText(
    'amr matha byatha korche, jwor nai, bomi bomi lagche'
  );
  assert.ok(c.extractedConcepts.includes('headache'));
  assert.ok(c.extractedConcepts.includes('nausea'));
  assert.ok(c.extractedNegations.includes('fever'), 'Expected negated fever');
  assert.ok(!c.extractedConcepts.includes('fever'), 'Negated jwor nai MUST NOT be positive fever!');
  assert.match(c.normalizedEnglish.toLowerCase(), /no fever/);
});

test('All major world languages and scripts normalize symptoms AND preserve negations without false positives', () => {
  const samples: Array<{
    lang: string;
    text: string;
    expectConcept: string;
    expectNegation?: string;
    forbidConcept?: string;
  }> = [
    { lang: 'Bengali', text: 'আমার মাথা ব্যথা, জ্বর নেই, ভয় লাগছে', expectConcept: 'headache', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Hindi', text: 'मुझे घबराहट और सर दर्द है, बुखार नहीं है', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Hinglish', text: 'mujhe ghabrahat aur sar dard hai, bukhar nahi hai', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Urdu', text: 'مجھے بے چینی اور سر درد ہے، بخار نہیں', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Spanish', text: 'me siento ansioso, dolor de cabeza, sin fiebre', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Arabic', text: 'عندي صداع وقلق بدون حمى', expectConcept: 'headache', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Arabizi', text: 'qalaq wa suda bidun humma', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'French', text: 'je me sens anxieux, mal de tête, sans fièvre', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Portuguese', text: 'estou ansioso, dor de cabeça, sem febre', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'German', text: 'ich habe angst und kopfschmerzen, ohne fieber', expectConcept: 'headache', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Italian', text: 'sono ansioso, mal di testa, senza febbre', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Turkish', text: 'endişe ve baş ağrısı, ateş yok', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Indonesian', text: 'merasa cemas, sakit kepala, tanpa demam', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Filipino', text: 'balisa at sakit ng ulo, walang lagnat', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Russian', text: 'тревога и головная боль, без температуры', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Chinese', text: '焦虑，头痛，没有发烧', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Japanese', text: '不安と頭痛、熱はない', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Korean', text: '불안하고 두통, 열 없음', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Vietnamese', text: 'lo lắng và đau đầu, không sốt', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Thai', text: 'วิตกกังวลและปวดหัว ไม่มีไข้', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
    { lang: 'Swahili', text: 'wasiwasi na maumivu ya kichwa, bila homa', expectConcept: 'anxiety', expectNegation: 'fever', forbidConcept: 'fever' },
  ];

  for (const s of samples) {
    const res = normalizeMultilingualText(s.text);
    assert.equal(res.needsTranslation, true, `[${s.lang}] should detect non-English input`);
    assert.ok(
      res.extractedConcepts.includes(s.expectConcept),
      `[${s.lang}] expected concept "${s.expectConcept}", got [${res.extractedConcepts.join(', ')}] for "${s.text}" -> "${res.normalizedEnglish}"`
    );
    if (s.expectNegation) {
      assert.ok(
        res.extractedNegations.includes(s.expectNegation),
        `[${s.lang}] expected negation "${s.expectNegation}", got [${res.extractedNegations.join(', ')}]`
      );
    }
    if (s.forbidConcept) {
      assert.ok(
        !res.extractedConcepts.includes(s.forbidConcept),
        `[${s.lang}] MUST NOT emit positive "${s.forbidConcept}" when negated! Got: "${res.normalizedEnglish}"`
      );
    }
  }
});

test('Plain English sentences do not trigger false-positive substring rewrites or unnecessary translation', () => {
  const sentences = [
    'My pet dog bit me in the dark near the hospital while wearing nail polish.',
    'I feel normal with mild fatigue after running in the morning.',
    'Lower belly cramps worse after eating dairy, no fever or blood.',
  ];
  for (const text of sentences) {
    const res = normalizeMultilingualText(text);
    assert.equal(res.needsTranslation, false, `False positive translation trigger on: "${text}" (langs: ${res.detectedLanguages.join(', ')})`);
    assert.equal(res.changed, false, `Plain English mutated unexpectedly: "${text}" -> "${res.normalizedEnglish}"`);
  }
});

test('Multilingual normalization feeds ALL side-info fields, negations, and emergency screening', async () => {
  const bundle = await normalizeClinicalInputLanguage(
    {
      ageYears: 34,
      weightKg: 70,
      heightCm: 170,
      sleepHours: 5,
      region: 'torso',
      subLocationId: 'chest_heart',
      subLocationLabel: 'Heart & Center Chest',
      bodyView: 'front',
      selectedSymptoms: [],
      freeTextDescription: 'amr buk e chap lagche, bhoi/chinta hochilo, jwor nai',
      severity: 'severe',
      onset: 'today',
      medicalHistory: 'sin fiebre, matha byatha',
      conditionsAndAllergies: 'ansiedad',
      medications: 'ibuprofen',
      familyHistory: 'dolor de pecho',
      anatomicalNotes: '',
    },
    null
  );

  assert.equal(bundle.wasTranslated, true);
  assert.match(bundle.normalizedInput.freeTextDescription.toLowerCase(), /chest pressure/);
  assert.match(bundle.normalizedInput.freeTextDescription.toLowerCase(), /no fever/);
  assert.match(bundle.normalizedInput.freeTextDescription.toLowerCase(), /anxiety|fear|worry/);
  assert.match(bundle.normalizedInput.medicalHistory.toLowerCase(), /no fever/);
  assert.match(bundle.normalizedInput.medicalHistory.toLowerCase(), /headache/);
  assert.match(bundle.normalizedInput.conditionsAndAllergies.toLowerCase(), /anxiety/);
  assert.match(bundle.normalizedInput.familyHistory!.toLowerCase(), /chest pain/);

  // Negation ("jwor nai" -> "no fever") must propagate straight into the clinical matcher's denied list
  const signals = extractComprehensiveClinicalSignals(bundle.normalizedInput);
  const profile = extractStructuredSymptomProfile(bundle.normalizedInput, signals);
  assert.ok(
    profile.deniedSymptoms.some((d) => d.toLowerCase().includes('fever')),
    `Expected fever in deniedSymptoms, got: ${profile.deniedSymptoms.join(', ')}`
  );

  // Urgent warning screening must recognize multilingual acute chest distress
  const alert = evaluateEmergencySigns({
    selectedSymptoms: [],
    freeTextDescription: 'sudden buk e chap',
    severity: 'severe',
    subLocationId: 'chest_heart',
  });
  assert.equal(alert.isEmergency, true, 'Expected multilingual sudden chest pressure to trigger urgent warning');
});

test('detectMultilingualFields catches non-English text placed only in side-info fields', () => {
  const res = detectMultilingualFields({
    freeTextDescription: 'Mild pain',
    medicalHistory: '',
    familyHistory: 'dolor de pecho',
  });
  assert.equal(res.anyNeedsTranslation, true);
  assert.ok(res.detectedLanguages.includes('Spanish'));
});
