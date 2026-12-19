import type { AnonymizedClinicalInput } from './medicalResearch.ts';
import { evaluateEmergencySigns } from '../src/utils/emergencyScreening.ts';
import type {
  AnatomicalOrgan,
  DiagnosticTier,
  DifferentialSummary,
  EvidenceAnalysisRow,
  MedicalResearchReport,
  PossibleCondition,
  ResearchReference,
  StructuredSymptomProfile,
} from '../src/types/health.ts';

export interface DiseaseDefinition {
  id: string;
  name: string;
  icd10: string;
  tier?: DiagnosticTier;
  paradoxRegex?: RegExp;
  divergenceMarker?: string;
  followUpQuestions?: string[];
  recommendedTests?: string[];
  requiredOrgan?: AnatomicalOrgan[];
  anatomicalSite?: string;
  expectedMissingCriteria?: string[];
  category: string;
  allowedRegions: ('head' | 'torso' | 'lower_body' | 'whole_body')[];
  primaryLocations: string[];
  characteristicKeywords: string[];
  symptomSignatures: string[];
  requiredAnyKeywords?: string[];
  durationPreference?: 'acute' | 'chronic' | 'any';
  plainLanguageExplanation: string;
  supportingCriteria: string[];
  ruleOutExplanation: string;
  alternativeCondition: string;
  evidenceStrength: 'Strong evidence' | 'Moderate evidence';
  baseConfidence: number;
  medicalOutlook: string;
  selfCareAdvice: string[];
  reference: {
    title: string;
    source: 'MedlinePlus' | 'PubMed' | 'NLM Conditions' | 'WHO/CDC';
    journalOrOrg: string;
    url: string;
    snippet: string;
  };
}

export const COMPREHENSIVE_DISEASE_CATALOG: DiseaseDefinition[] = [
  // ==========================================
  // HEAD & NECK - NEUROLOGICAL, HEADACHES & NECK
  // ==========================================
  {
    id: 'tension_headache',
    name: 'Tension-Type Headache',
    icd10: 'ICD-10: G44.2',
    category: 'Neurology / Headache Disorders',
    allowedRegions: ['head'],
    primaryLocations: ['forehead_temples', 'occiput_scalp', 'neck_cervical'],
    characteristicKeywords: [
      'band', 'tight', 'pressure', 'dull', 'stress', 'stiff', 'ache', 'bilateral', 'tension', 'forehead', 'neck', 'headache',
    ],
    symptomSignatures: [
      'Dull, tight band-like pressure around forehead or temples',
      'Gradual neck stiffness or aching shoulder-neck muscles',
    ],
    durationPreference: 'any',
    plainLanguageExplanation:
      'The most frequent form of primary headache, marked by a steady, non-pulsating, dull ache or tight band-like pressure across both sides of the forehead, temples, or back of the neck.',
    supportingCriteria: [
      'Bilateral pressing or tightening quality (non-throbbing)',
      'Pericranial and cervical muscle tenderness',
      'No aggravation by routine walking or stairs; absence of severe nausea',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out Migraine because the pain is steady/band-like and non-throbbing without prominent photophobia or migraine nausea; ruled out Acute Sinusitis due to absence of purulent nasal congestion or facial sinus pressure.',
    alternativeCondition: 'Cervicogenic Headache (ICD-10: G44.841)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Episodic tension-type headaches typically respond quickly to rest, gentle neck stretching, hydration, and posture breaks.',
    selfCareAdvice: [
      'Perform gentle cervical and shoulder range-of-motion stretches.',
      'Take structured screen breaks every 45 minutes and adjust monitor height.',
      'Apply a warm compress to tight neck and shoulder muscles.',
    ],
    reference: {
      title: 'Tension Headache Clinical Summary',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/ency/article/000797.htm',
      snippet:
        'Tension headache produces band-like tightness around the head, commonly linked to muscle contraction, fatigue, and stress.',
    },
  },
  {
    id: 'migraine',
    name: 'Migraine without Aura',
    icd10: 'ICD-10: G43.0',
    category: 'Neurology / Headache Disorders',
    allowedRegions: ['head'],
    primaryLocations: ['forehead_temples', 'occiput_scalp', 'eyes_eyelids'],
    characteristicKeywords: [
      'throbbing', 'pulsating', 'light', 'noise', 'sound', 'photophobia',
      'phonophobia', 'temple', 'migraine', 'aura', 'one-sided', 'flickering', 'dark room',
    ],
    symptomSignatures: [
      'Throbbing or pulsating headache',
      'Sensitivity to bright light or loud noise',
    ],
    requiredAnyKeywords: ['throbbing', 'pulsating', 'migraine', 'light', 'photophobia', 'phonophobia', 'aura', 'one-sided'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'A primary neurovascular disorder characterized by recurrent moderate-to-severe pulsating or throbbing cranial pain, classically accompanied by sensitivity to light and sound or mild nausea.',
    supportingCriteria: [
      'Pulsating or throbbing quality of pain (often unilateral or frontotemporal)',
      'Concomitant photophobia (light sensitivity) and phonophobia (noise sensitivity)',
      'Associated nausea or worsening with routine physical movement',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out Tension-Type Headache due to throbbing quality and sensory sensitivity (light/noise); ruled out Acute Sinusitis because pain is neurovascular rather than isolated to congested sinuses.',
    alternativeCondition: 'Tension-Type Headache (ICD-10: G44.2)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Acute attacks typically ease within 4 to 72 hours. Identifying triggers, maintaining consistent sleep, and clinical preventive options help reduce frequency.',
    selfCareAdvice: [
      'Rest in a quiet, dark room during acute flare-ups.',
      'Apply a cool compress across the forehead and temples.',
      'Keep steady hydration and regular sleep/meal schedules.',
    ],
    reference: {
      title: 'Migraine Clinical Overview & Management',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/migraine.html',
      snippet:
        'Migraine is a neurological disorder causing recurrent attacks of pulsating headache, sensory sensitivity, and nausea.',
    },
  },
  {
    id: 'cluster_headache',
    name: 'Cluster Headache',
    icd10: 'ICD-10: G44.0',
    category: 'Neurology / Trigeminal Autonomic Cephalalgias',
    allowedRegions: ['head'],
    primaryLocations: ['forehead_temples', 'eyes_eyelids'],
    characteristicKeywords: [
      'cluster', 'piercing', 'stabbing', 'tearing', 'excruciating', 'behind eye', 'behind one eye', 'one eye', 'cyclic', 'waters', 'nostril', '2 am', 'night', 'smoker',
    ],
    symptomSignatures: [
      'Sharp, piercing, or burning pain behind one eye with eye tearing',
      'Stabbing periorbital pain',
      'Eye tearing and redness',
    ],
    requiredAnyKeywords: ['cluster', 'piercing', 'stabbing', 'tearing', 'behind eye', 'behind one eye', 'boring'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'A trigeminal autonomic cephalalgia generating severe, strictly unilateral orbital or temporal pain accompanied by autonomic signs such as eye tearing or nasal congestion on the same side.',
    supportingCriteria: [
      'Strictly unilateral orbital/temporal pain',
      'Ipsilateral tearing, conjunctival redness, or nasal stuffiness',
      'Cyclic attack pattern lasting 15 to 180 minutes',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Migraine by shorter, sharper periorbital attacks and prominent unilateral autonomic signs; distinguished from Hemiplegic Migraine by absence of facial droop, limb weakness, or visual aura.',
    alternativeCondition: 'Trigeminal Neuralgia (ICD-10: G50.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Benefits from prompt neurological evaluation for targeted acute and preventive therapies.',
    selfCareAdvice: [
      'Avoid alcohol and tobacco during active cluster cycles.',
      'Track attack timing and duration in a symptom log for your clinician.',
    ],
    reference: {
      title: 'Cluster Headache Health Reference',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/ency/article/000786.htm',
      snippet: 'Cluster headache is a distinct headache pattern occurring in cyclic series.',
    },
  },
  // ==========================================
  // ACUTE HIGH-RISK DIFFERENTIALS & SPECIALIZED MIMICS (ZERO-CANCELLATION PROTOCOL)
  // ==========================================
  {
    id: 'acute_ischemic_stroke_tia',
    name: 'Acute Ischemic Stroke / Transient Ischemic Attack (TIA)',
    icd10: 'ICD-10: I63.9 / G45.9',
    tier: 'tier_1_common',
    divergenceMarker:
      'Distinguished from Bell’s Palsy and Hemiplegic Migraine by sudden non-gradual focal neurological deficits (lower facial droop sparing the forehead, slurred speech/dysarthria, and arm/leg weakness on one side) following a vascular arterial territory.',
    followUpQuestions: [
      'Did the facial droop, slurred speech, or one-sided weakness appear abruptly within seconds to minutes rather than spreading gradually over 20–30 minutes?',
      'Can you still wrinkle your forehead evenly on both sides (lower-face-only droop strongly favors central stroke over peripheral Bell’s palsy)?',
      'Do you have atrial fibrillation, high blood pressure, diabetes, or prior TIA episodes?',
    ],
    category: 'Acute Neurology / Cerebrovascular Emergency',
    allowedRegions: ['head', 'torso', 'lower_body', 'whole_body'],
    primaryLocations: ['forehead_temples', 'jaw_cheeks', 'occiput_scalp', 'neck_cervical'],
    characteristicKeywords: [
      'stroke', 'tia', 'facial droop', 'face droop', 'slurred speech', 'slurred', 'one-sided weakness',
      'arm weakness', 'arm drift', 'aphasia', 'sudden numbness', 'sudden vision loss',
    ],
    symptomSignatures: [
      'Facial drooping, slurred speech, or sudden one-sided weakness',
    ],
    requiredAnyKeywords: ['facial droop', 'face droop', 'slurred speech', 'one-sided weakness', 'stroke', 'tia', 'arm weakness', 'aphasia'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Sudden interruption of blood supply to a brain region (or temporary interruption in TIA), producing abrupt focal neurological deficits such as one-sided facial droop, slurred speech, confusion, or arm/leg weakness.',
    supportingCriteria: [
      'Abrupt onset of focal facial droop, dysarthria (slurred speech), or unilateral limb weakness',
      'Symptoms localize to a cerebral vascular distribution',
    ],
    ruleOutExplanation:
      'Urgent Differential Analysis: Evaluated directly against peripheral Bell’s Palsy (which paralyzes the entire half of the face including forehead without speech or limb weakness) and Hemiplegic Migraine / Autonomic Cephalalgia (which shows gradual spreading aura or cyclical autonomic tearing). Immediate emergency stroke workup (CT/MRI) is critical when onset is sudden.',
    alternativeCondition: 'Bell’s Palsy / Hemiplegic Migraine (ICD-10: G51.0 / G43.109)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 92,
    medicalOutlook:
      'Time-sensitive vascular emergency: urgent brain imaging (non-contrast CT / CTA) immediately separates ischemic stroke from hemorrhage and structural mimics.',
    selfCareAdvice: [
      'Seek immediate emergency hospital care (call 911 / local EMS) and note the exact time symptoms were last seen normal.',
      'Do not take aspirin until head imaging excludes intracranial bleeding.',
    ],
    reference: {
      title: 'Stroke & Transient Ischemic Attack Clinical Reference',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/stroke.html',
      snippet: 'Sudden facial drooping, arm weakness, and speech difficulty are primary warning signs of acute stroke.',
    },
  },
  {
    id: 'bells_palsy',
    name: 'Bell’s Palsy (Acute Peripheral Facial Nerve Palsy)',
    icd10: 'ICD-10: G51.0',
    tier: 'tier_1_common',
    divergenceMarker:
      'Separated from Acute Ischemic Stroke by isolated peripheral 7th cranial nerve involvement—causing both forehead and lower-face weakness on one side with inability to close the eyelid—while completely sparing speech articulation, cognition, and arm/leg strength.',
    followUpQuestions: [
      'Is your forehead also smooth and unable to wrinkle on the droopy side, with difficulty closing that eye tightly?',
      'Are your speech clarity, arm strength, and leg balance completely normal aside from lip/cheek asymmetry?',
      'Did earache behind that ear or altered taste precede the facial droop?',
    ],
    category: 'Neurology / Cranial Nerve Disorder',
    allowedRegions: ['head'],
    primaryLocations: ['jaw_cheeks', 'forehead_temples', 'ears_hearing', 'eyes_eyelids'],
    characteristicKeywords: [
      'bells palsy', 'bell palsy', 'facial droop', 'face droop', 'forehead', 'wrinkle', 'close eye', 'unable to close', 'eyelid closure',
      'taste', 'behind ear', 'hyperacusis', 'smile asymmetry', 'droops',
    ],
    symptomSignatures: [
      'Facial drooping, slurred speech, or sudden one-sided weakness',
    ],
    requiredAnyKeywords: ['bells palsy', 'bell palsy', 'facial droop', 'face droop', 'forehead', 'wrinkle', 'close eye', 'droops', 'smile asymmetry'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Acute inflammation of the peripheral facial nerve (cranial nerve VII), causing sudden unilateral weakness of both upper (forehead/eyelid) and lower facial muscles without affecting arm/leg strength or brain speech centers.',
    supportingCriteria: [
      'Unilateral weakness affecting both forehead wrinkling and lower mouth/cheek',
      'Intact arm/leg strength and preserved language comprehension',
    ],
    ruleOutExplanation:
      'Differential Analysis: Bell’s Palsy mimics stroke externally via facial droop, but differs neuroanatomically because peripheral CN VII palsy weakens the forehead and orbicularis oculi too, whereas cortical stroke spares forehead wrinkling and typically adds slurred speech or limb weakness.',
    alternativeCondition: 'Acute Ischemic Stroke (ICD-10: I63.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Over 70–85% of cases recover substantially within weeks to months, particularly when evaluated promptly for short-course oral corticosteroids and eye protection.',
    selfCareAdvice: [
      'Have a clinician urgently verify that arm/leg strength and forehead findings exclude central stroke.',
      'Protect the affected eye with lubricating drops and nighttime eye taping if eyelid closure is incomplete.',
    ],
    reference: {
      title: 'Bell Palsy Clinical Summary',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/bellspalsy.html',
      snippet: 'Bell palsy causes sudden weakness of facial muscles on one side, including the forehead and eyelid.',
    },
  },
  {
    id: 'hemiplegic_tac_syndrome',
    name: 'Hemiplegic Migraine / Trigeminal Autonomic Cephalalgia (TAC Stroke-Mimic)',
    icd10: 'ICD-10: G43.109 / G44.0',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(cyclical|autonomic|eye\s+tearing|nasal\s+congestion|gradual\s+aura|spreading\s+numbness|mimic\w*\s+stroke|reversible\s+weakness|familial\s+hemiplegic)\b[\s\S]{0,110}\b(facial\s+droop|face\s+droop|one[-\s]?sided\s+weakness|slurred\s+speech)\b|\b(facial\s+droop|face\s+droop|one[-\s]?sided\s+weakness|slurred\s+speech)\b[\s\S]{0,110}\b(cyclical|autonomic|eye\s+tearing|aura|migraine|reversible|every\s+month|prior\s+similar)\b|\b(hemiplegic\s+migraine|trigeminal\s+autonomic|sunct|suna)\b/i,
    divergenceMarker:
      'Separated from Acute Ischemic Stroke by gradual progressive aura march over 20–60 minutes, cyclical stereotyped recurrence, and prominent ipsilateral autonomic cephalalgia features (eye tearing, ptosis, nasal congestion) with normal acute vascular imaging.',
    followUpQuestions: [
      'Did weakness or facial symptoms march gradually over 20–60 minutes alongside flashing visual aura or severe one-sided tearing head pain, rather than peaking instantaneously?',
      'Have identical reversible stroke-like episodes happened repeatedly in cycles and resolved completely within hours to days?',
      'Do family members experience similar cyclical migraine attacks with temporary one-sided weakness?',
    ],
    category: 'Neurology / Specialized Headache & Stroke-Mimic Syndromes',
    allowedRegions: ['head', 'torso'],
    primaryLocations: ['forehead_temples', 'eyes_eyelids', 'jaw_cheeks'],
    characteristicKeywords: [
      'hemiplegic migraine', 'trigeminal autonomic', 'cyclical', 'autonomic',
      'facial droop', 'slurred speech', 'one-sided weakness', 'aura', 'reversible', 'sunct',
    ],
    symptomSignatures: [
      'Facial drooping, slurred speech, or sudden one-sided weakness',
      'Temporary flashing lights, zigzag lines, or blind spots before headache',
    ],
    requiredAnyKeywords: ['hemiplegic', 'autonomic', 'cyclical', 'aura', 'facial droop', 'one-sided weakness', 'sunct'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Rare neurovascular headache syndromes (including Familial/Sporadic Hemiplegic Migraine and severe Trigeminal Autonomic Cephalalgias) that can transiently mimic acute stroke—producing temporary one-sided weakness, facial asymmetry, speech difficulty, or autonomic eye drooping/tearing—without permanent vessel occlusion.',
    supportingCriteria: [
      'Gradual march of sensory/motor aura or cyclical one-sided autonomic cranial symptoms',
      'History of recurrent, stereotyped, fully reversible episodes',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Even when cyclical autonomic cephalalgia or hemiplegic migraine closely fits a recurring pattern, an acute first-time stroke-like presentation always requires urgent neuroimaging to definitively exclude Acute Ischemic Stroke.',
    alternativeCondition: 'Acute Ischemic Stroke / TIA (ICD-10: I63.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 80,
    medicalOutlook:
      'Acute first presentations require emergent stroke imaging to rule out ischemia; confirmed cases respond to specialized preventive migraine/TAC protocols.',
    selfCareAdvice: [
      'Never assume a new neurological deficit is "just a migraine" without emergent imaging clearance by a physician.',
      'Document aura spread speed, eye tearing, and prior attack dates for neurology review.',
    ],
    reference: {
      title: 'Hemiplegic Migraine & Trigeminal Autonomic Cephalalgias',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / National Library of Medicine',
      url: 'https://medlineplus.gov/genetics/condition/familial-hemiplegic-migraine/',
      snippet: 'Hemiplegic migraine causes temporary one-sided weakness, speech changes, and visual aura mimicking stroke.',
    },
  },
  {
    id: 'subarachnoid_thunderclap',
    name: 'Subarachnoid Hemorrhage / Thunderclap Vascular Syndrome',
    icd10: 'ICD-10: I60.9',
    tier: 'tier_1_common',
    divergenceMarker:
      'Separated from Migraine or Tension Headache by instantaneous maximal intensity ("thunderclap" peak within 60 seconds), often paired with neck stiffness, nausea, or brief loss of consciousness—requiring immediate CT/CTA to separate ruptured aneurysm from Reversible Cerebral Vasoconstriction Syndrome (RCVS).',
    followUpQuestions: [
      'Did the headache reach maximum 10/10 peak intensity instantaneously within 60 seconds like a thunderclap?',
      'Is it accompanied by severe neck stiffness, vomiting, brief blackout, or double vision?',
      'Did it start immediately after physical exertion, coughing, or straining?',
    ],
    category: 'Acute Neurology / Cerebrovascular Emergency',
    allowedRegions: ['head'],
    primaryLocations: ['forehead_temples', 'occiput_scalp', 'neck_cervical'],
    characteristicKeywords: [
      'thunderclap', 'worst headache', 'explosive headache', 'sudden severe headache',
      'subarachnoid', 'aneurysm', 'stiff neck', 'double vision',
    ],
    symptomSignatures: [
      'Sudden, explosive "worst headache of my life"',
    ],
    requiredAnyKeywords: ['thunderclap', 'worst headache', 'explosive headache', 'subarachnoid'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Sudden, maximal-intensity "thunderclap" headache typically reaching full severity within seconds, representing a high-priority neurovascular differential including subarachnoid bleeding or arterial dissection/vasospasm (RCVS).',
    supportingCriteria: [
      'Abrupt explosive onset peaking within 1 minute ("worst headache of life")',
    ],
    ruleOutExplanation:
      'Urgent Differential Analysis: Differentiated from primary Migraine (which builds over 30–120 minutes) and Cluster Headache; requires immediate non-contrast head CT and vascular imaging to exclude aneurysmal bleeding or RCVS.',
    alternativeCondition: 'Reversible Cerebral Vasoconstriction Syndrome (RCVS) / Cluster Headache (ICD-10: I67.841)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 91,
    medicalOutlook:
      'Immediate emergency neuroimaging rules out life-threatening intracranial hemorrhage rapidly.',
    selfCareAdvice: [
      'Seek emergency medical evaluation immediately for any sudden explosive thunderclap headache.',
    ],
    reference: {
      title: 'Subarachnoid Hemorrhage & Thunderclap Headache',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/ency/article/000701.htm',
      snippet: 'A sudden, extremely severe headache peaking within seconds warrants urgent evaluation for subarachnoid hemorrhage.',
    },
  },
  {
    id: 'acute_coronary_syndrome',
    name: 'Acute Coronary Syndrome / Myocardial Ischemia',
    icd10: 'ICD-10: I20.9 / I21.9',
    tier: 'tier_1_common',
    divergenceMarker:
      'Separated from Costochondritis and GERD by central crushing/squeezing chest pressure—often radiating to the jaw, neck, left arm, or back with sweating or shortness of breath—that does not change with pressing on the ribcage.',
    followUpQuestions: [
      'Does the chest pressure feel deep, crushing, or squeezing inside the sternum rather than sharp tenderness when pressing a spot on your ribs?',
      'Does discomfort radiate to your left arm, shoulder, neck, or jaw, or bring cold sweats and breathlessness?',
      'Does it worsen with walking/exertion and ease with rest?',
    ],
    category: 'Acute Cardiology',
    allowedRegions: ['torso'],
    primaryLocations: ['heart_chest', 'ribs_breast'],
    characteristicKeywords: [
      'chest pain', 'chest pressure', 'squeezing', 'crushing', 'angina', 'radiating to arm',
      'jaw pain', 'cold sweat', 'coronary',
    ],
    symptomSignatures: [
      'Chest pain, pressure, or squeezing sensation',
    ],
    requiredAnyKeywords: ['chest pain', 'chest pressure', 'squeezing', 'crushing', 'angina', 'coronary'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Reduced blood flow through coronary arteries supplying the heart muscle, producing central chest pressure, squeezing tightness, shortness of breath, or radiation to the arm, neck, or jaw.',
    supportingCriteria: [
      'Central retrosternal pressure, squeezing, or tightness',
      'Potential exertion link, diaphoresis, or arm/jaw radiation',
    ],
    ruleOutExplanation:
      'Urgent Differential Analysis: Evaluated against GERD/Esophageal Spasm (which burns/spasms around meals or cold liquids) and Costochondritis (reproducible rib tenderness on touch). Requires urgent ECG and cardiac troponin testing to safely exclude myocardial infarction.',
    alternativeCondition: 'Diffuse Esophageal Spasm / Costochondritis (ICD-10: K22.4 / M94.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'Prompt ECG and serial troponin blood tests immediately differentiate cardiac ischemia from benign chest wall or esophageal mimics.',
    selfCareAdvice: [
      'Seek emergency medical care immediately (call 911 / EMS) rather than driving yourself for acute crushing chest pressure.',
    ],
    reference: {
      title: 'Angina & Acute Coronary Syndrome Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/heartattack.html',
      snippet: 'Chest pressure, squeezing, shortness of breath, or arm/jaw discomfort warrant urgent cardiac evaluation.',
    },
  },
  {
    id: 'diffuse_esophageal_spasm',
    name: 'Diffuse Esophageal Spasm (Cardiac Chest-Pain Mimic)',
    icd10: 'ICD-10: K22.4',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(chest\s+(pain|pressure|squeez\w*)|angina)\b[\s\S]{0,110}\b(swallow|cold\s+(water|drink|liquid)|hot\s+drink|food\s+stuck|antacid|esophag)\b|\b(swallow|cold\s+(water|drink|liquid)|food\s+stuck)\b[\s\S]{0,110}\b(chest\s+(pain|pressure|squeez\w*))\b|\besophageal\s+spasm\b/i,
    divergenceMarker:
      'Separated from Acute Coronary Syndrome by squeezing retrosternal pain specifically provoked by swallowing very cold/hot liquids or solid meals and accompanied by dysphagia (food sticking), with normal serial ECG and troponin results.',
    followUpQuestions: [
      'Do chest squeezing episodes trigger right when swallowing ice-cold water, hot liquids, or dense solid food?',
      'Do you feel food briefly sticking in the mid-chest during flares?',
      'Have an urgent ECG and cardiac troponin already ruled out active heart ischemia?',
    ],
    category: 'Gastroenterology / Motility Chest-Pain Mimic',
    allowedRegions: ['torso'],
    primaryLocations: ['heart_chest', 'belly_stomach'],
    characteristicKeywords: [
      'esophageal spasm', 'chest pain', 'chest pressure', 'squeezing', 'swallowing', 'cold water', 'dysphagia', 'food stuck',
    ],
    symptomSignatures: [
      'Chest pain, pressure, or squeezing sensation',
      'Burning heartburn or sour acid rising into the throat (worse lying down)',
    ],
    requiredAnyKeywords: ['esophageal', 'swallow', 'cold water', 'food stuck', 'chest pressure', 'squeezing'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Uncoordinated, high-pressure contractions of the esophageal smooth muscle causing intense squeezing chest pain behind the breastbone that closely mimics angina—often triggered by swallowing hot or cold beverages.',
    supportingCriteria: [
      'Squeezing retrosternal pain triggered by swallowing or thermal drinks',
      'Co-existing mild dysphagia or regurgitation',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Because esophageal spasm responds identically to smooth-muscle relaxants as cardiac angina, acute coronary syndrome must always be excluded first with ECG/troponin before confirming esophageal motility testing.',
    alternativeCondition: 'Acute Coronary Syndrome / GERD (ICD-10: I20.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 78,
    medicalOutlook:
      'Once cardiac causes are cleared, high-resolution esophageal manometry confirms the diagnosis and targeted smooth-muscle relaxants relieve flares.',
    selfCareAdvice: [
      'Always clear new chest squeezing with urgent cardiac testing first; afterward, avoid very cold/hot drinks if swallowing triggers flares.',
    ],
    reference: {
      title: 'Esophageal Spasm Clinical Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/ency/article/000289.htm',
      snippet: 'Esophageal spasms cause painful contractions of the esophagus that can feel like cardiac chest pain.',
    },
  },
  {
    id: 'acute_pulmonary_embolism',
    name: 'Acute Pulmonary Embolism / Acute Respiratory Emergency Differential',
    icd10: 'ICD-10: I26.9',
    tier: 'tier_1_common',
    divergenceMarker:
      'Separated from Acute Bronchitis and Anxiety Hyperventilation by sudden resting air hunger paired with sharp pleuritic chest pain on deep breath, rapid heart rate, unilateral calf swelling, or coughing blood.',
    followUpQuestions: [
      'Did shortness of breath begin abruptly at rest alongside sharp chest pain when taking a deep breath?',
      'Have you noticed one-sided calf swelling/pain, recent long flights/immobility, surgery, or coughing blood?',
      'Is your resting heart rate noticeably fast alongside air hunger?',
    ],
    category: 'Acute Pulmonology & Vascular Medicine',
    allowedRegions: ['torso', 'head', 'lower_body', 'whole_body'],
    primaryLocations: ['heart_chest', 'lungs_breathing', 'shin_calf'],
    characteristicKeywords: [
      'shortness of breath', 'cant breathe', 'unable to breathe', 'gasping', 'coughing up blood',
      'hemoptysis', 'pulmonary embolism', 'pleuritic', 'calf swelling',
    ],
    symptomSignatures: [
      'Severe shortness of breath or inability to breathe at rest',
      'Coughing up blood or vomiting blood / black tarry stools',
    ],
    requiredAnyKeywords: ['shortness of breath', 'cant breathe', 'unable to breathe', 'gasping', 'coughing up blood', 'pulmonary embolism'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Sudden occlusion of pulmonary arterial branches (or severe acute airway/pleural compromise), causing abrupt inability to catch your breath at rest, fast pulse, sharp pain on inspiration, or coughing blood.',
    supportingCriteria: [
      'Severe dyspnea at rest or hemoptysis',
      'Risk factors such as immobility, leg swelling, or sudden pleuritic pain',
    ],
    ruleOutExplanation:
      'Urgent Differential Analysis: Evaluated against Asthma/Bronchitis (which feature wheezing/phlegm without unilateral calf swelling or hemoptysis) and Panic Hyperventilation; urgent pulse oximetry, D-dimer, and CT pulmonary angiography clarify safely.',
    alternativeCondition: 'Acute Asthma Exacerbation / Acute Bronchitis (ICD-10: J45.901)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Rapid hospital evaluation with oxygen monitoring and imaging promptly confirms or rules out pulmonary vascular events.',
    selfCareAdvice: [
      'Seek immediate emergency care for severe resting shortness of breath or coughing blood.',
    ],
    reference: {
      title: 'Pulmonary Embolism Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/pulmonaryembolism.html',
      snippet: 'Pulmonary embolism causes sudden shortness of breath, sharp chest pain, and sometimes coughing up blood.',
    },
  },
  {
    id: 'acute_surgical_abdomen_bleed',
    name: 'Acute Surgical Abdomen / Upper GI Hemorrhage Differential',
    icd10: 'ICD-10: R10.0 / K92.2',
    tier: 'tier_1_common',
    divergenceMarker:
      'Separated from routine IBS or Gastritis by involuntary abdominal wall rigidity ("board-like" belly), nonstop intractable vomiting, or upper GI bleeding signs (vomiting blood/coffee-ground material or black tarry melena stools).',
    followUpQuestions: [
      'Does your abdomen feel hard/board-like even when you try to relax, with severe pain on light movement or bumps?',
      'Have you seen dark black tarry stools, bright red blood, or coffee-ground vomit?',
      'Are you unable to keep sips of water down over the past 12–24 hours?',
    ],
    category: 'Acute Gastroenterology & General Surgery',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach', 'lower_belly'],
    characteristicKeywords: [
      'rigid abdomen', 'rigid belly', 'unbearable abdominal pain', 'nonstop vomiting',
      'vomiting blood', 'black tarry', 'melena', 'hematemesis', 'peritonitis',
    ],
    symptomSignatures: [
      'Sudden severe, unbearable abdominal pain with rigid belly or nonstop vomiting',
      'Coughing up blood or vomiting blood / black tarry stools',
    ],
    requiredAnyKeywords: ['rigid', 'unbearable abdominal', 'nonstop vomiting', 'vomiting blood', 'black tarry', 'hematemesis'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Acute peritoneal irritation (surgical abdomen from organ perforation, severe obstruction, or acute inflammation) or active gastrointestinal bleeding manifesting with abdominal rigidity, persistent vomiting, or bloody/tarry stools.',
    supportingCriteria: [
      'Severe abdominal rigidity, intractable vomiting, or GI bleeding markers',
    ],
    ruleOutExplanation:
      'Urgent Differential Analysis: Differentiated from non-surgical IBS/Gastritis by abdominal guarding/rigidity and bleeding signs; also contrasted against rare neurovisceral mimics like Acute Intermittent Porphyria (which lacks true peritoneal rebound/bleeding despite severe pain).',
    alternativeCondition: 'Acute Appendicitis / Acute Intermittent Porphyria (ICD-10: K35.8 / E80.21)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'Requires prompt hospital surgical exam, CBC/lactate labs, and abdominal CT or endoscopy.',
    selfCareAdvice: [
      'Avoid eating or drinking until evaluated urgently in an emergency department in case surgery or endoscopy is needed.',
    ],
    reference: {
      title: 'Gastrointestinal Bleeding & Acute Abdomen',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/gastrointestinalbleeding.html',
      snippet: 'Vomiting blood, black tarry stools, or sudden severe rigid abdominal pain require urgent hospital evaluation.',
    },
  },
  {
    id: 'acute_anaphylaxis_angioedema',
    name: 'Acute Anaphylaxis / Airway Angioedema',
    icd10: 'ICD-10: T78.2',
    tier: 'tier_1_common',
    divergenceMarker:
      'Separated from routine Allergic Rhinitis and chronic MCAS by rapidly progressing airway/tongue swelling, throat tightness, wheezing, or dizziness/blood-pressure drop within minutes of exposure.',
    followUpQuestions: [
      'Did tongue/lip swelling, throat tightness, or voice hoarseness start rapidly within minutes of eating a food, taking a drug, or an insect sting?',
      'Are you feeling faint, dizzy, or struggling to draw air smoothly?',
    ],
    category: 'Acute Allergy & Immunology',
    allowedRegions: ['head', 'torso', 'whole_body'],
    primaryLocations: ['mouth_lips_teeth', 'neck_cervical', 'lungs_breathing', 'heart_chest'],
    characteristicKeywords: [
      'anaphylaxis', 'throat closing', 'tongue swelling', 'lip swelling', 'hives', 'wheezing', 'airway',
    ],
    symptomSignatures: [
      'Severe shortness of breath or inability to breathe at rest',
    ],
    requiredAnyKeywords: ['anaphylaxis', 'throat closing', 'tongue swelling', 'lip swelling'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A rapid, potentially life-threatening systemic allergic reaction releasing massive histamine and inflammatory mediators across airway, skin, and circulatory systems.',
    supportingCriteria: [
      'Rapid throat closing, tongue swelling, or acute airway distress',
    ],
    ruleOutExplanation:
      'Urgent Differential Analysis: Evaluated against chronic Mast Cell Activation Syndrome (MCAS) and localized urticaria; airway edema or hypotension requires immediate epinephrine and emergency care.',
    alternativeCondition: 'Mast Cell Activation Syndrome (MCAS) (ICD-10: D89.42)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 92,
    medicalOutlook:
      'Immediate intramuscular epinephrine and emergency monitoring rapidly reverse airway swelling.',
    selfCareAdvice: [
      'Use an epinephrine auto-injector immediately if prescribed and call emergency medical services.',
    ],
    reference: {
      title: 'Anaphylaxis Clinical Emergency Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAID / NIH',
      url: 'https://medlineplus.gov/anaphylaxis.html',
      snippet: 'Anaphylaxis is a severe systemic allergic reaction causing airway swelling and breathing difficulty.',
    },
  },
  {
    id: 'cervical_strain',
    name: 'Cervical Muscle Strain / Neck Myofascial Pain',
    icd10: 'ICD-10: M54.2',
    category: 'Musculoskeletal / Cervical Spine',
    allowedRegions: ['head'],
    primaryLocations: ['neck_cervical', 'occiput_scalp'],
    characteristicKeywords: [
      'neck', 'stiff', 'shoulder', 'turning head', 'posture', 'cervical', 'glands', 'knot', 'base of skull',
    ],
    symptomSignatures: [
      'Gradual neck stiffness or aching shoulder-neck muscles',
    ],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Soft-tissue muscle strain or myofascial tightness in the cervical paraspinal and upper trapezius muscles, commonly linked to posture, desk work, or sleeping in an awkward position.',
    supportingCriteria: [
      'Aching and stiffness localized to neck and upper shoulder musculature',
      'Discomfort provoked by turning or tilting the head',
      'Absence of high fever, rash, or arm weakness',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out Migraine by localized cervical muscular stiffness without photophobia or throbbing brow pain; ruled out Cervical Radiculopathy when there is no shooting electrical numbness down the arm.',
    alternativeCondition: 'Tension-Type Headache (ICD-10: G44.2)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Usually improves within 1 to 3 weeks with gentle stretching, heat therapy, and ergonomic adjustments.',
    selfCareAdvice: [
      'Apply gentle moist heat to the neck muscles for 15 minutes twice daily.',
      'Perform slow chin-tuck and side-tilt neck stretches without forcing pain.',
      'Use a supportive pillow that keeps the neck neutral overnight.',
    ],
    reference: {
      title: 'Neck Pain & Cervical Strain Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/neckinjuriesanddisorders.html',
      snippet: 'Neck pain commonly stems from muscle strain, posture stress, or cervical soft-tissue tightness.',
    },
  },
  {
    id: 'seborrheic_scalp',
    name: 'Seborrheic Dermatitis / Scalp Folliculitis',
    icd10: 'ICD-10: L21.9',
    category: 'Dermatology / Scalp',
    allowedRegions: ['head'],
    primaryLocations: ['occiput_scalp'],
    characteristicKeywords: ['scalp', 'hair', 'dandruff', 'itchy scalp', 'flaking', 'red skin', 'occipital'],
    symptomSignatures: ['Localized itchy, scaly, or red skin patch without facial swelling'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A common inflammatory scalp condition causing flaking (dandruff), redness, and itching around hair follicles and the back of the scalp.',
    supportingCriteria: [
      'Pruritic, flaky, or erythematous patches on the scalp',
      'Recurrent or chronic flare pattern',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Tension Headache and Migraine by superficial skin scaling and itch rather than deep intracranial pain.',
    alternativeCondition: 'Scalp Psoriasis (ICD-10: L40.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Responds well to medicated anti-dandruff shampoos (ketoconazole, zinc pyrithione, or selenium sulfide).',
    selfCareAdvice: [
      'Use a gentle anti-dandruff shampoo containing zinc pyrithione or selenium sulfide 2–3 times weekly.',
      'Avoid scratching the scalp to prevent secondary skin irritation.',
    ],
    reference: {
      title: 'Seborrheic Dermatitis Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/ency/article/000963.htm',
      snippet: 'Seborrheic dermatitis is a common inflammatory skin condition causing flaky scales on the scalp.',
    },
  },
  {
    id: 'sinusitis',
    name: 'Acute Rhinosinusitis',
    icd10: 'ICD-10: J01.9',
    category: 'Otolaryngology',
    allowedRegions: ['head'],
    primaryLocations: ['nose_sinuses', 'forehead_temples', 'jaw_cheeks'],
    characteristicKeywords: [
      'sinus', 'blocked', 'stuffy', 'nose', 'congestion', 'runny', 'facial', 'pressure', 'cheekbones', 'smell',
    ],
    symptomSignatures: [
      'Pressure around cheekbones, bridge of nose, or forehead',
      'Blocked nose, sneezing, runny nose, or reduced smell',
    ],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Inflammation and mucous congestion of the paranasal sinus lining, producing facial pressure over the cheeks or forehead, nasal blockage, and reduced sense of smell.',
    supportingCriteria: [
      'Facial pain, pressure, or fullness centered over paranasal sinuses',
      'Nasal obstruction, congestion, or nasal discharge',
      'Pressure intensifies when leaning forward',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out Migraine because pain centers over the nasal bridge/cheekbones alongside nasal blockage; ruled out Dental Pulpitis when upper teeth are not sensitive to thermal triggers.',
    alternativeCondition: 'Allergic Rhinitis (ICD-10: J30.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Over 85% of acute sinus episodes are viral and improve within 7 to 10 days with saline irrigation and hydration.',
    selfCareAdvice: [
      'Use sterile isotonic saline nasal sprays or sinus rinses twice daily.',
      'Apply warm moist compresses across the cheeks and nose bridge.',
      'Stay well hydrated and use a clean cool-mist humidifier.',
    ],
    reference: {
      title: 'Sinusitis & Sinus Infections',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/sinusitis.html',
      snippet: 'Sinusitis is inflammation of the paranasal tissue lining, causing sinus blockage and facial pressure.',
    },
  },
  {
    id: 'allergic_rhinitis',
    name: 'Allergic Rhinitis',
    icd10: 'ICD-10: J30.9',
    category: 'Allergy & Immunology / Otolaryngology',
    allowedRegions: ['head'],
    primaryLocations: ['nose_sinuses', 'eyes_eyelids'],
    characteristicKeywords: ['sneezing', 'allergy', 'runny nose', 'itchy nose', 'watery', 'pollen', 'dust', 'blocked nose'],
    symptomSignatures: [
      'Blocked nose, sneezing, runny nose, or reduced smell',
      'Red, itchy, watery, or gritty eyes / puffy eyelid',
    ],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An immune-mediated nasal mucosa response to airborne allergens (pollen, dust mites, pet dander), producing sneezing, clear runny nose, congestion, and itchy watery eyes.',
    supportingCriteria: [
      'Recurrent sneezing with clear nasal discharge and nasal congestion',
      'Often accompanied by itchy, watery eyes',
      'Absence of high fever or severe unilateral facial pain',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Acute Bacterial Sinusitis by clear watery discharge, prominent sneezing/itchiness, and absence of fever.',
    alternativeCondition: 'Acute Viral Rhinosinusitis (ICD-10: J01.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Well controlled with allergen avoidance, saline nasal sprays, and clinician-guided antihistamines or nasal corticosteroids.',
    selfCareAdvice: [
      'Rinse nasal passages with sterile saline after outdoor allergen exposure.',
      'Keep bedroom windows closed during high-pollen mornings and wash bedding weekly.',
    ],
    reference: {
      title: 'Allergic Rhinitis Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/hayfever.html',
      snippet: 'Allergic rhinitis causes sneezing, stuffy or runny nose, and itchy eyes when inhaling allergens.',
    },
  },
  {
    id: 'otitis_media',
    name: 'Acute Otitis Media / Eustachian Tube Dysfunction',
    icd10: 'ICD-10: H66.9',
    category: 'Otolaryngology',
    allowedRegions: ['head'],
    primaryLocations: ['ears_hearing'],
    characteristicKeywords: [
      'earache', 'blocked ear', 'ear fullness', 'muffled', 'wax', 'fluid behind eardrum', 'ear infection',
    ],
    symptomSignatures: ['Earache, blocked ear, ringing (tinnitus), or muffled hearing'],
    requiredAnyKeywords: ['earache', 'blocked ear', 'muffled', 'ringing', 'tinnitus', 'ear infection', 'eardrum'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Inflammation or fluid buildup behind the eardrum in the middle ear or Eustachian tube, generating localized earache, muffled hearing, ear fullness, or ringing.',
    supportingCriteria: [
      'Localized deep earache with pressure or fullness',
      'Muffled conductive hearing or ringing in the affected ear',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out TMJ Dysfunction when pain is inside the ear canal/middle ear without jaw clicking; ruled out BPPV when earache or muffled hearing dominates over brief positional spinning.',
    alternativeCondition: 'Cerumen Impaction / Otitis Externa (ICD-10: H61.2)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Many mild middle-ear and Eustachian tube episodes clear within 1 to 2 weeks; persistent ear pain or fluid warrants an otoscopic ear exam.',
    selfCareAdvice: [
      'Avoid inserting cotton swabs or sharp objects into the ear canal.',
      'Apply a warm cloth over the outer ear for comfort.',
    ],
    reference: {
      title: 'Ear Infection (Otitis Media)',
      source: 'MedlinePlus',
      journalOrOrg: 'NIH / NIDCD',
      url: 'https://medlineplus.gov/earinfections.html',
      snippet: 'Ear infections occur when middle ear fluid becomes inflamed, causing earache and muffled hearing.',
    },
  },
  {
    id: 'bppv',
    name: 'Benign Paroxysmal Positional Vertigo (BPPV)',
    icd10: 'ICD-10: H81.1',
    category: 'Otolaryngology / Neurotology',
    allowedRegions: ['head'],
    primaryLocations: ['ears_hearing', 'forehead_temples'],
    characteristicKeywords: [
      'spinning', 'vertigo', 'dizzy', 'room-spinning', 'room spins', 'rolling over', 'bed', 'tilting', 'looking up', 'positional', 'head movement', 'seconds',
    ],
    symptomSignatures: [
      'Room-spinning dizziness (vertigo) triggered by rolling over in bed or tilting head',
      'Mild lightheadedness or spinning sensation (vertigo)',
    ],
    requiredAnyKeywords: ['spinning', 'vertigo', 'dizzy', 'rolling over', 'room spins', 'tilting'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'A mechanical inner-ear condition caused by tiny displaced calcium crystals in the semicircular canals, triggering brief spinning sensations when changing head position.',
    supportingCriteria: [
      'Brief episodic spinning triggered by positional head changes',
      'Absence of focal limb weakness or speech difficulty',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out Migraine when rotational vertigo on head turns is the primary complaint rather than pulsating headache; separated from Otitis Media when hearing is normal and brief spinning is provoked by rolling in bed.',
    alternativeCondition: 'Vestibular Neuritis (ICD-10: H81.2)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'High resolution rate using guided particle repositioning maneuvers (such as the Epley maneuver).',
    selfCareAdvice: [
      'Move slowly when rolling over in bed or standing up.',
      'Avoid sudden rapid head tilts until evaluated.',
    ],
    reference: {
      title: 'Benign Positional Vertigo (BPPV)',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/ency/article/001420.htm',
      snippet: 'BPPV causes brief spinning sensations triggered by changes in head position.',
    },
  },
  {
    id: 'conjunctivitis',
    name: 'Acute Conjunctivitis / Dry Eye Irritation',
    icd10: 'ICD-10: H10.9',
    category: 'Ophthalmology',
    allowedRegions: ['head'],
    primaryLocations: ['eyes_eyelids'],
    characteristicKeywords: ['pink eye', 'gritty', 'watery', 'crusting', 'red eye', 'itchy eye', 'eyelid', 'eye', 'eyes'],
    symptomSignatures: ['Red, itchy, watery, or gritty eyes / puffy eyelid'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Inflammation or dryness of the clear membrane covering the white of the eye and inner eyelids, presenting with redness, gritty discomfort, tearing, or eyelid puffiness.',
    supportingCriteria: [
      'Diffuse eye redness and gritty/itchy irritation',
      'Watery or mild discharge without severe deep eye pain or vision loss',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out Migraine and Sinusitis because discomfort is localized to the ocular surface and eyelids rather than brow or sinus cavities.',
    alternativeCondition: 'Allergic Conjunctivitis / Blepharitis (ICD-10: H10.1)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Viral and mild allergic eye irritation generally settle over 5 to 10 days with preservative-free lubricating drops and eyelid hygiene.',
    selfCareAdvice: [
      'Apply cool compresses over closed eyelids to relieve itching or puffiness.',
      'Wash hands thoroughly and pause contact lens wear until redness clears.',
    ],
    reference: {
      title: 'Conjunctivitis (Pink Eye) Reference',
      source: 'MedlinePlus',
      journalOrOrg: 'National Eye Institute / NIH',
      url: 'https://medlineplus.gov/conjunctivitis.html',
      snippet: 'Conjunctivitis is inflammation of the clear membrane covering the eye and inner eyelids.',
    },
  },
  {
    id: 'pharyngitis',
    name: 'Acute Pharyngotonsillitis',
    icd10: 'ICD-10: J02.9',
    category: 'Otolaryngology / Infectious Disease',
    allowedRegions: ['head'],
    primaryLocations: ['mouth_throat', 'neck_cervical'],
    characteristicKeywords: ['sore throat', 'tonsils', 'swallowing', 'scratchy', 'pharynx', 'hoarse', 'throat', 'lymph nodes'],
    symptomSignatures: [
      'Sore, scratchy throat or pain when swallowing',
      'Tender or swollen lymph nodes in the neck or underarm',
    ],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Inflammation of the throat (pharynx) and tonsils causing painful swallowing, scratchiness, hoarse voice, and tender neck lymph glands.',
    supportingCriteria: [
      'Pain when swallowing localized to the throat',
      'Tender cervical lymph nodes or scratchy throat irritation',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out Gastroesophageal Reflux (GERD) when acute sore throat and tender neck glands occur without post-meal heartburn.',
    alternativeCondition: 'Viral Laryngitis (ICD-10: J04.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'Most viral sore throats resolve in 5 to 7 days; bacterial strep throat can be confirmed with a simple rapid swab.',
    selfCareAdvice: [
      'Gargle gently with warm salt water several times a day.',
      'Sip warm broths or tea with honey and stay well hydrated.',
    ],
    reference: {
      title: 'Sore Throat (Pharyngitis)',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/sorethroat.html',
      snippet: 'Sore throat is pain or irritation of the throat that often worsens when swallowing.',
    },
  },
  {
    id: 'dental_pulpitis',
    name: 'Dental Pulpitis / Gingival Inflammation',
    icd10: 'ICD-10: K04.0',
    category: 'Dentistry & Oral Health',
    allowedRegions: ['head'],
    primaryLocations: ['mouth_lips_teeth'],
    characteristicKeywords: ['tooth', 'toothache', 'teeth', 'gums', 'mouth ulcers', 'sore tongue', 'lips', 'bleeding gums'],
    symptomSignatures: ['Toothache, bleeding gums, mouth ulcers, or sore tongue'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Inflammation of dental pulp tissue or gingival mucosa causing localized toothache, gum tenderness, or oral ulceration aggravated by hot, cold, or chewing.',
    supportingCriteria: [
      'Localized oral, dental, or gingival discomfort',
      'Sensitivity when eating, brushing, or drinking hot/cold liquids',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out Sinusitis and TMJ when symptoms localize to a specific tooth, gum line, or oral ulcer.',
    alternativeCondition: 'Aphthous Stomatitis / Gingivitis (ICD-10: K12.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'Dental evaluation resolves root causes effectively; aphthous mouth ulcers typically heal within 7 to 14 days.',
    selfCareAdvice: [
      'Rinse gently with warm salt water after meals.',
      'Avoid overly hot, cold, acidic, or crunchy foods on the tender side.',
    ],
    reference: {
      title: 'Toothache & Dental Disorders',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDCR / NIH',
      url: 'https://medlineplus.gov/toothdisorders.html',
      snippet: 'Tooth disorders include pulpitis, gum inflammation, and toothache.',
    },
  },
  {
    id: 'tmj',
    name: 'Temporomandibular Joint (TMJ) Dysfunction',
    icd10: 'ICD-10: M26.60',
    category: 'Oral & Maxillofacial',
    allowedRegions: ['head'],
    primaryLocations: ['jaw_cheeks', 'ears_hearing'],
    characteristicKeywords: ['jaw', 'clicking', 'chewing', 'clench', 'teeth grinding', 'cheek'],
    symptomSignatures: ['Jaw soreness or clicking when chewing'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Mechanical irritation of the jaw joint and chewing muscles causing clicking, jaw soreness, or cheek tightness while chewing or yawning.',
    supportingCriteria: [
      'Jaw or cheek ache worsened by chewing',
      'Clicking or popping sensation near the ear during jaw movement',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out Otitis Media when hearing is normal and discomfort is provoked specifically by jaw motion.',
    alternativeCondition: 'Myofascial Masseter Strain (ICD-10: M79.1)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Responds strongly to soft foods, warm compresses, and avoiding teeth clenching.',
    selfCareAdvice: [
      'Eat softer foods temporarily and avoid gum chewing.',
      'Apply warm moist heat to the cheek and jaw joint for 15 minutes.',
    ],
    reference: {
      title: 'TMJ Disorders Comprehensive Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDCR / NIH',
      url: 'https://medlineplus.gov/temporomandibularjointdysfunction.html',
      snippet: 'TMJ disorders cause tenderness in the jaw joint and muscles that control jaw movement.',
    },
  },

  // ==========================================
  // TORSO - DIGESTIVE, ABDOMINAL & PELVIC
  // ==========================================
  {
    id: 'ibs',
    name: 'Irritable Bowel Syndrome (IBS)',
    icd10: 'ICD-10: K58.0',
    category: 'Gastroenterology',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'lower_belly', 'belly_stomach'],
    characteristicKeywords: [
      'ibs', 'irritable bowel', 'abdomen', 'abdominal', 'bloating', 'cramping', 'belly', 'stomach', 'diarrhea',
      'constipation', 'gas', 'bowel', 'stool', 'loose', 'watery stools', 'navel', 'fullness', 'tenesmus',
    ],
    symptomSignatures: [
      'Lower abdomen / belly cramping or aching around the navel',
      'Abdominal bloating, visible distension, fullness after meals, or excess gas',
      'Abdominal pain or cramping that feels better after passing stool or gas',
      'Loose, frequent, or watery stools (or urgent morning bowel movements)',
      'Infrequent, hard, or straining bowel movements (or incomplete emptying)',
      'Alternating diarrhea & constipation, or whitish mucus in stool',
    ],
    requiredAnyKeywords: [
      'ibs', 'irritable bowel', 'bloating', 'cramping', 'diarrhea', 'constipation', 'bowel', 'stool', 'gas', 'belly',
    ],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A disorder of gut-brain interaction affecting the large intestine, marked by recurrent abdominal cramping, bloating, excess gas, and altered bowel habits (diarrhea, constipation, or alternating between both).',
    supportingCriteria: [
      'Abdominal pain or cramping related to bowel movements',
      'Altered stool frequency or consistency (loose stools or constipation)',
      'Abdominal bloating, distension, and gas often persisting over weeks or months',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Strictly localized to gastrointestinal torso anatomy; distinguished from GERD by lower abdominal cramping and altered bowel habits rather than post-meal chest heartburn; distinguished from Inflammatory Bowel Disease (Crohn/Colitis) by absence of bloody stool, fever, or unintentional weight loss.',
    alternativeCondition: 'Functional Dyspepsia / Food Intolerance (ICD-10: K30)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'A manageable chronic functional condition that improves significantly with trigger food tracking (such as low-FODMAP adjustments), soluble fiber, hydration, and gut-brain stress regulation.',
    selfCareAdvice: [
      'Track meals and bowel symptoms in a diary to spot trigger foods (dairy, artificial sweeteners, high-FODMAP items).',
      'Introduce soluble fiber (such as oats or psyllium) gradually with plenty of water.',
      'Eat smaller, unhurried meals and incorporate light daily movement to support bowel motility.',
    ],
    reference: {
      title: 'Irritable Bowel Syndrome (IBS)',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/irritablebowelsyndrome.html',
      snippet: 'IBS is a common functional GI disorder affecting the large intestine, causing cramping, abdominal pain, bloating, gas, and altered bowel habits.',
    },
  },
  {
    id: 'gerd',
    name: 'Gastroesophageal Reflux Disease (GERD)',
    icd10: 'ICD-10: K21.9',
    category: 'Gastroenterology',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach', 'heart_chest'],
    characteristicKeywords: [
      'heartburn', 'acid', 'reflux', 'gerd', 'lying down', 'after eating', 'chest bone', 'sour', 'regurgitation', 'belching',
    ],
    symptomSignatures: [
      'Heartburn or sour acid rising behind chest bone after eating or lying down',
    ],
    durationPreference: 'any',
    plainLanguageExplanation:
      'A chronic digestive condition where stomach acid repeatedly flows upward into the esophagus, causing retrosternal heartburn and burning discomfort after meals or when lying flat.',
    supportingCriteria: [
      'Burning sensation behind the breastbone (heartburn) after meals',
      'Worsening when lying down or bending over',
      'Acidic or sour taste sensation',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from IBS by upper retrosternal/epigastric acid burning after meals rather than lower bowel cramps or diarrhea; distinguished from Costochondritis because discomfort relates to meals/posture rather than rib palpation.',
    alternativeCondition: 'Functional Dyspepsia / Gastritis (ICD-10: K29.7)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Highly responsive to meal-timing adjustments, head-of-bed elevation, and clinician-guided acid management.',
    selfCareAdvice: [
      'Remain upright for at least 3 hours after meals before lying down.',
      'Elevate the head of your bed slightly and limit trigger foods (fatty meals, coffee, citrus, mint).',
    ],
    reference: {
      title: 'GERD (Acid Reflux) Comprehensive Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/gerd.html',
      snippet: 'GERD occurs when stomach acid backs up into the esophagus, causing persistent heartburn.',
    },
  },
  {
    id: 'gastritis_dyspepsia',
    name: 'Gastritis / Functional Dyspepsia',
    icd10: 'ICD-10: K29.7 / K30',
    category: 'Gastroenterology',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach'],
    characteristicKeywords: [
      'gnawing', 'upper belly', 'upper abdomen', 'epigastric', 'gastritis', 'stomach ache', 'early fullness', 'nausea', 'indigestion', 'early satiety',
    ],
    symptomSignatures: [
      'Gnawing ache or burning in upper abdomen / stomach area',
      'Feeling overly full after a few bites (early fullness) or slow heavy digestion',
      'Abdominal bloating, visible distension, fullness after meals, or excess gas',
      'Mild nausea, queasiness, or reduced appetite',
    ],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Irritation of the stomach lining or upper digestive sensitivity producing gnawing upper abdominal aching, early fullness after small meals, and mild nausea.',
    supportingCriteria: [
      'Epigastric burning or gnawing pain in the upper stomach area',
      'Early satiety (feeling full after small portions) and mild nausea',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from IBS by upper epigastric localization and early fullness rather than lower abdominal cramping with diarrhea/constipation.',
    alternativeCondition: 'Gastroesophageal Reflux Disease (ICD-10: K21.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Improves with bland meals, avoiding NSAID irritation, and evaluating persistent symptoms for H. pylori.',
    selfCareAdvice: [
      'Eat smaller, frequent bland meals and avoid NSAID pain relievers on an empty stomach.',
      'Limit alcohol, spicy foods, and carbonated beverages while symptoms settle.',
    ],
    reference: {
      title: 'Gastritis & Indigestion Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/gastritis.html',
      snippet: 'Gastritis is inflammation of the stomach lining causing upper abdominal aching, nausea, and early fullness.',
    },
  },
  {
    id: 'uti',
    name: 'Lower Urinary Tract Infection (Cystitis)',
    icd10: 'ICD-10: N39.0',
    category: 'Urology / Primary Care',
    allowedRegions: ['torso'],
    primaryLocations: ['pelvic_bladder'],
    characteristicKeywords: ['urinating', 'burning', 'pee', 'urine', 'bladder', 'pelvic', 'frequency', 'dysuria', 'uti'],
    symptomSignatures: ['Burning sensation or increased frequency when urinating'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Bacterial irritation of the bladder and urinary tract causing burning during urination (dysuria), frequent urge to urinate, and mild lower pelvic pressure.',
    supportingCriteria: [
      'Burning discomfort on urination',
      'Increased urinary urgency and frequency',
      'Suprapubic or lower pelvic pressure',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from IBS by urinary burning and frequency rather than bowel stool changes; distinguished from Pyelonephritis by absence of high fever or severe flank pain.',
    alternativeCondition: 'Overactive Bladder / Interstitial Cystitis (ICD-10: N32.81)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'Easily confirmed via quick urinalysis and treated effectively with targeted medical care.',
    selfCareAdvice: [
      'Drink plenty of water throughout the day to flush the urinary tract.',
      'Avoid bladder irritants like caffeine, alcohol, and citrus until symptoms clear.',
    ],
    reference: {
      title: 'Urinary Tract Infections (UTI)',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/urinarytractinfections.html',
      snippet: 'Urinary tract infections cause burning urination, frequent urges, and lower pelvic discomfort.',
    },
  },
  {
    id: 'flank_strain_stone',
    name: 'Flank Muscle Strain / Early Renal Colic Screen',
    icd10: 'ICD-10: R10.9 / M62.8',
    category: 'Urology / Musculoskeletal',
    allowedRegions: ['torso'],
    primaryLocations: ['sides_flanks'],
    characteristicKeywords: ['flank', 'kidney', 'side', 'waist', 'mid-back', 'stone'],
    symptomSignatures: ['Dull ache on one side of the waist or mid-back (kidney area)'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Unilateral pain in the side of the waist or costovertebral flank, commonly caused either by oblique/back muscle strain or early kidney/urinary stone irritation.',
    supportingCriteria: [
      'Dull or colicky ache localized to one side of the waist or mid-back',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from IBS by unilateral flank/kidney-area focus rather than central/lower intestinal cramping.',
    alternativeCondition: 'Nephrolithiasis / Kidney Stone (ICD-10: N20.0)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 81,
    medicalOutlook:
      'Muscular flank aches ease with rest and heat; colicky waves or urinary blood require prompt clinical imaging/urinalysis.',
    selfCareAdvice: [
      'Stay well hydrated with water and monitor for fever or blood in urine.',
      'Avoid heavy twisting or lifting until the flank ache resolves.',
    ],
    reference: {
      title: 'Kidney Stones & Flank Pain',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/kidneystones.html',
      snippet: 'Flank pain on one side of the waist can reflect muscular strain or urinary tract stones.',
    },
  },

  // ==========================================
  // TORSO - CHEST, HEART, LUNGS & BACK
  // ==========================================
  {
    id: 'costochondritis',
    name: 'Costochondritis (Chest Wall Syndrome)',
    icd10: 'ICD-10: M94.0',
    category: 'Musculoskeletal / Thoracic',
    allowedRegions: ['torso'],
    primaryLocations: ['ribs_breast', 'heart_chest'],
    characteristicKeywords: [
      'rib', 'tender', 'touch', 'palpation', 'twisting', 'chest wall', 'pressing', 'breast', 'collarbone',
    ],
    symptomSignatures: ['Localized rib or chest wall soreness when pressing or twisting'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Benign inflammation of the cartilage connecting the ribs to the breastbone, causing localized anterior chest wall soreness that worsens when pressing on the ribs or twisting.',
    supportingCriteria: [
      'Localized rib or sternal tenderness reproduced by pressing or twisting',
      'Absence of crushing exertional pain radiating to arm or jaw',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from cardiac ischemia because tenderness is reproducible by direct touch and torso twisting; distinguished from GERD by lack of acid regurgitation after meals.',
    alternativeCondition: 'Intercostal Muscle Strain (ICD-10: S29.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Self-limiting musculoskeletal condition that typically resolves over 2 to 6 weeks.',
    selfCareAdvice: [
      'Pause heavy upper-body lifting and forceful torso twisting.',
      'Apply a warm compress over the tender rib cartilage for 15 minutes twice daily.',
    ],
    reference: {
      title: 'Costochondritis Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/ency/article/000164.htm',
      snippet: 'Costochondritis causes localized tenderness in the chest wall cartilage where ribs meet the sternum.',
    },
  },
  {
    id: 'benign_pvcs',
    name: 'Benign Premature Ventricular Contractions (PVCs) / Palpitations',
    icd10: 'ICD-10: R00.2',
    category: 'Cardiology',
    allowedRegions: ['torso'],
    primaryLocations: ['heart_chest'],
    characteristicKeywords: ['flutter', 'skip', 'palpitation', 'fast pulse', 'caffeine', 'heart', 'skipped beats'],
    symptomSignatures: ['Mild occasional heart flutter, skipped beats, or fast pulse at rest'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Occasional early heartbeats producing a brief sensation of fluttering, skipped beats, or a slightly fast pulse at rest, frequently triggered by stress, poor sleep, or caffeine.',
    supportingCriteria: [
      'Momentary skipped beats or flutter sensation without fainting or chest crushing',
      'Often triggered by caffeine, fatigue, or stress',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Costochondritis by internal rhythm flutter rather than rib-touch soreness; routine resting palpitations without syncope or crushing pain warrant a calm routine ECG check.',
    alternativeCondition: 'Sinus Tachycardia (ICD-10: R00.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Isolated benign palpitations commonly settle with stimulant reduction, hydration, and sleep restoration.',
    selfCareAdvice: [
      'Cut back on coffee, energy drinks, nicotine, and alcohol.',
      'Prioritize 7–8 hours of regular sleep and slow breathing exercises.',
    ],
    reference: {
      title: 'Heart Palpitations & Arrhythmias',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/ency/article/003081.htm',
      snippet: 'Heart palpitations are feelings of skipped heartbeats or fluttering often triggered by stress or caffeine.',
    },
  },
  {
    id: 'acute_bronchitis',
    name: 'Acute Viral Bronchitis / Reactive Airway Cough',
    icd10: 'ICD-10: J20.9',
    category: 'Pulmonology / Respiratory',
    allowedRegions: ['torso'],
    primaryLocations: ['lungs_breathing'],
    characteristicKeywords: ['cough', 'phlegm', 'wheezing', 'mucus', 'lungs', 'breathing', 'shortness of breath', 'bronchitis'],
    symptomSignatures: [
      'Cough producing clear, yellow, or green phlegm / wheezing',
      'Persistent dry or tickly cough',
      'Mild shortness of breath or tiring quickly when climbing stairs',
    ],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Inflammation of the bronchial airways causing persistent dry or mucus-producing cough, mild wheezing, and airway sensitivity following a respiratory irritation or cold.',
    supportingCriteria: [
      'Persistent cough with or without phlegm or mild wheeze',
      'Localized bronchial irritation without high fever or resting air hunger',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from GERD cough by productive bronchial phlegm/wheezing; distinguished from Pneumonia when there is no high fever, pleuritic pain, or resting hypoxia.',
    alternativeCondition: 'Mild Asthma / Post-Infectious Cough (ICD-10: J45.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Acute viral bronchitis generally improves over 1 to 3 weeks with hydration, humidity, and avoiding smoke.',
    selfCareAdvice: [
      'Use a clean cool-mist humidifier and stay well hydrated to thin airway mucus.',
      'Avoid smoke, vaping, and strong chemical fumes.',
    ],
    reference: {
      title: 'Acute Bronchitis Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/acutebronchitis.html',
      snippet: 'Acute bronchitis is inflammation of the bronchial tubes causing cough, mucus, and airway irritation.',
    },
  },
  {
    id: 'lumbar_strain',
    name: 'Lumbar Muscle Strain / Mechanical Back Pain',
    icd10: 'ICD-10: M54.5',
    category: 'Musculoskeletal / Spine',
    allowedRegions: ['torso'],
    primaryLocations: ['lower_back_lumbar', 'upper_back_shoulders'],
    characteristicKeywords: ['lower back', 'lumbar', 'upper back', 'shoulder blades', 'knots', 'stiffness', 'lifting', 'sitting'],
    symptomSignatures: [
      'Lower back stiffness worse in the morning or after sitting',
      'Tightness or knots between the shoulder blades',
      'Localized muscle soreness or tightness after exercise or lifting',
    ],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Soft-tissue strain or postural stiffness of the spinal muscles along the lower back or between the shoulder blades, commonly provoked by sitting, lifting, or muscle fatigue.',
    supportingCriteria: [
      'Localized spinal muscle stiffness or aching',
      'Worse after prolonged sitting or physical exertion',
      'Absence of bladder/bowel loss or leg numbness',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Lumbar Radiculopathy (Sciatica) when pain stays in the back without shooting numbness down the leg; distinguished from Kidney Flank pain by midline spinal stiffness.',
    alternativeCondition: 'Thoracic / Lumbar Facet Irritation (ICD-10: M54.6)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Most mechanical back strains improve significantly within 2 to 4 weeks with gentle walking and posture care.',
    selfCareAdvice: [
      'Stay gently active with short walks rather than prolonged bed rest.',
      'Apply a warm pad for 15–20 minutes and take hourly posture breaks from sitting.',
    ],
    reference: {
      title: 'Back Pain Clinical Information',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/backpain.html',
      snippet: 'Mechanical back pain stems from muscle strain, posture, or spinal joint stiffness.',
    },
  },

  // ==========================================
  // TORSO - SHOULDERS, ARMS, HANDS, FINGERS & NAILS
  // ==========================================
  {
    id: 'lateral_epicondylitis',
    name: 'Lateral Epicondylitis (Tennis Elbow)',
    icd10: 'ICD-10: M77.1',
    tier: 'tier_1_common',
    anatomicalSite: 'Outer (lateral) elbow epicondyle and extensor carpi radialis brevis tendon',
    expectedMissingCriteria: [
      'Physical tenderness directly over the lateral humeral epicondyle',
      'Pain reproduction with resisted wrist extension (Cozen test) or middle-finger extension',
    ],
    followUpQuestions: [
      'Is tenderness focused strictly on the bony outer bump of the elbow when gripping or lifting with palm down?',
      'Does raising your arm overhead or moving the shoulder reproduce any pain (to verify whether shoulder involvement is present)?',
      'Have you noticed numbness or tingling radiating into the ring or little fingers?',
    ],
    recommendedTests: [
      'Focused musculoskeletal elbow exam (palpation of lateral epicondyle & resisted wrist extension / Cozen test)',
      'Cervical spine & shoulder screening only if radiating pain or shoulder motion limitation is reported',
      'Plain elbow X-ray or musculoskeletal ultrasound only if symptoms fail conservative care or trauma occurred',
    ],
    category: 'Orthopedics / Upper Extremity Tendinopathy',
    allowedRegions: ['torso'],
    primaryLocations: ['upper_arm_elbow'],
    characteristicKeywords: [
      'outer elbow', 'lateral elbow', 'tennis elbow', 'epicondyl', 'gripping', 'coffee cup',
      'wrist extension', 'forearm extensor', 'shaking hands', 'elbow',
    ],
    symptomSignatures: [
      'Tenderness on outer bony side of elbow worsened by gripping or wrist extension (no shoulder pain)',
      'Shoulder stiffness or outer elbow pain when lifting, reaching, or gripping',
    ],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Micro-tearing and tendinopathy of the wrist extensor tendon origin on the outer bony bump of the elbow (lateral epicondyle), causing sharp or aching outer-elbow pain during gripping, twisting, or lifting.',
    supportingCriteria: [
      'Tenderness localized strictly to the lateral (outer) elbow',
      'Pain provoked by gripping, lifting objects palm-down, or resisted wrist extension without shoulder symptoms',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Anatomically distinct from Rotator Cuff Tendinopathy (shoulder/subacromial pain with overhead arm elevation) and from Radial Tunnel / Cubital Tunnel nerve compression (which produces nerve tingling or deep dorsal forearm aching).',
    alternativeCondition: 'Radial Tunnel Syndrome / Forearm Extensor Strain (ICD-10: G56.3 / M77.8)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Most cases improve steadily within 6–12 weeks with load modification, eccentric forearm strengthening, and counterforce bracing.',
    selfCareAdvice: [
      'Lift objects with palm facing upward (supinated) to offload the outer-elbow extensor tendon.',
      'Consider a counterforce forearm strap below the elbow during gripping tasks if advised by a clinician.',
    ],
    reference: {
      title: 'Elbow Injuries and Disorders (Lateral Epicondylitis)',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/elbowinjuriesanddisorders.html',
      snippet: 'Lateral epicondylitis causes pain and tenderness on the outside of the elbow aggravated by gripping and wrist extension.',
    },
  },
  {
    id: 'rotator_cuff_tendinopathy',
    name: 'Rotator Cuff Tendinopathy / Shoulder Impingement',
    icd10: 'ICD-10: M75.1',
    tier: 'tier_1_common',
    anatomicalSite: 'Glenohumeral joint / subacromial rotator cuff tendons (shoulder)',
    expectedMissingCriteria: [
      'Painful arc during overhead arm abduction (60–120 degrees)',
      'Neer/Hawkins impingement or resisted external rotation shoulder exam findings',
    ],
    followUpQuestions: [
      'Does lifting your arm overhead or reaching behind your back reproduce the shoulder pain?',
      'Does lying on the affected shoulder at night wake you up?',
    ],
    recommendedTests: [
      'Focused shoulder physical exam (active/passive range of motion, painful arc, Hawkins-Kennedy & empty-can maneuvers)',
      'Shoulder X-ray or diagnostic ultrasound/MRI if significant weakness or suspected full-thickness tear',
    ],
    category: 'Orthopedics / Shoulder Disorders',
    allowedRegions: ['torso'],
    primaryLocations: ['shoulder_armpit'],
    characteristicKeywords: [
      'shoulder', 'rotator cuff', 'overhead', 'deltoid', 'armpit', 'subacromial',
      'lying on shoulder', 'reaching behind', 'shoulder stiffness', 'impingement',
    ],
    symptomSignatures: [
      'Deep outer shoulder pain worsened by raising arm overhead or lying on that shoulder',
      'Shoulder stiffness or outer elbow pain when lifting, reaching, or gripping',
    ],
    requiredAnyKeywords: ['shoulder', 'rotator cuff', 'overhead', 'armpit', 'deltoid', 'subacromial', 'impingement'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Irritation or impingement of the rotator cuff tendons beneath the acromion of the shoulder, causing deep outer-shoulder ache when lifting the arm overhead, reaching behind the back, or lying on the shoulder.',
    supportingCriteria: [
      'Deep aching localized to the shoulder/lateral deltoid rather than the elbow or wrist',
      'Pain provoked by overhead elevation or lying on the affected shoulder',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Anatomically localized to the shoulder girdle; distinguished from Lateral Epicondylitis (outer elbow pain on gripping without shoulder motion pain) and Adhesive Capsulitis (global passive range-of-motion loss).',
    alternativeCondition: 'Adhesive Capsulitis / Subacromial Bursitis (ICD-10: M75.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Improves reliably with targeted scapular/rotator cuff physical therapy and overhead load modification.',
    selfCareAdvice: [
      'Temporarily avoid painful overhead lifting and avoid sleeping directly on the painful shoulder.',
    ],
    reference: {
      title: 'Shoulder Injuries and Disorders',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/shoulderinjuriesanddisorders.html',
      snippet: 'Rotator cuff disorders cause shoulder pain during overhead movement and night pain when lying on the shoulder.',
    },
  },
  {
    id: 'de_quervains_tenosynovitis',
    name: "De Quervain's Tenosynovitis",
    icd10: 'ICD-10: M65.4',
    tier: 'tier_1_common',
    anatomicalSite: 'Thumb-side (radial styloid) first dorsal extensor compartment tendon sheath at the wrist',
    expectedMissingCriteria: [
      'Physical Finkelstein maneuver tenderness along the radial styloid',
      'Absence of median-nerve palmar sensory loss (monofilament/Phalen check)',
    ],
    followUpQuestions: [
      'Does bending your thumb into your palm and tilting the wrist toward your pinky finger (Finkelstein motion) sharply reproduce the thumb-side wrist pain?',
      'Do you experience any numbness or pins-and-needles in your thumb, index, or middle fingers?',
      'Did the pain follow repetitive pinching, smartphone thumb scrolling, wringing, or lifting a child?',
    ],
    recommendedTests: [
      'Focused wrist & tendon exam (radial styloid palpation and Finkelstein / Eichhoff maneuver)',
      'Thumb CMC grind test (to distinguish De Quervain tenosynovitis from thumb base osteoarthritis)',
    ],
    category: 'Orthopedics / Tendon & Sheath Disorders',
    allowedRegions: ['torso'],
    primaryLocations: ['wrist', 'fingers_thumbs'],
    characteristicKeywords: [
      'thumb-side', 'thumb side', 'radial wrist', 'radial styloid', 'moving thumb', 'thumb movement',
      'pinching', 'twisting wrist', 'de quervain', 'finkelstein', 'tendon', 'lifting baby',
    ],
    symptomSignatures: [
      'Pain on thumb-side of wrist worsened by moving thumb, pinching, or twisting wrist',
    ],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Inflammation and narrowing of the tendon sheath on the thumb side (radial side) of the wrist (abductor pollicis longus and extensor pollicis brevis tendons), producing sharp tendon pain with thumb movement, pinching, or twisting—without true nerve tingling.',
    supportingCriteria: [
      'Localized tenderness on the thumb-side (radial) wrist rather than center palm or little-finger side',
      'Mechanical tendon pain aggravated by thumb movement or gripping rather than median-nerve numbness',
    ],
    ruleOutExplanation:
      "Deep Differential Analysis: Distinguished from Carpal Tunnel Syndrome by thumb-side tendon pain triggered by thumb movement/gripping WITHOUT median-nerve finger numbness or tingling; distinguished from Ulnar/TFCC wrist disorders by radial (thumb-side) rather than ulnar (pinky-side) location.",
    alternativeCondition: 'Thumb CMC Joint Osteoarthritis / Carpal Tunnel Syndrome (ICD-10: M18.9 / G56.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Responds very well to thumb spica splinting, repetitive pinching reduction, and clinician-guided physical therapy or targeted injection if persistent.',
    selfCareAdvice: [
      'Avoid forceful thumb pinching, repetitive texting with the sore thumb, or twisting wrist motions.',
      'A supportive thumb-spica splint (if recommended by a clinician) rests the irritated tendon sheath.',
    ],
    reference: {
      title: 'Wrist Injuries and Disorders (Tendinitis & De Quervain)',
      source: 'MedlinePlus',
      journalOrOrg: 'U.S. National Library of Medicine / NIAMS',
      url: 'https://medlineplus.gov/wristinjuriesanddisorders.html',
      snippet: "De Quervain's tenosynovitis causes pain at the thumb side of the wrist aggravated by grasping, pinching, or thumb motion.",
    },
  },
  {
    id: 'carpal_tunnel',
    name: 'Carpal Tunnel Syndrome',
    icd10: 'ICD-10: G56.0',
    tier: 'tier_1_common',
    anatomicalSite: 'Volar/palmar wrist carpal tunnel compressing the median nerve (thumb, index, middle, radial ring fingers)',
    expectedMissingCriteria: [
      'Provocative Phalen wrist-flexion or Tinel carpal-tunnel percussion findings',
      'Electrodiagnostic nerve conduction study (if surgical/moderate decision needed)',
    ],
    followUpQuestions: [
      'Which exact fingers feel numb or tingly—thumb, index, and middle fingers (median nerve) versus pinky/ring fingers (ulnar nerve)?',
      'Do numbness or pins-and-needles wake you at night or ease when shaking your hand out?',
    ],
    recommendedTests: [
      'Focused neurological hand/wrist exam (sensory mapping, Phalen & Tinel maneuvers, thenar strength check)',
      'Nerve conduction studies (NCS/EMG) or wrist ultrasound if symptoms persist or grip weakness develops',
    ],
    category: 'Neurology / Entrapment Neuropathies',
    allowedRegions: ['torso'],
    primaryLocations: ['wrist', 'hands_palms', 'fingers_thumbs'],
    characteristicKeywords: [
      'numbness', 'tingling', 'pins-and-needles', 'pins', 'needles', 'wrist', 'palm', 'thumb',
      'index finger', 'middle finger', 'median nerve', 'typing', 'wakes at night',
    ],
    symptomSignatures: [
      'Numbness, tingling, or pins-and-needles in wrist, palm, thumb, or fingers',
    ],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Compression of the median nerve as it passes through the palmar carpal tunnel at the wrist, producing numbness, tingling, or pins-and-needles in the thumb, index, middle, and thumb-side of the ring finger (often worse at night).',
    supportingCriteria: [
      'Sensory numbness or tingling in the median nerve distribution (thumb, index, middle fingers)',
      'Often worse during sleep or sustained wrist flexion/typing rather than isolated thumb tendon glide',
    ],
    ruleOutExplanation:
      "Deep Differential Analysis: Distinguished from De Quervain's Tenosynovitis by median nerve sensory tingling/numbness (rather than isolated radial styloid tendon pain on thumb movement); distinguished from Guyon's Canal/Ulnar Neuropathy by thumb/index/middle rather than pinky-finger involvement.",
    alternativeCondition: "De Quervain's Tenosynovitis / Cervical Radiculopathy (ICD-10: M65.4 / M54.12)",
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Neutral night wrist splints and ergonomic workstation adjustments resolve most mild-to-moderate cases.',
    selfCareAdvice: [
      'Wear a neutral wrist splint while sleeping to avoid bending the wrist.',
      'Keep wrists neutral while typing and take brief hand-shake micro-breaks.',
    ],
    reference: {
      title: 'Carpal Tunnel Syndrome Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/carpaltunnelsyndrome.html',
      snippet: 'Carpal tunnel syndrome results from median nerve pressure at the wrist, causing numbness and tingling.',
    },
  },
  {
    id: 'ulnar_wrist_tfcc_guyon',
    name: "Ulnar-Sided Wrist Disorder (TFCC / ECU Tendinopathy / Guyon's Canal)",
    icd10: 'ICD-10: M24.13 / G56.2',
    tier: 'tier_1_common',
    anatomicalSite: 'Little-finger (ulnar) side of the wrist (triangular fibrocartilage complex, ECU tendon, or ulnar nerve)',
    expectedMissingCriteria: [
      'Physical fovea sign / ulnar grind test or sensory exam of the 4th & 5th digits',
    ],
    followUpQuestions: [
      'Does twisting your forearm (turning a doorknob or pouring) or pushing up from a chair cause clicking/pain on the pinky side of the wrist?',
      'Do you have any tingling specifically in your ring and little fingers?',
    ],
    recommendedTests: [
      'Targeted ulnar wrist exam (TFCC fovea tenderness, ulnar carpal stress test, ulnar nerve sensory check)',
      'Standard wrist X-rays (and MRI if persistent mechanical ulnar clicking suggests a TFCC tear)',
    ],
    category: 'Orthopedics / Wrist Anatomy',
    allowedRegions: ['torso'],
    primaryLocations: ['wrist', 'hands_palms'],
    characteristicKeywords: [
      'little-finger', 'little finger', 'pinky side', 'pinky-side', 'ulnar', 'tfcc',
      'rotating forearm', 'wrist clicking', 'guyon', 'ecu tendon',
    ],
    symptomSignatures: [
      'Pain or clicking on little-finger (pinky) side of wrist when gripping or rotating forearm',
    ],
    requiredAnyKeywords: ['little-finger', 'little finger', 'pinky', 'ulnar', 'tfcc', 'ecu', 'guyon'],
    durationPreference: 'any',
    plainLanguageExplanation:
      "Irritation or injury to the structures on the little-finger (ulnar) side of the wrist—such as the triangular fibrocartilage complex (TFCC), extensor carpi ulnaris tendon, or ulnar nerve in Guyon's canal—causing pinky-side wrist pain, clicking on forearm rotation, or ring/little-finger tingling.",
    supportingCriteria: [
      'Symptoms strictly localized to the little-finger (ulnar) side of the wrist',
      'Aggravated by forearm pronation/supination or ulnar deviation rather than thumb motion',
    ],
    ruleOutExplanation:
      "Deep Differential Analysis: Anatomically opposite to De Quervain's Tenosynovitis (thumb/radial side of wrist) and distinct from Carpal Tunnel Syndrome (which compresses the central median nerve affecting thumb/index/middle fingers).",
    alternativeCondition: "De Quervain's Tenosynovitis / Ulnar Nerve Entrapment (ICD-10: M65.4 / G56.2)",
    evidenceStrength: 'Strong evidence',
    baseConfidence: 85,
    medicalOutlook:
      'Mild ulnar wrist sprains/ECU tendinitis settle with ulnar-neutral bracing and load rest; persistent mechanical locking warrants orthopedic imaging.',
    selfCareAdvice: [
      'Avoid weight-bearing on an extended wrist (push-ups) or forceful forearm twisting until evaluated.',
    ],
    reference: {
      title: 'Wrist Injuries and Disorders',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/wristinjuriesanddisorders.html',
      snippet: 'Ulnar-sided wrist pain involves the TFCC or ulnar tendons on the little-finger side of the wrist.',
    },
  },
  {
    id: 'forearm_tendinopathy_pronator',
    name: 'Forearm Tendinopathy / Pronator Muscle-Nerve Syndrome',
    icd10: 'ICD-10: M77.8 / G56.1',
    tier: 'tier_1_common',
    anatomicalSite: 'Mid-forearm flexor/extensor muscle bellies and proximal forearm tendons (between elbow and wrist)',
    expectedMissingCriteria: [
      'Palpation along the mid-forearm muscle bellies vs distal wrist crease or lateral epicondyle',
    ],
    followUpQuestions: [
      'Is the aching concentrated along the fleshy mid-forearm rather than directly over the wrist crease or the outer bony elbow?',
      'Does forceful forearm twisting (e.g., using a screwdriver) reproduce tightness or palm tingling?',
    ],
    recommendedTests: [
      'Focused upper-extremity muscle, tendon, and proximal nerve palpation exam',
      'Ergonomic assessment or nerve conduction testing if forearm compression signs persist',
    ],
    category: 'Orthopedics / Forearm',
    allowedRegions: ['torso'],
    primaryLocations: ['upper_arm_elbow'],
    characteristicKeywords: [
      'forearm', 'mid-forearm', 'pronator', 'forearm muscle', 'forearm tendon', 'arm ache',
    ],
    symptomSignatures: [
      'Mid-forearm muscle or tendon aching (distinct from wrist joint or shoulder)',
    ],
    requiredAnyKeywords: ['forearm', 'mid-forearm', 'pronator'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Overuse strain of the forearm flexor or extensor muscles/tendons—or proximal median nerve irritation under the pronator teres muscle—producing aching along the forearm rather than isolated wrist-joint or shoulder pain.',
    supportingCriteria: [
      'Aching localized along the forearm shaft rather than purely the wrist or shoulder',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Anatomically distinct from distal wrist conditions (Carpal Tunnel / De Quervain) and proximal shoulder conditions (Rotator Cuff), though Pronator Syndrome can mimic carpal tunnel without nocturnal wrist splinting relief.',
    alternativeCondition: 'Lateral Epicondylitis / Carpal Tunnel Syndrome (ICD-10: M77.1 / G56.0)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Typically resolves steadily with load pacing, gentle stretching, and workstation ergonomics.',
    selfCareAdvice: [
      'Break up sustained gripping or screwdriver/mouse tasks and gently stretch forearm flexors and extensors.',
    ],
    reference: {
      title: 'Arm Injuries and Disorders',
      source: 'MedlinePlus',
      journalOrOrg: 'U.S. National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/arminjuriesanddisorders.html',
      snippet: 'Forearm muscle and tendon overuse causes localized mid-arm aching distinct from wrist or shoulder joints.',
    },
  },
  {
    id: 'rheumatoid_arthritis',
    name: 'Rheumatoid Arthritis / Polyarticular Finger Arthritis',
    icd10: 'ICD-10: M05.79',
    category: 'Autoimmune & Systemic Rheumatology',
    allowedRegions: ['torso', 'lower_body', 'whole_body'],
    primaryLocations: ['fingers_thumbs', 'hands_palms', 'wrist'],
    characteristicKeywords: [
      'knuckle', 'knuckles', 'finger joints', 'stiff', 'swelling', 'trigger', 'locking', 'year', 'months', 'bilateral',
    ],
    symptomSignatures: [
      'Pain, stiffness, or swelling in hand knuckles or finger joints',
      'Finger catching, locking, or clicking when bending or straightening',
    ],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Inflammatory or chronic articular joint involvement across the knuckles, fingers, or wrists, producing persistent stiffness, swelling, or aching over months to years.',
    supportingCriteria: [
      'Joint stiffness, swelling, or aching in finger joints or knuckles',
      'Chronic progression over months or more than 1 year',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Carpal Tunnel Syndrome by articular knuckle swelling/stiffness rather than median nerve tingling; distinguished from Hand Eczema by deep joint discomfort without palmar blisters.',
    alternativeCondition: 'Hand Osteoarthritis / Trigger Finger (ICD-10: M15.1 / M65.3)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Early medical evaluation with blood markers (RF/anti-CCP) and imaging allows targeted joint-protecting care.',
    selfCareAdvice: [
      'Perform gentle warm-water finger mobility exercises each morning.',
      'Use ergonomic jar openers and cushioned grips to reduce joint load.',
    ],
    reference: {
      title: 'Rheumatoid Arthritis Reference',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/rheumatoidarthritis.html',
      snippet: 'Rheumatoid arthritis produces chronic joint swelling, stiffness, and aching, commonly in hands and wrists.',
    },
  },
  {
    id: 'eczema_hand',
    name: 'Dyshidrotic Eczema / Contact Dermatitis',
    icd10: 'ICD-10: L30.1 / L23.9',
    category: 'Dermatology',
    allowedRegions: ['torso'],
    primaryLocations: ['hands_palms', 'fingers_thumbs'],
    characteristicKeywords: ['itchy', 'blister', 'peeling', 'cracked', 'palm', 'dry', 'rash', 'contact dermatitis', 'eczema'],
    symptomSignatures: ['Dry, cracked, itchy, peeling, or blistered skin on palms or fingers'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'An inflammatory skin reaction on the palms and fingers producing itchy tiny blisters, dryness, peeling, or painful cracks triggered by detergents, friction, or stress.',
    supportingCriteria: [
      'Itchy, peeling, cracked, or blistered skin on palms or finger edges',
      'Absence of internal joint swelling',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Hand Arthritis by superficial epidermal vesicles and cracking without joint inflammation.',
    alternativeCondition: 'Allergic Contact Dermatitis (ICD-10: L23.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'Responds steadily to barrier ointments, cotton-lined gloves, and gentle soap avoidance.',
    selfCareAdvice: [
      'Wear cotton-lined gloves when washing dishes or handling soaps/cleaners.',
      'Apply thick fragrance-free ceramide balm immediately after washing hands.',
    ],
    reference: {
      title: 'Dyshidrotic Eczema & Hand Dermatitis',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/ency/article/000832.htm',
      snippet: 'Dyshidrotic eczema causes itchy blisters, peeling, and cracked skin on the edges of fingers and palms.',
    },
  },
  {
    id: 'herpes_zoster_shingles',
    name: 'Herpes Zoster (Shingles)',
    icd10: 'ICD-10: B02.9',
    tier: 'tier_1_common',
    category: 'Infectious Disease / Dermatology',
    allowedRegions: ['torso', 'head', 'lower_body'],
    primaryLocations: ['ribs_breast', 'upper_back_shoulders', 'lower_back_lumbar', 'abdomen', 'sides_flanks', 'forehead_temples', 'eyes_eyelids', 'neck_cervical'],
    characteristicKeywords: [
      'shingles', 'zoster', 'blister', 'blisters', 'clustered blisters', 'strip', 'band', 'dermatome', 'one side', 'crossing the middle', 'midline', 'chickenpox', 'tingling skin', 'burning skin', 'ribcage',
    ],
    symptomSignatures: [
      'Burning, tingling skin strip followed by clustered blisters on one side of body',
    ],
    requiredAnyKeywords: ['shingles', 'zoster', 'blister', 'blisters', 'strip', 'band', 'dermatome', 'clustered'],
    durationPreference: 'acute',
    followUpQuestions: [
      'Do the blisters strictly stay on only the left or right half of your body without crossing the center midline?',
      'Did burning or tingling skin pain precede the rash by 2–4 days?',
      'Are any blisters near your forehead, nose tip, or eye (which requires prompt eye evaluation)?',
    ],
    recommendedTests: [
      'Focused dermatologic examination of unilateral dermatomal vesicular distribution',
      'VZV PCR swab only if lesions are atypical',
    ],
    plainLanguageExplanation:
      'Reactivation of the dormant varicella-zoster (chickenpox) virus along a single sensory nerve root, causing burning or tingling pain followed within days by a strictly one-sided band of clustered fluid-filled blisters that stop at the body midline.',
    supportingCriteria: [
      'Prodromal burning/tingling followed by unilateral clustered vesicles along one dermatome',
      'Rash stops cleanly at the body midline without crossing over',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Erythromelalgia and Contact Dermatitis by strictly unilateral dermatomal clustered blisters preceded by localized nerve burning along a rib, trunk, or facial band; early antiviral treatment within 72 hours speeds healing and reduces postherpetic neuralgia.',
    alternativeCondition: 'Allergic Contact Dermatitis / Costochondritis (ICD-10: L23.9 / M94.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'Seeing a doctor within 72 hours of rash onset allows oral antiviral therapy (e.g., valacyclovir) to shorten the rash and reduce lingering nerve pain.',
    selfCareAdvice: [
      'See a primary care clinician promptly (ideally within 72 hours of blisters appearing) to discuss antiviral medication.',
      'Keep blisters clean, loosely covered, and avoid contact with pregnant individuals, newborns, or immunocompromised people until crusted.',
    ],
    reference: {
      title: 'Shingles (Herpes Zoster) Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / CDC / NIH',
      url: 'https://medlineplus.gov/shingles.html',
      snippet: 'Shingles causes burning pain and a one-sided band of clustered blisters caused by reactivation of the chickenpox virus.',
    },
  },
  {
    id: 'nail_paronychia',
    name: 'Onychomycosis / Acute Paronychia',
    icd10: 'ICD-10: B35.1 / L03.0',
    category: 'Dermatology / Nail Disorders',
    allowedRegions: ['torso'],
    primaryLocations: ['fingernails', 'fingers_thumbs'],
    characteristicKeywords: ['fingernail', 'nail', 'cuticle', 'yellowed', 'brittle', 'thickened', 'swollen cuticle'],
    symptomSignatures: ['Thickened, yellowed, brittle fingernails or painful swollen cuticle'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Either fungal thickening/discoloration of the nail plate (onychomycosis) or localized bacterial/irritant inflammation around the nail fold and cuticle (paronychia).',
    supportingCriteria: [
      'Yellowed, brittle, or thickened fingernail plate, or tender swollen cuticle fold',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Strictly localized to the nail plate and cuticle rather than interphalangeal joints.',
    alternativeCondition: 'Nail Psoriasis (ICD-10: L40.8)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Warm water soaks settle mild cuticle inflammation; fungal nail changes require patient topical or clinician-guided therapy.',
    selfCareAdvice: [
      'Soak a tender swollen cuticle in warm water for 15 minutes twice daily.',
      'Avoid biting nails or pushing back cuticles aggressively.',
    ],
    reference: {
      title: 'Nail Diseases & Paronychia',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/naildiseases.html',
      snippet: 'Nail disorders include fungal thickening, brittleness, and cuticle fold inflammation.',
    },
  },

  // ==========================================
  // LOWER BODY - HIPS, LEGS, KNEES, ANKLES, FEET & TOES
  // ==========================================
  {
    id: 'gout',
    name: 'Acute Gouty Arthritis (Podagra)',
    icd10: 'ICD-10: M10.0',
    category: 'Rheumatology / Crystal Arthropathy',
    allowedRegions: ['lower_body'],
    primaryLocations: ['toes_toenails', 'foot_heel_arch', 'ankle'],
    characteristicKeywords: [
      'big toe', 'toe', 'red', 'warm', 'swollen', 'throbbing', 'gout', 'podagra', 'bedsheet',
    ],
    symptomSignatures: [
      'Sudden throbbing pain, redness, and swelling in the big toe or toe joint',
    ],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Acute crystal-induced inflammation caused by monosodium urate crystal deposition inside a joint—classically causing sudden, fiery redness, warmth, swelling, and extreme tenderness at the base of the big toe.',
    supportingCriteria: [
      'Sudden throbbing pain, redness, and swelling at the big toe joint',
      'Exquisite tenderness to light touch or movement',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Strictly localized to lower-extremity joint anatomy; ruled out Septic Arthritis if afebrile and classic 1st MTP podagra presentation; ruled out Plantar Fasciitis because inflammation sits at the toe joint rather than the bottom heel.',
    alternativeCondition: 'Pseudogout / Hallux Rigidus (ICD-10: M11.2 / M20.2)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 91,
    medicalOutlook:
      'Acute flares typically subside within 5 to 10 days with prompt medical care and hydration.',
    selfCareAdvice: [
      'Elevate and rest the foot off weight-bearing pressure.',
      'Apply cloth-wrapped ice for 15-minute intervals and drink plenty of water.',
    ],
    reference: {
      title: 'Gout & Hyperuricemia Reference',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/gout.html',
      snippet: 'Gout causes sudden, severe attacks of pain, swelling, and redness, most commonly at the big toe joint.',
    },
  },
  {
    id: 'toenail_tinea',
    name: 'Tinea Pedis (Athlete’s Foot) / Ingrown or Fungal Toenail',
    icd10: 'ICD-10: B35.3 / L60.0',
    category: 'Dermatology / Podiatry',
    allowedRegions: ['lower_body'],
    primaryLocations: ['toes_toenails', 'foot_heel_arch'],
    characteristicKeywords: ['ingrown', 'toenail', 'athlete', 'peeling', 'between the toes', 'fungal', 'itchy toes'],
    symptomSignatures: [
      'Painful swollen skin beside a toenail or thickened, yellowed toenail',
      'Itchy, peeling, or cracked skin between the toes or on the sole',
    ],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Superficial fungal infection between the toes or on the sole (athlete’s foot), or mechanical pressure of a toenail edge into adjacent skin (ingrown toenail).',
    supportingCriteria: [
      'Peeling itchy skin between toes or tender toenail border swelling',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Acute Gout by superficial skin peeling or nail-edge tenderness rather than hot deep joint swelling.',
    alternativeCondition: 'Contact Dermatitis of Foot (ICD-10: L23.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Over-the-counter antifungal creams clear athlete’s foot effectively; warm soaks ease mild ingrown nail borders.',
    selfCareAdvice: [
      'Dry thoroughly between toes after bathing and wear breathable cotton socks.',
      'Trim toenails straight across without rounding the corners deeply.',
    ],
    reference: {
      title: 'Athlete’s Foot & Toenail Care',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/athletesfoot.html',
      snippet: 'Athlete’s foot causes itchy, peeling, or cracked skin between the toes and soles.',
    },
  },
  {
    id: 'plantar_fasciitis',
    name: 'Plantar Fasciitis',
    icd10: 'ICD-10: M72.2',
    category: 'Orthopedics / Sports Medicine',
    allowedRegions: ['lower_body'],
    primaryLocations: ['foot_heel_arch', 'ankle'],
    characteristicKeywords: ['heel', 'morning', 'first steps', 'arch', 'bottom of foot', 'sole', 'stabbing'],
    symptomSignatures: ['Sharp heel or arch pain during the first steps in the morning'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Overuse irritation of the thick plantar fascia band supporting the arch of the foot, classically producing sharp heel or arch pain during the first morning steps out of bed.',
    supportingCriteria: [
      'Sharp heel or arch pain worst on the first morning steps',
      'Eases briefly with light walking, then returns after prolonged standing',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Peripheral Neuropathy by sharp mechanical weight-bearing heel pain rather than symmetrical burning/numbness at rest.',
    alternativeCondition: 'Calcaneal Heel Pad Syndrome (ICD-10: M77.3)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'Over 90% of people recover with calf/plantar stretching, supportive arch footwear, and avoiding barefoot walking on hard floors.',
    selfCareAdvice: [
      'Stretch your calves and roll your arch over a chilled water bottle before first steps.',
      'Wear cushioned supportive shoes indoors instead of walking barefoot on hard tile.',
    ],
    reference: {
      title: 'Plantar Fasciitis Clinical Information',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/ency/article/007021.htm',
      snippet: 'Plantar fasciitis is irritation of the thick tissue band on the bottom of the foot causing morning heel pain.',
    },
  },
  {
    id: 'knee_hip_oa',
    name: 'Knee / Hip Osteoarthritis (Mechanical Joint Wear)',
    icd10: 'ICD-10: M17.9 / M16.9',
    category: 'Orthopedics / Degenerative Joint Disease',
    allowedRegions: ['lower_body'],
    primaryLocations: ['knee_joint', 'hip_pelvis'],
    characteristicKeywords: ['knee', 'kneecap', 'hip', 'stairs', 'squatting', 'groin', 'stiffness under 30', 'grinding'],
    symptomSignatures: [
      'Ache around or behind the kneecap when climbing stairs or squatting',
      'Hip or knee stiffness lasting under 30 minutes in the morning',
      'Mild localized knee, ankle, or foot puffiness or warmth after activity',
    ],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Gradual wear-and-tear thinning of articular cartilage in the knee or hip joint, causing aching on stairs or walking and brief morning stiffness lasting under 30 minutes.',
    supportingCriteria: [
      'Activity-related knee or hip aching (stairs, squatting, walking)',
      'Brief morning stiffness under 30 minutes',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Acute Gout by gradual mechanical onset without fiery erythema; distinguished from Ligament Tears by absence of acute giving-way instability.',
    alternativeCondition: 'Patellofemoral Pain Syndrome / Hip Bursitis (ICD-10: M22.2 / M70.6)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Low-impact strength training (cycling, swimming, quad strengthening) reliably improves joint comfort and function.',
    selfCareAdvice: [
      'Choose low-impact movement like swimming or stationary cycling.',
      'Apply gentle heat before activity to ease morning stiffness.',
    ],
    reference: {
      title: 'Osteoarthritis Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/osteoarthritis.html',
      snippet: 'Osteoarthritis causes cartilage wear in weight-bearing joints like knees and hips.',
    },
  },
  {
    id: 'sciatica_radiculopathy',
    name: 'Lumbar Radiculopathy (Sciatica) / Piriformis Syndrome',
    icd10: 'ICD-10: M54.3',
    category: 'Neurology / Spine',
    allowedRegions: ['lower_body', 'torso'],
    primaryLocations: ['glutes_sacrum', 'thigh_quad_hamstring', 'lower_back_lumbar'],
    characteristicKeywords: ['sciatica', 'buttock', 'tailbone', 'radiating', 'down one leg', 'tingling', 'leg'],
    symptomSignatures: ['Tingling or aching radiating from the buttock down one leg'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Irritation or compression of a lumbar nerve root or sciatic nerve pathway, producing aching, tingling, or shooting discomfort traveling from the buttock down the back of one leg.',
    supportingCriteria: [
      'Unilateral tingling or radiating ache from buttock into thigh or calf',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Distal Peripheral Neuropathy by unilateral radiating distribution from the gluteal/lumbar spine rather than symmetric stocking numbness in both feet.',
    alternativeCondition: 'Hamstring Strain / Piriformis Tightness (ICD-10: S76.3)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Most mild-to-moderate sciatic irritation resolves over 4 to 8 weeks with gentle mobility and targeted physical therapy.',
    selfCareAdvice: [
      'Keep moving gently with short walks and avoid sitting in slumped postures for long stretches.',
      'Apply gentle heat to the lower back or gluteal area.',
    ],
    reference: {
      title: 'Sciatica Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/sciatica.html',
      snippet: 'Sciatica refers to pain radiating along the sciatic nerve from the lower back and buttock down one leg.',
    },
  },
  {
    id: 'shin_calf_strain',
    name: 'Medial Tibial Stress (Shin Splints) / Muscle Cramp & Strain',
    icd10: 'ICD-10: M76.81 / S86.9',
    category: 'Sports Medicine / Musculoskeletal',
    allowedRegions: ['lower_body'],
    primaryLocations: ['shin_calf', 'thigh_quad_hamstring'],
    characteristicKeywords: ['shin', 'calf', 'cramp', 'hamstring', 'quad', 'thigh', 'running', 'charley horse'],
    symptomSignatures: [
      'Dull aching along the shin bone during or after walking/running',
      'Intermittent calf cramping or tightness at night or after standing',
      'Localized muscle soreness or tightness after exercise or lifting',
    ],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Overuse muscular or periosteal strain along the shin, calf, or thigh compartment, commonly triggered by sudden increases in walking/running volume, dehydration, or fatigue.',
    supportingCriteria: [
      'Aching along shin bone or calf/thigh cramping after activity or standing',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Ruled out DVT if discomfort is bilateral cramping or exercise-related shin soreness without sudden asymmetric hot calf swelling.',
    alternativeCondition: 'Electrolyte-Related Muscle Cramps (ICD-10: R25.2)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Responds quickly to relative rest, hydration, gentle calf stretching, and supportive running/walking shoes.',
    selfCareAdvice: [
      'Scale back high-impact running temporarily and stretch calves gently before sleep.',
      'Stay well hydrated throughout the day.',
    ],
    reference: {
      title: 'Muscle Cramps & Shin Splints',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/musclecramps.html',
      snippet: 'Shin splints and calf cramps frequently arise from repetitive strain, overuse, or hydration deficits.',
    },
  },
  {
    id: 'ankle_sprain',
    name: 'Lateral Ankle Sprain / Achilles Tendinopathy',
    icd10: 'ICD-10: S93.40',
    category: 'Orthopedics / Sports Medicine',
    allowedRegions: ['lower_body'],
    primaryLocations: ['ankle'],
    characteristicKeywords: ['ankle', 'rolling', 'twist', 'sprain', 'instability', 'achilles', 'tendon'],
    symptomSignatures: ['Ankle tenderness or mild instability after rolling the foot'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Ligament stretch around the outer ankle following a misstep or ankle roll, or Achilles tendon stiffness behind the heel.',
    supportingCriteria: [
      'Ankle tenderness or mild instability after rolling the foot',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Ankle Fracture when weight-bearing remains possible without sharp bone-edge tenderness.',
    alternativeCondition: 'Peroneal Tendinopathy (ICD-10: M76.7)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Grade I–II sprains recover within 2 to 6 weeks using rest, elevation, and gentle range-of-motion rehabilitation.',
    selfCareAdvice: [
      'Rest, elevate the ankle, and apply cloth-wrapped ice for 15 minutes after activity.',
      'Avoid uneven ground until stability returns.',
    ],
    reference: {
      title: 'Ankle Sprain Information',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/ency/article/000041.htm',
      snippet: 'An ankle sprain stretches or tears the stabilizing ligaments around the ankle joint.',
    },
  },
  {
    id: 'peripheral_neuropathy',
    name: 'Distal Symmetric Peripheral Neuropathy',
    icd10: 'ICD-10: G62.9',
    category: 'Neurology / Neuropathies',
    allowedRegions: ['lower_body'],
    primaryLocations: ['foot_heel_arch', 'toes_toenails'],
    characteristicKeywords: [
      'numbness', 'burning', 'pins-and-needles', 'tingling', 'soles of feet', 'toes', 'neuropathy', 'diabetes',
    ],
    symptomSignatures: ['Numbness, burning, or pins-and-needles in the toes or soles of feet'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Symmetric irritation of small peripheral sensory nerves causing tingling, burning, or pins-and-needles in the toes and soles of both feet.',
    supportingCriteria: [
      'Bilateral numbness, burning, or pins-and-needles in toes or soles',
      'Chronic gradual course',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Plantar Fasciitis by burning/numb nerve sensations even at rest rather than sharp morning weight-bearing heel pain.',
    alternativeCondition: 'Tarsal Tunnel Syndrome (ICD-10: G57.5)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Evaluating metabolic factors (blood glucose, vitamin B12, thyroid) with a physician guides long-term nerve comfort.',
    selfCareAdvice: [
      'Wear seamless cushioned footwear and inspect feet regularly.',
      'Ask a clinician about routine blood screening (HbA1c, Vitamin B12).',
    ],
    reference: {
      title: 'Peripheral Neuropathy Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/peripheralneuropathy.html',
      snippet: 'Peripheral neuropathy causes numbness, burning, and tingling in the feet and toes.',
    },
  },
  // ==========================================
  // ADDITIONAL GI, SYSTEMIC, RESPIRATORY, OCULAR & DERMATOLOGIC CONDITIONS
  // ==========================================
  {
    id: 'acute_gastroenteritis',
    name: 'Acute Viral / Foodborne Gastroenteritis',
    icd10: 'ICD-10: A09',
    category: 'Gastroenterology / Infectious Disease',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach', 'lower_belly'],
    characteristicKeywords: [
      'watery', 'diarrhea', 'nausea', 'vomit', 'vomiting', 'food poisoning', 'restaurant', 'stomach bug',
      'sudden', 'cramps', 'fever', 'chills', 'dehydrated', 'loose stools', 'queasy', 'viral',
    ],
    symptomSignatures: [
      'Loose, frequent, or watery stools (or urgent morning bowel movements)',
      'Repeated nausea, dry heaving, or vomiting alongside abdominal discomfort',
      'Mild nausea, queasiness, or reduced appetite',
      'Lower abdomen / belly cramping or aching around the navel',
    ],
    requiredAnyKeywords: ['diarrhea', 'loose', 'watery', 'nausea', 'vomit', 'food poisoning', 'stomach bug', 'cramps'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Short-lived inflammation of the stomach and intestines caused by a viral bug or contaminated food, producing sudden watery stools, stomach cramping, nausea, and fatigue.',
    supportingCriteria: [
      'Acute onset (today to a few days) of watery diarrhea or abdominal cramping',
      'Accompanied by mild nausea, reduced appetite, or low-grade fever',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Favored over chronic IBS when watery stools and nausea began abruptly within the past few days or after suspect food/illness exposure.',
    alternativeCondition: 'Irritable Bowel Syndrome / Post-Infectious Gut Sensitivity (ICD-10: K58.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Most uncomplicated cases resolve within 2 to 5 days with oral rehydration fluids and bland foods.',
    selfCareAdvice: [
      'Sip oral rehydration solution, broth, or water with electrolytes regularly.',
      'Eat small, bland foods (rice, bananas, toast, oats) once nausea eases.',
    ],
    reference: {
      title: 'Viral Gastroenteritis (Stomach Flu)',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/gastroenteritis.html',
      snippet: 'Gastroenteritis causes sudden diarrhea, abdominal cramps, and nausea, usually resolving within days.',
    },
  },
  {
    id: 'lactose_food_intolerance',
    name: 'Lactose Intolerance / Dietary FODMAP Sensitivity',
    icd10: 'ICD-10: E73.9',
    category: 'Gastroenterology / Nutrition',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'lower_belly', 'belly_stomach'],
    characteristicKeywords: [
      'milk', 'dairy', 'cheese', 'ice cream', 'yogurt', 'cream', 'lactose', 'fodmap',
      'after eating', 'bloating', 'gas', 'wheat', 'onion', 'garlic', 'apple', 'beans', 'meal', 'gurgling',
    ],
    symptomSignatures: [
      'Abdominal bloating, gas, or diarrhea triggered by milk/dairy, wheat/gluten, or specific foods',
      'Abdominal bloating, visible distension, fullness after meals, or excess gas',
      'Loud abdominal gurgling, stomach rumbling, belching, or trapped wind',
    ],
    requiredAnyKeywords: ['milk', 'dairy', 'cheese', 'lactose', 'fodmap', 'after eating', 'food', 'bread', 'wheat'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Difficulty digesting specific fermentable sugars—most commonly dairy lactose or high-FODMAP foods—causing predictable bloating, gas, rumbling, and loose stools shortly after trigger meals.',
    supportingCriteria: [
      'Bloating, gas, or loose stools reproducibly triggered after consuming dairy or specific foods',
      'Symptoms subside when offending foods are avoided',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from general IBS and Celiac Disease by a clear meal-specific link to dairy or fermentable carbohydrates.',
    alternativeCondition: 'Irritable Bowel Syndrome (ICD-10: K58.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Improves reliably by identifying trigger foods via a short elimination trial or lactase enzyme support.',
    selfCareAdvice: [
      'Try lactose-free alternatives or a 2-week food-and-symptom log to confirm dietary triggers.',
      'Introduce fermented low-lactose dairy or lactase tablets if dairy is the trigger.',
    ],
    reference: {
      title: 'Lactose Intolerance Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/lactoseintolerance.html',
      snippet: 'Lactose intolerance causes bloating, abdominal cramps, gas, and diarrhea after consuming milk products.',
    },
  },
  {
    id: 'biliary_colic_gallbladder',
    name: 'Biliary Colic / Gallbladder Dysfunction Screen',
    icd10: 'ICD-10: K80.2',
    category: 'Gastroenterology / Hepatobiliary',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach', 'sides_flanks'],
    characteristicKeywords: [
      'upper right', 'upper-right', 'right side', 'right upper', 'fatty', 'greasy', 'fried', 'gallbladder',
      'gallstone', 'shoulder blade', 'after heavy meal', 'biliary',
    ],
    symptomSignatures: [
      'Upper-right abdomen pain or fullness after eating rich or greasy meals',
      'Mild nausea, queasiness, or reduced appetite',
    ],
    requiredAnyKeywords: ['fatty', 'greasy', 'fried', 'gallbladder', 'upper-right', 'upper right', 'gallstone'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Intermittent spasm or irritation of the gallbladder—often related to gallstones—producing steady aching or fullness under the right ribcage after fatty or rich meals.',
    supportingCriteria: [
      'Upper-right abdominal pain or pressure triggered after greasy or heavy meals',
      'May radiate toward the right shoulder blade with mild nausea',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Gastritis and IBS by right-upper quadrant post-fatty-meal pain rather than diffuse lower bowel cramping.',
    alternativeCondition: 'Gastritis / Peptic Dyspepsia (ICD-10: K29.7)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Easily evaluated with an abdominal ultrasound; low-fat meal choices reduce post-meal flares.',
    selfCareAdvice: [
      'Choose smaller, lower-fat meals while scheduling an outpatient abdominal ultrasound.',
      'Seek urgent medical attention if right-sided pain becomes severe with fever or yellowing eyes.',
    ],
    reference: {
      title: 'Gallstones & Biliary Pain',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/gallstones.html',
      snippet: 'Gallbladder attacks cause steady upper-right abdominal pain, often after fatty meals.',
    },
  },
  {
    id: 'acute_pancreatitis',
    name: 'Acute Pancreatitis (Pancreatic Inflammation Screen)',
    icd10: 'ICD-10: K85.9',
    tier: 'tier_1_common',
    recommendedTests: [
      'Serum lipase and amylase levels (>3x upper limit of normal)',
      'Comprehensive metabolic panel (LFTs, calcium, triglycerides) and abdominal ultrasound',
    ],
    category: 'Gastroenterology / Pancreaticobiliary',
    allowedRegions: ['torso', 'whole_body'],
    primaryLocations: ['belly_stomach', 'abdomen', 'lower_back_lumbar', 'sides_flanks'],
    characteristicKeywords: [
      'pancreas', 'pancreatitis', 'epigastric', 'upper stomach', 'upper middle stomach',
      'boring', 'straight through', 'mid-back', 'leaning forward', 'lean forward',
      'lying flat', 'gallstones', 'alcohol', 'repeated vomiting', 'nausea and vomiting',
    ],
    symptomSignatures: [
      'Severe upper abdominal pain',
      'Nausea and vomiting',
      'Upper belly burning, gnawing pain, or early fullness after a few bites',
    ],
    requiredAnyKeywords: [
      'pancreat', 'boring', 'mid-back', 'straight through', 'epigastric', 'upper middle stomach',
    ],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Acute inflammation of the pancreas—most commonly triggered by gallstones or heavy alcohol exposure—causing deep epigastric/upper stomach pain that bores straight through to the mid-back, worsens lying flat, eases slightly leaning forward, and causes persistent vomiting.',
    supportingCriteria: [
      'Severe upper stomach / epigastric pain boring straight through to the mid-back',
      'Pain worse lying flat and partially relieved by leaning forward, paired with repeated vomiting or gallstone/alcohol history',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Separated from Viral Gastroenteritis and Simple Gastritis by severe boring upper-belly-to-mid-back pain, positional relief leaning forward, and lack of watery diarrhea.',
    alternativeCondition: 'Biliary Colic / Peptic Ulcer Perforation / Gastritis (ICD-10: K80.2 / K29.7)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Requires prompt urgent medical evaluation for IV hydration, pain control, bowel rest, and serum lipase/ultrasound testing to assess severity and address gallstones or triggers.',
    selfCareAdvice: [
      'Seek prompt urgent/emergency clinical evaluation for serum lipase testing, IV fluids, and imaging rather than attempting home treatment.',
      'Avoid alcohol, fatty foods, and NSAIDs until evaluated.',
    ],
    reference: {
      title: 'Pancreatitis Clinical Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/pancreatitis.html',
      snippet: 'Acute pancreatitis causes severe upper abdominal pain radiating to the back, often worse lying flat and accompanied by nausea and vomiting.',
    },
  },
  {
    id: 'appendicitis_rlq_screen',
    name: 'Right Lower Quadrant Abdominal Screen (Evaluate Appendicitis)',
    icd10: 'ICD-10: K35.8 / R10.31',
    category: 'Gastroenterology / Acute Surgical Screen',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'lower_belly'],
    characteristicKeywords: [
      'lower-right', 'lower right', 'right lower', 'appendix', 'appendicitis', 'rlq', 'rebound',
      'tender when pressed', 'coughing', 'moving', 'nausea', 'fever',
    ],
    symptomSignatures: [
      'Localized pain or tenderness in the lower-right abdomen (near hip/appendix area)',
      'Abdomen feels sore, tight, or tender when pressed gently, coughing, or moving',
    ],
    requiredAnyKeywords: ['lower-right', 'lower right', 'right lower', 'appendix', 'appendicitis', 'rlq'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Localized tenderness or progressive pain in the lower-right abdomen—particularly when worsened by coughing, walking, or gentle pressure—warrants prompt clinical assessment to rule out acute appendicitis.',
    supportingCriteria: [
      'Focal lower-right abdominal pain or rebound tenderness',
      'Acute onset over hours to a few days, possibly with reduced appetite or nausea',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from diffuse IBS cramping because pain localizes specifically to the right lower quadrant with tenderness on movement or palpation.',
    alternativeCondition: 'Ovarian / Ileocecal / Mesenteric Irritation (ICD-10: R10.31)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Requires prompt in-person exam (and abdominal ultrasound/CT if indicated) rather than waiting at home.',
    selfCareAdvice: [
      'Seek prompt in-person medical evaluation today; avoid taking strong painkillers or laxatives before a clinician examines your abdomen.',
      'Go to urgent/emergency care immediately if fever rises, vomiting starts, or pain becomes severe.',
    ],
    reference: {
      title: 'Appendicitis & Right Lower Abdominal Pain',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/appendicitis.html',
      snippet: 'Appendicitis classically produces lower-right abdominal pain, tenderness, loss of appetite, and nausea.',
    },
  },
  {
    id: 'diverticulitis_llq_screen',
    name: 'Lower-Left Abdominal Pain / Diverticular Screen',
    icd10: 'ICD-10: K57.9',
    category: 'Gastroenterology',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'lower_belly'],
    characteristicKeywords: [
      'lower-left', 'lower left', 'left lower', 'llq', 'diverticulitis', 'diverticular', 'sigmoid', 'tender',
    ],
    symptomSignatures: [
      'Localized cramping or tenderness in the lower-left abdomen',
      'Abdomen feels sore, tight, or tender when pressed gently, coughing, or moving',
    ],
    requiredAnyKeywords: ['lower-left', 'lower left', 'left lower', 'llq', 'diverticul'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Inflammation or spasm in small pouches along the lower-left colon (sigmoid colon), presenting as persistent localized lower-left abdominal aching or tenderness, sometimes with constipation or low-grade fever.',
    supportingCriteria: [
      'Localized lower-left quadrant tenderness or cramping',
      'Often more common after age 40 or with low-fiber bowel habits',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from diffuse IBS by focal lower-left abdominal tenderness and localized guarding.',
    alternativeCondition: 'Irritable Bowel Syndrome / Sigmoid Constipation (ICD-10: K58.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Uncomplicated cases are evaluated clinically and improve with clinician-guided bowel rest or targeted treatment.',
    selfCareAdvice: [
      'Arrange prompt clinician evaluation, especially if lower-left tenderness is paired with fever or chills.',
      'Stay well hydrated with clear liquids while awaiting medical evaluation.',
    ],
    reference: {
      title: 'Diverticulosis and Diverticulitis',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/diverticulosisanddiverticulitis.html',
      snippet: 'Diverticulitis commonly causes localized pain and tenderness in the lower-left abdomen.',
    },
  },
  {
    id: 'celiac_malabsorption',
    name: 'Celiac Disease / Gluten Malabsorption Screen',
    icd10: 'ICD-10: K90.0',
    category: 'Gastroenterology / Autoimmune',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'lower_belly', 'belly_stomach'],
    characteristicKeywords: [
      'gluten', 'wheat', 'celiac', 'bread', 'pasta', 'pale', 'greasy', 'floating', 'steatorrhea', 'malabsorption', 'bloating',
    ],
    symptomSignatures: [
      'Pale, greasy, foul-smelling, or floating stools after meals',
      'Abdominal bloating, gas, or diarrhea triggered by milk/dairy, wheat/gluten, or specific foods',
    ],
    requiredAnyKeywords: ['gluten', 'wheat', 'celiac', 'pale', 'greasy', 'floating', 'steatorrhea', 'malabsorption'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An immune-mediated sensitivity to dietary gluten (wheat, barley, rye) that flattens the small-intestine lining, causing chronic bloating, fatigue, and pale, greasy, or floating stools.',
    supportingCriteria: [
      'Chronic bloating, loose stools, or steatorrhea (pale/floating stools)',
      'Symptoms worsened by wheat, bread, or gluten foods',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from routine IBS and Lactose Intolerance by greasy/floating malabsorption stools or specific wheat/gluten flare-ups.',
    alternativeCondition: 'Non-Celiac Gluten Sensitivity / Pancreatic Insufficiency (ICD-10: K52.2)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Screened via a tTG-IgA blood test (must keep eating gluten before testing) and fully manageable on a gluten-free diet.',
    selfCareAdvice: [
      'Ask your doctor about celiac blood screening (tTG-IgA) before starting a strict gluten-free diet so results stay accurate.',
      'Keep a detailed food and stool-consistency diary for your clinician.',
    ],
    reference: {
      title: 'Celiac Disease Clinical Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/celiacdisease.html',
      snippet: 'Celiac disease causes bloating, diarrhea, pale foul-smelling stools, and fatigue triggered by gluten.',
    },
  },
  {
    id: 'abdominal_wall_hernia_strain',
    name: 'Abdominal Wall Muscle Strain / Hernia Screen',
    icd10: 'ICD-10: K46.9 / S39.0',
    category: 'Abdominal Wall / Musculoskeletal & Surgery',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'lower_belly', 'belly_stomach'],
    characteristicKeywords: [
      'bulge', 'hernia', 'umbilical', 'groin bulge', 'lifting', 'coughing', 'straining', 'wall', 'lump',
    ],
    symptomSignatures: [
      'Visible or aching bulge in abdomen, navel, or groin worse when coughing or lifting',
      'Abdomen feels sore, tight, or tender when pressed gently, coughing, or moving',
    ],
    requiredAnyKeywords: ['bulge', 'hernia', 'umbilical', 'lump', 'lifting', 'abdominal wall'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'A localized weakness or muscle tear in the abdominal wall—sometimes forming an umbilical or inguinal hernia—that creates an aching bulge more noticeable when standing, coughing, or lifting.',
    supportingCriteria: [
      'Noticeable bulge or focal ache in abdomen, belly button, or groin during straining/coughing',
      'Discomfort improves slightly when lying flat or resting',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from internal intestinal IBS or gastritis by an external abdominal wall bulge or strain provoked by coughing or heavy lifting.',
    alternativeCondition: 'Rectus Abdominis Muscle Strain (ICD-10: S39.012)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Evaluated easily on physical exam; avoid heavy straining and seek urgent care immediately if any bulge becomes hard, red, or acutely painful.',
    selfCareAdvice: [
      'Avoid heavy lifting or forceful straining until examined by a primary care clinician.',
      'Seek immediate emergency care if a bulge turns firm, dark red, or causes severe pain and vomiting.',
    ],
    reference: {
      title: 'Abdominal Hernia Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/hernia.html',
      snippet: 'An abdominal hernia creates a localized bulge that often worsens with coughing, straining, or lifting.',
    },
  },
  {
    id: 'asthma_reactive_airway',
    name: 'Asthma / Reactive Airway Bronchospasm',
    icd10: 'ICD-10: J45.9',
    category: 'Pulmonology / Allergy',
    allowedRegions: ['torso'],
    primaryLocations: ['lungs_breathing'],
    characteristicKeywords: [
      'wheeze', 'wheezing', 'whistling', 'asthma', 'inhaler', 'exercise', 'cold air',
      'dust', 'pollen', 'night cough', 'tight chest', 'allergy',
    ],
    symptomSignatures: [
      'Whistling breath (wheezing) or chest tightness during exercise or cold air',
      'Persistent dry, hacking, or tickly cough (worse at night)',
    ],
    requiredAnyKeywords: ['wheez', 'asthma', 'inhaler', 'whistling', 'cold air', 'tightness'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Reversible airway inflammation and narrowing triggered by allergens, cold air, respiratory viruses, or exercise, causing wheezing, chest tightness, and night-time coughing.',
    supportingCriteria: [
      'Wheezing, chest tightness, or cough triggered by exercise, cold air, or allergens',
      'Personal or seasonal allergy/asthma history',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Acute Viral Bronchitis by recurrent trigger-induced wheezing (cold air, allergens, exercise) and allergy history.',
    alternativeCondition: 'Acute Viral Bronchitis (ICD-10: J20.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Well managed with trigger avoidance and clinician-prescribed controller/rescue inhalers confirmed via spirometry.',
    selfCareAdvice: [
      'Avoid smoke, cold-air sudden exertion without warm-up, and known allergens.',
      'Discuss peak-flow or spirometry testing with your clinician.',
    ],
    reference: {
      title: 'Asthma Clinical Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/asthma.html',
      snippet: 'Asthma causes chronic airway inflammation, wheezing, chest tightness, and coughing triggered by allergens or exercise.',
    },
  },
  {
    id: 'iron_deficiency_anemia',
    name: 'Iron Deficiency Anemia / Low Iron Stores',
    icd10: 'ICD-10: D50.9',
    category: 'Hematology / Primary Care',
    allowedRegions: ['torso', 'head', 'lower_body', 'whole_body'],
    primaryLocations: ['blood_circulation', 'widespread_bone_fatigue', 'heart_chest', 'lungs_breathing', 'forehead_temples'],
    characteristicKeywords: [
      'anemia', 'iron', 'pale', 'pallor', 'fatigue', 'stamina', 'stairs', 'cold hands', 'cold feet',
      'dizzy', 'standing', 'heavy periods', 'weak', 'breathless', 'pica', 'ice', 'spoon nails', 'koilonychia',
    ],
    symptomSignatures: [
      'Very pale skin or inner eyelids, shortness of breath on mild exertion, or racing heart',
      'Craving ice/starch/dirt (pica), brittle spoon-shaped nails, or smooth sore tongue',
      'Unusual fatigue, sluggishness, or low daytime stamina',
      'Mild shortness of breath or tiring quickly when climbing stairs',
      'Brief lightheadedness or head rush when standing up quickly',
    ],
    requiredAnyKeywords: ['anemia', 'iron', 'pale', 'pallor', 'fatigue', 'stamina', 'stairs', 'cold hands', 'heavy periods', 'pica', 'ice'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Reduced red-blood-cell oxygen-carrying capacity from low iron stores, leading to unusual tiredness, shortness of breath on stairs, pale skin, cold extremities, and lightheadedness.',
    supportingCriteria: [
      'Persistent fatigue paired with exertional breathlessness on stairs or orthostatic dizziness',
      'Cold hands/feet or chronic duration over weeks to months',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Checked whenever multi-week fatigue coincides with stair breathlessness, lightheadedness, or cold hands/feet; requires a routine CBC and ferritin blood test.',
    alternativeCondition: 'Hypothyroidism / Vitamin B12 Deficiency (ICD-10: E03.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Readily diagnosed via CBC and serum ferritin blood work and treated effectively under medical supervision.',
    selfCareAdvice: [
      'Request a basic CBC and iron/ferritin blood panel before taking high-dose supplements.',
      'Pair iron-rich foods (beans, leafy greens, lean meats) with vitamin C.',
    ],
    reference: {
      title: 'Iron Deficiency Anemia Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/anemia.html',
      snippet: 'Anemia reduces oxygen delivery, causing fatigue, weakness, dizziness, cold hands, and shortness of breath.',
    },
  },
  {
    id: 'hypothyroidism_screen',
    name: 'Hypothyroidism (Underactive Thyroid) Screen',
    icd10: 'ICD-10: E03.9',
    category: 'Endocrinology',
    allowedRegions: ['torso', 'head', 'lower_body', 'whole_body'],
    primaryLocations: ['neck_cervical', 'lower_belly'],
    characteristicKeywords: [
      'thyroid', 'hypothyroid', 'weight gain', 'cold intolerance', 'unusually cold', 'dry skin',
      'sluggish', 'constipation', 'hair thinning', 'fatigue', 'puffy', 'months', 'year',
    ],
    symptomSignatures: [
      'Feeling unusually cold, unexplained weight change, or dry skin/constipation',
      'Unusual fatigue, sluggishness, or low daytime stamina',
    ],
    requiredAnyKeywords: ['thyroid', 'hypothyroid', 'cold', 'weight gain', 'dry skin', 'sluggish'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Slowed body metabolism from insufficient thyroid hormone, gradually producing persistent tiredness, feeling cold, weight gain, constipation, dry skin, and hair thinning.',
    supportingCriteria: [
      'Combination of persistent fatigue, cold sensitivity, constipation, or dry skin/hair thinning',
      'Gradual chronic onset over months or years',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from primary GI IBS when constipation occurs alongside systemic cold intolerance, fatigue, and dry skin; confirmed by a simple TSH blood test.',
    alternativeCondition: 'Iron Deficiency Anemia / Chronic Sleep Deficit (ICD-10: D50.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 83,
    medicalOutlook:
      'Easily screened via a blood TSH test and very well controlled with daily thyroid replacement if confirmed.',
    selfCareAdvice: [
      'Ask a primary care clinician for a simple fasting TSH blood test.',
      'Keep track of energy levels, cold sensitivity, and bowel changes for your appointment.',
    ],
    reference: {
      title: 'Hypothyroidism Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/hypothyroidism.html',
      snippet: 'An underactive thyroid slows metabolism, causing fatigue, cold sensitivity, weight gain, and constipation.',
    },
  },
  {
    id: 'hyperthyroidism_graves',
    name: 'Hyperthyroidism / Graves’ Disease (Overactive Thyroid)',
    icd10: 'ICD-10: E05.0 / E05.9',
    tier: 'tier_1_common',
    recommendedTests: [
      'Serum TSH (suppressed) with Free T4 and Free T3 levels',
      'TSH-receptor antibodies (TRAb / TSI) and thyroid ultrasound/uptake scan if indicated',
    ],
    category: 'Endocrinology',
    allowedRegions: ['whole_body', 'head', 'torso'],
    primaryLocations: ['endocrine_metabolic_whole', 'neck_cervical', 'heart_chest', 'eyes_eyelids', 'female_reproductive_pelvic'],
    characteristicKeywords: [
      'hyperthyroid', 'graves', 'heat intolerance', 'feeling hot', 'overheated', 'sweaty',
      'tremor', 'bulging eyes', 'exophthalmos', 'rapid heartbeat', 'racing', 'pounding heartbeat',
      'weight loss', 'eating much more', 'eating more', 'despite eating', 'light', 'infrequent periods', 'anxiety', 'thyroid',
    ],
    symptomSignatures: [
      'Rapid heartbeat',
      'Weight loss',
      'Heat intolerance',
      'Unintended weight loss despite normal or increased appetite, paired with tremor or heat sensitivity',
    ],
    requiredAnyKeywords: [
      'hyperthyroid', 'graves', 'heat intolerance', 'overheated', 'tremor',
      'bulging eyes', 'eating much more', 'despite eating', 'thyroid',
    ],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Excessive thyroid hormone speeds up whole-body metabolism, causing weight loss despite increased appetite, heat intolerance and sweating, racing heartbeat, fine hand tremors, anxiety, lighter/infrequent periods, and—in Graves’ disease—bulging or irritated eyes.',
    supportingCriteria: [
      'Hypermetabolic triad: heat intolerance, racing heartbeat, and unintentional weight loss despite increased appetite',
      'Fine hand tremors, anxiety, lighter/skipped periods, or Graves’ eye prominence',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Lymphoma B-symptoms by heat intolerance, fine tremor, increased appetite, eye signs, and absence of firm painless lymphadenopathy; confirmed swiftly via TSH, Free T4, and Free T3.',
    alternativeCondition: 'Anxiety / Cardiac Arrhythmia / Type 1 or Type 2 Diabetes (ICD-10: F41.9 / I49.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Promptly confirmed with TSH/Free T4/T3 and TRAb blood tests and effectively managed with antithyroid medication, beta-blockers for heart rate/tremor relief, radioiodine, or endocrinology follow-up.',
    selfCareAdvice: [
      'Request serum TSH, Free T4, Free T3, and thyroid antibody testing from your clinician.',
      'Seek urgent care if rapid heartbeat is accompanied by high fever, severe agitation, or shortness of breath.',
    ],
    reference: {
      title: 'Hyperthyroidism (Overactive Thyroid) & Graves’ Disease',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/hyperthyroidism.html',
      snippet: 'Hyperthyroidism accelerates metabolism, causing rapid heartbeat, weight loss despite increased appetite, heat intolerance, tremor, and eye changes in Graves’ disease.',
    },
  },
  {
    id: 'orthostatic_dehydration',
    name: 'Mild Dehydration / Orthostatic Lightheadedness',
    icd10: 'ICD-10: E86.0 / I95.1',
    category: 'Primary Care / Hydration & Circulation',
    allowedRegions: ['head', 'torso', 'lower_body', 'whole_body'],
    primaryLocations: ['forehead_temples', 'shin_calf'],
    characteristicKeywords: [
      'standing up', 'stand up', 'orthostatic', 'dehydrated', 'thirst', 'thirsty', 'water',
      'dry mouth', 'dark urine', 'head rush', 'lightheaded', 'dizzy',
    ],
    symptomSignatures: [
      'Brief lightheadedness or head rush when standing up quickly',
      'Dry mouth, excessive thirst, or dark urine (mild dehydration)',
    ],
    requiredAnyKeywords: ['standing up', 'orthostatic', 'dehydrated', 'thirst', 'dry mouth', 'head rush', 'water'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Temporary drop in blood pressure upon standing due to low fluid intake or mild electrolyte depletion, causing brief lightheadedness, dry mouth, headache, or calf cramps.',
    supportingCriteria: [
      'Brief dizziness triggered specifically when rising from sitting or lying down',
      'Dry mouth, thirst, or reduced fluid intake',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from inner-ear BPPV vertigo because dizziness occurs on standing upright rather than rolling over in bed.',
    alternativeCondition: 'Iron Deficiency Anemia / Benign Positional Vertigo (ICD-10: D50.9 / H81.1)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Improves rapidly within hours to a day with steady oral fluids and electrolytes.',
    selfCareAdvice: [
      'Drink water steadily throughout the day and rise slowly from sitting or lying positions.',
      'Include balanced electrolytes after exercise, heat exposure, or illness.',
    ],
    reference: {
      title: 'Dehydration & Orthostatic Hypotension',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/dehydration.html',
      snippet: 'Mild dehydration causes dry mouth, thirst, fatigue, and lightheadedness upon standing.',
    },
  },
  {
    id: 'otitis_externa',
    name: 'Otitis Externa (Swimmer’s Ear / Outer Ear Canal Inflammation)',
    icd10: 'ICD-10: H60.3',
    category: 'Otolaryngology',
    allowedRegions: ['head'],
    primaryLocations: ['ears_hearing'],
    characteristicKeywords: [
      'swimmer', 'swimming', 'pool', 'shower', 'itchy ear', 'outer ear', 'pulling ear',
      'tugging ear', 'ear canal', 'water in ear', 'cotton swab',
    ],
    symptomSignatures: [
      'Itchy or painful outer ear canal, worsened by tugging ear or swimming',
    ],
    requiredAnyKeywords: ['swim', 'itchy', 'tug', 'pull', 'outer ear', 'ear canal', 'water in ear'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Inflammation or mild bacterial/fungal irritation of the outer ear canal skin—often after swimming or moisture trapping—causing canal itching and soreness when touching or tugging the outer ear.',
    supportingCriteria: [
      'Outer ear canal itchiness or pain provoked by tugging the earlobe',
      'History of swimming, humid weather, or water trapped in the ear',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from middle-ear Otitis Media by outer ear canal tenderness when pulling the pinna and recent water/swimming exposure.',
    alternativeCondition: 'Acute Otitis Media / Earwax Impaction (ICD-10: H66.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 89,
    medicalOutlook:
      'Clears quickly within 5 to 7 days with targeted prescription ear drops and keeping the ear dry.',
    selfCareAdvice: [
      'Keep water out of the affected ear during showers and avoid cotton swabs.',
      'Have a clinician inspect the ear canal before using over-the-counter ear drops.',
    ],
    reference: {
      title: 'Swimmer’s Ear (Otitis Externa)',
      source: 'MedlinePlus',
      journalOrOrg: 'CDC / NIH',
      url: 'https://medlineplus.gov/ency/article/000622.htm',
      snippet: 'Swimmer’s ear is an outer ear canal infection causing itching and pain when the outer ear is touched or pulled.',
    },
  },
  {
    id: 'eyelid_stye_blepharitis',
    name: 'Hordeolum (Stye) / Eyelid Blepharitis',
    icd10: 'ICD-10: H00.0 / H01.0',
    category: 'Ophthalmology',
    allowedRegions: ['head'],
    primaryLocations: ['eyes_eyelids'],
    characteristicKeywords: ['stye', 'bump', 'eyelid', 'lashes', 'crusted', 'chalazion', 'lid', 'swollen eyelid'],
    symptomSignatures: [
      'Tender, swollen red bump on edge of eyelid or crusted lashes',
    ],
    requiredAnyKeywords: ['stye', 'bump', 'lashes', 'crust', 'chalazion', 'blepharitis'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Blocked oil gland or localized follicle inflammation along the eyelid margin, producing a tender red pimple-like eyelid bump or morning lash crusting.',
    supportingCriteria: [
      'Focal tender bump on the eyelid edge or flaky/crusted eyelash margin',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Conjunctivitis by a localized eyelid-edge bump rather than diffuse redness across the white of the eye.',
    alternativeCondition: 'Acute Conjunctivitis / Allergic Eyelid Edema (ICD-10: H10.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'Most styes drain naturally and heal within 1 to 2 weeks with clean warm compresses.',
    selfCareAdvice: [
      'Apply a clean warm moist washcloth gently over the closed eyelid for 10 minutes 3–4 times daily.',
      'Never squeeze or pop an eyelid bump and pause eye makeup/contact lenses.',
    ],
    reference: {
      title: 'Eyelid Stye & Blepharitis',
      source: 'MedlinePlus',
      journalOrOrg: 'National Eye Institute / NIH',
      url: 'https://medlineplus.gov/eyeliddisorders.html',
      snippet: 'A stye is a tender red bump near the edge of the eyelid caused by a blocked oil gland.',
    },
  },
  {
    id: 'sleep_deprivation_stress',
    name: 'Chronic Sleep Deficit / Autonomic Stress Strain',
    icd10: 'ICD-10: G47.0 / F41.9',
    category: 'Sleep Medicine & Behavioral Health',
    allowedRegions: ['head', 'torso', 'whole_body'],
    primaryLocations: ['forehead_temples', 'heart_chest', 'neck_cervical'],
    characteristicKeywords: [
      'insomnia', 'sleep', 'unrested', 'waking often', 'brain fog', 'stress', 'stressed',
      'anxiety', 'anxious', 'overworked', 'burnout', 'tired', 'screen',
    ],
    symptomSignatures: [
      'Difficulty falling asleep, waking often, or waking up feeling unrested',
      'Unusual fatigue, sluggishness, or low daytime stamina',
    ],
    requiredAnyKeywords: ['sleep', 'insomnia', 'unrested', 'brain fog', 'stress', 'anxious', 'burnout'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Insufficient or fragmented sleep combined with autonomic stress strain, frequently driving daytime brain fog, morning tension, mild heart awareness, and heightened pain sensitivity.',
    supportingCriteria: [
      'Short sleep (<6 hours/night) or waking feeling unrested',
      'Daytime fatigue, poor concentration, or stress-linked physical tension',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Directly weighed when nightly sleep falls below 6 hours and fatigue or stress tension outpaces focal organ inflammation.',
    alternativeCondition: 'Tension-Type Headache / Iron Deficiency Screen (ICD-10: G44.2)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 83,
    medicalOutlook:
      'Consistent sleep-wake timing, caffeine cutoffs, and stress reduction significantly improve daytime energy and physical tension.',
    selfCareAdvice: [
      'Keep a consistent wake time and limit caffeine after early afternoon.',
      'Dim screens 45 minutes before bed and aim for a cool, quiet dark bedroom.',
    ],
    reference: {
      title: 'Sleep Disorders & Sleep Deprivation',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/sleepdisorders.html',
      snippet: 'Insufficient sleep impairs daytime concentration, elevates stress hormones, and worsens headaches and fatigue.',
    },
  },

  // ==========================================
  // TIER 2: RARE & COMPLEX SYNDROMES (CROSS-SYSTEM OR ATYPICAL PARADOX)
  // ==========================================
  {
    id: 'auto_brewery_syndrome',
    name: 'Auto-Brewery Syndrome (Gut Fermentation Syndrome)',
    icd10: 'ICD-10: K59.89 / R78.0',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(drunk|intoxicat\w*|tipsy|slurred|alcohol\s+smell|elevated\s+bac|breathalyzer)\b[\s\S]{0,90}\b(without\s+(drinking|alcohol)|no\s+alcohol|never\s+drink|carb|sugar|bread|pasta|sweet)\b|\b(without\s+(drinking|alcohol)|no\s+alcohol|never\s+drink|carb|sugar|bread|pasta)\b[\s\S]{0,90}\b(drunk|intoxicat\w*|tipsy|slurred|ferment)\b|\bauto[-\s]?brewery\b/i,
    divergenceMarker:
      'Separated from IBS or Chronic Fatigue by paradoxical intoxication/slurred episodes or measurable blood-alcohol spikes triggered by high-carbohydrate meals despite zero alcohol consumption.',
    followUpQuestions: [
      'Do feelings of intoxication, dizziness, or brain fog spike within 1–3 hours after sugary or starchy meals despite consuming no alcohol?',
      'Have you had prolonged antibiotic courses, probiotic shifts, or prior positive breathalyzer/blood-ethanol readings without drinking?',
      'Does a strict low-carbohydrate meal noticeably prevent the "drunk" sensation compared to bread, sweets, or soda?',
    ],
    category: 'Gastroenterology / Rare Metabolic-Microbiome',
    allowedRegions: ['torso', 'head'],
    primaryLocations: ['abdomen', 'belly_stomach', 'lower_belly', 'forehead_temples'],
    characteristicKeywords: [
      'drunk', 'intoxicated', 'intoxication', 'without alcohol', 'no alcohol', 'carbs', 'sugar',
      'fermentation', 'yeast', 'antibiotics', 'bloating', 'slurred', 'brain fog', 'auto-brewery',
    ],
    symptomSignatures: [
      'Abdominal bloating, visible distension, fullness after meals, or excess gas',
      'Abdominal bloating, gas, or diarrhea triggered by milk/dairy, wheat/gluten, or specific foods',
    ],
    requiredAnyKeywords: ['drunk', 'intoxicat', 'auto-brewery', 'ferment', 'breathalyzer', 'tipsy'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A rare gut-microbiome condition in which fermenting yeast or bacteria in the digestive tract convert dietary carbohydrates and sugars into ethanol, producing genuine intoxication signs alongside bloating and fatigue without drinking alcohol.',
    supportingCriteria: [
      'Episodic intoxication, slurred speech, or disorientation following high-carbohydrate or sugary meals without alcohol intake',
      'Co-existing abdominal bloating, gas, or history of broad-spectrum antibiotic use',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated to Tier 2 due to the high-specificity paradox of alcohol-like intoxication triggered by carbohydrates without alcohol intake, which simple IBS cannot explain.',
    alternativeCondition: 'Irritable Bowel Syndrome / Carbohydrate Malabsorption (ICD-10: K58.0)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Requires formal supervised glucose-challenge blood-ethanol testing with a gastroenterologist; managed via targeted antifungal therapy and temporary low-carbohydrate nutrition.',
    selfCareAdvice: [
      'Keep a detailed timestamped log of meals (carbohydrates/sugars) alongside any dizzy or intoxicated episodes to share with your physician.',
      'Avoid driving or operating machinery during any suspected fermentation flare and arrange supervised gastroenterology testing.',
    ],
    reference: {
      title: 'Auto-Brewery Syndrome (Gut Fermentation Syndrome)',
      source: 'PubMed',
      journalOrOrg: 'StatPearls / National Library of Medicine',
      url: 'https://pubmed.ncbi.nlm.nih.gov/31082075/',
      snippet: 'Auto-brewery syndrome produces endogenous ethanol fermentation after carbohydrate ingestion without alcohol consumption.',
    },
  },
  {
    id: 'mcas_mast_cell',
    name: 'Mast Cell Activation Syndrome (MCAS)',
    icd10: 'ICD-10: D89.42',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(flushing|hives|itchy|wheezing|swelling)\b[\s\S]{0,120}\b(abdom|belly|cramp|diarrhea|leftovers|histamine|fragrance|perfume|dizz|palpitat)\b|\b(abdom|belly|cramp|diarrhea|leftovers|fragrance|perfume)\b[\s\S]{0,120}\b(flushing|hives|wheezing|swelling)\b|\b(histamine|mast\s+cell|mcas)\b/i,
    divergenceMarker:
      'Separated from simple Allergic Rhinitis or IBS by simultaneous multi-system mediator flares (skin flushing/hives + abdominal cramping/diarrhea + heart racing/dizziness) triggered by histamine foods, leftovers, heat, or scents.',
    followUpQuestions: [
      'Do skin flushing, hives, or itching occur alongside abdominal cramps, diarrhea, or lightheadedness within the same episode?',
      'Are flares triggered by aged/fermented foods, leftovers, alcohol, temperature swings, or strong fragrances/perfumes?',
      'Have symptoms partially improved when taking combined H1/H2 antihistamines?',
    ],
    category: 'Immunology / Cross-System Mast Cell Disorder',
    allowedRegions: ['torso', 'head', 'lower_body', 'whole_body'],
    primaryLocations: ['abdomen', 'lower_belly', 'belly_stomach', 'heart_chest', 'nose_sinuses'],
    characteristicKeywords: [
      'mcas', 'mast cell', 'histamine', 'flushing', 'hives', 'leftovers', 'fragrance', 'perfume',
      'wheezing', 'cramping', 'diarrhea', 'palpitations', 'dizzy', 'itchy', 'allergic',
    ],
    symptomSignatures: [
      'Abdominal bloating, gas, or diarrhea triggered by milk/dairy, wheat/gluten, or specific foods',
      'Localized itchy, scaly, red, or raised hive skin patch without facial swelling',
      'Mild occasional heart flutter, skipped beats, or fast pulse at rest',
    ],
    requiredAnyKeywords: ['mcas', 'mast cell', 'histamine', 'flushing', 'leftovers', 'hives'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A complex multi-system condition in which mast cells release excessive chemical mediators (such as histamine) intermittently across two or more organ systems—typically skin, gut, airways, and blood pressure—in response to diverse everyday triggers.',
    supportingCriteria: [
      'Concurrent multi-system symptoms spanning skin (flushing/hives), GI tract (cramping/diarrhea), and cardiovascular/airway signs',
      'Atypical reactivity to aged/histamine foods, leftovers, heat, or chemical odors',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated due to cross-system symptom overlap (dermatologic + GI + autonomic/airway) that single-organ Tier 1 IBS or simple allergies cannot fully account for.',
    alternativeCondition: 'Irritable Bowel Syndrome + Seasonal Allergic Rhinitis (ICD-10: K58.0 / J30.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 80,
    medicalOutlook:
      'Evaluated by an allergist/immunologist via acute-flare serum tryptase and urinary mediator testing; often stabilized with targeted antihistamines and mast-cell stabilizers.',
    selfCareAdvice: [
      'Track food freshness, medications, temperature changes, and cross-system symptoms in a flare journal.',
      'Seek immediate emergency care if throat tightness, tongue swelling, or severe trouble breathing ever occurs.',
    ],
    reference: {
      title: 'Mast Cell Activation Syndrome (MCAS) Clinical Review',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAID / NIH',
      url: 'https://medlineplus.gov/mastcelldisorders.html',
      snippet: 'Mast cell disorders cause episodic multi-organ symptoms including flushing, hives, abdominal pain, diarrhea, and hypotension.',
    },
  },
  {
    id: 'acute_intermittent_porphyria',
    name: 'Acute Intermittent Porphyria (AIP)',
    icd10: 'ICD-10: E80.21',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(dark\s+urine|red\w*\s+urine|purple\s+urine|port[-\s]?wine\s+urine|tea[-\s]?colored\s+urine)\b[\s\S]{0,110}\b(abdom|belly|stomach|tingl|weak|fasting|pill|sulfa|pain)\b|\b(abdom|belly|stomach|fasting|neuropath)\b[\s\S]{0,110}\b(dark\s+urine|red\w*\s+urine|purple\s+urine|port[-\s]?wine\s+urine)\b|\b(porphyria|porphobilinogen)\b/i,
    divergenceMarker:
      'Separated from standard abdominal colic or IBS by unexplained severe neurovisceral pain paired with urine turning dark/reddish-purple on standing plus limb tingling, muscle weakness, or mood shifts triggered by fasting or culprit drugs.',
    followUpQuestions: [
      'Does your urine darken to a reddish, brown, or purplish-port-wine shade during painful abdominal episodes (especially after sitting in light)?',
      'Do severe abdominal attacks coincide with limb numbness/weakness, rapid heartbeat, or onset after fasting, dieting, or starting new medications?',
      'Do relatives have a history of unexplained severe abdominal attacks or porphyria?',
    ],
    category: 'Hematology / Rare Neurovisceral Metabolic',
    allowedRegions: ['torso', 'head', 'lower_body', 'whole_body'],
    primaryLocations: ['abdomen', 'belly_stomach', 'lower_belly'],
    characteristicKeywords: [
      'porphyria', 'dark urine', 'purple urine', 'reddish urine', 'port-wine', 'fasting',
      'neuropathy', 'tingling', 'weakness', 'abdominal pain', 'unexplained', 'constipation',
    ],
    symptomSignatures: [
      'Generalized or dull aching pain across the abdomen / stomach area',
      'Numbness, burning, or pins-and-needles in the toes or soles of feet',
    ],
    requiredAnyKeywords: ['porphyria', 'purple urine', 'port-wine', 'reddish urine', 'dark urine'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'A rare disorder of heme biosynthesis in the liver causing accumulation of neurotoxic porphyrin precursors during triggers (fasting, hormonal shifts, certain drugs), leading to severe diffuse abdominal pain, autonomic acceleration, nerve weakness, and darkening urine.',
    supportingCriteria: [
      'Severe diffuse abdominal pain disproportionate to normal exam/imaging combined with neurologic or autonomic features',
      'Darkening or reddish-purple urine noticed during attacks, often provoked by fasting or culprit medications',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Triggered by the pathognomonic biochemical paradox of dark/reddish-purple urine alongside neurovisceral abdominal pain.',
    alternativeCondition: 'Gastritis / Irritable Bowel Syndrome / Renal Colic (ICD-10: K58.0)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 79,
    medicalOutlook:
      'Screened cleanly using a light-protected spot urine test for porphobilinogen (PBG) and ALA collected during an acute attack.',
    selfCareAdvice: [
      'Ask a clinician promptly for a light-protected spot urine PBG/ALA test during an active attack and review all medications against safe-drug lists.',
      'Avoid prolonged fasting or crash dieting and maintain regular carbohydrate intake while awaiting medical review.',
    ],
    reference: {
      title: 'Acute Intermittent Porphyria Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/porphyria.html',
      snippet: 'Acute porphyrias cause attacks of severe abdominal pain, nerve symptoms, and darkening urine.',
    },
  },
  {
    id: 'pots_dysautonomia',
    name: 'Postural Orthostatic Tachycardia Syndrome (POTS)',
    icd10: 'ICD-10: G90.A',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(stand(ing)?(\s+up)?|upright)\b[\s\S]{0,90}\b(racing\s+heart|heart\s+rac\w*|tachycardia|bpm|1[2-9]0|palpitations|faint|dizzy)\b|\b(racing\s+heart|heart\s+rac\w*|tachycardia|bpm|1[2-9]0|palpitations)\b[\s\S]{0,90}\b(stand(ing)?(\s+up)?|upright)\b|\bpots\b/i,
    divergenceMarker:
      'Separated from simple Mild Dehydration or Anxiety by chronic (>3–6 months) orthostatic tachycardia—heart rate surging ≥30 bpm upon standing upright—paired with upright dizziness, GI slowing/bloating, and fatigue that eases when lying flat.',
    followUpQuestions: [
      'Does your resting heart rate jump by 30+ beats per minute within 10 minutes of standing up from lying down, without your blood pressure dropping sharply?',
      'Do your dizziness, heart pounding, and brain fog noticeably improve within minutes of lying back down?',
      'Did these upright symptoms begin after a viral illness, concussion, or prolonged bed rest?',
    ],
    category: 'Autonomic Neurology / Cardiology',
    allowedRegions: ['torso', 'head', 'whole_body'],
    primaryLocations: ['heart_chest', 'forehead_temples', 'abdomen'],
    characteristicKeywords: [
      'pots', 'standing', 'upright', 'heart racing', 'tachycardia', 'palpitations', 'dizzy',
      'lightheaded', 'brain fog', 'fatigue', 'bloating', 'lying down better', 'post-viral',
    ],
    symptomSignatures: [
      'Brief lightheadedness or head rush when standing up quickly',
      'Mild occasional heart flutter, skipped beats, or fast pulse at rest',
      'Unusual fatigue, sluggishness, or low daytime stamina',
    ],
    requiredAnyKeywords: ['pots', 'standing', 'upright', 'tachycardia', 'heart racing'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An autonomic nervous system regulation disorder causing excessive heart-rate acceleration upon standing upright, accompanied by lightheadedness, brain fog, exercise intolerance, and frequent gastrointestinal bloating or nausea.',
    supportingCriteria: [
      'Marked orthostatic heart-rate rise and palpitations when standing up, easing when recumbent',
      'Cross-system co-symptoms such as chronic fatigue, brain fog, or post-meal abdominal bloating',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Distinguished from simple acute dehydration when upright heart racing, dizziness, and GI/fatigue overlap persist over months.',
    alternativeCondition: 'Mild Dehydration / Benign Palpitations / Iron Deficiency Anemia (ICD-10: E86.0)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Evaluated via a 10-minute active stand test or tilt-table test after excluding anemia and thyroid disease; responds to structured fluid/electrolyte loading, compression, and recumbent conditioning.',
    selfCareAdvice: [
      'Measure seated vs. standing pulse over 10 minutes at home and bring the log to a primary care clinician or cardiologist.',
      'Change positions slowly from lying to sitting to standing and maintain steady hydration.',
    ],
    reference: {
      title: 'Postural Orthostatic Tachycardia Syndrome (POTS)',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/dysautonomia.html',
      snippet: 'POTS causes an abnormal rise in heart rate upon standing, accompanied by dizziness, fatigue, and GI symptoms.',
    },
  },
  {
    id: 'gastroparesis',
    name: 'Gastroparesis (Delayed Gastric Emptying)',
    icd10: 'ICD-10: K31.84',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(undigested\s+food|hours\s+(later|after\s+eating)|food\s+sits\s+in\s+stomach)\b|\bgastroparesis\b/i,
    divergenceMarker:
      'Separated from routine Gastritis or IBS by vomiting undigested food hours after eating and marked early fullness after only a few bites, especially with diabetes or post-viral onset.',
    followUpQuestions: [
      'Have you ever vomited recognizable, undigested food more than 2–4 hours after eating a meal?',
      'Do you feel uncomfortably full after only a few bites of solid food, yet tolerate liquids much more easily?',
      'Do you have diabetes, thyroid history, or did symptoms follow a stomach virus?',
    ],
    category: 'Gastroenterology / Motility Disorder',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach'],
    characteristicKeywords: [
      'gastroparesis', 'undigested', 'hours later', 'early fullness', 'early satiety', 'few bites',
      'vomiting', 'nausea', 'upper abdomen', 'bloating', 'diabetes',
    ],
    symptomSignatures: [
      'Feeling overly full after a few bites (early fullness) or slow heavy digestion',
      'Repeated nausea, dry heaving, or vomiting alongside abdominal discomfort',
      'Abdominal bloating, visible distension, fullness after meals, or excess gas',
    ],
    requiredAnyKeywords: ['gastroparesis', 'undigested', 'few bites', 'early fullness', 'hours later', 'diabetes'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Slowed stomach muscle contractions causing food to remain in the stomach much longer than normal without mechanical blockage, leading to rapid fullness, post-meal bloating, nausea, and vomiting undigested food.',
    supportingCriteria: [
      'Marked early satiety after small bites paired with postprandial nausea or vomiting hours later',
      'Background risk factors such as diabetes, autoimmune disease, or prior viral illness',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated over common functional dyspepsia when delayed emptying markers (vomiting hours-old food, extreme early fullness, or diabetes) are reported.',
    alternativeCondition: 'Gastritis / Functional Dyspepsia (ICD-10: K29.7)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Confirmed via a 4-hour gastric emptying scintigraphy study after ruling out obstruction via endoscopy.',
    selfCareAdvice: [
      'Favor small, frequent, low-fat, well-cooked or blended meals and remain upright after eating.',
      'Discuss a gastric emptying study with a gastroenterologist if early fullness or persistent vomiting continues.',
    ],
    reference: {
      title: 'Gastroparesis Clinical Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/gastroparesis.html',
      snippet: 'Gastroparesis delays stomach emptying, causing early fullness, bloating, nausea, and vomiting undigested food.',
    },
  },
  {
    id: 'mals_vascular',
    name: 'Median Arcuate Ligament Syndrome (MALS)',
    icd10: 'ICD-10: I77.4',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(lean(ing)?\s+forward|knees\s+to\s+chest|food\s+fear|afraid\s+to\s+eat)\b[\s\S]{0,80}\b(upper\s+(abdom|belly|stomach)|epigastric)\b|\bmals\b|\bceliac\s+artery\s+compress/i,
    divergenceMarker:
      'Separated from Gastritis or GERD by severe epigastric pain immediately after eating paired with food fear/weight loss that uniquely eases when leaning forward or drawing knees to chest.',
    followUpQuestions: [
      'Does upper-central abdominal pain hit within 15–30 minutes after eating and ease slightly when leaning forward or pulling knees up?',
      'Have standard acid blockers (antacids/PPIs) and normal upper endoscopy failed to relieve the post-meal pain?',
      'Have you noticed unintentional weight loss because eating reliably triggers pain?',
    ],
    category: 'Vascular Gastroenterology',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach'],
    characteristicKeywords: [
      'mals', 'leaning forward', 'knees to chest', 'food fear', 'weight loss', 'after eating',
      'epigastric', 'upper abdomen', 'vascular', 'bruit',
    ],
    symptomSignatures: [
      'Gnawing ache or burning in upper abdomen / stomach area',
      'Feeling overly full after a few bites (early fullness) or slow heavy digestion',
    ],
    requiredAnyKeywords: ['mals', 'leaning forward', 'knees', 'food fear', 'celiac artery'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Compression of the celiac artery and surrounding nerve plexus beneath the diaphragm’s median arcuate ligament, causing sharp upper abdominal pain shortly after eating and occasional relief when leaning forward.',
    supportingCriteria: [
      'Postprandial upper-central abdominal pain disproportionate to acid-reflux therapy',
      'Positional modulation (better leaning forward, worse deep expiration)',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Considered when positional relief (leaning forward) and post-meal pain persist despite typical gastritis care.',
    alternativeCondition: 'Gastritis / Peptic Ulcer / Biliary Colic (ICD-10: K29.7)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 76,
    medicalOutlook:
      'Evaluated by vascular/GI specialists with expiratory mesenteric duplex ultrasound or CT angiography after ruling out common ulcers and gallbladder disease.',
    selfCareAdvice: [
      'Eat smaller, soft meals and share any positional pain pattern and weight change with a gastroenterologist.',
    ],
    reference: {
      title: 'Median Arcuate Ligament Syndrome Review',
      source: 'PubMed',
      journalOrOrg: 'Journal of Vascular Surgery / NCBI',
      url: 'https://pubmed.ncbi.nlm.nih.gov/32325150/',
      snippet: 'MALS presents with postprandial epigastric pain, weight loss, and relief on leaning forward.',
    },
  },
  {
    id: 'erythromelalgia',
    name: 'Erythromelalgia (Thermal Burning Extremity Syndrome)',
    icd10: 'ICD-10: I73.81',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(burning|red|hot)\b[\s\S]{0,60}\b(feet|foot|toes|hands|soles)\b[\s\S]{0,90}\b(warm|heat|blanket|socks|cool\w*|ice|cold\s+water\s+relief)\b|\b(warmth|warm|heat|blanket|socks)\b[\s\S]{0,90}\b(burning|red|hot)\b[\s\S]{0,60}\b(feet|foot|toes|hands|soles)\b|\berythromelalgia\b/i,
    divergenceMarker:
      'Separated from Peripheral Neuropathy or Gout by episodic bright-red, hot burning pain triggered specifically by warmth/socks/exercise and relieved by cooling (whereas neuropathy burns constantly and Raynaud’s worsens in cold).',
    followUpQuestions: [
      'Do your feet or hands visibly turn bright red and feel hot during flares, forcing you to kick off socks or cool them?',
      'Are attacks triggered by mild warmth, exercise, or evening bedcovers and calmed by cooling?',
      'Have complete blood count (CBC) platelet levels ever been checked?',
    ],
    category: 'Vascular Neurology / Rare Pain Syndrome',
    allowedRegions: ['lower_body', 'torso', 'whole_body'],
    primaryLocations: ['foot_heel_arch', 'toes_toenails', 'hands_palms', 'fingers_thumbs'],
    characteristicKeywords: [
      'erythromelalgia', 'burning', 'hot feet', 'red feet', 'warmth', 'socks', 'cooling', 'heat',
    ],
    symptomSignatures: [
      'Numbness, burning, or pins-and-needles in the toes or soles of feet',
    ],
    requiredAnyKeywords: ['erythromelalgia', 'warmth', 'cooling', 'socks', 'hot feet', 'red'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A rare neurovascular disorder causing episodic intense burning pain, redness, and skin warmth in the feet or hands—typically triggered by mild heat or exertion and relieved by cooling.',
    supportingCriteria: [
      'Triad of burning pain, visible redness, and warmth in extremities provoked by heat/warm blankets',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated by the thermal paradox of heat-triggered burning redness relieved by cooling, distinguishing it from standard diabetic neuropathy.',
    alternativeCondition: 'Peripheral Neuropathy / Gout (ICD-10: G62.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 78,
    medicalOutlook:
      'Requires hematologic/neurologic evaluation (CBC, SCN9A screen where indicated); avoid prolonged ice-water immersion which risks skin injury.',
    selfCareAdvice: [
      'Use gentle cool air or elevation rather than ice baths (ice soaking can damage skin/nerves) and book a neurology/vascular checkup with a CBC.',
    ],
    reference: {
      title: 'Erythromelalgia Clinical Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/genetics/condition/erythromelalgia/',
      snippet: 'Erythromelalgia causes recurrent episodes of burning pain, warmth, and redness in the hands and feet.',
    },
  },
  {
    id: 'cyclic_vomiting_syndrome',
    name: 'Cyclic Vomiting Syndrome (CVS)',
    icd10: 'ICD-10: R11.15 / G43.A',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(cyclic\s+vomiting|hot\s+shower\s+relief|symptom[-\s]?free\s+(weeks|months)|stereotyped\s+vomiting)\b/i,
    divergenceMarker:
      'Separated from Acute Gastroenteritis by stereotyped, recurring bouts of severe vomiting every few weeks/months with completely normal symptom-free baseline intervals in between.',
    followUpQuestions: [
      'Do intense vomiting episodes follow the same predictable pattern/time of day every few weeks with completely healthy intervals in between?',
      'Do hot showers or baths noticeably ease the nausea during an attack?',
      'Is there a personal or family history of migraines or regular cannabis use?',
    ],
    category: 'Gastroenterology / Autonomic-Migraine Spectrum',
    allowedRegions: ['torso', 'head'],
    primaryLocations: ['abdomen', 'belly_stomach'],
    characteristicKeywords: ['cyclic vomiting', 'hot shower', 'stereotyped', 'recurrent vomiting', 'symptom-free', 'migraine'],
    symptomSignatures: [
      'Repeated nausea, dry heaving, or vomiting alongside abdominal discomfort',
    ],
    requiredAnyKeywords: ['cyclic vomiting', 'hot shower', 'stereotyped', 'symptom-free'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A recurrent gut-brain disorder producing stereotyped attacks of severe nausea and vomiting lasting hours to days, separated by weeks or months of completely normal digestive health.',
    supportingCriteria: [
      'Recurrent identical vomiting episodes with healthy intervals in between',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Distinguished from viral stomach flu by long-term cyclical recurrence and migraine/autonomic overlap.',
    alternativeCondition: 'Acute Gastroenteritis / Gastroparesis (ICD-10: A09)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 79,
    medicalOutlook:
      'Managed by identifying triggers, hydration plans, and clinician-prescribed migraine-spectrum preventive therapies.',
    selfCareAdvice: [
      'Seek urgent fluids if vomiting prevents keeping water down for over 24 hours, and track episode dates to review with a gastroenterologist.',
    ],
    reference: {
      title: 'Cyclic Vomiting Syndrome',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/cyclicvomitingsyndrome.html',
      snippet: 'Cyclic vomiting syndrome causes recurrent episodes of severe nausea and vomiting with symptom-free periods between attacks.',
    },
  },

  // ==========================================
  // TIER 3: ULTRA-RARE / ZEBRAS (PATHOGNOMONIC MARKERS ONLY)
  // ==========================================
  {
    id: 'aquagenic_cold_urticaria',
    name: 'Cold / Aquagenic Urticaria (Physical Water-Triggered Hypersensitivity)',
    icd10: 'ICD-10: L50.2 / L50.8',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /(?<!drinking\s+)(?<!chew\s+)(?<!chewing\s+)\b((?:burning\s+skin|stinging\s+skin|hives|welts|raised\s+rash)[\s\S]{0,70}\b(?:cold\s+water|tap\s+water|water\s+contact|rain|shower\s+water|skin\s+contact\s+with\s+cold)\b|\b(?:cold\s+water|tap\s+water|water\s+contact|rain|shower\s+water)\b[\s\S]{0,70}\b(?:burning\s+skin|stinging\s+skin|hives|welts|raised\s+rash|itchy\s+welts)\b|\b(?:aquagenic\s+urticaria|cold\s+urticaria)\b)/i,
    divergenceMarker:
      'Separated from ordinary Eczema or Seasonal Allergies by the pathognomonic paradox of hives, wheals, or intense stinging/burning provoked directly within minutes of water contact or cold-water exposure.',
    followUpQuestions: [
      'Do itchy welts, redness, or burning skin consistently appear within 5–30 minutes of skin contact with cold water, rain, or tap water regardless of soap use?',
      'Does a simple temperature-controlled test (a cool/wet compress vs. lukewarm dry heat) reproduce the skin reaction on the forearm?',
      'Have you ever felt lightheaded or had lip/throat swelling when swimming in cold water?',
    ],
    category: 'Immunology / Ultra-Rare Physical Urticaria',
    allowedRegions: ['torso', 'head', 'lower_body', 'whole_body'],
    primaryLocations: ['hands_palms', 'abdomen', 'ribs_breast', 'forehead_temples'],
    characteristicKeywords: [
      'cold water', 'aquagenic', 'water contact', 'burning skin', 'stinging skin', 'hives', 'cold urticaria', 'rain', 'welts',
    ],
    symptomSignatures: [
      'Localized itchy, scaly, red, or raised hive skin patch without facial swelling',
    ],
    requiredAnyKeywords: [
      'aquagenic',
      'water contact',
      'cold urticaria',
      'cold water',
      'cold pool',
      'cold rain',
      'ice pack',
      'shower water',
    ],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare physical urticaria in which direct exposure to cold temperatures (cold urticaria) or water itself regardless of temperature (aquagenic urticaria) triggers localized mast-cell hives, burning, or stinging within minutes.',
    supportingCriteria: [
      'Reproducible stinging, burning skin, or hives triggered strictly by cold water or plain water contact',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Triggered solely because the narrative explicitly describes skin burning or hives caused by cold water / water contact.',
    alternativeCondition: 'Contact Dermatitis / Seasonal Urticaria (ICD-10: L25.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 81,
    medicalOutlook:
      'Confirmed safely in an allergist’s clinic via an ice-cube test or water-compress provocation test; requires caution around cold-water swimming due to systemic drop in blood pressure.',
    selfCareAdvice: [
      'Avoid plunging into cold water or swimming alone until an allergist evaluates you with a controlled ice-cube/water provocation test.',
      'Document skin reaction photos and water temperature to bring to dermatology or allergy specialists.',
    ],
    reference: {
      title: 'Physical & Cold Urticaria Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAID / NIH',
      url: 'https://medlineplus.gov/hives.html',
      snippet: 'Physical urticarias are rare forms of hives triggered directly by cold temperatures, water contact, or pressure.',
    },
  },
  {
    id: 'familial_mediterranean_fever',
    name: 'Familial Mediterranean Fever (FMF)',
    icd10: 'ICD-10: E85.0',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(recurrent|periodic|every\s+\d+\s+weeks|episodes?)\b[\s\S]{0,90}\b(fever)\b[\s\S]{0,90}\b(abdom|belly|chest|joint|ankle)\b[\s\S]{0,90}\b(1[-\s]?3\s+days|resolve\w*\s+on\s+(its|their)\s+own|normal\s+between)\b|\bfamilial\s+mediterranean\b|\bmefv\b/i,
    divergenceMarker:
      'Separated from Acute Appendicitis or Viral Gastroenteritis by self-limiting 12–72 hour attacks of fever + severe serosal abdominal/chest pain that repeatedly vanish spontaneously and return in cycles.',
    followUpQuestions: [
      'Do attacks of high fever and sharp abdominal or chest pain consistently peak and vanish completely within 1 to 3 days without antibiotics?',
      'Do these episodes recur periodically alongside one-sided ankle/knee swelling or a red rash on the lower leg?',
      'Does your family have Mediterranean, Middle Eastern, Armenian, or Sephardic ancestry, or MEFV history?',
    ],
    category: 'Autoinflammatory Rheumatology / Ultra-Rare Genetic',
    allowedRegions: ['torso', 'lower_body', 'whole_body'],
    primaryLocations: ['abdomen', 'ribs_breast', 'ankle', 'knee_joint'],
    characteristicKeywords: [
      'familial mediterranean', 'periodic fever', '1-3 days', 'mefv', 'recurrent fever', 'abdominal pain', 'joint swelling',
    ],
    symptomSignatures: [
      'Generalized or dull aching pain across the abdomen / stomach area',
      'Low-grade fever (under 102°F / 38.9°C), chills, or mild body warmth',
    ],
    requiredAnyKeywords: ['familial mediterranean', 'periodic fever', 'mefv', '1-3 days', 'normal between'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An inherited autoinflammatory condition caused by MEFV gene variants, leading to recurring, self-limited 1-to-3-day attacks of fever and painful inflammation of the abdomen, chest lining, or joints.',
    supportingCriteria: [
      'Stereotyped 1–3 day self-resolving fever + abdominal/serosal inflammation attacks',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Triggered by periodic self-limiting fever + abdominal/joint attacks across recurrent cycles.',
    alternativeCondition: 'Acute Gastroenteritis / Appendicitis Screen / Inflammatory Bowel Disease (ICD-10: A09)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 78,
    medicalOutlook:
      'Evaluated with inflammatory labs (CRP/SAA) during vs. between flares and MEFV genetic testing; colchicine dramatically prevents attacks and kidney complications.',
    selfCareAdvice: [
      'Record exact start/stop dates of fever + pain attacks and ask a rheumatologist about CRP/SAA labs during an attack vs. baseline.',
    ],
    reference: {
      title: 'Familial Mediterranean Fever (FMF)',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/genetics/condition/familial-mediterranean-fever/',
      snippet: 'Familial Mediterranean fever causes recurrent brief episodes of fever and abdominal, chest, or joint inflammation.',
    },
  },
  {
    id: 'wilson_disease',
    name: 'Wilson’s Disease (Copper Accumulation Disorder)',
    icd10: 'ICD-10: E83.01',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(kayser[-\s]?fleischer|golden[-\s]?brown\s+(ring|eye)|copper\s+(build|overload)|ceruloplasmin)\b|\b(unexplained\s+(liver|jaundice|abdom\w*))\b[\s\S]{0,80}\b(tremor|slurred|clumsy|personality)\b/i,
    divergenceMarker:
      'Separated from benign Essential Tremor or Fatty Liver/Gastritis by the pathognomonic pairing of liver/abdominal abnormalities with Kayser-Fleischer corneal rings, copper markers, or young-onset tremor/speech changes.',
    followUpQuestions: [
      'Has an eye doctor noted a brownish/copper ring around the iris (Kayser-Fleischer ring), or have liver enzymes ever been unexplainedly elevated?',
      'Do mild hand tremors, clumsiness, or slurred speech coincide with upper abdominal discomfort or yellowing eyes?',
      'Have serum ceruloplasmin or 24-hour urinary copper levels ever been measured?',
    ],
    category: 'Hepatology & Neurogenetics / Ultra-Rare Metabolic',
    allowedRegions: ['torso', 'head', 'whole_body'],
    primaryLocations: ['abdomen', 'belly_stomach', 'hands_palms', 'eyes_eyelids'],
    characteristicKeywords: [
      'wilson', 'kayser-fleischer', 'copper', 'ceruloplasmin', 'golden-brown ring', 'tremor', 'jaundice', 'liver',
    ],
    symptomSignatures: [
      'Mild hand shakiness (tremor) or weak grip when holding objects',
      'Upper-right abdomen pain or fullness after eating rich or greasy meals',
    ],
    requiredAnyKeywords: ['wilson', 'kayser-fleischer', 'copper', 'ceruloplasmin', 'golden-brown'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare autosomal recessive disorder of copper transport leading to gradual copper buildup in the liver, brain, and eyes (Kayser-Fleischer rings).',
    supportingCriteria: [
      'Pathognomonic corneal copper ring, unexplained liver signs, and young-onset movement/tremor changes',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Triggered strictly by explicit copper/Kayser-Fleischer or combined liver-neurologic markers.',
    alternativeCondition: 'Benign Essential Tremor / Biliary or Hepatic Dysfunction (ICD-10: G25.0)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 79,
    medicalOutlook:
      'Screened using slit-lamp eye exam, serum ceruloplasmin, and 24-hour urine copper; early chelating therapy prevents progression.',
    selfCareAdvice: [
      'Request an ophthalmology slit-lamp exam and serum ceruloplasmin / liver panel promptly.',
    ],
    reference: {
      title: 'Wilson Disease Clinical Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/wilsondisease.html',
      snippet: 'Wilson disease causes copper accumulation in the liver, brain, and corneas (Kayser-Fleischer rings).',
    },
  },
  {
    id: 'fabry_disease',
    name: 'Fabry Disease (Lysosomal Alpha-Galactosidase Deficiency)',
    icd10: 'ICD-10: E75.21',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(angiokeratoma|unable\s+to\s+sweat|don'?t\s+sweat|no\s+sweating|anhidrosis)\b[\s\S]{0,110}\b(burning\s+(hands|feet)|abdom|tinnitus|heat)\b|\b(burning\s+(hands|feet)|heat\s+intolerance)\b[\s\S]{0,110}\b(unable\s+to\s+sweat|don'?t\s+sweat|no\s+sweating|anhidrosis)\b|\bfabry\b/i,
    divergenceMarker:
      'Separated from Peripheral Neuropathy or IBS by childhood-to-adult acroparesthesia (heat/fever-triggered burning hands & feet) combined with reduced sweating (hypohidrosis) and dark-red angiokeratoma skin spots.',
    followUpQuestions: [
      'Have you had reduced or absent sweating with overheating during exercise since childhood?',
      'Are there clusters of tiny dark-red/purple raised skin spots around the lower belly, groin, or thighs (angiokeratomas)?',
      'Do burning sensations in palms and soles flare noticeably during fever, hot weather, or physical exertion?',
    ],
    category: 'Medical Genetics / Ultra-Rare Lysosomal Storage',
    allowedRegions: ['torso', 'lower_body', 'head', 'whole_body'],
    primaryLocations: ['hands_palms', 'foot_heel_arch', 'abdomen', 'ears_hearing'],
    characteristicKeywords: [
      'fabry', 'angiokeratoma', 'unable to sweat', 'anhidrosis', 'burning hands', 'burning feet', 'heat intolerance', 'tinnitus',
    ],
    symptomSignatures: [
      'Numbness, burning, or pins-and-needles in the toes or soles of feet',
      'Lower abdomen / belly cramping or aching around the navel',
    ],
    requiredAnyKeywords: ['fabry', 'angiokeratoma', 'anhidrosis', 'unable to sweat', 'no sweating'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare X-linked lysosomal storage disorder affecting alpha-galactosidase A, producing burning hand/foot nerve pain triggered by heat, reduced sweating, characteristic dark-red skin spots, GI cramping, and ringing ears.',
    supportingCriteria: [
      'Pathognomonic pairing of heat-triggered burning extremities, absent/low sweating, and angiokeratomas',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Elevated solely due to explicit sweating loss, angiokeratoma, or Fabry markers.',
    alternativeCondition: 'Small-Fiber Peripheral Neuropathy / IBS (ICD-10: G62.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 77,
    medicalOutlook:
      'Diagnosed via enzyme activity and GLA gene testing; treatable with enzyme replacement or chaperone therapy.',
    selfCareAdvice: [
      'Stay cool during warm weather and ask a geneticist or neurologist about targeted enzyme/GLA screening.',
    ],
    reference: {
      title: 'Fabry Disease Genetics Reference',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/genetics/condition/fabry-disease/',
      snippet: 'Fabry disease causes burning pain in hands and feet, reduced sweating, dark-red skin spots, and GI symptoms.',
    },
  },
  {
    id: 'trimethylaminuria',
    name: 'Trimethylaminuria (Primary Metabolic Odor Disorder)',
    icd10: 'ICD-10: E88.09',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(fishy|fish[-\s]?like|rotting\s+fish)\b[\s\S]{0,60}\b(odor|smell|sweat|breath|urine|body)\b|\btrimethylaminuria\b/i,
    divergenceMarker:
      'Separated from routine Hyperhidrosis or Dietary Sensitivity by the pathognomonic persistent fish-like odor in sweat, breath, or urine worsening after choline/fish/egg meals despite thorough hygiene.',
    followUpQuestions: [
      'Does a distinct fish-like odor in sweat, breath, or urine intensify a few hours after eating saltwater fish, eggs, liver, or soy/legumes?',
      'Do others notice the odor intermittently even immediately after showering or using normal soap?',
      'Has a primary clinician excluded common dermatologic/dental/urogenital infections first?',
    ],
    category: 'Biochemical Genetics / Ultra-Rare Metabolic',
    allowedRegions: ['torso', 'head', 'whole_body'],
    primaryLocations: ['abdomen', 'mouth_lips_teeth', 'systemic_skin_jaundice_itching'],
    characteristicKeywords: ['trimethylaminuria', 'fishy odor', 'fish smell', 'choline', 'sweat', 'urine odor'],
    symptomSignatures: [
      'Abdominal bloating, gas, or diarrhea triggered by milk/dairy, wheat/gluten, or specific foods',
    ],
    requiredAnyKeywords: ['trimethylaminuria', 'fishy', 'fish smell', 'fish-like'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare metabolic enzyme (FMO3) deficiency preventing breakdown of dietary trimethylamine, causing a distinct fish-like odor in sweat, breath, and urine after choline-rich foods.',
    supportingCriteria: [
      'Pathognomonic fish-like body/urine odor triggered by choline/fish/eggs despite normal hygiene',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Triggered strictly by the explicit biochemical odor paradox.',
    alternativeCondition: 'Dietary Sulfide / Gut Dysbiosis or Localized Infection (ICD-10: K59.89)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 81,
    medicalOutlook:
      'Confirmed via urine trimethylamine-to-trimethylamine-N-oxide ratio testing; significantly reduced via low-choline nutrition and acidic pH washes.',
    selfCareAdvice: [
      'Request a metabolic urine TMA/TMAO panel after ruling out routine dental/skin/urinary causes.',
    ],
    reference: {
      title: 'Trimethylaminuria Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NHGRI / NIH',
      url: 'https://medlineplus.gov/genetics/condition/trimethylaminuria/',
      snippet: 'Trimethylaminuria is a rare metabolic condition causing a fishy odor in sweat, urine, and breath.',
    },
  },
  {
    id: 'trigeminal_neuralgia',
    name: 'Trigeminal Neuralgia (Tic Douloureux)',
    icd10: 'ICD-10: G50.0',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(electric[-\s]?shock|lightning|zap|stabbing\s+face|lancinating)\b[\s\S]{0,110}\b(cheek|jaw|teeth|face|brushing|wind|breeze|chew|touch)\b|\b(brushing\s+teeth|light\s+touch|wind|breeze)\b[\s\S]{0,90}\b(electric|shock|stabbing|shooting)\b|\btrigeminal\s+neuralgia\b/i,
    divergenceMarker:
      'Separated from Toothache or Migraine by brief, razor-sharp electric-shock bursts lasting seconds along one cheek/jaw triggered by light touch, cool breeze, talking, or brushing teeth—with normal dental exams.',
    followUpQuestions: [
      'Do the facial pain bursts feel like brief 2-second to 2-minute electric shocks or lightning jolts rather than steady throbbing?',
      'Are flares instantly triggered by lightly touching your cheek, cool wind, shaving, or brushing teeth?',
      'Have dental X-rays already ruled out an infected tooth despite recurring jaw/cheek shocks?',
    ],
    category: 'Neurology / Cranial Nerve Pain',
    allowedRegions: ['head'],
    primaryLocations: ['jaw_cheeks', 'mouth_lips_teeth', 'eyes_eyelids', 'forehead_temples'],
    characteristicKeywords: [
      'trigeminal', 'electric shock', 'lightning', 'zap', 'lancinating', 'brushing teeth',
      'breeze', 'light touch', 'cheek shock', 'facial spasm', 'tic douloureux',
    ],
    symptomSignatures: [
      'Sharp toothache or heightened sensitivity to hot, cold, or sweet drinks',
      'Dull jaw soreness, ear-side tightness, or clicking near ear when chewing',
    ],
    requiredAnyKeywords: ['trigeminal', 'electric', 'lightning', 'lancinating', 'brushing teeth', 'breeze', 'light touch'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Irritation or microvascular compression of the 5th cranial (trigeminal) nerve causing sudden, brief, severe electric-shock facial pain along one cheek, lip, or jaw triggered by harmless touch or chewing.',
    supportingCriteria: [
      'Paroxysmal electric-shock unilateral facial pain triggered by tactile stimulation',
      'Pain-free baseline intervals between shock bursts',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated over ordinary toothache or migraine because sensory trigger zones (wind, brushing, touch) and electric-shock quality specifically localize to trigeminal nerve firing.',
    alternativeCondition: 'Dental Pulpitis / TMJ Disorder / Migraine (ICD-10: K04.0 / G43.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Evaluated with specialized brain MRI (thin-slice fiesta/CISS views) to inspect neurovascular nerve loop compression; first-line sodium-channel blockers often calm shock flares markedly.',
    selfCareAdvice: [
      'Avoid trigger breezes or brushing over tender trigger points using lukewarm rinses, and request neurology evaluation.',
    ],
    reference: {
      title: 'Trigeminal Neuralgia Fact Sheet',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/trigeminalneuralgia.html',
      snippet: 'Trigeminal neuralgia causes sudden, brief electric-shock facial pain triggered by touch, chewing, or breeze.',
    },
  },
  {
    id: 'csf_leak_intracranial_hypotension',
    name: 'Spontaneous Intracranial Hypotension (Spinal CSF Leak)',
    icd10: 'ICD-10: G96.0',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(orthostatic\s+headache|csf\s+leak|spinal\s+leak|intracranial\s+hypotension)\b|\b(worse\s+(when\s+)?stand\w*|upright|sitting\s+up)\b[\s\S]{0,110}\b(vanish\w*|completely\s+better|relieved|disappear\w*|ease\w*)\b[\s\S]{0,60}\b(lying\s+(flat|down)|flat\s+on\s+back)\b|\b(lying\s+flat)\b[\s\S]{0,90}\b(headache\s+(goes\s+away|disappears|vanishes|relieved))\b/i,
    divergenceMarker:
      'Separated from Tension Headache or Migraine by strict orthostatic posture dependency: pain worsens dramatically within minutes of sitting/standing upright and melts away cleanly when lying flat.',
    followUpQuestions: [
      'Does your headache build rapidly within 5–30 minutes of standing upright and vanish almost completely within 15–30 minutes of lying completely flat without pillows?',
      'Do you notice muffled "underwater" hearing, neck/shoulder pulling, or nausea exclusively while upright?',
      'Did onset follow a sudden cough, heavy lift, yoga twist, chiropractic adjustment, or spinal procedure?',
    ],
    category: 'Neurology / CSF Pressure Disorder',
    allowedRegions: ['head', 'torso'],
    primaryLocations: ['occiput_scalp', 'neck_cervical', 'forehead_temples', 'ears_hearing'],
    characteristicKeywords: [
      'csf leak', 'orthostatic headache', 'lying flat better', 'better lying down', 'worse standing',
      'spinal leak', 'back of head', 'muffled hearing', 'pulling neck', 'hypotension',
    ],
    symptomSignatures: [
      'Throbbing or pulsating headache (often one-sided or temple)',
      'Mild lightheadedness or spinning sensation (vertigo)',
      'Earache, blocked ear, ringing (tinnitus), or muffled hearing',
    ],
    requiredAnyKeywords: ['csf', 'orthostatic', 'better lying', 'lying flat better', 'vanishes lying', 'spinal leak'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Leakage of cerebrospinal fluid around the spine lowers intracranial fluid cushioning, causing the brain to sag subtly when upright—producing severe back-of-head pressure standing that rapidly clears when lying flat.',
    supportingCriteria: [
      'Orthostatic positional headache dramatically worse upright and relieved flat',
      'Associated occipital pulling, muffled hearing, or post-exertion onset',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated over common Migraine or Tension Headache whenever positional relief on lying completely flat is a dominant hallmark (Migraines often worsen with slight head jolts, whereas CSF leaks resolve flat).',
    alternativeCondition: 'Occipital Neuralgia / Migraine without Aura (ICD-10: G43.0)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 83,
    medicalOutlook:
      'Diagnosed with contrast brain/spine MRI looking for dural enhancement and spinal fluid collections; epidural blood patches frequently seal leaks effectively.',
    selfCareAdvice: [
      'Track exact upright vs. flat pain timings to share with a neurologist; caffeine and hydration can ease discomfort temporarily while arranging specialist MRI evaluation.',
    ],
    reference: {
      title: 'Spontaneous Intracranial Hypotension (CSF Leak)',
      source: 'PubMed',
      journalOrOrg: 'Cephalalgia / NIH',
      url: 'https://pubmed.ncbi.nlm.nih.gov/33722105/',
      snippet: 'Spontaneous intracranial hypotension causes orthostatic headaches relieved by lying flat.',
    },
  },
  {
    id: 'idiopathic_intracranial_hypertension',
    name: 'Idiopathic Intracranial Hypertension (Pseudotumor Cerebri)',
    icd10: 'ICD-10: G93.2',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(whooshing|pulsatile\s+tinnitus|heartbeat\s+in\s+(ear|ears)|intracranial\s+hypertension|pseudotumor)\b[\s\S]{0,110}\b(headache|vision|blurr|blackout|bending|lying)\b|\b(worse\s+lying\s+(flat|down)|morning\s+headache)\b[\s\S]{0,100}\b(whooshing|pulsatile|vision\s+dim\w*|transient\s+visual|double\s+vision)\b/i,
    divergenceMarker:
      'Separated from classic Migraine by rhythmic "whooshing" pulsatile tinnitus matching the heartbeat, headache worst when lying flat or straining/coughing, and brief seconds-long vision dimming on bending over.',
    followUpQuestions: [
      'Do you hear a rhythmic pulsing or "whooshing" sound in one or both ears matching your heartbeat?',
      'Do brief blackouts or graying out of vision lasting seconds happen when standing up quickly, coughing, or bending down?',
      'Does the headache intensify when lying flat at night or straining, rather than easing with sleep?',
    ],
    category: 'Neuro-Ophthalmology / Pressure Disorder',
    allowedRegions: ['head'],
    primaryLocations: ['forehead_temples', 'eyes_eyelids', 'ears_hearing', 'occiput_scalp'],
    characteristicKeywords: [
      'whooshing', 'pulsatile tinnitus', 'heartbeat in ear', 'worse lying flat', 'vision blackout',
      'transient visual', 'double vision', 'pseudotumor', 'intracranial hypertension', 'straining',
    ],
    symptomSignatures: [
      'Throbbing or pulsating headache (often one-sided or temple)',
      'Earache, blocked ear, ringing (tinnitus), or muffled hearing',
      'Temporary flashing lights, zigzag lines, or blind spots before headache',
    ],
    requiredAnyKeywords: ['whooshing', 'pulsatile', 'pseudotumor', 'intracranial hypertension', 'heartbeat in ear', 'blackouts'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Elevated cerebrospinal fluid pressure inside the skull without a mass, straining optic nerves and venous sinuses to cause pressure headaches worse lying down, heartbeat-synchronous ear whooshing, and transient visual obscurations.',
    supportingCriteria: [
      'Pulsatile whooshing tinnitus plus headache worsening recumbent or on Valsalva',
      'Brief visual dimming/gray-outs or sixth-nerve double vision',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated over routine Migraine because heartbeat-matched whooshing tinnitus and recumbent pressure headache require prompt optic-nerve (papilledema) eye examination.',
    alternativeCondition: 'Migraine with Aura / Eustachian Tube Dysfunction (ICD-10: G43.1)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Urgent dilated eye exam (checking for papilledema), brain MRI/MRV, and lumbar puncture opening pressure confirm diagnosis; prompt treatment protects vision.',
    selfCareAdvice: [
      'Arrange a prompt dilated eye exam with an ophthalmologist or optometrist to inspect the optic nerves directly.',
    ],
    reference: {
      title: 'Idiopathic Intracranial Hypertension Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NEI / NINDS / NIH',
      url: 'https://medlineplus.gov/ency/article/000351.htm',
      snippet: 'IIH causes high pressure headaches worse lying flat, pulsatile tinnitus, and visual obscurations.',
    },
  },
  {
    id: 'giant_cell_arteritis',
    name: 'Giant Cell Arteritis (Temporal Arteritis)',
    icd10: 'ICD-10: M31.6',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(jaw\s+(pain|ache|tire\w*|fatigue|claudication))\b[\s\S]{0,90}\b(chew|eating|temple|scalp|combing)\b|\b(scalp\s+tender\w*|tender\s+temple|combing\s+hair\s+hurts)\b[\s\S]{0,90}\b(temple|vision|jaw|polymyal)\b|\b(giant\s+cell|temporal\s+arteritis)\b/i,
    divergenceMarker:
      'Separated from TMJ or Tension Headache by jaw cramping fatigue specifically while chewing tough foods, exquisitely tender scalp/temporal arteries when brushing hair, and sudden visual blurring in adults over age 50.',
    followUpQuestions: [
      'Does your jaw cramp or ache specifically after chewing food for 1–2 minutes and ease once you stop chewing?',
      'Is the skin over your temple or scalp painful just from brushing hair or resting your head on a pillow?',
      'Have you also had morning shoulder/hip stiffness, unexplained fever, or brief painless vision loss?',
    ],
    category: 'Rheumatology / Large-Vessel Vasculitis',
    allowedRegions: ['head'],
    primaryLocations: ['forehead_temples', 'jaw_cheeks', 'eyes_eyelids', 'occiput_scalp'],
    characteristicKeywords: [
      'giant cell', 'temporal arteritis', 'jaw claudication', 'chewing pain', 'scalp tenderness',
      'combing hair', 'tender temple', 'polymyalgia', 'vision blur',
    ],
    symptomSignatures: [
      'Throbbing or pulsating headache (often one-sided or temple)',
      'Dull jaw soreness, ear-side tightness, or clicking near ear when chewing',
    ],
    requiredAnyKeywords: ['giant cell', 'temporal arteritis', 'scalp tender', 'combing hair', 'jaw claudication', 'chewing fatigue', 'chewing cramp'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Inflammation of medium-to-large cranial arteries supplying the temples, jaw muscles, and optic nerves—producing new temple headache, scalp tenderness, jaw chewing fatigue, and high risk of permanent vision loss if untreated.',
    supportingCriteria: [
      'Temple headache paired with scalp soreness or jaw chewing pain (claudication)',
      'Typically adults age 50+, often alongside polymyalgia shoulder/hip stiffness',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated over common TMJ or Tension Headache because inflammatory scalp sensitivity and jaw claudication signal possible cranial vasculitis requiring immediate ESR/CRP labs.',
    alternativeCondition: 'TMJ Dysfunction / Migraine / Tension Headache (ICD-10: M26.6)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Urgent ESR/CRP blood tests and temporal artery ultrasound/biopsy confirm diagnosis; rapid corticosteroid treatment prevents vision complications.',
    selfCareAdvice: [
      'Seek same-day medical evaluation for ESR/CRP blood markers—especially if age 50+ with any blurred vision.',
    ],
    reference: {
      title: 'Giant Cell Arteritis Clinical Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/giantcellarteritis.html',
      snippet: 'Giant cell arteritis causes temple headaches, scalp tenderness, jaw pain while chewing, and visual risk.',
    },
  },
  {
    id: 'acnes_nerve_entrapment',
    name: 'Anterior Cutaneous Nerve Entrapment Syndrome (ACNES)',
    icd10: 'ICD-10: G58.8',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(one\s+finger|fingertip|pinpoint|coin[-\s]?sized)\b[\s\S]{0,90}\b(abdom|belly|stomach|spot)\b|\b(sit[-\s]?up|tensing\s+(abs|stomach|abdom)|carnett)\b[\s\S]{0,90}\b(worse|sharper|hurts|pain)\b|\bacnes\b|\bcutaneous\s+nerve\s+entrapment\b/i,
    divergenceMarker:
      'Separated from IBS or Gastritis by a single fingertip-sized tender abdominal wall spot that becomes distinctly MORE painful when flexing abdominal muscles (positive Carnett sign), with normal blood/ultrasound/endoscopy results.',
    followUpQuestions: [
      'Can you point to the exact pain spot with a single fingertip along the outer border of your abdominal six-pack muscle?',
      'Does pressing that spot hurt MORE when you tense your belly muscles (lifting head/shoulders off the bed) rather than relaxing?',
      'Have normal abdominal ultrasounds, CT scans, or endoscopies left your pinpoint pain unexplained for months?',
    ],
    category: 'Pain Medicine / Abdominal Wall Neuropathy',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach', 'lower_belly'],
    characteristicKeywords: [
      'acnes', 'fingertip', 'one finger', 'pinpoint', 'carnett', 'tensing abs', 'abdominal wall', 'sit-up', 'normal scans',
    ],
    symptomSignatures: [
      'Abdomen feels sore, tight, or tender when pressed gently, coughing, or moving',
      'Generalized or dull aching pain across the abdomen / stomach area',
    ],
    requiredAnyKeywords: ['acnes', 'fingertip', 'one finger', 'pinpoint', 'carnett', 'abdominal wall', 'tensing'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Entrapment of tiny sensory intercostal nerve branches passing through the abdominal rectus sheath, causing severe localized sharp/burning abdominal-wall pain that routinely mimics deep organ/GI disease.',
    supportingCriteria: [
      'Circumscribed fingertip-sized trigger spot at the rectus muscle edge',
      'Worsening tenderness upon abdominal muscle contraction (Carnett sign)',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated over visceral IBS or Gastritis because abdominal-wall nerve entrapment intensifies with muscle tensing and posture rather than bowel movements or food alone.',
    alternativeCondition: 'Irritable Bowel Syndrome / Muscle Strain (ICD-10: K58.0 / M62.8)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 80,
    medicalOutlook:
      'Confirmed in clinic via Carnett’s sign and diagnostic ultrasound-guided local anesthetic trigger-point injection.',
    selfCareAdvice: [
      'Ask your physician to check Carnett’s sign during physical examination if previous GI scans and bloodwork were normal.',
    ],
    reference: {
      title: 'Anterior Cutaneous Nerve Entrapment Syndrome (ACNES)',
      source: 'PubMed',
      journalOrOrg: 'World Journal of Surgery / NCBI',
      url: 'https://pubmed.ncbi.nlm.nih.gov/28210772/',
      snippet: 'ACNES is an overlooked abdominal wall neuropathic pain characterized by localized fingertip tenderness and positive Carnett sign.',
    },
  },
  {
    id: 'eosinophilic_gastroenteritis',
    name: 'Eosinophilic Gastroenteritis / Esophagitis',
    icd10: 'ICD-10: K52.81',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(eosinophil\w*|food\s+impaction|pills?\s+stick|meat\s+stuck)\b[\s\S]{0,110}\b(abdom|stomach|swallow|allergy|asthma|eczema)\b|\b(asthma|eczema|severe\s+food\s+allerg)\b[\s\S]{0,110}\b(early\s+fullness|chronic\s+abdom|swallow|diarrhea)\b/i,
    divergenceMarker:
      'Separated from standard IBS or GERD by immune eosinophil infiltration of the gut lining—linking atopic/allergic history (asthma, eczema, multiple food allergies) with PPI-resistant dysphagia, early satiety, or biopsy-proven eosinophilia.',
    followUpQuestions: [
      'Do dense foods like meat or bread occasionally slow down or stick in your esophagus despite taking acid reducers?',
      'Do you have asthma, eczema, seasonal allergies, or elevated blood eosinophils alongside chronic GI flares?',
      'Have standard stool tests and celiac screens returned negative while symptoms flare with specific proteins?',
    ],
    category: 'Gastroenterology / Immune-Allergic GI',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach', 'heart_chest'],
    characteristicKeywords: [
      'eosinophil', 'eosinophilic', 'food stuck', 'impaction', 'ppi resistant', 'eczema', 'asthma', 'allergic gi',
    ],
    symptomSignatures: [
      'Abdominal bloating, gas, or diarrhea triggered by milk/dairy, wheat/gluten, or specific foods',
      'Feeling overly full after a few bites (early fullness) or slow heavy digestion',
    ],
    requiredAnyKeywords: ['eosinophil', 'food stuck', 'impaction', 'ppi resistant', 'eosinophilic'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An immune-mediated digestive condition in which allergy-associated white blood cells (eosinophils) infiltrate the esophagus, stomach, or intestines, causing chronic cramping, food sticking, nausea, or malabsorption unresponsive to routine IBS/GERD therapy.',
    supportingCriteria: [
      'Chronic food-reactive GI discomfort paired with dysphagia or atopic background',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated over routine GERD or IBS when atopic disease coexists with swallowing sticking or unexplained food-triggered eosinophil flares.',
    alternativeCondition: 'GERD / Irritable Bowel Syndrome / Celiac Disease (ICD-10: K21.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 79,
    medicalOutlook:
      'Requires endoscopic biopsies looking for elevated mucosal eosinophil counts; responds to targeted elimination diets, swallowed topical steroids, or biologics.',
    selfCareAdvice: [
      'Keep a careful symptom + trigger protein log and ask a gastroenterologist whether endoscopic biopsies or blood eosinophil counts are warranted.',
    ],
    reference: {
      title: 'Eosinophilic Gastrointestinal Disorders',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAID / NIH',
      url: 'https://medlineplus.gov/eosinophilicesophagitis.html',
      snippet: 'Eosinophilic GI disorders are rare immune conditions triggered by food antigens in atopic individuals.',
    },
  },
  {
    id: 'addisons_adrenal_insufficiency',
    name: 'Primary Adrenal Insufficiency (Addison’s Disease)',
    icd10: 'ICD-10: E27.1',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(salt\s+crav\w*|crav\w*\s+salt|pickl\w*\s+juice|bronze\s+skin|hyperpigment\w*|dark\s+(gums|creases|knuckles))\b[\s\S]{0,110}\b(fatigue|dizzy|nausea|abdom|weight\s+loss|low\s+bp)\b|\b(fatigue|weight\s+loss|low\s+blood\s+pressure|orthostatic)\b[\s\S]{0,110}\b(salt\s+crav\w*|darkened\s+(skin|gums|creases))\b|\baddison\b/i,
    divergenceMarker:
      'Separated from chronic fatigue or viral gastritis by intense salt craving, progressive darkening/bronzing of palm creases, knuckles, or gums, unintentional weight loss, and low-cortisol orthostatic dizziness.',
    followUpQuestions: [
      'Have you developed unusually strong cravings for salty foods, soy sauce, or pickle juice?',
      'Have your palm creases, scars, knuckles, or inner gums darkened without sun exposure?',
      'Are chronic fatigue and nausea paired with low blood pressure, dizziness standing up, or unexplained weight loss?',
    ],
    category: 'Endocrinology / Autoimmune Adrenal Disorder',
    allowedRegions: ['torso', 'head', 'lower_body', 'whole_body'],
    primaryLocations: ['abdomen', 'belly_stomach', 'hands_palms'],
    characteristicKeywords: [
      'addison', 'adrenal insufficiency', 'salt craving', 'darkened skin', 'hyperpigmentation',
      'low cortisol', 'low blood pressure', 'weight loss', 'fatigue', 'orthostatic',
    ],
    symptomSignatures: [
      'Unusual fatigue, sluggishness, or low daytime stamina',
      'Mild nausea, queasiness, or reduced appetite',
      'Brief lightheadedness or head rush when standing up quickly',
    ],
    requiredAnyKeywords: ['addison', 'adrenal', 'salt craving', 'hyperpigmentation', 'darkened', 'low cortisol', 'bronze'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Rare underproduction of cortisol and aldosterone by the adrenal glands, causing progressive fatigue, salt loss/craving, nausea, low blood pressure, and darkened skin creases.',
    supportingCriteria: [
      'Chronic exhaustion + GI nausea paired with salt craving or hyperpigmentation',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated over routine stress fatigue when salt craving, orthostatic hypotension, or skin-crease darkening is present.',
    alternativeCondition: 'Hypothyroidism / Iron Deficiency Anemia / POTS (ICD-10: E03.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 83,
    medicalOutlook:
      'Screened straightforwardly via 8 AM serum cortisol, ACTH, and electrolytes; hormone replacement rapidly restores energy and safety.',
    selfCareAdvice: [
      'Ask a physician for an early-morning (8 AM) cortisol and basic metabolic electrolyte check promptly.',
    ],
    reference: {
      title: 'Addison Disease Clinical Summary',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/addisondisease.html',
      snippet: 'Addison disease causes chronic fatigue, abdominal pain, salt craving, low blood pressure, and skin darkening.',
    },
  },
  {
    id: 'ehlers_danlos_hypermobility',
    name: 'Ehlers-Danlos Syndrome (Hypermobile Connective Tissue Syndrome)',
    icd10: 'ICD-10: Q79.6',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(hypermobile|double[-\s]?jointed|sublux\w*|dislocat\w*|stretchy\s+skin|velvety\s+skin|beighton)\b[\s\S]{0,110}\b(joint|fatigue|dizzy|bloating|bruis|pain)\b|\b(joint\s+pain|sprains?|dislocat\w*)\b[\s\S]{0,110}\b(hypermobile|stretchy\s+skin|easy\s+bruis|pots)\b|\behlers[-\s]?danlos\b|\bheds\b/i,
    divergenceMarker:
      'Separated from isolated tendonitis or Fibromyalgia by generalized joint hypermobility/subluxations ("double-jointedness"), soft velvety/fragile skin, easy bruising, and frequent POTS/GI motility overlap.',
    followUpQuestions: [
      'Have your joints felt overly flexible ("double-jointed") with frequent sprains, clicking, or partial dislocations since childhood?',
      'Do you have unusually soft, stretchy, or easily bruised skin alongside chronic gut bloating or upright dizziness?',
      'Do close relatives also have hypermobile joints or early-onset widespread joint pain?',
    ],
    category: 'Genetics & Rheumatology / Connective Tissue',
    allowedRegions: ['torso', 'lower_body', 'head', 'whole_body'],
    primaryLocations: ['knee_joint', 'hip_pelvis', 'hands_palms', 'abdomen', 'back_spine'],
    characteristicKeywords: [
      'ehlers-danlos', 'heds', 'hypermobile', 'double jointed', 'subluxation', 'dislocation',
      'stretchy skin', 'easy bruising', 'velvety', 'connective tissue',
    ],
    symptomSignatures: [
      'Joint pain, stiffness, clicking, or restricted movement',
      'Unusual fatigue, sluggishness, or low daytime stamina',
      'Brief lightheadedness or head rush when standing up quickly',
    ],
    requiredAnyKeywords: ['ehlers', 'heds', 'hypermobile', 'double jointed', 'subluxation', 'dislocation', 'stretchy skin'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A heritable connective-tissue disorder affecting collagen structure, causing hypermobile unstable joints, chronic musculoskeletal pain, tissue fragility, and frequent co-existing autonomic/GI dysregulation.',
    supportingCriteria: [
      'Chronic multi-joint pain/instability + hypermobility and soft/bruisable skin',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Connects widespread hypermobile joint pain with systemic fatigue, bruising, and GI/orthostatic overlap that single-joint arthritis misses.',
    alternativeCondition: 'Hypermobility Spectrum / Fibromyalgia / Osteoarthritis (ICD-10: M79.7)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 80,
    medicalOutlook:
      'Evaluated with Beighton hypermobility criteria and geneticist/rheumatologist review; targeted stabilizing physiotherapy prevents subluxation injury.',
    selfCareAdvice: [
      'Avoid forcing extreme joint ranges and request a physiotherapy/genetics evaluation for joint stabilization.',
    ],
    reference: {
      title: 'Ehlers-Danlos Syndrome Genetics Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NIH / NLM',
      url: 'https://medlineplus.gov/genetics/condition/ehlers-danlos-syndrome/',
      snippet: 'Ehlers-Danlos syndromes affect connective tissues, causing hypermobile joints, fragile stretchy skin, and easy bruising.',
    },
  },
  {
    id: 'crps_reflex_sympathetic',
    name: 'Complex Regional Pain Syndrome (CRPS)',
    icd10: 'ICD-10: G90.5',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(light\s+touch|bedsheet|sock|allodynia)\b[\s\S]{0,90}\b(unbearable|burning|searing|excruciating)\b|\b(after\s+(minor\s+)?(sprain|fracture|cast|injury|surgery))\b[\s\S]{0,110}\b(color\s+change|mottled|cold|hot|sweat\w*|nail\s+growth|allodynia|burning)\b|\bcrps\b|\bcomplex\s+regional\s+pain\b/i,
    divergenceMarker:
      'Separated from simple sprain recovery or Arthritis by burning pain vastly out of proportion to a healed minor injury, accompanied by allodynia (even a bedsheet hurts), skin color/temperature asymmetry, and asymmetric sweating/nail changes.',
    followUpQuestions: [
      'Does even gentle brushing from a bedsheet or sock trigger intense searing or burning pain (allodynia) in that limb?',
      'Does the painful hand or foot visibly shift temperature or color (pale/bluish vs. hot/red) or sweat differently compared to the opposite side?',
      'Did symptoms spiral weeks after a minor sprain, cast removal, or surgery that should already be healed?',
    ],
    category: 'Pain Neurology / Autonomic Limb Syndrome',
    allowedRegions: ['lower_body', 'torso'],
    primaryLocations: ['hands_palms', 'fingers_thumbs', 'foot_heel_arch', 'ankle', 'toes_toenails'],
    characteristicKeywords: [
      'crps', 'allodynia', 'bedsheet hurts', 'color change', 'temperature asymmetry', 'sweating asymmetry',
      'minor sprain', 'burning limb', 'nail growth',
    ],
    symptomSignatures: [
      'Numbness, burning, or pins-and-needles in the toes or soles of feet',
      'Swelling, warmth, or stiffness in small finger joints or knuckles',
    ],
    requiredAnyKeywords: ['crps', 'allodynia', 'bedsheet', 'color change', 'complex regional', 'disproportionate'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A rare neuro-inflammatory pain syndrome usually affecting one arm, hand, leg, or foot after minor trauma, marked by amplified burning nerve pain, hypersensitivity to light touch, and localized blood-flow/sweating shifts.',
    supportingCriteria: [
      'Disproportionate burning pain + light-touch hypersensitivity (allodynia)',
      'Asymmetric skin color, temperature, swelling, or sweating on the affected limb',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Elevated over routine tendonitis or neuropathy by Budapest sensory + vasomotor + sudomotor limb asymmetry.',
    alternativeCondition: 'Peripheral Neuropathy / Chronic Sprain / Erythromelalgia (ICD-10: G62.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 81,
    medicalOutlook:
      'Early multimodal desensitization physiotherapy and pain-specialist care achieve the best functional recovery.',
    selfCareAdvice: [
      'Take side-by-side photos comparing both hands/feet during flares to show a pain specialist or neurologist.',
    ],
    reference: {
      title: 'Complex Regional Pain Syndrome (CRPS)',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/complexregionalpainsyndrome.html',
      snippet: 'CRPS causes severe prolonged limb pain, light-touch sensitivity, and skin temperature/color changes.',
    },
  },
  {
    id: 'hereditary_angioedema',
    name: 'Hereditary Angioedema (C1-Inhibitor Deficiency)',
    icd10: 'ICD-10: D84.1',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(swelling\s+without\s+(hives|itch\w*)|no\s+hives|non[-\s]?itchy\s+swelling|antihistamines?\s+(don'?t|didn'?t|failed|no\s+effect))\b[\s\S]{0,110}\b(abdom|belly|cramp|lip|hand|foot|throat|face)\b|\b(recurrent\s+severe\s+abdom\w*)\b[\s\S]{0,110}\b(swelling|edema|no\s+hives|c1[-\s]?esterase|hae)\b|\bhereditary\s+angioedema\b/i,
    divergenceMarker:
      'Separated from ordinary Allergies/MCAS and Appendicitis by episodic non-itchy deep swelling WITHOUT hives (and severe bowel-wall edema cramps mimicking surgical abdomen) that completely ignores antihistamines, steroids, and epinephrine.',
    followUpQuestions: [
      'Do swelling episodes happen WITHOUT itchy hives or red welts, and fail to improve after antihistamines or steroids?',
      'Do recurrent 2–5 day attacks of excruciating abdominal swelling/vomiting happen alongside unexplained hand, foot, or lip swelling?',
      'Do blood relatives experience similar episodes, or have C4 / C1-inhibitor levels ever been tested?',
    ],
    category: 'Clinical Immunology / Ultra-Rare Bradykinin Disorder',
    allowedRegions: ['torso', 'head', 'lower_body', 'whole_body'],
    primaryLocations: ['abdomen', 'mouth_lips_teeth', 'hands_palms', 'throat_neck'],
    characteristicKeywords: [
      'hereditary angioedema', 'hae', 'c1 inhibitor', 'c4 complement', 'no hives', 'non-itchy swelling',
      'antihistamines failed', 'bowel swelling', 'bradykinin',
    ],
    symptomSignatures: [
      'Generalized or dull aching pain across the abdomen / stomach area',
      'Repeated nausea, dry heaving, or vomiting alongside abdominal discomfort',
    ],
    requiredAnyKeywords: ['hereditary angioedema', 'hae', 'c1', 'no hives', 'non-itchy', 'antihistamines failed', 'bradykinin'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare genetic disorder of bradykinin regulation (C1-inhibitor deficiency) causing recurrent, non-itchy deep tissue swelling of the bowel wall, limbs, face, or airway that does not respond to allergy medications.',
    supportingCriteria: [
      'Non-itchy asymmetric swelling without hives unresponsive to antihistamines',
      'Recurrent severe colicky abdominal fluid-shift attacks',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Distinguished from histamine allergies/MCAS by absence of hives and failure of antihistamine rescue.',
    alternativeCondition: 'Mast Cell Activation Syndrome / Bowel Obstruction Screen (ICD-10: D89.42)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Screened using serum C4 and C1-inhibitor antigen/function assays; modern targeted bradykinin/kallikrein therapies prevent attacks reliably.',
    selfCareAdvice: [
      'Seek immediate emergency airway care if any lip, tongue, or throat tightness develops, and ask an allergist/immunologist for C4 + C1-inhibitor labs.',
    ],
    reference: {
      title: 'Hereditary Angioedema Genetics & Diagnosis',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAID / NIH',
      url: 'https://medlineplus.gov/genetics/condition/hereditary-angioedema/',
      snippet: 'Hereditary angioedema causes recurrent non-itchy swelling of skin, GI tract, and airways without hives.',
    },
  },
  {
    id: 'carcinoid_syndrome',
    name: 'Carcinoid Neuroendocrine Syndrome',
    icd10: 'ICD-10: E34.0',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(dry\s+(?:[a-z]+\s+)?flushing|flushing\b[\s\S]{0,60}\bwithout\s+(?:any\s+)?sweat|red\s+face\s+without\s+(?:any\s+)?sweat|paroxysmal\s+flushing)\b[\s\S]{0,130}\b(watery\s+diarrhea|diarrhea|wheez|aged\s+cheese|wine|alcohol|chocolate)\b|\b(watery\s+diarrhea)\b[\s\S]{0,110}\b(dry\s+(?:[a-z]+\s+)?flushing|facial\s+flushing|wheez|5-hiaa|carcinoid)\b|\bcarcinoid\b/i,
    divergenceMarker:
      'Separated from IBS-D or Menopausal/Rosacea flushing by sudden dry, non-sweating upper-chest/facial flushing paired with explosive secretory watery diarrhea (persisting even while fasting) and episodic wheezing.',
    followUpQuestions: [
      'Is your facial/neck flushing sudden and "dry" (deep red/purple without sweating or itchy hives) and provoked by alcohol, aged cheese, or stress?',
      'Does watery diarrhea continue even during sleep or overnight fasting rather than stopping between meals?',
      'Has a clinician ever checked 24-hour urine 5-HIAA or serum chromogranin A?',
    ],
    category: 'Oncology & Endocrinology / Ultra-Rare Neuroendocrine',
    allowedRegions: ['torso', 'head', 'whole_body'],
    primaryLocations: ['abdomen', 'lower_belly', 'heart_chest', 'jaw_cheeks'],
    characteristicKeywords: [
      'carcinoid', 'neuroendocrine', 'dry flushing', 'dry red flushing', 'without sweating', 'without any sweating', '5-hiaa', 'chromogranin', 'secretory diarrhea', 'wheezing',
    ],
    symptomSignatures: [
      'Loose, frequent, or watery stools (or urgent morning bowel movements)',
      'Wheezing, chest tightness, or persistent cough worsened by cold air, exercise, dust, or allergens',
    ],
    requiredAnyKeywords: ['carcinoid', 'dry flushing', 'dry red flushing', 'without any sweating', 'without sweating', '5-hiaa', 'chromogranin', 'neuroendocrine'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare hormone-secreting neuroendocrine syndrome (serotonin/kinin release) producing episodic dry upper-body skin flushing, chronic watery diarrhea, and asthma-like wheezing.',
    supportingCriteria: [
      'Triad of paroxysmal dry cutaneous flushing, watery diarrhea, and bronchospasm',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Distinguished from IBS-D when paroxysmal non-sweating facial flushing and fasting-persistent watery diarrhea co-occur.',
    alternativeCondition: 'Irritable Bowel Syndrome (IBS-D) / Mast Cell Activation Syndrome (ICD-10: K58.0)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 79,
    medicalOutlook:
      'Screened using 24-hour urinary 5-HIAA (with strict serotonin-food prep) and specialized imaging when positive.',
    selfCareAdvice: [
      'Discuss 24-hour urine 5-HIAA testing with a gastroenterologist or endocrinologist if dry flushing accompanies chronic watery diarrhea.',
    ],
    reference: {
      title: 'Carcinoid Syndrome Clinical Summary',
      source: 'MedlinePlus',
      journalOrOrg: 'NCI / NIH',
      url: 'https://medlineplus.gov/carcinoidtumors.html',
      snippet: 'Carcinoid syndrome causes episodic facial/upper chest flushing, chronic diarrhea, and wheezing.',
    },
  },
  {
    id: 'superior_mesenteric_artery_syndrome',
    name: 'Superior Mesenteric Artery (SMA) Syndrome',
    icd10: 'ICD-10: K31.5 / K55.1',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(left\s+side|knee[-\s]?chest|lying\s+on\s+(left|stomach|prone))\b[\s\S]{0,100}\b(reliev\w*|better|eases?|passes)\b[\s\S]{0,80}\b(vomit|fullness|bilious|upper\s+belly|eating)\b|\b(rapid\s+weight\s+loss|underweight|bmi\s*<\s*18)\b[\s\S]{0,110}\b(bilious\s+vomiting|green\s+vomit|duodenal|left\s+side\s+relief)\b|\bsma\s+syndrome\b|\bsuperior\s+mesenteric\s+artery\b/i,
    divergenceMarker:
      'Separated from Gastroparesis or MALS by rapid weight loss narrowing the aortomesenteric angle—causing upper duodenal blockage pain and bilious vomiting shortly after eating that specifically opens up and relieves when lying on the LEFT side or knee-chest.',
    followUpQuestions: [
      'Did post-meal upper-belly pain and green/bilious vomiting start soon after rapid weight loss or growth spurt?',
      'Does lying on your left side or curling knees to chest noticeably relieve the trapped post-meal fullness?',
      'Do standard endoscopies look clear up to the stomach while pain peaks in the mid-upper abdomen?',
    ],
    category: 'Vascular Gastroenterology / Ultra-Rare Compression',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach'],
    characteristicKeywords: [
      'sma syndrome', 'superior mesenteric artery', 'left side relief', 'knee-chest', 'bilious vomiting',
      'rapid weight loss', 'green vomit', 'duodenal compression',
    ],
    symptomSignatures: [
      'Feeling overly full after a few bites (early fullness) or slow heavy digestion',
      'Repeated nausea, dry heaving, or vomiting alongside abdominal discomfort',
    ],
    requiredAnyKeywords: ['sma syndrome', 'superior mesenteric', 'lying on left', 'left-side relief', 'bilious', 'green vomit', 'knee-chest'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare vascular compression of the third part of the duodenum between the aorta and superior mesenteric artery after loss of mesenteric fat pad, creating partial intermittent intestinal blockage relieved by left-lateral positioning.',
    supportingCriteria: [
      'Recent weight loss + post-meal upper fullness/bilious vomiting eased in left-lateral/knee-chest posture',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Distinguished from Gastroparesis and MALS by positional left-side relief and bilious postprandial obstruction.',
    alternativeCondition: 'Gastroparesis / Median Arcuate Ligament Syndrome (ICD-10: K31.84)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 78,
    medicalOutlook:
      'Diagnosed with contrast CT angiography measuring aortomesenteric angle (<25°); nutritional weight restoration often widens the angle nonsurgically.',
    selfCareAdvice: [
      'Favor small nutrient-dense liquid/pureed meals, pause on your left side if fullness builds, and seek prompt GI imaging evaluation.',
    ],
    reference: {
      title: 'Superior Mesenteric Artery Syndrome Review',
      source: 'PubMed',
      journalOrOrg: 'World Journal of Gastroenterology / NCBI',
      url: 'https://pubmed.ncbi.nlm.nih.gov/30250401/',
      snippet: 'SMA syndrome presents after weight loss with postprandial vomiting relieved by left lateral decubitus posture.',
    },
  },
  {
    id: 'relapsing_polychondritis',
    name: 'Relapsing Polychondritis',
    icd10: 'ICD-10: M94.1',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(spar\w*\s+(the\s+)?earlobe|earlobe\s+(is\s+)?spared|fleshy\s+earlobe\s+normal|cartilage\s+swoll\w*|red\s+ear\s+cartilage)\b|\b(outer\s+ear\s+(red|swollen|painful))\b[\s\S]{0,90}\b(earlobe|nasal\s+bridge|hoarse|trachea|cartilage)\b|\brelapsing\s+polychondritis\b/i,
    divergenceMarker:
      'Separated from Cellulitis or Otitis Externa by recurrent fiery-red, painful swelling strictly confined to the upper cartilaginous ear while cleanly SPARING the soft fleshy non-cartilage earlobe, often paired with nasal bridge pain or hoarseness.',
    followUpQuestions: [
      'Is the redness and swelling sharply stopping right above your soft fleshy earlobe (sparing the earlobe completely)?',
      'Have you had recurring bouts in one or both outer ears alongside bridge-of-nose soreness, eye redness, or unexplained hoarseness?',
      'Do antibiotics fail to prevent the ear swelling from returning weeks later?',
    ],
    category: 'Autoimmune Rheumatology / Ultra-Rare Cartilage Disorder',
    allowedRegions: ['head', 'torso', 'whole_body'],
    primaryLocations: ['ears_hearing', 'nose_sinuses', 'throat_neck'],
    characteristicKeywords: [
      'relapsing polychondritis', 'earlobe spared', 'ear cartilage', 'saddle nose', 'chondritis', 'cartilage inflammation',
    ],
    symptomSignatures: [
      'Earache, blocked ear, ringing (tinnitus), or muffled hearing',
    ],
    requiredAnyKeywords: ['polychondritis', 'earlobe', 'ear cartilage', 'chondritis', 'saddle nose'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare autoimmune condition targeting cartilage tissues throughout the body—most classically causing episodic painful red swelling of the outer ear cartilage while sparing the fleshy earlobe.',
    supportingCriteria: [
      'Recurrent auricular chondritis strictly sparing the earlobe',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Because cellulitis involves the earlobe too, earlobe-sparing ear inflammation is a classic rheumatologic zebra marker.',
    alternativeCondition: 'Otitis Externa / Auricular Cellulitis (ICD-10: H60.9)',
    evidenceStrength: 'Moderate evidence',
    baseConfidence: 80,
    medicalOutlook:
      'Requires rheumatology assessment (also screening tracheal/airway cartilage and hearing); controlled with immunomodulatory therapy.',
    selfCareAdvice: [
      'Photograph ear flares showing the earlobe boundary clearly and seek prompt rheumatology/ENT evaluation, especially if hoarseness or wheezing occurs.',
    ],
    reference: {
      title: 'Relapsing Polychondritis Clinical Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'GARD / NIH',
      url: 'https://rarediseases.info.nih.gov/diseases/7417/relapsing-polychondritis',
      snippet: 'Relapsing polychondritis causes painful inflammation of cartilage, characteristically sparing the earlobe.',
    },
  },
  {
    id: 'alkaptonuria_ochronosis',
    name: 'Alkaptonuria (Ochronosis / Black-Urine Metabolic Disorder)',
    icd10: 'ICD-10: E70.29',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(urine\s+turns?\s+(black|dark\s+brown)|black\s+urine|dark\s+stains?\s+in\s+diaper|black\s+ear\s+wax)\b|\b(blue[-\s]?black|slate)\b[\s\S]{0,80}\b(ear\s+cartilage|sclera|eye|joint|spine)\b|\balkaptonuria\b|\bochronosis\b/i,
    divergenceMarker:
      'Separated from ordinary Degenerative Spine/Joint Arthritis by urine turning dark brown or black after standing exposed to air, bluish-black pigment in ear cartilage or sclera, and unusually early spine/large-joint arthritis.',
    followUpQuestions: [
      'Does freshly passed urine noticeably darken to brown or black after sitting in the toilet bowl or staining underwear?',
      'Have you noticed slate-blue or dark spots on your ear cartilage, eye whites, or unusually dark earwax?',
      'Did progressive stiffness in the lower spine, hips, or knees begin unusually early (20s–40s)?',
    ],
    category: 'Biochemical Genetics / Ultra-Rare Metabolic',
    allowedRegions: ['lower_body', 'torso', 'head', 'whole_body'],
    primaryLocations: ['back_spine', 'hip_pelvis', 'knee_joint', 'ears_hearing'],
    characteristicKeywords: [
      'alkaptonuria', 'ochronosis', 'black urine', 'dark urine standing', 'dark ear cartilage', 'homogentisic acid',
    ],
    symptomSignatures: [
      'Joint pain, stiffness, clicking, or restricted movement',
    ],
    requiredAnyKeywords: ['alkaptonuria', 'ochronosis', 'black urine', 'dark ear', 'homogentisic'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare autosomal recessive defect in tyrosine metabolism (HGD gene) causing homogentisic acid buildup that turns urine black on standing and deposits dark pigment in cartilage, leading to early-onset spine and joint arthritis.',
    supportingCriteria: [
      'Urine darkening black on air exposure paired with early-onset spine/large-joint stiffness',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Triggered strictly by explicit black-urine-on-standing or ochronotic cartilage pigmentation cues.',
    alternativeCondition: 'Early Osteoarthritis / Ankylosing Spondylitis (ICD-10: M19.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Confirmed effortlessly via urine homogentisic acid assay; nitisinone significantly lowers homogentisic acid buildup.',
    selfCareAdvice: [
      'Mention urine darkening behavior directly to a physician and request urine organic acid / homogentisic acid testing.',
    ],
    reference: {
      title: 'Alkaptonuria Genetics Reference',
      source: 'MedlinePlus',
      journalOrOrg: 'NHGRI / NIH',
      url: 'https://medlineplus.gov/genetics/condition/alkaptonuria/',
      snippet: 'Alkaptonuria causes urine to turn black upon exposure to air and leads to ochronotic joint degeneration.',
    },
  },
  {
    id: 'moyamoya_vasculopathy',
    name: 'Moyamoya Vasculopathy (Collateral Cerebrovascular Stenosis)',
    icd10: 'ICD-10: I67.5',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(hyperventilat\w*|blowing\s+on\s+(hot\s+)?food|crying|hot\s+spicy|playing\s+wind\s+instrument)\b[\s\S]{0,110}\b(weakness|numbness|slurred|droop|stroke|tia|faint)\b|\b(weakness|slurred|droop)\b[\s\S]{0,110}\b(hyperventilat\w*|blowing\s+hot|crying|spicy)\b|\bmoyamoya\b/i,
    divergenceMarker:
      'Separated from classic Atherosclerotic Stroke or Hemiplegic Migraine by brief focal weakness/speech loss reliably provoked by hyperventilation (blowing on hot soup, crying, intense exercise, wind instruments) causing CO2 drop and vasoconstriction.',
    followUpQuestions: [
      'Are brief episodes of one-sided weakness, numbness, or speech trouble specifically triggered by heavy breathing, crying, blowing on hot food, or blowing wind instruments?',
      'Have vascular MRI/MRA scans ever mentioned basal collateral vessels or internal carotid narrowing?',
      'Did recurrent stroke-like TIAs start at a surprisingly young age without typical cholesterol/heart disease risks?',
    ],
    category: 'Cerebrovascular Neurology / Ultra-Rare',
    allowedRegions: ['head'],
    primaryLocations: ['forehead_temples', 'jaw_cheeks'],
    characteristicKeywords: [
      'moyamoya', 'hyperventilation', 'blowing on food', 'crying weakness', 'spicy food weakness', 'collateral vessels',
    ],
    symptomSignatures: [
      'Facial drooping, slurred speech, or sudden one-sided weakness',
      'Throbbing or pulsating headache (often one-sided or temple)',
    ],
    requiredAnyKeywords: ['moyamoya', 'hyperventilat', 'blowing on', 'crying weakness', 'spicy food weakness'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'An ultra-rare progressive narrowing of internal carotid arteries at the base of the brain with fragile compensatory collateral vessels ("puff of smoke"), characteristically causing transient weakness triggered by hyperventilation.',
    supportingCriteria: [
      'Hyperventilation-provoked transient ischemic weakness or young-onset recurrent TIA/headaches',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Elevated alongside acute Stroke/TIA whenever hyperventilation-triggered focal deficits are described.',
    alternativeCondition: 'Acute Ischemic Stroke / TIA / Hemiplegic Migraine (ICD-10: I63.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Diagnosed by brain MRA or cerebral angiography; surgical revascularization bypass substantially lowers stroke risk.',
    selfCareAdvice: [
      'Urgent neurology/vascular MRA imaging is essential for any recurring or hyperventilation-linked neurological weakness.',
    ],
    reference: {
      title: 'Moyamoya Disease Information Page',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/genetics/condition/moyamoya-disease/',
      snippet: 'Moyamoya disease narrows brain arteries, often causing TIAs or weakness triggered by hyperventilation.',
    },
  },

  // =========================================================================
  // WHOLE BODY, BLOOD, BONE MARROW, LYMPHATIC & INTERNAL / ONCOLOGY SPECTRUM
  // =========================================================================
  {
    id: 'vitamin_b12_folate_deficiency',
    name: 'Vitamin B12 / Folate Deficiency Anemia (Macrocytic Anemia)',
    icd10: 'ICD-10: D51.9',
    tier: 'tier_1_common',
    divergenceMarker:
      'Distinguished from simple Iron Deficiency Anemia by symmetric tingling/numbness in hands and feet, balance changes, and a sore smooth tongue (glossitis) alongside fatigue.',
    category: 'Hematology / Nutrition',
    allowedRegions: ['whole_body', 'lower_body', 'head', 'torso'],
    primaryLocations: ['blood_circulation', 'widespread_bone_fatigue', 'toes_toenails', 'mouth_lips_teeth'],
    characteristicKeywords: [
      'b12', 'vitamin b12', 'folate', 'macrocytic', 'tingling', 'numbness', 'smooth tongue',
      'glossitis', 'balance', 'vegan', 'vegetarian', 'metformin', 'fatigue', 'pale', 'anemia',
    ],
    symptomSignatures: [
      'Very pale skin or inner eyelids, shortness of breath on mild exertion, or racing heart',
      'Craving ice/starch/dirt (pica), brittle spoon-shaped nails, or smooth sore tongue',
      'Tingling, numbness, or pins-and-needles in feet or toes',
      'Unusual fatigue, sluggishness, or low daytime stamina',
    ],
    requiredAnyKeywords: ['b12', 'folate', 'smooth tongue', 'glossitis', 'tingling', 'numbness', 'vegan', 'metformin'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Low vitamin B12 or folate impairs red blood cell production and myelin nerve maintenance, producing fatigue, pallor, a smooth red tongue, and pins-and-needles numbness in hands or feet.',
    supportingCriteria: [
      'Anemia fatigue paired with symmetric tingling/numbness or smooth sore tongue',
      'Risk factors such as vegan diet, metformin, acid blockers, or pernicious anemia history',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Checked via serum B12, folate, methylmalonic acid, and CBC mean corpuscular volume (MCV) to separate macrocytic anemia from iron deficiency.',
    alternativeCondition: 'Iron Deficiency Anemia / Peripheral Neuropathy (ICD-10: D50.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 85,
    medicalOutlook:
      'Responds well to targeted B12 injections or high-dose oral supplementation once diagnosed.',
    selfCareAdvice: [
      'Request a CBC, serum vitamin B12, folate, and ferritin test before supplementing so baseline levels stay accurate.',
    ],
    reference: {
      title: 'Vitamin B12 Deficiency Anemia',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/ency/article/000574.htm',
      snippet: 'Vitamin B12 deficiency causes macrocytic anemia, fatigue, smooth tongue, and peripheral nerve tingling.',
    },
  },
  {
    id: 'viral_mononucleosis_ebv',
    name: 'Infectious Mononucleosis / Viral Lymphadenitis (EBV / CMV)',
    icd10: 'ICD-10: B27.9',
    tier: 'tier_1_common',
    divergenceMarker:
      'Separated from Lymphoma by subacute onset (days to weeks) with prominent sore throat/tonsillar swelling, tender rather than rock-hard painless nodes, and younger patient profile.',
    category: 'Infectious Disease / Hematology',
    allowedRegions: ['whole_body', 'head', 'torso'],
    primaryLocations: ['lymph_nodes_spleen', 'mouth_throat', 'neck_cervical'],
    characteristicKeywords: [
      'mono', 'mononucleosis', 'ebv', 'sore throat', 'swollen glands', 'tender lymph',
      'spleen', 'fatigue', 'fever', 'tonsils', 'weeks',
    ],
    symptomSignatures: [
      'Swollen or firm lymph nodes / lumps in neck, armpits, or groin (painless or persistent)',
      'Fullness, pressure, or lump under the left ribs or feeling full after eating very little (spleen)',
      'Sore, scratchy throat or painful swallowing',
      'Low-grade fever (under 102°F / 38.9°C), chills, or mild body warmth',
      'Unusual fatigue, sluggishness, or low daytime stamina',
    ],
    requiredAnyKeywords: ['mono', 'sore throat', 'tender lymph', 'swollen glands', 'swollen lymph', 'spleen', 'ebv'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A common viral infection (often Epstein-Barr virus) causing pronounced fatigue, fever, sore throat, swollen neck lymph nodes, and temporary spleen enlargement.',
    supportingCriteria: [
      'Subacute fever, sore throat, cervical lymph node swelling, and deep fatigue',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Compared against hematologic causes whenever lymph nodes and spleen fullness co-occur; mononucleosis typically involves sore throat and resolves over several weeks.',
    alternativeCondition: 'Hodgkin / Non-Hodgkin Lymphoma (ICD-10: C81.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 83,
    medicalOutlook:
      'Usually self-limiting with rest and hydration; avoid contact sports if spleen enlargement is present.',
    selfCareAdvice: [
      'Avoid heavy lifting or contact sports until a clinician confirms the spleen is not enlarged.',
    ],
    reference: {
      title: 'Infectious Mononucleosis',
      source: 'MedlinePlus',
      journalOrOrg: 'CDC / NIH',
      url: 'https://medlineplus.gov/infectiousmononucleosis.html',
      snippet: 'Mononucleosis causes fever, sore throat, swollen lymph glands, fatigue, and enlarged spleen.',
    },
  },
  {
    id: 'dengue_fever_arbovirus',
    name: 'Dengue Fever / Acute Arboviral Infection',
    icd10: 'ICD-10: A90',
    tier: 'tier_1_common',
    divergenceMarker:
      'Distinguished from isolated primary blood or platelet disorders by acute febrile onset accompanied by classic retro-orbital eye pain, severe myalgia/arthralgia (breakbone fever), and maculopapular rash following potential endemic exposure/travel; platelet changes represent a transient viral myelosurgression/hemoconcentration complication rather than a primary hematologic malignancy.',
    followUpQuestions: [
      'Have you recently traveled to or lived in a tropical, subtropical, or endemic region where dengue mosquitoes are active?',
      'Did the fever start abruptly alongside severe retro-orbital headache (pain behind the eyes) and deep muscle/joint pain ("breakbone" aches)?',
      'Have you noticed a maculopapular rash, flushing, or mild bleeding tendencies like gum bleeding or bruising?',
      'Has a physician performed a CBC (to evaluate platelets and white blood cells) and a Dengue NS1 antigen test or IgM serology?',
    ],
    recommendedTests: [
      'Complete Blood Count (CBC) with differential and platelet monitoring',
      'Dengue NS1 Antigen test (for acute presentation within 0-7 days)',
      'Dengue IgM/IgG Serology (for days 5 and later)',
      'Liver function tests and electrolyte panel',
    ],
    category: 'Infectious Disease / Arboviral Illness',
    allowedRegions: ['whole_body', 'head', 'torso', 'lower_body'],
    primaryLocations: ['blood_circulation', 'widespread_bone_fatigue', 'forehead_temples', 'eyes_eyelids'],
    characteristicKeywords: [
      'dengue', 'breakbone fever', 'retro-orbital', 'pain behind eyes', 'muscle pain', 'joint pain',
      'myalgia', 'arthralgia', 'mosquito', 'tropical', 'travel', 'maculopapular rash', 'rash', 'platelets',
      'thrombocytopenia', 'fever', 'chills', 'nausea', 'fatigue',
    ],
    symptomSignatures: [
      'Acute high fever combined with headache, pain behind the eyes, muscle or joint pain, nausea, fatigue, or rash',
      'Severe bone, muscle, or joint aches ("breakbone fever")',
      'Maculopapular rash or skin flushing accompanying fever',
    ],
    requiredAnyKeywords: ['dengue', 'breakbone', 'retro-orbital', 'behind eyes', 'mosquito', 'tropical', 'arthralgia', 'myalgia'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'An acute mosquito-borne viral infection characterized by sudden high fever, severe headache, retro-orbital eye pain, profound muscle and joint pain, fatigue, and sometimes a maculopapular rash. In some cases, transient viral suppression can cause temporary platelet decreases (thrombocytopenia), which is an infectious complication rather than a primary blood disorder.',
    supportingCriteria: [
      'Acute febrile illness with headache, retro-orbital pain, myalgia/arthralgia, fatigue, and/or rash',
      'Geographic exposure or travel history to endemic or tropical/subtropical regions',
      'Transient viral leukopenia or thrombocytopenia on blood tests (if performed)',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguishes acute mosquito-borne viral infection from primary bone marrow blood disorders (like leukemia or primary thrombocytopenia) by the acute febrile viral syndrome profile with travel/exposure history and transient recovery; infection is an epidemiological differential and is never confirmed by symptoms alone without confirmatory NS1 antigen or serology testing.',
    alternativeCondition: 'Viral Mononucleosis / Influenza / Primary Thrombocytopenia (ICD-10: B27.9 / D69.6)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Supportive care with hydration, rest, and careful monitoring of platelet count and warning signs (severe abdominal pain, persistent vomiting) ensures full recovery in the vast majority of cases.',
    selfCareAdvice: [
      'Maintain steady hydration and rest; use acetaminophen for fever/pain under medical guidance.',
      'Avoid aspirin and NSAIDs (ibuprofen, naproxen) until bleeding risk and platelet levels are cleared by a physician.',
      'Seek prompt medical care if warning signs such as severe abdominal pain, persistent vomiting, or unusual bleeding occur.',
    ],
    reference: {
      title: 'Dengue and Severe Dengue Overview',
      source: 'WHO/CDC',
      journalOrOrg: 'World Health Organization (WHO) / CDC',
      url: 'https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue',
      snippet: 'Dengue is a viral infection transmitted by mosquitoes, causing acute fever, headache, retro-orbital pain, myalgia, arthralgia, and rash.',
    },
  },
  {
    id: 'type2_diabetes_hyperglycemia',
    name: 'Diabetes Mellitus / Hyperglycemia Screen',
    icd10: 'ICD-10: E11.9',
    tier: 'tier_1_common',
    divergenceMarker:
      'Distinguished from occult malignancy weight loss by marked excessive thirst (polydipsia), frequent urination (polyuria), blurry vision, and slow-healing infections.',
    category: 'Endocrinology / Systemic Metabolism',
    allowedRegions: ['whole_body', 'torso', 'lower_body'],
    primaryLocations: ['endocrine_metabolic_whole', 'pelvic_bladder'],
    characteristicKeywords: [
      'diabetes', 'blood sugar', 'glucose', 'thirst', 'thirsty', 'frequent urination', 'urinating',
      'peeing', 'blurry vision', 'slow healing', 'weight loss', 'fatigue', 'fruity',
    ],
    symptomSignatures: [
      'Excessive unquenchable thirst, frequent urination, or blurred vision',
      'Dry mouth, excessive thirst, or dark urine (mild dehydration)',
      'Unusual fatigue, sluggishness, or low daytime stamina',
    ],
    requiredAnyKeywords: ['diabetes', 'blood sugar', 'glucose', 'thirst', 'frequent urination', 'polydipsia', 'polyuria'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Elevated blood glucose impairs fluid balance and cellular energy delivery, causing persistent thirst, frequent urination, unexplained fatigue, blurred vision, and unintentional weight loss.',
    supportingCriteria: [
      'Classic triad of increased thirst, frequent urination, and unexplained fatigue or weight shifts',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Evaluated via fasting glucose and HbA1c; new-onset diabetes accompanied by painless jaundice or back pain in older adults also prompts pancreatic screening.',
    alternativeCondition: 'Occult Internal / Pancreatic Malignancy Screen (ICD-10: C25.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 85,
    medicalOutlook:
      'Confirmed immediately with a routine HbA1c and fasting blood glucose test and managed effectively with medical care.',
    selfCareAdvice: [
      'Schedule a fasting blood glucose and HbA1c lab check promptly; seek urgent care if nausea/vomiting or rapid breathing develops.',
    ],
    reference: {
      title: 'Diabetes Overview & Symptoms',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/diabetes.html',
      snippet: 'Common symptoms of elevated blood sugar include excessive thirst, frequent urination, fatigue, and blurred vision.',
    },
  },
  {
    id: 'hodgkin_non_hodgkin_lymphoma',
    name: 'Hodgkin / Non-Hodgkin Lymphoma (Lymphatic Malignancy Screen)',
    icd10: 'ICD-10: C81.9 / C85.9',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(painless\s+(lymph|node|gland|lump|rubbery)|drenching\s+night\s+sweat|night\s+sweats[\s\S]{0,80}weight\s+loss|(lymph|node|gland|neck\s+lump)[\s\S]{0,60}alcohol|alcohol[\s\S]{0,60}(lymph|node|neck\s+lump|neck\s+pain))\b/i,
    divergenceMarker:
      'Separated from viral infections (Mononucleosis) by persistent painless rubbery lymph nodes lasting >3-4 weeks, classic "B-symptoms" (drenching night sweats, unexplained fever, >5-10% weight loss), generalized itching, or alcohol-provoked node pain.',
    followUpQuestions: [
      'Are the swollen lymph nodes (neck, armpit, or groin) painless, rubbery/firm, and present for more than 3–4 weeks without a sore throat?',
      'Do night sweats actually soak your sheets or nightclothes, and have you lost weight unintentionally over the past 6 months?',
      'Have you noticed persistent whole-body itching or aching in the swollen nodes shortly after drinking alcohol?',
    ],
    category: 'Hematologic Oncology',
    allowedRegions: ['whole_body', 'head', 'torso'],
    primaryLocations: ['lymph_nodes_spleen', 'systemic_b_symptoms', 'neck_cervical', 'shoulder_armpit'],
    characteristicKeywords: [
      'lymphoma', 'lymph node', 'swollen lymph', 'painless lump', 'night sweats', 'drenching',
      'weight loss', 'b symptoms', 'spleen', 'splenomegaly', 'itching', 'alcohol pain', 'neck lump', 'armpit lump', 'groin lump',
    ],
    symptomSignatures: [
      'Swollen or firm lymph nodes / lumps in neck, armpits, or groin (painless or persistent)',
      'Drenching night sweats (soaking clothes or bedsheets)',
      'Unintentional weight loss (>5% body weight without dieting) & loss of appetite',
      'Aching or pain in swollen lymph nodes shortly after drinking alcohol',
      'Fullness, pressure, or lump under the left ribs or feeling full after eating very little (spleen)',
    ],
    requiredAnyKeywords: ['lymphoma', 'lymph node', 'swollen lymph', 'painless lump', 'neck lump', 'armpit lump', 'groin lump', 'night sweat', 'b symptoms', 'spleen', 'splenomegaly'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A cancer originating in lymphatic immune cells, classically presenting with persistent painless swollen lymph nodes (neck, armpit, or groin), spleen fullness, and systemic B-symptoms (drenching night sweats, persistent fever, and unintentional weight loss).',
    supportingCriteria: [
      'Persistent painless lymphadenopathy plus systemic B-symptoms (night sweats, weight loss, unexplained fever)',
      'Pathognomonic alcohol-induced node pain or unexplained generalized pruritus',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 2 Hematologic Screen): Prioritized when lymph node swelling combines with B-symptoms or persists beyond typical viral recovery.',
    alternativeCondition: 'Infectious Mononucleosis / Viral Lymphadenitis (ICD-10: B27.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Requires CBC, LDH, CT/PET imaging, and excisional lymph node biopsy; modern targeted and immunotherapies achieve high remission rates across many subtypes.',
    selfCareAdvice: [
      'Schedule a prompt physician exam for CBC, inflammatory markers, and ultrasound/biopsy evaluation of persistent painless nodes.',
    ],
    reference: {
      title: 'Lymphoma Clinical Overview (Hodgkin & Non-Hodgkin)',
      source: 'MedlinePlus',
      journalOrOrg: 'National Cancer Institute (NCI)',
      url: 'https://medlineplus.gov/lymphoma.html',
      snippet: 'Lymphoma signs include painless swollen lymph nodes, drenching night sweats, unexplained fever, itching, and unintentional weight loss.',
    },
  },
  {
    id: 'acute_chronic_leukemia',
    name: 'Acute or Chronic Leukemia (Bone Marrow & Blood Cell Screen)',
    icd10: 'ICD-10: C95.9 / C91.1',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(petechiae|pinpoint\s+red\s+spots|bleeding\s+gums[\s\S]{0,80}(bruis|fatigue|bone\s+pain|infection)|bone\s+pain[\s\S]{0,80}(bruis|petechiae|fever|spleen))\b/i,
    divergenceMarker:
      'Distinguished from simple Iron Deficiency Anemia or ITP by multi-lineage bone marrow crowding: simultaneous anemia (fatigue/pallor), low platelets (petechiae/gum bleeding), and immune dysfunction (recurrent infections/fever) or bone pain/splenomegaly.',
    followUpQuestions: [
      'Are easy bruising, nosebleeds, or pinpoint red/purple skin spots (petechiae) appearing together with unusual fatigue, fever, or frequent infections?',
      'Do you have deep bone tenderness (sternum, ribs, shins) or fullness under the left upper ribs from an enlarged spleen?',
      'Have you had a recent Complete Blood Count (CBC) showing abnormal white blood cell, hemoglobin, or platelet counts?',
    ],
    category: 'Hematologic Oncology',
    allowedRegions: ['whole_body', 'torso', 'lower_body'],
    primaryLocations: ['blood_circulation', 'widespread_bone_fatigue', 'lymph_nodes_spleen', 'systemic_b_symptoms'],
    characteristicKeywords: [
      'leukemia', 'petechiae', 'easy bruising', 'bleeding gums', 'nosebleed', 'bone pain',
      'recurrent infection', 'white blood cell', 'cbc', 'spleen', 'night sweats', 'pale', 'fatigue', 'weight loss',
    ],
    symptomSignatures: [
      'Easy or unexplained bruising, tiny red/purple skin spots (petechiae), or frequent nose/gum bleeding',
      'Frequent, slow-healing, or unusually severe infections (mouth sores, thrush, chest, or skin)',
      'Deep, persistent bone pain (back, ribs, hips, or legs) worse at night or without injury',
      'Very pale skin or inner eyelids, shortness of breath on mild exertion, or racing heart',
      'Drenching night sweats (soaking clothes or bedsheets)',
    ],
    requiredAnyKeywords: ['leukemia', 'petechiae', 'bleeding gums', 'bruis', 'bone pain', 'recurrent infection', 'spleen', 'white blood'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Abnormal proliferation of immature or clonal white blood cells in bone marrow crowds out normal red cells, platelets, and functional immune cells—causing pallor, petechiae/bruising, frequent infections, bone ache, and night sweats.',
    supportingCriteria: [
      'Combined signs of anemia, thrombocytopenia (petechiae/mucosal bleeding), and neutropenia/infections or bone pain',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 2 Hematologic Screen): Triggered when multi-line blood symptoms (fatigue + bruising/petechiae + infections or bone pain) appear together.',
    alternativeCondition: 'Iron Deficiency Anemia / Immune Thrombocytopenia (ICD-10: D50.9 / D69.3)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Urgent CBC with manual blood smear and hematology evaluation quickly confirms or rules out marrow disorders.',
    selfCareAdvice: [
      'Seek prompt medical evaluation for an urgent Complete Blood Count (CBC) with differential smear, especially if petechiae or fever are present.',
    ],
    reference: {
      title: 'Leukemia Overview & Diagnostic Signs',
      source: 'MedlinePlus',
      journalOrOrg: 'NCI / NIH',
      url: 'https://medlineplus.gov/leukemia.html',
      snippet: 'Leukemia symptoms stem from marrow overcrowding: fatigue, pallor, easy bruising, petechiae, frequent infections, bone pain, and night sweats.',
    },
  },
  {
    id: 'multiple_myeloma',
    name: 'Multiple Myeloma (Plasma Cell Bone Marrow Disorder)',
    icd10: 'ICD-10: C90.0',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(deep\s+bone\s+pain|rib\s+pain|spine\s+pain)[\s\S]{0,90}(anemia|fatigue|thirst|kidney|foamy\s+urine|recurrent\s+infection)\b|\bmyeloma\b/i,
    divergenceMarker:
      'Separated from routine mechanical back strain or osteoarthritis by deep axial bone pain (ribs, spine, pelvis) paired with unexplained anemia, recurrent bacterial infections, or high-calcium/kidney signs (thirst, constipation, foamy urine).',
    followUpQuestions: [
      'Is your bone pain deep in the ribs, mid/lower spine, or pelvis and persistent at rest or night rather than strictly tied to a muscle strain?',
      'Have recent blood tests shown anemia, elevated calcium, or reduced kidney function/protein in the urine?',
      'Have you experienced recurrent sinus, pneumonia, or urinary infections over the past year alongside deep fatigue?',
    ],
    category: 'Hematologic Oncology',
    allowedRegions: ['whole_body', 'torso', 'lower_body'],
    primaryLocations: ['widespread_bone_fatigue', 'blood_circulation', 'lower_back_lumbar', 'ribs_breast'],
    characteristicKeywords: [
      'myeloma', 'bone pain', 'rib pain', 'spine', 'pelvis', 'anemia', 'calcium',
      'kidney', 'foamy urine', 'recurrent infection', 'fatigue', 'fracture', 'weight loss',
    ],
    symptomSignatures: [
      'Deep, persistent bone pain (back, ribs, hips, or legs) worse at night or without injury',
      'Very pale skin or inner eyelids, shortness of breath on mild exertion, or racing heart',
      'Frequent, slow-healing, or unusually severe infections (mouth sores, thrush, chest, or skin)',
      'Excessive unquenchable thirst, frequent urination, or blurred vision',
    ],
    requiredAnyKeywords: ['myeloma', 'bone pain', 'rib pain', 'foamy urine', 'calcium', 'recurrent infection'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A clonal plasma-cell disorder in bone marrow classically tracked by CRAB features: high Calcium (thirst/nausea), Renal strain, Anemia (fatigue/pallor), and lytic Bone lesions (deep rib or back pain).',
    supportingCriteria: [
      'Persistent axial bone pain (back/ribs) combined with anemia, recurrent infections, or hypercalcemia/thirst',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 2 Hematologic Screen): Investigated with CBC, comprehensive metabolic panel (calcium/creatinine), serum protein electrophoresis (SPEP), and free light chains.',
    alternativeCondition: 'Lumbar Muscle Strain / Vitamin B12 or Iron Deficiency (ICD-10: M54.5)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Detected via SPEP, immunofixation, and bone marrow studies; modern immunomodulatory and targeted therapies greatly improve outcomes.',
    selfCareAdvice: [
      'Request a CBC, metabolic panel (calcium & kidney function), and serum protein electrophoresis with your physician.',
    ],
    reference: {
      title: 'Multiple Myeloma Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NCI / NIH',
      url: 'https://medlineplus.gov/multiplemyeloma.html',
      snippet: 'Multiple myeloma causes bone pain (especially back or ribs), anemia, frequent infections, high calcium, and kidney issues.',
    },
  },
  {
    id: 'immune_thrombocytopenia_itp',
    name: 'Immune Thrombocytopenia (ITP / Low Platelet Disorder)',
    icd10: 'ICD-10: D69.3',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(petechiae|pinpoint\s+red\s+spots|purpura)[\s\S]{0,70}(without\s+fever|no\s+fever|no\s+weight\s+loss|isolated\s+bruis)\b|\b(itp|immune\s+thrombocytopenia|low\s+platelets)\b/i,
    divergenceMarker:
      'Distinguished from Acute Leukemia by isolated platelet destruction (petechiae, easy bruising, nosebleeds, bleeding gums, heavy periods) WITHOUT severe bone pain, high fever, enlarged lymph nodes, or drenching night sweats.',
    followUpQuestions: [
      'Are tiny flat red/purple dots (petechiae) concentrated on your shins/ankles or inside your mouth alongside easy bruising or gum/nose bleeds?',
      'Did the bruising appear suddenly after a mild viral cold, new medication, or without any major bump?',
      'Are you completely free of bone pain, swollen lymph nodes, and drenching night sweats?',
    ],
    category: 'Hematology / Coagulation',
    allowedRegions: ['whole_body', 'lower_body', 'torso'],
    primaryLocations: ['blood_circulation'],
    characteristicKeywords: [
      'itp', 'platelets', 'thrombocytopenia', 'petechiae', 'purpura', 'bruising', 'bruises',
      'nosebleed', 'bleeding gums', 'heavy periods', 'blood blisters',
    ],
    symptomSignatures: [
      'Easy or unexplained bruising, tiny red/purple skin spots (petechiae), or frequent nose/gum bleeding',
    ],
    requiredAnyKeywords: ['itp', 'platelets', 'thrombocytopenia', 'petechiae', 'purpura', 'bruis', 'bleeding gums', 'nosebleed'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Autoimmune clearance of circulating blood platelets leads to pinpoint red skin spots (petechiae), spontaneous bruising, nosebleeds, and bleeding gums while red and white cells remain largely intact.',
    supportingCriteria: [
      'Prominent mucocutaneous bleeding (petechiae, bruising, gum/nose bleeds) without systemic B-symptoms or bone pain',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 2 Hematology): Verified immediately with a routine CBC and peripheral blood smear to check platelet count.',
    alternativeCondition: 'Acute Leukemia / Drug-Induced Platelet Dysfunction (ICD-10: C95.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 83,
    medicalOutlook:
      'Prompt CBC confirms isolated thrombocytopenia; many cases respond well to corticosteroids or IVIG under hematology care.',
    selfCareAdvice: [
      'Avoid aspirin, ibuprofen, or naproxen (which impair platelets further) until a CBC checks your platelet count.',
    ],
    reference: {
      title: 'Immune Thrombocytopenia (ITP)',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/ency/article/000535.htm',
      snippet: 'ITP causes low platelet counts leading to easy bruising, petechiae, nosebleeds, and bleeding gums.',
    },
  },
  {
    id: 'autoimmune_hemolytic_anemia',
    name: 'Autoimmune Hemolytic Anemia (AIHA)',
    icd10: 'ICD-10: D59.1',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(jaundice|yellow\s+eyes)[\s\S]{0,80}(anemia|pale|fatigue|dark\s+urine|cold\s+(fingers|toes|ears))\b|\bhemolytic\s+anemia\b/i,
    divergenceMarker:
      'Separated from Hepatobiliary/Gallstone Jaundice by pronounced anemia pallor/exertional breathlessness and dark urine WITHOUT clay-colored pale stools, often with splenomegaly or cold-triggered blue/purple fingers (cold agglutinins).',
    followUpQuestions: [
      'Did yellowing of the eyes (mild jaundice) and dark urine appear alongside severe anemia fatigue, pale skin, or shortness of breath?',
      'Are your stools normal brown rather than pale clay-colored, and do cold temperatures turn fingers, toes, or ears dusky purple?',
      'Have lab checks shown elevated reticulocytes, high indirect bilirubin, or high LDH?',
    ],
    category: 'Hematology / Autoimmune',
    allowedRegions: ['whole_body', 'torso'],
    primaryLocations: ['blood_circulation', 'systemic_skin_jaundice_itching', 'lymph_nodes_spleen'],
    characteristicKeywords: [
      'hemolytic', 'hemolysis', 'jaundice', 'yellow eyes', 'dark urine', 'anemia', 'pale',
      'spleen', 'cold agglutinin', 'fatigue', 'breathless',
    ],
    symptomSignatures: [
      'Yellowing of eyes or skin (jaundice), dark tea/cola-colored urine, or pale stools',
      'Very pale skin or inner eyelids, shortness of breath on mild exertion, or racing heart',
      'Fullness, pressure, or lump under the left ribs or feeling full after eating very little (spleen)',
    ],
    requiredAnyKeywords: ['hemolytic', 'hemolysis', 'jaundice', 'yellow eyes', 'dark urine', 'cold agglutinin'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Antibodies prematurely destroy red blood cells, releasing hemoglobin and bilirubin—creating a distinct overlap of anemia fatigue/pallor, yellow eyes, dark urine, and spleen fullness.',
    supportingCriteria: [
      'Anemia pallor paired with jaundice and dark urine without biliary pale stools',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 2 Hematology): Evaluated with CBC, reticulocyte count, LDH, haptoglobin, indirect bilirubin, and Direct Coombs (DAT) test.',
    alternativeCondition: 'Iron Deficiency Anemia / Hepatobiliary Jaundice (ICD-10: D50.9 / K80)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Diagnosed cleanly via Coombs (DAT) and hemolysis labs; managed by hematology with targeted immunosuppressive or cold-avoidance care.',
    selfCareAdvice: [
      'Seek prompt lab work (CBC, bilirubin, LDH, Coombs test); if cold triggers dusky extremities, keep warmly dressed.',
    ],
    reference: {
      title: 'Autoimmune Hemolytic Anemia',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/ency/article/000576.htm',
      snippet: 'Autoimmune hemolytic anemia destroys red blood cells prematurely, causing fatigue, pallor, jaundice, dark urine, and enlarged spleen.',
    },
  },
  {
    id: 'systemic_lupus_erythematosus',
    name: 'Systemic Lupus Erythematosus (SLE / Autoimmune Connective Tissue)',
    icd10: 'ICD-10: M32.9',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(butterfly\s+rash|malar\s+rash|sunlight[\s\S]{0,60}(rash|joint|fatigue)|mouth\s+ulcers[\s\S]{0,70}(joint|rash|hair\s+loss|fever))\b|\blupus\b/i,
    divergenceMarker:
      'Distinguished from Rheumatoid Arthritis or Fibromyalgia by multisystem autoimmune inflammation: sun-triggered facial/butterfly rash, painless mouth ulcers, pleuritic chest pain, low blood counts, hair shedding, or kidney/urine changes.',
    followUpQuestions: [
      'Do you notice a rash across your cheeks and nose bridge (butterfly rash) or symptom flares after sunlight exposure?',
      'Have you had painless mouth or nose ulcers, symmetric joint swelling, or chest pain worse with deep breaths?',
      'Have routine blood tests ever noted low white cells, low platelets, anemia, or protein in your urine?',
    ],
    category: 'Systemic Autoimmune / Rheumatology',
    allowedRegions: ['whole_body', 'head', 'torso', 'lower_body'],
    primaryLocations: ['systemic_skin_jaundice_itching', 'widespread_bone_fatigue', 'blood_circulation', 'hands_palms'],
    characteristicKeywords: [
      'lupus', 'sle', 'butterfly rash', 'malar', 'sun', 'photosensitivity', 'mouth ulcers',
      'joint pain', 'fatigue', 'fever', 'raynaud', 'hair loss', 'pleurisy', 'ana',
    ],
    symptomSignatures: [
      'Localized or widespread itchy, scaly, red, or raised hive skin patch without facial swelling',
      'Widespread mild muscle, joint, or body aches',
      'Low-grade fever (under 102°F / 38.9°C), chills, or mild body warmth',
      'Unusual fatigue, sluggishness, or low daytime stamina',
    ],
    requiredAnyKeywords: ['lupus', 'butterfly', 'malar', 'photosensitiv', 'sunlight', 'mouth ulcer', 'ana', 'pleurisy'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A chronic systemic autoimmune disease where autoantibodies inflame multiple organs simultaneously—typically skin (malar sun rash), joints, blood cells, serosal linings, and kidneys.',
    supportingCriteria: [
      'Cross-system pattern of joint pain, sun-sensitive rash, mouth ulcers, low-grade fever, and fatigue or cytopenias',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 2 Autoimmune): Screened with ANA, anti-dsDNA, complement C3/C4, CBC, and urinalysis.',
    alternativeCondition: 'Rheumatoid Arthritis / Viral Syndrome (ICD-10: M06.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 83,
    medicalOutlook:
      'Early rheumatology evaluation and targeted immunomodulators protect organs and control flares effectively.',
    selfCareAdvice: [
      'Use broad-spectrum UV protection if sun triggers rashes or fatigue, and ask your doctor about ANA/CBC/urinalysis screening.',
    ],
    reference: {
      title: 'Systemic Lupus Erythematosus (Lupus)',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/lupus.html',
      snippet: 'Lupus affects joints, skin, blood cells, kidneys, and other organs, often with fatigue, fever, joint pain, and sun-sensitive facial rash.',
    },
  },
  {
    id: 'deep_vein_thrombosis_thrombophilia',
    name: 'Deep Vein Thrombosis (DVT) / Hypercoagulable Clotting Screen',
    icd10: 'ICD-10: I82.4 / D68.5',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(one[-\s]?sided\s+(leg|calf|arm)\s+swelling|unilateral\s+swelling|deep\s+vein\s+thrombosis|blood\s+clot[\s\S]{0,60}(calf|leg|arm|flight|travel|immobil))\b/i,
    divergenceMarker:
      'Separated from bilateral fluid retention or simple calf strain by asymmetric swelling, warmth, and redness of ONE limb—especially after long travel, surgery, estrogen therapy, or with an underlying clotting/occult condition.',
    followUpQuestions: [
      'Is the swelling, warmth, or deep aching strictly on ONE leg or arm rather than both sides equally?',
      'Did it follow a long flight/car ride, recent surgery/immobility, hormonal medication, or a personal/family history of clots?',
      'Are you having any sudden chest pain, fast heart rate, or shortness of breath (urgent pulmonary clot check)?',
    ],
    category: 'Hematology / Vascular Coagulation',
    allowedRegions: ['whole_body', 'lower_body', 'torso'],
    primaryLocations: ['blood_circulation', 'shin_calf', 'thigh_quad_hamstring'],
    characteristicKeywords: [
      'blood clot', 'dvt', 'thrombosis', 'swollen calf', 'one leg swollen', 'warmth',
      'redness', 'clotting', 'factor v', 'flight', 'immobile',
    ],
    symptomSignatures: [
      'Unexplained one-sided leg or arm swelling, warmth, redness, or deep aching (clot risk)',
      'Muscle cramping or tightness in calf or shin',
    ],
    requiredAnyKeywords: ['blood clot', 'dvt', 'thrombosis', 'one-sided', 'unilateral', 'swollen calf', 'clot risk'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A blood clot forming inside a deep vein (most often in the calf/thigh or arm), causing one-sided swelling, warmth, and tenderness; warrants prompt ultrasound so the clot does not travel to the lungs.',
    supportingCriteria: [
      'Unilateral limb swelling, warmth, redness, or deep calf ache',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 2 Vascular/Coagulation): Requires urgent venous duplex ultrasound and D-dimer evaluation.',
    alternativeCondition: 'Calf Muscle Strain / Peripheral Edema (ICD-10: S86.8)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Prompt ultrasound diagnosis and anticoagulation rapidly prevent pulmonary embolism.',
    selfCareAdvice: [
      'Seek urgent same-day medical evaluation for a venous ultrasound—and immediate emergency care if shortness of breath or chest pain occurs.',
    ],
    reference: {
      title: 'Deep Vein Thrombosis (DVT)',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/deepveinthrombosis.html',
      snippet: 'DVT causes swelling, pain, warmth, and redness in one leg or arm and requires prompt ultrasound evaluation.',
    },
  },
  {
    id: 'pancreatic_occult_internal_malignancy',
    name: 'Occult Internal / Hepatobiliary or Pancreatic Malignancy Screen',
    icd10: 'ICD-10: C25.9 / C80.1',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(painless\s+jaundice|jaundice[\s\S]{0,80}(weight\s+loss|pale\s+stool|back\s+pain|new\s+diabetes)|unintentional\s+weight\s+loss[\s\S]{0,90}(jaundice|pale\s+stool|epigastric|back))\b/i,
    divergenceMarker:
      'Distinguished from Gallstone Biliary Colic or Gastritis by painless progressive jaundice with pale stools/dark urine, significant unintentional weight loss (>5%), epigastric pain radiating straight through to the mid-back, or sudden late-life new diabetes.',
    followUpQuestions: [
      'Did yellowing of your eyes/skin and pale clay-colored stools develop gradually WITHOUT sudden intense right-upper colic attacks?',
      'Have you lost noticeable weight unintentionally alongside deep upper-belly pain radiating straight through to the mid-back?',
      'Have you recently been diagnosed with new-onset high blood sugar or diabetes over age 50 without typical weight gain?',
    ],
    category: 'Internal Medicine / Oncology Screening',
    allowedRegions: ['whole_body', 'torso'],
    primaryLocations: ['systemic_b_symptoms', 'systemic_skin_jaundice_itching', 'abdomen', 'belly_stomach'],
    characteristicKeywords: [
      'painless jaundice', 'jaundice', 'pale stool', 'clay stool', 'dark urine', 'weight loss',
      'pancreas', 'pancreatic', 'cancer', 'tumor', 'malignancy', 'internal', 'back radiation', 'new diabetes',
    ],
    symptomSignatures: [
      'Yellowing of eyes or skin (jaundice), dark tea/cola-colored urine, or pale stools',
      'Unintentional weight loss (>5% body weight without dieting) & loss of appetite',
      'Upper belly burning, gnawing pain, or early fullness after a few bites',
    ],
    requiredAnyKeywords: ['painless jaundice', 'pale stool', 'clay', 'pancrea', 'malignancy', 'tumor', 'cancer', 'jaundice'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Internal organ malignancies (such as pancreatic, hepatobiliary, or occult GI tumors) often signal through constitutional red flags—unintentional weight loss, painless jaundice with pale stools, persistent deep mid-back ache, or unexplained iron-deficiency anemia.',
    supportingCriteria: [
      'Painless jaundice + pale stools + dark urine, or significant unintentional weight loss + mid-back/epigastric ache',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 2 Internal Screen): Prioritized when obstructive jaundice or constitutional weight loss cannot be explained by simple dyspepsia or gallstones.',
    alternativeCondition: 'Biliary Colic / Type 2 Diabetes / Gastritis (ICD-10: K80.2 / E11.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Prompt imaging (abdominal ultrasound/CT) and liver/pancreatic blood panels quickly clarify the underlying cause.',
    selfCareAdvice: [
      'Arrange prompt physician evaluation for liver enzymes, bilirubin, CBC, and abdominal imaging whenever painless jaundice or unexplained weight loss occurs.',
    ],
    reference: {
      title: 'Pancreatic & Hepatobiliary Cancer Screening Signs',
      source: 'MedlinePlus',
      journalOrOrg: 'National Cancer Institute (NCI)',
      url: 'https://medlineplus.gov/pancreaticcancer.html',
      snippet: 'Key warning signs include painless jaundice, dark urine, pale stools, mid-back abdominal pain, appetite loss, and unexplained weight loss.',
    },
  },
  {
    id: 'polycythemia_vera',
    name: 'Polycythemia Vera (Myeloproliferative Red-Cell Disorder)',
    icd10: 'ICD-10: D45',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(itch\w*[\s\S]{0,60}(warm\s+(shower|bath)|hot\s+shower|after\s+bath)|aquagenic\s+pruritus|ruddy\s+face|high\s+(hemoglobin|hematocrit|red\s+blood))\b[\s\S]{0,90}\b(headache|dizzy|spleen|erythromelalgia|burning\s+(hands|feet)|clot|polycythemia)\b|\bpolycythemia\s+vera\b/i,
    divergenceMarker:
      'Pathognomonically separated from common skin eczema or simple hypertension/headaches by intense whole-body itching triggered specifically by warm baths/showers (aquagenic pruritus), ruddy facial plethora, burning red hands/feet (erythromelalgia), and elevated hemoglobin/hematocrit.',
    followUpQuestions: [
      'Does intense prickling or whole-body itching flare reliably within minutes after a warm shower or bath?',
      'Do your palms, soles, or face look unusually flushed/ruddy, or burn painfully when warm?',
      'Has a CBC ever shown an elevated hemoglobin/hematocrit or high red blood cell count without living at high altitude?',
    ],
    category: 'Myeloproliferative Hematology / Ultra-Rare',
    allowedRegions: ['whole_body', 'torso', 'head', 'lower_body'],
    primaryLocations: ['blood_circulation', 'systemic_skin_jaundice_itching', 'lymph_nodes_spleen'],
    characteristicKeywords: [
      'polycythemia', 'aquagenic pruritus', 'itch after shower', 'warm shower', 'ruddy', 'plethora',
      'erythromelalgia', 'burning feet', 'high hemoglobin', 'hematocrit', 'spleen', 'jak2', 'clot',
    ],
    symptomSignatures: [
      'Intense whole-body itching especially after a warm shower/bath, or ruddy red face/hands',
      'Fullness, pressure, or lump under the left ribs or feeling full after eating very little (spleen)',
      'Painful burning, redness, and warmth in soles of feet or palms triggered by heat',
    ],
    requiredAnyKeywords: ['polycythemia', 'aquagenic pruritus', 'warm shower', 'hot shower', 'after shower', 'ruddy', 'hematocrit', 'jak2'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A rare myeloproliferative blood neoplasm (typically JAK2-mutated) where bone marrow overproduces red blood cells—thickening blood flow and famously causing post-shower itching (aquagenic pruritus), ruddy complexion, erythromelalgia, spleen fullness, and clot risk.',
    supportingCriteria: [
      'Post-warm-shower aquagenic pruritus paired with ruddy skin, erythromelalgia, headache/dizziness, or elevated hemoglobin',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Triggered by the classic aquagenic pruritus + plethora/erythromelalgia or elevated hematocrit triad.',
    alternativeCondition: 'Allergic / Skin Eczema or Essential Hypertension (ICD-10: L30.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Confirmed via CBC, EPO level, and JAK2 mutation testing; controlled effectively with therapeutic phlebotomy and low-dose aspirin/cytoreduction.',
    selfCareAdvice: [
      'Use cooler water for showers to reduce post-bath itching and ask your doctor for a CBC and JAK2 screening if red blood counts are elevated.',
    ],
    reference: {
      title: 'Polycythemia Vera',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH GARD',
      url: 'https://medlineplus.gov/ency/article/000589.htm',
      snippet: 'Polycythemia vera causes excess red blood cell production, post-bath itching, ruddy complexion, burning extremities, and clotting risk.',
    },
  },
  {
    id: 'paroxysmal_nocturnal_hemoglobinuria',
    name: 'Paroxysmal Nocturnal Hemoglobinuria (PNH)',
    icd10: 'ICD-10: D59.5',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b((dark|cola|red|brown|tea)[-\s]?colored\s+(morning\s+)?urine|morning\s+urine[\s\S]{0,60}dark)\b[\s\S]{0,90}\b(fatigue|anemia|clot|abdom|swallow|hemoly)\b|\bpnh\b|\bnocturnal\s+hemoglobinuria\b/i,
    divergenceMarker:
      'Uniquely marked by dark cola-colored morning urine from overnight intravascular red-cell breakdown alongside profound fatigue, esophageal/abdominal spasms, and blood clots in unusual abdominal/cerebral veins.',
    followUpQuestions: [
      'Is your urine noticeably dark red, brown, or cola-colored first thing in the morning and clearer later in the day?',
      'Do you experience unexplained abdominal cramping, difficulty swallowing, or erectile/vascular spasms during fatigue flares?',
      'Have you ever developed unexplained blood clots (such as abdominal/hepatic or atypical veins) despite being young?',
    ],
    category: 'Hematology / Ultra-Rare',
    allowedRegions: ['whole_body', 'torso'],
    primaryLocations: ['blood_circulation', 'systemic_skin_jaundice_itching'],
    characteristicKeywords: [
      'pnh', 'hemoglobinuria', 'morning urine', 'cola urine', 'dark urine', 'hemolysis',
      'anemia', 'clot', 'budd-chiari', 'dysphagia', 'fatigue',
    ],
    symptomSignatures: [
      'Yellowing of eyes or skin (jaundice), dark tea/cola-colored urine, or pale stools',
      'Very pale skin or inner eyelids, shortness of breath on mild exertion, or racing heart',
    ],
    requiredAnyKeywords: ['pnh', 'hemoglobinuria', 'morning urine', 'cola', 'intravascular hemolysis'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare acquired stem-cell mutation leaving red blood cells unprotected against complement destruction—causing episodic overnight hemolysis (cola-colored morning urine), fatigue, smooth-muscle spasms, and unusual blood clots.',
    supportingCriteria: [
      'Morning dark/cola hemoglobinuria paired with hemolytic anemia fatigue and atypical thrombosis',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Confirmed by specialized flow cytometry (CD55/CD59 / FLAER) on peripheral blood.',
    alternativeCondition: 'Autoimmune Hemolytic Anemia / Urinary Tract Infection (ICD-10: D59.1)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Complement-inhibitor therapies dramatically control hemolysis and lower thrombosis risk.',
    selfCareAdvice: [
      'Request urinalysis (checking free hemoglobin vs intact RBCs) and hematology flow cytometry if dark morning urine recurs.',
    ],
    reference: {
      title: 'Paroxysmal Nocturnal Hemoglobinuria (PNH)',
      source: 'MedlinePlus',
      journalOrOrg: 'NIH GARD / Genetics',
      url: 'https://medlineplus.gov/genetics/condition/paroxysmal-nocturnal-hemoglobinuria/',
      snippet: 'PNH destroys red blood cells prematurely, often producing dark morning urine, fatigue, abdominal spasms, and blood clots.',
    },
  },
  {
    id: 'waldenstrom_macroglobulinemia',
    name: 'Waldenström Macroglobulinemia (Hyperviscosity Lymphoplasmacytic Disorder)',
    icd10: 'ICD-10: C88.0',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(hyperviscosity|thick\s+blood|igm|waldenstr)[\s\S]{0,90}\b(blur|vision|nosebleed|gum\s+bleed|dizzy|neuropath|cold)\b|\b(nosebleed|gum\s+bleed)[\s\S]{0,60}(blur\w*\s+vision|visual)[\s\S]{0,60}(neuropath|lymph|raynaud)\b/i,
    divergenceMarker:
      'Separated from ordinary nosebleeds or B12 neuropathy by IgM hyperviscosity syndrome: spontaneous mucosal bleeding + blurry vision/retinal vein engorgement + headaches/dizziness + cold-induced Raynaud’s or neuropathy.',
    followUpQuestions: [
      'Are spontaneous nosebleeds or gum bleeding happening alongside new blurred vision, dizziness, or headaches?',
      'Do your fingers/toes turn white or blue in cold weather alongside symmetrical numbness/tingling in the feet?',
      'Have blood tests ever shown an elevated IgM paraprotein or unusually elevated total blood protein?',
    ],
    category: 'Hematologic Oncology / Ultra-Rare',
    allowedRegions: ['whole_body', 'head', 'lower_body'],
    primaryLocations: ['blood_circulation', 'lymph_nodes_spleen'],
    characteristicKeywords: [
      'waldenstrom', 'macroglobulinemia', 'hyperviscosity', 'igm', 'blurry vision',
      'nosebleed', 'bleeding gums', 'neuropathy', 'raynaud', 'lymph node', 'spleen',
    ],
    symptomSignatures: [
      'Easy or unexplained bruising, tiny red/purple skin spots (petechiae), or frequent nose/gum bleeding',
      'Swollen or firm lymph nodes / lumps in neck, armpits, or groin (painless or persistent)',
      'Tingling, numbness, or pins-and-needles in feet or toes',
    ],
    requiredAnyKeywords: ['waldenstrom', 'macroglobulinemia', 'hyperviscosity', 'igm', 'thick blood'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A rare slow-growing B-cell disorder secreting large IgM antibodies that thicken the blood (hyperviscosity)—causing vision blurring, nose/gum bleeds, headaches, cold agglutinin sensitivity, and peripheral neuropathy.',
    supportingCriteria: [
      'Hyperviscosity triad (mucosal bleeding, visual changes, neurologic dizziness) with neuropathy or lymphadenopathy',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Screened via serum protein electrophoresis (SPEP), IgM levels, and MYD88 testing.',
    alternativeCondition: 'Vitamin B12 Deficiency / Multiple Myeloma (ICD-10: D51.9 / C90.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 80,
    medicalOutlook:
      'Plasmapheresis rapidly relieves hyperviscosity symptoms while BTK inhibitors or chemoimmunotherapy provide durable control.',
    selfCareAdvice: [
      'Consult a physician promptly for a CBC, serum viscosity, and immunoglobulin/SPEP panel if bleeding and vision blurring co-occur.',
    ],
    reference: {
      title: 'Waldenström Macroglobulinemia',
      source: 'MedlinePlus',
      journalOrOrg: 'NCI / NIH GARD',
      url: 'https://medlineplus.gov/genetics/condition/waldenstrom-macroglobulinemia/',
      snippet: 'Excess IgM protein thickens blood, causing bleeding, blurred vision, headaches, fatigue, and nerve numbness.',
    },
  },
  {
    id: 'systemic_al_amyloidosis',
    name: 'Systemic AL Amyloidosis (Misfolded Light-Chain Protein Disorder)',
    icd10: 'ICD-10: E85.81',
    tier: 'tier_3_ultra_rare',
    paradoxRegex: /\b(enlarged\s+tongue|macroglossia|teeth\s+indent\w*\s+tongue|raccoon\s+eyes|periorbital\s+purpura|amyloid)[\s\S]{0,110}\b(foamy\s+urine|carpal\s+tunnel|swelling|edema|heart|neuropath|bruis)\b|\bamyloidosis\b/i,
    divergenceMarker:
      'Pathognomonically identified by periorbital bruising around the eyes ("raccoon eyes") after coughing/straining, enlarged scalloped tongue (macroglossia), bilateral carpal tunnel + peripheral neuropathy, and nephrotic foamy urine/heart stiffness.',
    followUpQuestions: [
      'Have you developed bruising specifically around the eyelids ("raccoon eyes") after coughing/straining or a noticeably swollen tongue with teeth marks along its edges?',
      'Do you have BOTH bilateral carpal tunnel wrist tingling AND foamy urine or unexplained leg/ankle swelling?',
      'Have echocardiograms or labs mentioned thickened heart walls without high blood pressure, or abnormal free light chains?',
    ],
    category: 'Hematologic / Systemic Protein Disorder · Ultra-Rare',
    allowedRegions: ['whole_body', 'torso', 'head'],
    primaryLocations: ['blood_circulation', 'widespread_bone_fatigue', 'wrist', 'mouth_lips_teeth'],
    characteristicKeywords: [
      'amyloid', 'amyloidosis', 'macroglossia', 'enlarged tongue', 'raccoon eyes', 'periorbital purpura',
      'foamy urine', 'carpal tunnel', 'edema', 'neuropathy', 'light chain',
    ],
    symptomSignatures: [
      'Easy or unexplained bruising, tiny red/purple skin spots (petechiae), or frequent nose/gum bleeding',
      'Tingling or numbness in thumb, index, and middle fingers (often worse at night)',
      'Unusual fatigue, sluggishness, or low daytime stamina',
    ],
    requiredAnyKeywords: ['amyloid', 'macroglossia', 'enlarged tongue', 'raccoon eyes', 'periorbital purpura'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An ultra-rare clonal plasma-cell disorder where misfolded immunoglobulin light chains deposit in heart, kidneys, nerves, and soft tissue—famously producing periorbital purpura ("raccoon eyes"), enlarged tongue, foamy urine, and bilateral carpal tunnel.',
    supportingCriteria: [
      'Classic markers like macroglossia or periorbital purpura paired with nephrotic foamy urine, neuropathy, or carpal tunnel',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician (Tier 3 Zebra): Screened with serum/urine immunofixation, serum free light chain ratio, and fat-pad or tissue biopsy.',
    alternativeCondition: 'Multiple Myeloma / Carpal Tunnel Syndrome (ICD-10: C90.0 / G56.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Early recognition before advanced cardiac deposition dramatically improves response to plasma-cell-directed therapies.',
    selfCareAdvice: [
      'Request serum free light chains, SPEP/UPEP, urinalysis, and cardiac biomarkers if these distinctive signs appear together.',
    ],
    reference: {
      title: 'Amyloidosis Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIH GARD / NIDDK',
      url: 'https://medlineplus.gov/amyloidosis.html',
      snippet: 'Systemic AL amyloidosis causes abnormal protein deposits in kidneys, heart, nerves, tongue, and periorbital vessels.',
    },
  },

  // ==========================================
  // REPRODUCTIVE, SEXUAL & URINARY HEALTH (GENDER-AWARE, ZERO-ASSUMPTION)
  // ==========================================
  {
    id: 'ectopic_pregnancy_screen',
    name: 'Ectopic Pregnancy (Urgent Rule-Out Required)',
    icd10: 'ICD-10: O00.9',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(possible\s+pregnan|might\s+be\s+pregnant|missed\s+(?:menstrual\s+)?period|late\s+period|period\s+is\s+[\w\s]{0,12}late|positive\s+pregnancy)\b[\s\S]{0,140}\b(one[-\s]?sided|right\s+lower|left\s+lower|pelvic|abdominal|belly|shoulder[-\s]?tip|bleeding|spotting|dizzy|faint)\b/i,
    divergenceMarker:
      'Separated from ordinary menstrual cramps or functional ovarian cysts by a missed/late period or possible pregnancy paired with unilateral pelvic/abdominal pain, vaginal spotting/bleeding, dizziness, or shoulder-tip pain.',
    followUpQuestions: [
      'Could you possibly be pregnant, or have you taken a home urine pregnancy test since your last missed period?',
      'Is the pelvic pain sharply localized to one side, and are you feeling dizzy, faint, or experiencing shoulder-tip pain?',
      'Are you having light brown spotting or heavier vaginal bleeding outside your usual menstrual timing?',
    ],
    recommendedTests: [
      'Urgent urine or serum beta-hCG pregnancy test',
      'Transvaginal pelvic ultrasound',
      'Complete blood count (CBC) and blood type/Rh screen',
    ],
    requiredOrgan: ['uterus', 'ovaries'],
    category: 'Urgent Gynecologic / Obstetric Care',
    allowedRegions: ['torso', 'whole_body'],
    primaryLocations: ['female_reproductive_pelvic', 'pelvic_bladder', 'lower_belly', 'abdomen'],
    characteristicKeywords: [
      'missed period', 'missed menstrual period', 'period is', 'late period', 'pregnant', 'pregnancy', 'spotting', 'vaginal bleeding',
      'one-sided', 'pelvic pain', 'shoulder pain', 'dizzy', 'faint', 'ectopic',
    ],
    symptomSignatures: [
      'Missed menstrual period with new pelvic pain, cramping, or unusual spotting',
      'Possible pregnancy accompanied by abdominal/pelvic pain, shoulder-tip ache, dizziness, or bleeding',
      'Missed menstrual period (no expected period)',
      'One-sided lower pelvic or ovarian ache/twinge (left or right side)',
    ],
    requiredAnyKeywords: ['missed period', 'missed menstrual period', 'late period', 'pregnant', 'pregnancy', 'possible pregnancy', 'ectopic'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Implantation of a fertilized egg outside the uterine cavity (most often a fallopian tube). Can present early with a missed or abnormal period, one-sided pelvic pain, and vaginal spotting, and becomes a surgical emergency if rupture occurs.',
    supportingCriteria: [
      'Missed period or possible pregnancy with unilateral pelvic/lower abdominal pain',
      'Unusual vaginal spotting/bleeding, dizziness, or diaphragmatic shoulder-tip ache',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Any possibility of pregnancy with abdominal pain or bleeding requires an immediate hCG pregnancy test and pelvic ultrasound before assuming a benign cyst or GI cramp.',
    alternativeCondition: 'Functional Ovarian Cyst / Threatened Miscarriage (ICD-10: N83.2 / O20.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 90,
    medicalOutlook:
      'Prompt diagnosis via ultrasound and beta-hCG enables safe medical or minimally invasive surgical management.',
    selfCareAdvice: [
      'Seek urgent in-person evaluation or emergency care immediately if pregnant or potentially pregnant with pelvic pain or bleeding.',
    ],
    reference: {
      title: 'Ectopic Pregnancy Clinical Reference',
      source: 'MedlinePlus',
      journalOrOrg: 'U.S. National Library of Medicine / ACOG',
      url: 'https://medlineplus.gov/ectopicpregnancy.html',
      snippet: 'Early ectopic pregnancy commonly causes a missed period, one-sided pelvic pain, and vaginal spotting.',
    },
  },
  {
    id: 'ovarian_torsion_screen',
    name: 'Ovarian / Adnexal Torsion (Urgent Surgical Screen)',
    icd10: 'ICD-10: N83.51',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(sudden\s+severe\s+(one[-\s]?sided|left|right)?\s*(pelvic|ovarian|lower\s+belly))\b[\s\S]{0,100}\b(nausea|vomit|ovary|ovarian|cyst)\b/i,
    divergenceMarker:
      'Distinguished from appendicitis or simple ovarian cyst by abrupt-onset severe unilateral pelvic pain radiating to flank/groin with recurrent nausea/vomiting, often intermittent at first.',
    followUpQuestions: [
      'Did the one-sided lower pelvic pain start abruptly at peak intensity alongside sudden nausea or vomiting?',
      'Have you ever been told you have an ovarian cyst or enlarged ovary on ultrasound?',
    ],
    recommendedTests: [
      'Urgent pelvic ultrasound with color Doppler blood flow assessment',
      'Urine/serum pregnancy test (beta-hCG)',
      'Urinalysis and CBC to distinguish from appendicitis or kidney stone',
    ],
    requiredOrgan: ['ovaries'],
    category: 'Urgent Gynecologic Surgery Screen',
    allowedRegions: ['torso'],
    primaryLocations: ['female_reproductive_pelvic', 'lower_belly', 'abdomen'],
    characteristicKeywords: [
      'ovarian', 'ovary', 'torsion', 'one-sided', 'sudden severe', 'pelvic pain', 'nausea', 'vomiting', 'cyst',
    ],
    symptomSignatures: [
      'One-sided lower pelvic or ovarian ache/twinge (left or right side)',
      'Sudden severe, unbearable abdominal or pelvic pain with rigid belly or nonstop vomiting',
    ],
    requiredAnyKeywords: ['ovarian', 'ovary', 'torsion', 'pelvic'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Twisting of an ovary (and often the fallopian tube) around its supporting ligaments, cutting off blood flow and causing sudden severe unilateral pelvic pain with nausea and vomiting.',
    supportingCriteria: [
      'Abrupt unilateral pelvic pain accompanied by nausea or vomiting',
      'Prior history or suspicion of an ovarian cyst',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Time-sensitive differential for acute severe unilateral pelvic pain; Doppler pelvic ultrasound evaluates ovarian blood flow urgently.',
    alternativeCondition: 'Ruptured Ovarian Cyst / Acute Appendicitis (ICD-10: N83.2 / K35.80)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Rapid laparoscopic detorsion preserves ovarian tissue and function.',
    selfCareAdvice: [
      'Seek urgent emergency evaluation rather than taking painkillers at home when severe unilateral pelvic pain and vomiting start abruptly.',
    ],
    reference: {
      title: 'Ovarian Torsion Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIH / StatPearls',
      url: 'https://medlineplus.gov/ovariancysts.html',
      snippet: 'Sudden severe pelvic pain with nausea or vomiting can signal ovarian torsion requiring urgent Doppler ultrasound.',
    },
  },
  {
    id: 'endometriosis_pelvic',
    name: 'Endometriosis',
    icd10: 'ICD-10: N80.9',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(cyclical|monthly|period|menstrual)\b[\s\S]{0,120}\b(bowel\s+pain|pain\s+with\s+poop|dyschezia|intercourse|deep\s+pelvic|bladder)\b/i,
    divergenceMarker:
      'Separated from ordinary primary dysmenorrhea or IBS by progressive worsening cramps that begin before bleeding, deep pain during intercourse, and cyclical bowel or urinary pain timed strictly to menstrual cycles.',
    followUpQuestions: [
      'Do your bowel cramps, bladder urgency, or pelvic pains predictably flare right before or during menstrual bleeding?',
      'Do you experience deep pelvic pain during or after vaginal intercourse?',
      'Have standard hormonal pills or NSAIDs provided only partial relief over months or years?',
    ],
    recommendedTests: [
      'Targeted pelvic ultrasound or pelvic MRI for deep infiltrating endometriosis / endometriomas',
      'Gynecologic bimanual pelvic exam',
      'Complete blood count (CBC) & ferritin if heavy bleeding co-occurs',
    ],
    requiredOrgan: ['uterus', 'ovaries'],
    category: 'Gynecology / Chronic Pelvic Pain',
    allowedRegions: ['torso'],
    primaryLocations: ['female_reproductive_pelvic', 'lower_belly', 'pelvic_bladder', 'abdomen'],
    characteristicKeywords: [
      'endometriosis', 'menstrual cramps', 'pelvic pain', 'intercourse', 'cyclical',
      'heavy bleeding', 'ovarian pain', 'dyschezia', 'bowel cramps during period',
    ],
    symptomSignatures: [
      'Menstrual cramps, cyclical pelvic pain, or deep pain during/after intercourse',
      'One-sided lower pelvic or ovarian ache/twinge (left or right side)',
      'Unusually heavy menstrual bleeding (clots / frequent pad changes) or abnormally light bleeding',
    ],
    requiredAnyKeywords: ['menstrual', 'period', 'pelvic', 'endometriosis', 'intercourse', 'ovarian'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A chronic inflammatory condition where endometrial-like tissue grows outside the uterus, triggering intense cyclical pelvic pain, deep dyspareunia, ovarian cysts (endometriomas), and period-linked bowel or bladder discomfort.',
    supportingCriteria: [
      'Progressive cyclical pelvic cramps and deep pain with intercourse',
      'Bowel or urinary discomfort fluctuating with menstrual cycles',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Often misdiagnosed for years as IBS alone; cyclical menstrual synchronization and deep dyspareunia distinguish endometriosis.',
    alternativeCondition: 'Primary Dysmenorrhea / Pelvic Inflammatory Disease (ICD-10: N94.6 / N73.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 85,
    medicalOutlook:
      'Managed through hormonal suppression, pelvic floor therapy, targeted pain protocols, or laparoscopic excision.',
    selfCareAdvice: [
      'Track pain intensity, bowel/bladder symptoms, and bleeding days across cycles to share with a gynecologist.',
    ],
    reference: {
      title: 'Endometriosis Health Topic',
      source: 'MedlinePlus',
      journalOrOrg: 'NICHD / WHO',
      url: 'https://medlineplus.gov/endometriosis.html',
      snippet: 'Endometriosis causes chronic cyclical pelvic pain, dysmenorrhea, pain during sex, and potential fertility effects.',
    },
  },
  {
    id: 'pcos_ovarian_syndrome',
    name: 'Polycystic Ovary Syndrome (PCOS)',
    icd10: 'ICD-10: E28.2',
    tier: 'tier_1_common',
    recommendedTests: [
      'Serum total/free testosterone, DHEA-S, LH/FSH, prolactin, and TSH',
      'Pelvic ultrasound to evaluate ovarian follicle morphology',
      'Fasting glucose / HbA1c and lipid panel',
    ],
    requiredOrgan: ['ovaries'],
    category: 'Endocrinology / Reproductive Health',
    allowedRegions: ['torso', 'whole_body'],
    primaryLocations: ['female_reproductive_pelvic', 'hormonal_endocrine_general'],
    characteristicKeywords: [
      'irregular period', 'skipped period', 'missed period', 'pcos', 'acne', 'facial hair',
      'hirsutism', 'hair thinning', 'weight gain', 'unpredictable cycle',
    ],
    symptomSignatures: [
      'Irregular, unpredictable, or skipped/unusually spaced menstrual periods',
      'Missed menstrual period (no expected period)',
    ],
    requiredAnyKeywords: ['irregular', 'skipped', 'missed period', 'pcos', 'cycle', 'ovaries'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A common hormonal and metabolic condition involving ovulatory irregularity (spaced or unpredictable periods), elevated androgen markers (acne, excess facial/body hair), and insulin resistance.',
    supportingCriteria: [
      'Oligo-ovulation / infrequent or irregular menstrual cycles',
      'Hyperandrogenic symptoms or metabolic/weight patterns',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from hypothyroidism or hyperprolactinemia by evaluating androgen markers and ovarian ultrasound alongside TSH and prolactin; differentiated from pregnancy when missed periods are long-standing rather than isolated.',
    alternativeCondition: 'Hypothyroidism / Hyperprolactinemia (ICD-10: E03.9 / E22.1)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Cycle regulation, metabolic support, and lifestyle interventions effectively manage symptoms and long-term cardiometabolic health.',
    selfCareAdvice: [
      'Log exact cycle lengths over 3–6 months and request hormone and thyroid blood panels before starting hormonal supplements.',
    ],
    reference: {
      title: 'Polycystic Ovary Syndrome (PCOS)',
      source: 'MedlinePlus',
      journalOrOrg: 'NICHD / NIH',
      url: 'https://medlineplus.gov/polycysticovarysyndrome.html',
      snippet: 'PCOS leads to irregular periods, excess androgen signs, and polycystic ovarian findings on ultrasound.',
    },
  },
  {
    id: 'pelvic_inflammatory_disease',
    name: 'Pelvic Inflammatory Disease (PID) / Cervicitis',
    icd10: 'ICD-10: N73.9',
    tier: 'tier_1_common',
    recommendedTests: [
      'NAAT swabs for Chlamydia trachomatis and Neisseria gonorrhoeae',
      'Urine pregnancy test and pelvic ultrasound',
      'Pelvic exam checking cervical motion tenderness and inflammatory markers (ESR/CRP)',
    ],
    requiredOrgan: ['uterus', 'cervix', 'vagina'],
    category: 'Gynecologic Infectious Disease',
    allowedRegions: ['torso'],
    primaryLocations: ['female_reproductive_pelvic', 'lower_belly', 'pelvic_bladder'],
    characteristicKeywords: [
      'pelvic pain', 'vaginal discharge', 'foul odor', 'fever', 'chills', 'pain during sex',
      'spotting', 'bleeding between periods', 'pain while urinating', 'pid',
    ],
    symptomSignatures: [
      'Vaginal pain, itching, irritation, soreness, or unusual vaginal/menstrual discharge',
      'Menstrual cramps, cyclical pelvic pain, or deep pain during/after intercourse',
      'Abnormal vaginal bleeding or spotting between periods, after sex, or after menopause',
    ],
    requiredAnyKeywords: ['pelvic', 'vaginal', 'discharge', 'spotting', 'intercourse'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'An ascending bacterial infection of the uterus, fallopian tubes, or ovaries—presenting with bilateral lower pelvic pain, unusual vaginal discharge, painful intercourse, post-coital spotting, or low-grade fever.',
    supportingCriteria: [
      'Lower pelvic tenderness paired with abnormal vaginal discharge or intermenstrual spotting',
      'Pain with intercourse or fever/chills',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from simple Vaginitis by deep lower-pelvic pain, fever, or cervical/intermenstrual bleeding; ectopic pregnancy must always be ruled out in parallel.',
    alternativeCondition: 'Vaginitis / Urinary Tract Infection (ICD-10: N76.0 / N39.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 83,
    medicalOutlook:
      'Prompt guideline-directed antibiotics cure the infection and prevent chronic pelvic pain or tubal scarring.',
    selfCareAdvice: [
      'Avoid vaginal douching or self-treating with leftover antibiotics; seek timely clinical swabbing and targeted treatment.',
    ],
    reference: {
      title: 'Pelvic Inflammatory Disease (PID) Guideline',
      source: 'MedlinePlus',
      journalOrOrg: 'CDC / NIH',
      url: 'https://medlineplus.gov/pelvicinflammatorydisease.html',
      snippet: 'PID causes lower abdominal/pelvic pain, unusual discharge, bleeding between periods, and fever.',
    },
  },
  {
    id: 'ovarian_cyst_functional',
    name: 'Ovarian Cyst (Functional or Hemorrhagic)',
    icd10: 'ICD-10: N83.20',
    tier: 'tier_1_common',
    recommendedTests: [
      'Pelvic transvaginal/transabdominal ultrasound',
      'Urine pregnancy test (to rule out ectopic pregnancy)',
    ],
    requiredOrgan: ['ovaries'],
    category: 'Gynecology',
    allowedRegions: ['torso'],
    primaryLocations: ['female_reproductive_pelvic', 'lower_belly'],
    characteristicKeywords: [
      'one-sided', 'ovarian', 'ovary', 'cyst', 'pelvic', 'twinge', 'dull ache', 'bloating', 'late period',
    ],
    symptomSignatures: [
      'One-sided lower pelvic or ovarian ache/twinge (left or right side)',
    ],
    requiredAnyKeywords: ['one-sided', 'ovarian', 'ovary', 'cyst', 'pelvic'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'A fluid-filled sac on an ovary—commonly developing during normal ovulation. Causes localized left or right lower pelvic dull aching, pressure, or brief sharp twinges.',
    supportingCriteria: [
      'Localized left- or right-sided lower pelvic ache without systemic fever or peritoneal rigidity',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Ovarian Torsion by stable moderate intensity without sudden vomiting/collapse; distinguished from Appendicitis on the right side via pelvic ultrasound.',
    alternativeCondition: 'Ovarian Torsion / Appendicitis (ICD-10: N83.51 / K35.80)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Most functional cysts resolve spontaneously within 1 to 3 menstrual cycles.',
    selfCareAdvice: [
      'Use gentle warmth over the lower pelvis and monitor for sudden escalating pain, dizziness, or vomiting.',
    ],
    reference: {
      title: 'Ovarian Cysts',
      source: 'MedlinePlus',
      journalOrOrg: 'U.S. National Library of Medicine',
      url: 'https://medlineplus.gov/ovariancysts.html',
      snippet: 'Ovarian cysts commonly cause dull or sharp one-sided lower pelvic aching and fullness.',
    },
  },
  {
    id: 'uterine_fibroids_leiomyoma',
    name: 'Uterine Fibroids (Leiomyomas) / Adenomyosis',
    icd10: 'ICD-10: D25.9',
    tier: 'tier_1_common',
    recommendedTests: [
      'Pelvic ultrasound',
      'Complete blood count (CBC) & ferritin to check for anemia from heavy bleeding',
    ],
    requiredOrgan: ['uterus'],
    category: 'Gynecology',
    allowedRegions: ['torso', 'whole_body'],
    primaryLocations: ['female_reproductive_pelvic', 'pelvic_bladder', 'lower_belly'],
    characteristicKeywords: [
      'heavy menstrual', 'heavy bleeding', 'clots', 'fibroid', 'pelvic pressure',
      'frequent urination', 'anemia', 'menorrhagia', 'cramps',
    ],
    symptomSignatures: [
      'Unusually heavy menstrual bleeding (clots / frequent pad changes) or abnormally light bleeding',
      'Menstrual cramps, cyclical pelvic pain, or deep pain during/after intercourse',
    ],
    requiredAnyKeywords: ['heavy', 'clots', 'fibroid', 'bleeding', 'menstrual', 'pelvic pressure'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Benign smooth-muscle growths in the uterine wall that commonly cause heavy menstrual bleeding with clots, prolonged periods, lower pelvic heaviness, bladder pressure, and iron-deficiency fatigue.',
    supportingCriteria: [
      'Heavy or prolonged menstrual bleeding with clots',
      'Pelvic fullness or bladder frequency',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from isolated Vaginal Infection by heavy uterine bleeding and pelvic bulk pressure; imaging confirms fibroid size and location.',
    alternativeCondition: 'Endometriosis / Ovulatory Dysfunction (ICD-10: N80.9 / N93.8)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Treatable medically or procedurally depending on symptom burden and reproductive goals.',
    selfCareAdvice: [
      'Track pad/tampon soakage frequency and ask a clinician for a pelvic ultrasound and iron/CBC check.',
    ],
    reference: {
      title: 'Uterine Fibroids',
      source: 'MedlinePlus',
      journalOrOrg: 'NICHD / NIH',
      url: 'https://medlineplus.gov/uterinefibroids.html',
      snippet: 'Fibroids cause heavy periods, blood clots, pelvic pressure, and frequent urination.',
    },
  },
  {
    id: 'vulvovaginal_candidiasis_bv',
    name: 'Vulvovaginal Candidiasis (Yeast) or Bacterial Vaginosis',
    icd10: 'ICD-10: B37.3 / N76.0',
    tier: 'tier_1_common',
    recommendedTests: [
      'Vaginal swab microscopy (wet mount / KOH prep), vaginal pH test, or NAAT vaginitis panel',
    ],
    requiredOrgan: ['vagina'],
    category: 'Gynecology / Infectious Care',
    allowedRegions: ['torso'],
    primaryLocations: ['female_reproductive_pelvic', 'pelvic_bladder'],
    characteristicKeywords: [
      'vaginal itching', 'vaginal pain', 'vaginal discharge', 'odor', 'curdy', 'thick white',
      'fishy', 'irritation', 'antibiotic', 'burning outside',
    ],
    symptomSignatures: [
      'Vaginal pain, itching, irritation, soreness, or unusual vaginal/menstrual discharge',
    ],
    requiredAnyKeywords: ['vaginal', 'itching', 'discharge', 'odor', 'yeast', 'vulva'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Common vaginal microbiome imbalances or yeast overgrowth producing vulvovaginal itching, soreness, external burning with urine contact, or characteristic thick white or thin odorous discharge.',
    supportingCriteria: [
      'Prominent vaginal itching/irritation or characteristic vaginal discharge change',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Cystitis (UTI) by predominant vaginal itching/discharge rather than internal bladder urgency; distinguished from PID by absence of fever or deep abdominal/pelvic rebound pain.',
    alternativeCondition: 'Urinary Tract Infection / Trichomoniasis (ICD-10: N39.0 / A59.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Accurate swab testing prevents mistaking BV for yeast and allows rapid targeted resolution.',
    selfCareAdvice: [
      'Avoid scented soaps or douching; obtain an accurate clinical swab if symptoms are new or recur.',
    ],
    reference: {
      title: 'Vaginal Yeast Infections & Vaginitis',
      source: 'MedlinePlus',
      journalOrOrg: 'CDC / NIH',
      url: 'https://medlineplus.gov/vaginitis.html',
      snippet: 'Vaginitis causes vaginal itching, soreness, odor, and abnormal discharge.',
    },
  },
  {
    id: 'perimenopause_menopause_transition',
    name: 'Perimenopause / Menopausal Transition',
    icd10: 'ICD-10: N95.1',
    tier: 'tier_1_common',
    recommendedTests: [
      'TSH and pregnancy test (to exclude thyroid or pregnancy causes of skipped cycles)',
      'Clinician hormone review when premature (<40 yrs) or atypical bleeding occurs',
    ],
    requiredOrgan: ['ovaries'],
    category: 'Endocrinology / Reproductive Health',
    allowedRegions: ['torso', 'whole_body'],
    primaryLocations: ['female_reproductive_pelvic', 'hormonal_endocrine_general'],
    characteristicKeywords: [
      'menopause', 'perimenopause', 'hot flashes', 'vaginal dryness', 'night sweats',
      'skipped period', 'irregular period', 'light bleeding',
    ],
    symptomSignatures: [
      'Sudden hot flashes, night sweats, skipped periods, or vaginal dryness (menopause-related)',
      'Irregular, unpredictable, or skipped/unusually spaced menstrual periods',
    ],
    requiredAnyKeywords: ['menopause', 'perimenopause', 'hot flash', 'vaginal dryness', 'skipped'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Natural ovarian hormone fluctuation preceding and following the final menstrual period, characterized by vasomotor hot flashes, night sweats, irregular/lighter or skipped cycles, and genitourinary dryness.',
    supportingCriteria: [
      'Vasomotor hot flashes/night sweats paired with cycle spacing shifts or vaginal dryness',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Post-menopausal bleeding (after 12+ months without periods) always warrants endometrial evaluation; night sweats without hot flashes require checking B-symptoms or thyroid levels.',
    alternativeCondition: 'Thyroid Dysfunction / Polycystic Ovary Syndrome (ICD-10: E03.9 / E28.2)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 83,
    medicalOutlook:
      'Hormonal and non-hormonal targeted options effectively control hot flashes and vaginal dryness.',
    selfCareAdvice: [
      'Report any unexpected bleeding after menopause promptly for routine endometrial check.',
    ],
    reference: {
      title: 'Menopause & Perimenopause',
      source: 'MedlinePlus',
      journalOrOrg: 'NIH / NIA',
      url: 'https://medlineplus.gov/menopause.html',
      snippet: 'Menopause transition involves hot flashes, night sweats, cycle irregularity, and vaginal dryness.',
    },
  },
  {
    id: 'testicular_torsion_screen',
    name: 'Testicular Torsion (Time-Sensitive Surgical Emergency)',
    icd10: 'ICD-10: N44.0',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(sudden|abrupt|woke\s+up|hours?\s+ago)\b[\s\S]{0,90}\b(severe\s+)?(testicle|testicular|scrotal|scrotum)\b[\s\S]{0,90}\b(pain|swelling|nausea|vomit|high[-\s]?riding)\b/i,
    divergenceMarker:
      'Separated from Epididymitis by abrupt sudden-onset severe testicular pain (often waking from sleep) with nausea/vomiting and lack of gradual dysuria/urinary burning; relief is NOT achieved by elevation (negative Prehn sign).',
    followUpQuestions: [
      'Did the severe testicular pain start suddenly over minutes/hours rather than building gradually over days?',
      'Are you having nausea, vomiting, or notice one testicle sitting higher or swollen?',
      'Is there any fever or burning while urinating (which points more toward infection)?',
    ],
    recommendedTests: [
      'IMMEDIATE emergency scrotal color Doppler ultrasound (do not delay surgical evaluation)',
      'Urinalysis',
    ],
    requiredOrgan: ['testicles'],
    category: 'Urgent Urology Emergency',
    allowedRegions: ['torso'],
    primaryLocations: ['male_reproductive_groin', 'pelvic_bladder'],
    characteristicKeywords: [
      'testicle', 'testicular', 'scrotum', 'scrotal', 'torsion', 'sudden severe', 'nausea', 'vomiting', 'swelling',
    ],
    symptomSignatures: [
      'Sudden, severe pain or rapid swelling in a testicle or scrotum',
      'Aching, heaviness, swelling, lump, or dull pain in the testicles or scrotum',
    ],
    requiredAnyKeywords: ['testicle', 'testicular', 'scrotal', 'scrotum', 'torsion'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Twisting of the spermatic cord that cuts off blood supply to a testicle, causing abrupt severe unilateral testicular pain, scrotal swelling, and nausea/vomiting. Requires emergency surgical detorsion within ~6 hours to save testicular viability.',
    supportingCriteria: [
      'Sudden-onset severe testicular/scrotal pain and swelling',
      'Associated nausea or vomiting without preceding urinary burning',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: In any sudden severe testicular pain, Testicular Torsion must be ruled out immediately via emergency exam/Doppler ultrasound before assuming epididymitis.',
    alternativeCondition: 'Acute Epididymitis / Orchitis (ICD-10: N45.1)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 91,
    medicalOutlook:
      'Immediate emergency surgical detorsion within 6 hours provides high rates of testicular salvage.',
    selfCareAdvice: [
      'Go directly to an emergency department immediately—do not wait overnight or attempt home ice/painkiller watchfulness for sudden severe testicular pain.',
    ],
    reference: {
      title: 'Testicular Torsion',
      source: 'MedlinePlus',
      journalOrOrg: 'U.S. National Library of Medicine',
      url: 'https://medlineplus.gov/ency/article/000517.htm',
      snippet: 'Sudden severe scrotal or testicular pain with nausea/swelling is a surgical emergency requiring prompt detorsion.',
    },
  },
  {
    id: 'epididymitis_orchitis',
    name: 'Epididymitis / Epididymo-Orchitis',
    icd10: 'ICD-10: N45.3',
    tier: 'tier_1_common',
    recommendedTests: [
      'Scrotal Doppler ultrasound (to confirm increased blood flow and rule out torsion)',
      'First-void urine NAAT (Chlamydia/Gonorrhea) and urinalysis/urine culture',
    ],
    requiredOrgan: ['testicles'],
    category: 'Urology / Male Reproductive Health',
    allowedRegions: ['torso'],
    primaryLocations: ['male_reproductive_groin', 'pelvic_bladder'],
    characteristicKeywords: [
      'testicle', 'testicular', 'scrotal', 'scrotum', 'epididymis', 'gradual', 'tender',
      'swelling', 'burning urination', 'discharge', 'fever', 'warm scrotum',
    ],
    symptomSignatures: [
      'Aching, heaviness, swelling, lump, or dull pain in the testicles or scrotum',
      'Pain or burning WHILE urinating, cloudy urine, or frequent urgent need to urinate',
    ],
    requiredAnyKeywords: ['testicle', 'testicular', 'scrotal', 'scrotum', 'epididymitis'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Inflammation or infection of the coiled tube behind the testicle (epididymis). Usually builds gradually over days with unilateral scrotal tenderness/swelling, warmth, and often accompanying burning urination or urinary frequency.',
    supportingCriteria: [
      'Gradual posterior testicular/scrotal tenderness and swelling',
      'Concomitant dysuria, frequency, or fever',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Testicular Torsion by gradual onset over days, presence of urinary symptoms/fever, and elevated Doppler flow; always evaluate urgently if pain began suddenly.',
    alternativeCondition: 'Testicular Torsion / Varicocele (ICD-10: N44.0 / I86.1)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 85,
    medicalOutlook:
      'Resolves effectively with targeted antibiotics, scrotal support, and anti-inflammatory care.',
    selfCareAdvice: [
      'Obtain urinalysis and scrotal Doppler ultrasound promptly; scrotal elevation may ease gradual inflammatory ache.',
    ],
    reference: {
      title: 'Epididymitis Clinical Summary',
      source: 'MedlinePlus',
      journalOrOrg: 'CDC / NIH',
      url: 'https://medlineplus.gov/ency/article/001279.htm',
      snippet: 'Epididymitis produces gradual scrotal pain, swelling, tenderness, and often urinary tract symptoms.',
    },
  },
  {
    id: 'varicocele_hydrocele_scrotal',
    name: 'Varicocele / Hydrocele or Spermatocele',
    icd10: 'ICD-10: I86.1 / N43.3',
    tier: 'tier_1_common',
    recommendedTests: [
      'Standing and supine scrotal physical exam',
      'Scrotal ultrasound',
    ],
    requiredOrgan: ['testicles'],
    category: 'Urology / Male Reproductive Health',
    allowedRegions: ['torso'],
    primaryLocations: ['male_reproductive_groin'],
    characteristicKeywords: [
      'heaviness', 'bag of worms', 'dull ache', 'scrotal swelling', 'lump', 'standing',
      'left testicle', 'varicocele', 'hydrocele', 'chronic',
    ],
    symptomSignatures: [
      'Aching, heaviness, swelling, lump, or dull pain in the testicles or scrotum',
    ],
    requiredAnyKeywords: ['heaviness', 'lump', 'swelling', 'scrotum', 'testicle', 'varicocele', 'hydrocele'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Benign chronic scrotal conditions—either dilated scrotal veins (varicocele, feeling like a "bag of worms" worse after prolonged standing, often left-sided) or fluid collection around the testicle (hydrocele).',
    supportingCriteria: [
      'Chronic dull scrotal heaviness or soft swelling worse with standing and eased when lying down',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Separated from acute Torsion or Epididymitis by chronic slow progression and absence of severe acute pain or fever; solid firm painless testicular lumps still require prompt ultrasound to exclude testicular tumors.',
    alternativeCondition: 'Epididymitis / Testicular Mass Evaluation (ICD-10: N45.3 / C62.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 82,
    medicalOutlook:
      'Often managed conservatively with supportive underwear; microsurgical repair is effective when painful or impacting fertility.',
    selfCareAdvice: [
      'Have any new scrotal swelling or painless testicular lump evaluated with a focused exam and scrotal ultrasound.',
    ],
    reference: {
      title: 'Varicocele & Scrotal Swelling',
      source: 'MedlinePlus',
      journalOrOrg: 'U.S. National Library of Medicine',
      url: 'https://medlineplus.gov/ency/article/001284.htm',
      snippet: 'Varicoceles present as chronic scrotal dull aching or heaviness, typically more noticeable when standing.',
    },
  },
  {
    id: 'bph_prostate_enlargement',
    name: 'Benign Prostatic Hyperplasia (BPH)',
    icd10: 'ICD-10: N40.1',
    tier: 'tier_1_common',
    recommendedTests: [
      'Urinalysis (to rule out infection or hematuria)',
      'PSA blood test (age-appropriate shared decision) and post-void residual bladder scan',
    ],
    requiredOrgan: ['prostate'],
    category: 'Urology / Prostate Health',
    allowedRegions: ['torso'],
    primaryLocations: ['male_reproductive_groin', 'pelvic_bladder'],
    characteristicKeywords: [
      'weak stream', 'hesitancy', 'dribbling', 'nocturia', 'waking at night to pee',
      'prostate', 'incomplete emptying', 'frequent urination', 'slow stream',
    ],
    symptomSignatures: [
      'Weak urine stream, trouble starting urination, dribbling, nighttime urination, or perineal/prostate ache',
    ],
    requiredAnyKeywords: ['weak', 'stream', 'dribbling', 'nighttime urination', 'hesitancy', 'prostate', 'nocturia'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Non-cancerous gradual enlargement of the prostate gland compressing the urethra—producing weak urinary stream, hesitancy starting urination, post-void dribbling, frequent nighttime urination, and incomplete emptying.',
    supportingCriteria: [
      'Obstructive urinary stream symptoms (hesitancy, weak flow, dribbling) and nocturia',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Acute Prostatitis or UTI by chronic gradual onset without fever, chills, or intense perineal burning; urinalysis confirms absence of acute infection.',
    alternativeCondition: 'Chronic Prostatitis / Urethral Stricture (ICD-10: N41.1 / N35.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Responds well to behavioral bladder habits and medications (alpha-blockers or 5-alpha reductase inhibitors).',
    selfCareAdvice: [
      'Limit evening caffeine/fluid intake before bed and schedule routine urinalysis and prostate evaluation.',
    ],
    reference: {
      title: 'Enlarged Prostate (BPH)',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/enlargedprostatebph.html',
      snippet: 'BPH causes weak urinary stream, straining, dribbling, incomplete emptying, and frequent nighttime urination.',
    },
  },
  {
    id: 'prostatitis_pelvic_pain',
    name: 'Prostatitis (Acute or Chronic Pelvic Pain Syndrome)',
    icd10: 'ICD-10: N41.0 / N41.1',
    tier: 'tier_1_common',
    recommendedTests: [
      'Midstream urinalysis and urine culture',
      'STI NAAT panel and gentle clinical prostate/pelvic assessment',
    ],
    requiredOrgan: ['prostate'],
    category: 'Urology / Prostate Health',
    allowedRegions: ['torso'],
    primaryLocations: ['male_reproductive_groin', 'pelvic_bladder'],
    characteristicKeywords: [
      'prostate', 'perineal', 'perineum', 'pain after urinating', 'ejaculation pain',
      'pelvic ache', 'fever', 'chills', 'burning urination', 'lower back',
    ],
    symptomSignatures: [
      'Sharp ache, spasm, or burning AFTER finishing urination',
      'Weak urine stream, trouble starting urination, dribbling, nighttime urination, or perineal/prostate ache',
      'Pain or burning WHILE urinating, cloudy urine, or frequent urgent need to urinate',
    ],
    requiredAnyKeywords: ['prostate', 'perineal', 'perineum', 'after urinating', 'ejaculation', 'pelvic'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Inflammation or bacterial infection of the prostate gland causing aching between the scrotum and rectum (perineum), pain after urinating or ejaculating, urinary urgency, and sometimes fever or low back ache.',
    supportingCriteria: [
      'Perineal/prostate pressure, pain after urinating or ejaculating, and urinary urgency',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from simple BPH by pelvic/perineal pain, post-void pain, or fever; differentiated from Penile Urethritis by deep perineal/pelvic prostate symptoms rather than surface urethral discharge.',
    alternativeCondition: 'Urinary Tract Infection / Benign Prostatic Hyperplasia (ICD-10: N39.0 / N40.1)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 84,
    medicalOutlook:
      'Bacterial prostatitis resolves with targeted prostate-penetrating antibiotics; chronic non-bacterial prostatitis improves with multimodal pelvic care.',
    selfCareAdvice: [
      'Avoid prolonged cycling pressure and seek urine culture testing before empiric antibiotics.',
    ],
    reference: {
      title: 'Prostatitis Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/prostatediseases.html',
      snippet: 'Prostatitis causes painful urination, post-void discomfort, perineal aching, and painful ejaculation.',
    },
  },
  {
    id: 'urethritis_balanitis_penile',
    name: 'Urethritis or Balanitis (Penile Inflammation / Infection)',
    icd10: 'ICD-10: N34.1 / N48.1',
    tier: 'tier_1_common',
    recommendedTests: [
      'First-catch urine NAAT for Chlamydia, Gonorrhea, Mycoplasma genitalium, and Trichomonas',
      'Urinalysis and surface swab if foreskin/glans rash or exudate is present',
    ],
    requiredOrgan: ['penis'],
    category: 'Urology / Sexual Health',
    allowedRegions: ['torso'],
    primaryLocations: ['male_reproductive_groin', 'pelvic_bladder'],
    characteristicKeywords: [
      'penis', 'penile', 'discharge', 'tip of penis', 'foreskin', 'balanitis',
      'urethritis', 'pain while urinating', 'redness', 'penis swelling', 'itching',
    ],
    symptomSignatures: [
      'Penis pain, swelling, redness/rash, irritation, or penile discharge',
      'Pain or burning WHILE urinating, cloudy urine, or frequent urgent need to urinate',
    ],
    requiredAnyKeywords: ['penis', 'penile', 'foreskin', 'glans', 'balanitis', 'urethritis', 'penile discharge'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Inflammation of the urethra (urethritis, often causing urethral discharge and stinging right while urinating) or inflammation of the glans/foreskin (balanitis, causing penile redness, irritation, swelling, or soreness).',
    supportingCriteria: [
      'Localized penile pain, redness, irritation, or visible urethral discharge',
      'Stinging during urination specifically along the penile urethra',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished clearly from Testicular Torsion or Epididymitis (which localize to the scrotum/testicles, not the penile shaft/tip) and from Kidney Stones (flank-to-groin colic).',
    alternativeCondition: 'Urinary Tract Infection / Contact Dermatitis (ICD-10: N39.0 / L25.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Promptly resolves once the specific infectious or irritant trigger is identified via urine NAAT/swab.',
    selfCareAdvice: [
      'Wash gently with lukewarm water only (avoid harsh soaps) and arrange urine STI/culture testing.',
    ],
    reference: {
      title: 'Urethritis & Penile Disorders',
      source: 'MedlinePlus',
      journalOrOrg: 'U.S. National Library of Medicine / CDC',
      url: 'https://medlineplus.gov/penisdisorders.html',
      snippet: 'Urethritis and balanitis cause penile pain, discharge, redness, swelling, and stinging during urination.',
    },
  },
  {
    id: 'uti_cystitis_screen',
    name: 'Urinary Tract Infection (Acute Cystitis)',
    icd10: 'ICD-10: N39.0',
    tier: 'tier_1_common',
    recommendedTests: [
      'Urinalysis (dipstick & microscopy for leukocyte esterase, nitrites, pyuria)',
      'Urine culture & sensitivity prior to antibiotics when complicated or recurrent',
    ],
    category: 'Urology / Infectious Care',
    allowedRegions: ['torso'],
    primaryLocations: ['pelvic_bladder', 'lower_belly'],
    characteristicKeywords: [
      'pain while urinating', 'burning while urinating', 'cloudy urine', 'frequent urination',
      'urgency', 'uti', 'bladder', 'suprapubic', 'strong smelling urine',
    ],
    symptomSignatures: [
      'Pain or burning WHILE urinating, cloudy urine, or frequent urgent need to urinate',
    ],
    requiredAnyKeywords: ['urinating', 'urination', 'urine', 'bladder', 'uti', 'dysuria', 'pee'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Bacterial bladder infection causing burning or stinging right while passing urine, sudden urinary urgency, frequent small voids, cloudy/odorous urine, and suprapubic bladder aching.',
    supportingCriteria: [
      'Classic dysuria (pain while urinating) plus frequency and urgency without flank fever',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Pyelonephritis by absence of high fever, chills, and kidney flank pain; differentiated from Vaginitis by urinary frequency/burning rather than vaginal itching; differentiated from Interstitial Cystitis by acute onset.',
    alternativeCondition: 'Urethritis / Interstitial Cystitis / Kidney Stone (ICD-10: N34.1 / N30.1 / N20.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Uncomplicated cystitis resolves rapidly within 1–3 days of targeted antibiotic therapy.',
    selfCareAdvice: [
      'Stay well hydrated and obtain a quick urinalysis before starting treatment; seek prompt care if fever or flank pain develops.',
    ],
    reference: {
      title: 'Urinary Tract Infection (UTI)',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / CDC',
      url: 'https://medlineplus.gov/urinarytractinfections.html',
      snippet: 'Urinary tract infections cause burning during urination, frequent urgent voiding, cloudy urine, and lower pelvic discomfort.',
    },
  },
  {
    id: 'interstitial_cystitis_bladder',
    name: 'Interstitial Cystitis / Bladder Pain Syndrome',
    icd10: 'ICD-10: N30.10',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(pain\s+after\s+(urinating|finishing)|bladder\s+(fills|pressure))\b[\s\S]{0,120}\b(negative\s+culture|sterile|chronic|months|years|no\s+infection)\b/i,
    divergenceMarker:
      'Separated from acute bacterial UTI by chronic/recurring suprapubic pain or post-void bladder spasm with persistently negative urine cultures and symptom flares after acidic/caffeinated drinks.',
    followUpQuestions: [
      'Have multiple urine tests or cultures come back negative for bacteria despite ongoing bladder urgency or pain?',
      'Does pelvic/bladder pressure build as your bladder fills or ache sharply right after finishing urination?',
    ],
    recommendedTests: [
      'Urinalysis and sterile urine culture (to confirm absence of infection)',
      'Bladder diary & urology evaluation (rule out stones/other bladder pathology)',
    ],
    category: 'Urology / Chronic Pelvic Pain',
    allowedRegions: ['torso'],
    primaryLocations: ['pelvic_bladder', 'lower_belly'],
    characteristicKeywords: [
      'pain after urinating', 'post-void', 'bladder pain', 'negative culture', 'interstitial cystitis',
      'coffee trigger', 'acidic food', 'bladder pressure', 'chronic frequency',
    ],
    symptomSignatures: [
      'Sharp ache, spasm, or burning AFTER finishing urination',
    ],
    requiredAnyKeywords: ['after urinating', 'post-void', 'bladder', 'interstitial cystitis'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A chronic, non-infectious bladder wall condition characterized by suprapubic bladder pressure, post-void pain/spasm, and persistent frequency/urgency despite negative bacterial urine cultures.',
    supportingCriteria: [
      'Pain after urination or bladder-filling pressure with chronic course and sterile urine',
    ],
    ruleOutExplanation:
      'Clinical Differential to Investigate / Discuss with a Physician: Chronic bladder urgency with pain after voiding and negative urine cultures distinguishes IC/BPS from acute bacterial UTI.',
    alternativeCondition: 'Recurrent UTI / Prostatitis / Overactive Bladder (ICD-10: N39.0 / N41.1 / N32.81)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 80,
    medicalOutlook:
      'Improves with bladder-trigger dietary adjustments, pelvic floor therapy, and specialized urologic management.',
    selfCareAdvice: [
      'Note whether citrus, caffeine, or spicy drinks trigger flares and discuss sterile urine culture results with a urologist.',
    ],
    reference: {
      title: 'Interstitial Cystitis (Bladder Pain Syndrome)',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/interstitialcystitis.html',
      snippet: 'Interstitial cystitis causes chronic bladder pressure, frequency, and post-void pain without bacterial infection.',
    },
  },
  {
    id: 'nephrolithiasis_kidney_stone',
    name: 'Kidney Stone (Nephrolithiasis / Ureteral Colic)',
    icd10: 'ICD-10: N20.0',
    tier: 'tier_1_common',
    recommendedTests: [
      'Non-contrast low-dose CT scan of abdomen/pelvis (or renal/bladder ultrasound)',
      'Urinalysis checking for microscopic/visible hematuria and serum creatinine',
    ],
    category: 'Urology / Renal',
    allowedRegions: ['torso'],
    primaryLocations: ['sides_flanks', 'pelvic_bladder', 'abdomen'],
    characteristicKeywords: [
      'flank', 'kidney', 'stone', 'radiating to groin', 'radiating to back', 'wave-like',
      'blood in urine', 'hematuria', 'pink urine', 'red urine', 'pain after urinating', 'restless',
    ],
    symptomSignatures: [
      'Dull or wave-like ache on one side of the waist or mid-back (kidney area)',
      'Visible pink, red, or brownish blood in urine (hematuria)',
      'Sharp ache, spasm, or burning AFTER finishing urination',
    ],
    requiredAnyKeywords: ['flank', 'kidney', 'stone', 'blood in urine', 'hematuria', 'groin', 'radiating'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A mineral deposit migrating from the kidney down the ureter, classically producing severe wave-like one-sided flank/back pain radiating toward the lower abdomen, groin, or tip of the penis, accompanied by pink/red blood in urine and nausea.',
    supportingCriteria: [
      'Unilateral flank/back pain radiating down toward groin/pelvis',
      'Visible or microscopic blood in urine (hematuria) without primary high fever',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from simple muscular lumbar strain by wave-like colic radiating toward the groin and blood in urine; differentiated from GI bleeding by blood in urine rather than stool.',
    alternativeCondition: 'Pyelonephritis / Musculoskeletal Flank Strain (ICD-10: N10 / M54.5)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Small stones (<5 mm) frequently pass spontaneously with hydration and medical expulsive therapy; obstructing stones with fever need urgent urologic drainage.',
    selfCareAdvice: [
      'Seek urgent medical care if stone pain is accompanied by fever/chills, uncontrollable vomiting, or inability to pass urine.',
    ],
    reference: {
      title: 'Kidney Stones Clinical Summary',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/kidneystones.html',
      snippet: 'Kidney stones cause sharp flank-to-groin wave pain, blood in urine, nausea, and post-void discomfort as the stone reaches the bladder.',
    },
  },
  // ==========================================
  // EXPANDED FULL-BODY INFECTIOUS, CARDIAC, PULMONARY, GI, NEURO, OCULAR, MSK & ENDOCRINE COVERAGE
  // ==========================================
  {
    id: 'influenza_viral',
    name: 'Influenza (Seasonal Flu Viral Infection)',
    icd10: 'ICD-10: J10.1',
    tier: 'tier_1_common',
    anatomicalSite: 'Systemic upper & lower respiratory tract',
    followUpQuestions: [
      'Did your fever, chills, and severe body aches start abruptly over a few hours alongside cough or sore throat?',
      'Have you had close contact with anyone with flu-like illness or recent travel?',
    ],
    recommendedTests: [
      'Rapid influenza A/B molecular antigen or multiplex respiratory PCR swab',
      'Pulse oximetry and lung auscultation if shortness of breath develops',
    ],
    category: 'Infectious Disease / Respiratory',
    allowedRegions: ['whole_body', 'head', 'torso', 'lower_body'],
    primaryLocations: ['widespread_bone_fatigue', 'lungs_breathing', 'mouth_throat', 'forehead_temples'],
    characteristicKeywords: [
      'influenza', 'flu', 'fever', 'chills', 'body aches', 'muscle aches', 'cough',
      'sore throat', 'headache', 'fatigue', 'runny nose', 'nasal congestion',
    ],
    symptomSignatures: [
      'Acute fever with sudden body aches, chills, dry cough, and sore throat',
      'Sudden onset high fever, profound fatigue, headache, and respiratory symptoms',
    ],
    requiredAnyKeywords: ['fever', 'chills', 'cough', 'influenza', 'flu', 'body aches'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'An acute viral respiratory infection marked by abrupt onset of fever, chills, generalized muscle aches, headache, fatigue, and prominent cough or sore throat.',
    supportingCriteria: [
      'Abrupt fever and chills accompanied by cough or sore throat',
      'Prominent myalgia, headache, and malaise',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Dengue Fever by prominent upper/lower respiratory cough and sore throat rather than macular rash or retro-orbital pain without cough; differentiated from bacterial pneumonia by absence of focal chest crackles or rusty sputum.',
    alternativeCondition: 'COVID-19 / Dengue Fever / Community-Acquired Pneumonia',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Usually improves over 5 to 7 days with rest and fluids; early antiviral therapy benefits high-risk patients within 48 hours.',
    selfCareAdvice: [
      'Rest, stay well hydrated, and monitor temperature and breathing.',
      'Seek urgent medical care if shortness of breath, chest pain, or confusion develops.',
    ],
    reference: {
      title: 'Influenza (Flu) Clinical Signs & Symptoms',
      source: 'WHO/CDC',
      journalOrOrg: 'Centers for Disease Control and Prevention (CDC)',
      url: 'https://www.cdc.gov/flu/signs-symptoms/index.html',
      snippet: 'Influenza typically presents abruptly with fever, cough, sore throat, body aches, headache, and fatigue.',
    },
  },
  {
    id: 'covid19_respiratory',
    name: 'COVID-19 (SARS-CoV-2 Viral Infection)',
    icd10: 'ICD-10: U07.1',
    tier: 'tier_1_common',
    anatomicalSite: 'Respiratory tract & systemic',
    followUpQuestions: [
      'Have you noticed sudden loss of taste or smell (anosmia/ageusia)?',
      'Are you experiencing shortness of breath or a drop in oxygen levels?',
    ],
    recommendedTests: [
      'SARS-CoV-2 rapid antigen or RT-PCR nasal swab',
      'Pulse oximetry to verify resting and exertional oxygen saturation',
    ],
    category: 'Infectious Disease / Respiratory',
    allowedRegions: ['whole_body', 'head', 'torso'],
    primaryLocations: ['lungs_breathing', 'nose_sinuses', 'mouth_throat', 'widespread_bone_fatigue'],
    characteristicKeywords: [
      'covid', 'loss of taste', 'loss of smell', 'anosmia', 'ageusia', 'dry cough',
      'fever', 'fatigue', 'shortness of breath', 'sore throat', 'body aches',
    ],
    symptomSignatures: [
      'Fever, dry cough, fatigue, and new loss of taste or smell',
      'Respiratory infection with altered taste/smell',
    ],
    requiredAnyKeywords: ['loss of taste', 'loss of smell', 'anosmia', 'ageusia', 'covid', 'sars-cov-2'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A viral respiratory illness caused by SARS-CoV-2, classically featuring fever, dry cough, fatigue, and distinctively new loss of taste or smell.',
    supportingCriteria: [
      'New-onset loss of taste or smell (high diagnostic specificity)',
      'Fever, dry cough, sore throat, or exertional shortness of breath',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Influenza and common cold by sudden loss of taste/smell without severe nasal obstruction.',
    alternativeCondition: 'Influenza (ICD-10: J10.1)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Most mild-to-moderate cases resolve over 1 to 2 weeks; monitor closely for worsening shortness of breath.',
    selfCareAdvice: [
      'Isolate while testing positive, hydrate well, and monitor breathing.',
    ],
    reference: {
      title: 'COVID-19 Symptoms & Clinical Evaluation',
      source: 'WHO/CDC',
      journalOrOrg: 'Centers for Disease Control and Prevention (CDC)',
      url: 'https://www.cdc.gov/covid/signs-symptoms/index.html',
      snippet: 'COVID-19 causes fever, cough, fatigue, shortness of breath, and characteristic new loss of taste or smell.',
    },
  },
  {
    id: 'malaria_plasmodium',
    name: 'Malaria (Plasmodium Febrile Infection)',
    icd10: 'ICD-10: B54',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(cyclic(?:al)?\s+(?:high\s+)?fever|every\s+(?:48|72)\s+hours|periodic\s+fever|malaria)\b/i,
    divergenceMarker: 'Cyclical paroxysmal fever spikes with violent shaking rigors and drenching sweats following mosquito/tropical exposure.',
    anatomicalSite: 'Systemic erythrocytes, liver & spleen',
    followUpQuestions: [
      'Do your fevers come in recurring cycles of intense shaking chills followed by high fever and drenching sweats?',
      'Have you traveled to or lived in a malaria-endemic region within the past year?',
    ],
    recommendedTests: [
      'STAT thick and thin peripheral blood smears (Giemsa stain) and Malaria rapid diagnostic test (RDT)',
      'Complete blood count (CBC), liver enzymes, bilirubin, and blood glucose',
    ],
    category: 'Infectious Disease / Tropical Medicine',
    allowedRegions: ['whole_body', 'head', 'torso'],
    primaryLocations: ['widespread_bone_fatigue', 'blood_circulation', 'lymph_nodes_spleen'],
    characteristicKeywords: [
      'malaria', 'cyclic fever', 'periodic fever', 'rigors', 'shaking chills', 'drenching sweats',
      'mosquito', 'tropical', 'africa', 'endemic', 'jaundice', 'spleen', 'splenomegaly',
    ],
    symptomSignatures: [
      'Cyclical high fever spikes with severe shaking chills (rigors) and drenching sweats',
    ],
    requiredAnyKeywords: ['malaria', 'cyclic', 'periodic fever', 'rigors', 'shaking chills'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A mosquito-borne parasitic blood infection characterized by periodic high fever paroxysms—intense cold shaking chills (rigors) followed by spiking fever and drenching sweats—often with headache, anemia, or mild jaundice.',
    supportingCriteria: [
      'Cyclical fever paroxysms with shaking rigors and diaphoresis',
      'Epidemiological mosquito or tropical/endemic travel exposure',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Dengue Fever by cyclical periodic rigor-fever-sweat paroxysms rather than continuous saddleback fever with prominent petechial/macular rash and severe retro-orbital pain.',
    alternativeCondition: 'Dengue Fever / Typhoid Fever (ICD-10: A90 / A01.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'A medical priority requiring immediate blood smear testing and targeted antimalarial therapy.',
    selfCareAdvice: [
      'Seek urgent medical testing immediately—do not delay blood smear evaluation.',
    ],
    reference: {
      title: 'Malaria Clinical Presentation & Diagnosis',
      source: 'WHO/CDC',
      journalOrOrg: 'Centers for Disease Control and Prevention (CDC)',
      url: 'https://www.cdc.gov/malaria/about/index.html',
      snippet: 'Malaria causes periodic fever paroxysms with shaking chills, sweats, headache, anemia, and requires prompt blood smear diagnosis.',
    },
  },
  {
    id: 'typhoid_enteric_fever',
    name: 'Typhoid / Enteric Fever (Salmonella Typhi)',
    icd10: 'ICD-10: A01.0',
    tier: 'tier_2_rare',
    anatomicalSite: 'Systemic GI & reticuloendothelial system',
    followUpQuestions: [
      'Has your fever climbed steadily day after day alongside abdominal tenderness, headache, and constipation or diarrhea?',
      'Have you had recent travel or exposure to untreated water or street food?',
    ],
    recommendedTests: [
      'Blood cultures (gold standard early in course) and stool/urine cultures',
      'Complete blood count (CBC) and comprehensive metabolic panel (CMP)',
    ],
    category: 'Infectious Disease / Enteric',
    allowedRegions: ['whole_body', 'torso', 'head'],
    primaryLocations: ['abdomen', 'widespread_bone_fatigue'],
    characteristicKeywords: [
      'typhoid', 'step-ladder', 'prolonged fever', 'rose spots', 'contaminated water',
      'abdominal pain', 'headache', 'constipation', 'diarrhea', 'travel',
    ],
    symptomSignatures: [
      'Stepwise rising prolonged fever with abdominal pain, headache, and bowel changes',
    ],
    requiredAnyKeywords: ['typhoid', 'step-ladder', 'rose spots', 'enteric fever', 'contaminated water'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A systemic bacterial infection acquired from contaminated food or water, causing progressively rising prolonged fever, dull headache, abdominal discomfort, weakness, and occasional faint salmon-colored spots on the trunk.',
    supportingCriteria: [
      'Progressive prolonged fever with abdominal tenderness and headache',
      'Epidemiologic travel or contaminated food/water exposure',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from viral gastroenteritis by multi-day rising systemic fever and sustained bacteremia; requires blood cultures rather than empiric self-treatment.',
    alternativeCondition: 'Acute Gastroenteritis / Malaria (ICD-10: A09 / B54)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 85,
    medicalOutlook:
      'Responds effectively to culture-guided antibiotics when diagnosed promptly.',
    selfCareAdvice: [
      'Seek medical evaluation for blood cultures and maintain oral hydration.',
    ],
    reference: {
      title: 'Typhoid Fever Clinical Overview',
      source: 'WHO/CDC',
      journalOrOrg: 'Centers for Disease Control and Prevention (CDC)',
      url: 'https://www.cdc.gov/typhoid-fever/about/index.html',
      snippet: 'Typhoid fever presents with sustained progressively rising fever, weakness, stomach pain, headache, and loss of appetite.',
    },
  },
  {
    id: 'chikungunya_arbovirus',
    name: 'Chikungunya Viral Arthritis',
    icd10: 'ICD-10: A92.0',
    tier: 'tier_2_rare',
    anatomicalSite: 'Systemic peripheral joints & skin',
    followUpQuestions: [
      'Is your joint pain severe, symmetrical, and concentrated in the hands, wrists, ankles, or feet making movement difficult?',
      'Have you been in an area with Aedes mosquitoes recently?',
    ],
    recommendedTests: [
      'Chikungunya RT-PCR (first 5-7 days) and IgM ELISA serology alongside Dengue rule-out',
      'CBC to check platelet and white-cell counts',
    ],
    category: 'Infectious Disease / Arbovirus',
    allowedRegions: ['whole_body', 'torso', 'lower_body', 'head'],
    primaryLocations: ['widespread_bone_fatigue', 'hands_palms', 'wrist', 'ankle_foot'],
    characteristicKeywords: [
      'chikungunya', 'debilitating joint', 'severe joint pain', 'symmetric joint', 'swollen joints',
      'fever', 'rash', 'mosquito', 'wrist', 'ankle', 'knuckles',
    ],
    symptomSignatures: [
      'High fever with severe debilitating symmetric joint pain in hands, wrists, or ankles',
    ],
    requiredAnyKeywords: ['chikungunya', 'debilitating joint', 'severe joint pain', 'symmetric joint'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A mosquito-borne alphavirus infection causing sudden high fever and intense, often symmetric swelling and pain in small and large joints (hands, wrists, ankles), frequently accompanied by rash.',
    supportingCriteria: [
      'Acute fever paired with disproportionate symmetric polyarthralgia/arthritis',
      'Mosquito exposure or endemic region context',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from Dengue Fever by far more severe, persistent symmetric distal joint arthritis (wrists/ankles/hands) as the dominant complaint, whereas Dengue shows prominent retro-orbital pain and stronger hemorrhagic/platelet risk.',
    alternativeCondition: 'Dengue Fever / Rheumatoid Arthritis (ICD-10: A90 / M06.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 85,
    medicalOutlook:
      'Acute fever subsides in days, though joint stiffness can persist for weeks to months.',
    selfCareAdvice: [
      'Consult a clinician to distinguish Chikungunya from Dengue before using anti-inflammatory drugs.',
    ],
    reference: {
      title: 'Chikungunya Virus Clinical Evaluation',
      source: 'WHO/CDC',
      journalOrOrg: 'World Health Organization (WHO)',
      url: 'https://www.who.int/news-room/fact-sheets/detail/chikungunya',
      snippet: 'Chikungunya causes abrupt fever and severe, often debilitating joint pain in wrists, hands, and ankles.',
    },
  },
  {
    id: 'bacterial_meningitis_screen',
    name: 'Meningitis (Urgent Central Nervous System Infection Screen)',
    icd10: 'ICD-10: G03.9',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(meningitis|stiff\s+neck.*fever|fever.*stiff\s+neck|nuchal\s+rigidity|petechial\s+rash.*fever)\b/i,
    divergenceMarker: 'Classic triad/cluster of fever, severe headache, and true neck stiffness (inability to flex chin to chest) with photophobia or confusion.',
    anatomicalSite: 'Meninges (brain & spinal cord coverings)',
    followUpQuestions: [
      'Are you unable to touch your chin to your chest due to severe neck stiffness alongside fever or confusion?',
      'Have you noticed a new pinpoint dark-purple rash that does not fade when pressed with a clear glass?',
    ],
    recommendedTests: [
      'IMMEDIATE Emergency Room evaluation: Blood cultures, urgent head CT if focal signs, and diagnostic lumbar puncture (CSF analysis)',
      'CBC, CMP, coagulation panel, and lactate',
    ],
    category: 'Neurology / Emergency Infectious Disease',
    allowedRegions: ['head', 'whole_body'],
    primaryLocations: ['forehead_temples', 'neck_cervical', 'occiput_scalp'],
    characteristicKeywords: [
      'meningitis', 'stiff neck', 'nuchal rigidity', 'chin to chest', 'fever', 'severe headache',
      'photophobia', 'confusion', 'lethargy', 'petechiae', 'vomiting',
    ],
    symptomSignatures: [
      'Severe headache with high fever, stiff neck, and light sensitivity',
    ],
    requiredAnyKeywords: ['meningitis', 'stiff neck', 'nuchal rigidity', 'chin to chest'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Inflammation or infection of the protective membranes surrounding the brain and spinal cord, classically causing fever, severe headache, true neck stiffness (resistance to flexing neck forward), light sensitivity, and sometimes confusion or non-blanching spots.',
    supportingCriteria: [
      'Fever + severe headache + neck stiffness / photophobia',
      'Rapid progression requiring immediate emergency assessment',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from benign tension headache or migraine by concomitant systemic fever and true neck flexion rigidity; urgent hospital assessment cannot be delayed.',
    alternativeCondition: 'Subarachnoid Hemorrhage / Migraine (ICD-10: I60.9 / G43.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Requires immediate emergency care and IV antimicrobial therapy; early treatment dramatically improves outcomes.',
    selfCareAdvice: [
      'Seek emergency medical care immediately—do not wait at home if fever, severe headache, neck stiffness, or confusion coexist.',
    ],
    reference: {
      title: 'Meningitis Clinical Signs & Emergency Care',
      source: 'WHO/CDC',
      journalOrOrg: 'Centers for Disease Control and Prevention (CDC)',
      url: 'https://www.cdc.gov/meningitis/about/index.html',
      snippet: 'Meningitis causes sudden fever, headache, stiff neck, nausea, vomiting, photophobia, and altered mental status.',
    },
  },
  {
    id: 'pneumonia_bacterial_viral',
    name: 'Community-Acquired Pneumonia (Lung Infection)',
    icd10: 'ICD-10: J18.9',
    tier: 'tier_1_common',
    anatomicalSite: 'Pulmonary parenchyma / alveoli',
    followUpQuestions: [
      'Are you coughing up thick yellow, green, or rust-colored sputum with fever or sharp pain when taking a deep breath?',
      'Do you feel short of breath walking across a room or climbing stairs?',
    ],
    recommendedTests: [
      'Chest X-ray (PA and lateral views) and pulse oximetry',
      'CBC, blood/sputum cultures if moderate-to-severe, and respiratory viral testing',
    ],
    category: 'Pulmonology / Infectious Disease',
    allowedRegions: ['torso', 'whole_body'],
    primaryLocations: ['lungs_breathing', 'ribs_breast', 'upper_back_shoulders'],
    characteristicKeywords: [
      'pneumonia', 'productive cough', 'yellow phlegm', 'green phlegm', 'rusty sputum',
      'fever', 'chills', 'shortness of breath', 'pleuritic', 'deep breath', 'crackles',
    ],
    symptomSignatures: [
      'Fever, chills, productive cough with discolored phlegm, and shortness of breath',
      'Sharp chest pain when taking a deep breath with cough and fever',
    ],
    requiredAnyKeywords: ['pneumonia', 'phlegm', 'sputum', 'pleuritic', 'fever', 'shortness of breath'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'An infection of the lung air sacs causing fever, chills, cough (often producing yellow, green, or rust-colored mucus), shortness of breath, and sharp chest pain that worsens with deep inhalation.',
    supportingCriteria: [
      'Fever and chills combined with productive cough and dyspnea',
      'Pleuritic chest discomfort worsening on inspiration',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Acute Bronchitis by prominent fever, shortness of breath, and pleuritic pain suggesting alveolar lung involvement rather than isolated airway irritation.',
    alternativeCondition: 'Acute Bronchitis / Pulmonary Embolism (ICD-10: J20.9 / I26.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Prompt diagnosis via chest X-ray allows targeted antibiotic or supportive therapy with full recovery in most patients.',
    selfCareAdvice: [
      'Seek prompt clinician evaluation for lung exam, oxygen check, and chest X-ray.',
    ],
    reference: {
      title: 'Pneumonia Diagnosis & Clinical Care',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/pneumonia.html',
      snippet: 'Pneumonia causes cough with phlegm, fever, chills, sharp chest pain when breathing deeply, and shortness of breath.',
    },
  },
  {
    id: 'pyelonephritis_kidney_infection',
    name: 'Acute Pyelonephritis (Upper Urinary / Kidney Infection)',
    icd10: 'ICD-10: N10',
    tier: 'tier_1_common',
    anatomicalSite: 'Renal pelvis and kidney parenchyma',
    followUpQuestions: [
      'Do you have high fever, shaking chills, or nausea/vomiting along with your flank/back pain and painful urination?',
      'Is the back pain tender right beneath your lower ribs on one side?',
    ],
    recommendedTests: [
      'Urinalysis, urine culture & sensitivity, and blood cultures if febrile',
      'CBC, serum creatinine/CMP, and renal ultrasound if obstruction/stone is suspected',
    ],
    category: 'Nephrology / Infectious Disease',
    allowedRegions: ['torso'],
    primaryLocations: ['sides_flanks', 'lower_back_lumbar', 'pelvic_bladder'],
    characteristicKeywords: [
      'pyelonephritis', 'kidney infection', 'flank pain', 'high fever', 'chills',
      'nausea', 'vomiting', 'painful urination', 'burning urination', 'costovertebral',
    ],
    symptomSignatures: [
      'High fever, chills, and one-sided flank/kidney-area pain with urinary burning',
    ],
    requiredAnyKeywords: ['pyelonephritis', 'kidney infection', 'flank', 'costovertebral', 'chills'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A bacterial infection that has ascended from the bladder into one or both kidneys, causing high fever, chills, nausea/vomiting, and deep tenderness in the flank or mid-back alongside urinary symptoms.',
    supportingCriteria: [
      'Fever and chills combined with unilateral flank/renal angle pain',
      'Concomitant dysuria, urgency, or urinary frequency',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from simple lower bladder Cystitis (UTI) by systemic high fever, chills, nausea, and upper flank pain; differentiated from an uncomplicated Kidney Stone by prominent fever/chills.',
    alternativeCondition: 'Kidney Stone / Acute Cystitis (ICD-10: N20.0 / N30.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Requires prompt culture-guided antibiotics; urgent evaluation is vital if unable to keep fluids down.',
    selfCareAdvice: [
      'Seek prompt same-day medical evaluation for urinalysis and targeted antibiotic therapy.',
    ],
    reference: {
      title: 'Kidney Infection (Pyelonephritis) Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/kidneyinfections.html',
      snippet: 'Pyelonephritis causes fever, chills, back or flank pain, nausea, and painful frequent urination.',
    },
  },
  {
    id: 'acute_cholecystitis',
    name: 'Acute Cholecystitis (Gallbladder Inflammation / Infection)',
    icd10: 'ICD-10: K81.0',
    tier: 'tier_1_common',
    anatomicalSite: 'Gallbladder (Right Upper Quadrant)',
    followUpQuestions: [
      'Has the right upper abdominal pain lasted steadily beyond 6 hours and come with fever or sharp pain when pressing under the right ribs during a deep breath?',
    ],
    recommendedTests: [
      'Right Upper Quadrant (RUQ) abdominal ultrasound (assessing wall thickening, stones, sonographic Murphy sign)',
      'CBC, comprehensive metabolic panel (AST/ALT, bilirubin, alkaline phosphatase), and lipase',
    ],
    category: 'Hepatobiliary / Acute Surgery',
    allowedRegions: ['torso'],
    primaryLocations: ['abdomen', 'belly_stomach', 'sides_flanks'],
    characteristicKeywords: [
      'cholecystitis', 'right upper', 'ruq', 'upper right', 'fever', 'murphy',
      'gallbladder', 'fatty', 'greasy', 'right shoulder', 'nausea', 'vomiting', 'constant',
    ],
    symptomSignatures: [
      'Persistent right upper abdominal pain with fever, nausea, and tenderness under right ribs',
    ],
    requiredAnyKeywords: ['cholecystitis', 'right upper', 'ruq', 'upper right', 'murphy', 'gallbladder'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Acute inflammation of the gallbladder wall—most often triggered by a stone blocking the cystic duct—producing steady right upper quadrant abdominal pain lasting >6 hours, tenderness under the right ribcage, fever, and nausea.',
    supportingCriteria: [
      'Persistent right upper quadrant tenderness lasting more than 6 hours',
      'Systemic fever or elevated white blood cell signs separating it from simple biliary colic',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from uncomplicated Biliary Colic by sustained pain (>6 hours), systemic fever, and focal peritoneal tenderness under the right costal margin.',
    alternativeCondition: 'Biliary Colic / Acute Hepatitis (ICD-10: K80.2 / B19.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Requires prompt hospital/surgical evaluation for IV fluids, antibiotics, and definitive gallbladder care.',
    selfCareAdvice: [
      'Seek urgent medical care if RUQ pain is continuous and accompanied by fever or yellowing eyes.',
    ],
    reference: {
      title: 'Acute Cholecystitis Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/ency/article/000264.htm',
      snippet: 'Acute cholecystitis produces steady severe right upper abdominal pain, tenderness, fever, nausea, and pain radiating to the right shoulder.',
    },
  },
  {
    id: 'acute_viral_hepatitis',
    name: 'Acute Viral / Inflammatory Hepatitis',
    icd10: 'ICD-10: B19.9',
    tier: 'tier_1_common',
    anatomicalSite: 'Liver (Right Upper Quadrant)',
    followUpQuestions: [
      'Have you noticed yellowing of the whites of your eyes or skin (jaundice), dark tea-colored urine, or pale clay-colored stools?',
    ],
    recommendedTests: [
      'Liver function panel (AST, ALT, bilirubin, alkaline phosphatase, INR)',
      'Viral hepatitis serology panel (Hepatitis A IgM, Hepatitis B surface antigen/core IgM, Hepatitis C antibody) and RUQ ultrasound',
    ],
    category: 'Hepatology / Gastroenterology',
    allowedRegions: ['torso', 'whole_body'],
    primaryLocations: ['abdomen', 'belly_stomach', 'systemic_skin_jaundice_itching'],
    characteristicKeywords: [
      'hepatitis', 'jaundice', 'yellow eyes', 'yellow skin', 'dark urine', 'pale stool',
      'clay stool', 'right upper', 'ruq', 'liver', 'loss of appetite', 'nausea', 'fatigue',
    ],
    symptomSignatures: [
      'Right upper abdominal discomfort with yellow eyes/skin (jaundice), dark urine, and fatigue',
    ],
    requiredAnyKeywords: ['hepatitis', 'jaundice', 'yellow eyes', 'yellow skin', 'pale stool', 'clay stool'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Inflammation of the liver parenchyma causing dull right upper quadrant ache, profound fatigue, loss of appetite, nausea, yellowing of the eyes/skin (jaundice), dark urine, and pale stools.',
    supportingCriteria: [
      'Jaundice (scleral icterus) and dark bilirubin-tinted urine',
      'RUQ liver discomfort with anorexia, malaise, or pale stools',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Biliary Colic by diffuse hepatitic prodrome (fatigue, anorexia, dark urine, jaundice) rather than sharp colicky cramps triggered specifically after greasy meals.',
    alternativeCondition: 'Acute Cholecystitis / Biliary Obstruction (ICD-10: K81.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Prompt liver enzyme and viral panel testing clarifies the cause and guides supportive or antiviral management.',
    selfCareAdvice: [
      'Avoid alcohol and acetaminophen completely until liver enzymes are evaluated by a doctor.',
    ],
    reference: {
      title: 'Viral Hepatitis Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/hepatitis.html',
      snippet: 'Hepatitis causes liver inflammation with fatigue, nausea, right upper abdominal discomfort, dark urine, and jaundice.',
    },
  },
  {
    id: 'peptic_ulcer_disease',
    name: 'Peptic Ulcer Disease (Gastric / Duodenal Ulcer)',
    icd10: 'ICD-10: K27.9',
    tier: 'tier_1_common',
    anatomicalSite: 'Stomach & proximal duodenum (Epigastric region)',
    followUpQuestions: [
      'Does the burning epigastric pain wake you up at night or occur on an empty stomach and ease temporarily after eating or antacids?',
      'Do you regularly take ibuprofen, naproxen, or aspirin, or have you noticed dark black tarry stools?',
    ],
    recommendedTests: [
      'H. pylori stool antigen or urea breath test',
      'Upper GI endoscopy (EGD) especially if over age 55 or with anemia, weight loss, or dark stools',
    ],
    category: 'Gastroenterology',
    allowedRegions: ['torso'],
    primaryLocations: ['belly_stomach', 'abdomen'],
    characteristicKeywords: [
      'ulcer', 'peptic', 'epigastric', 'gnawing', 'empty stomach', 'wakes at night',
      'relieved by food', 'antacid', 'nsaid', 'ibuprofen', 'naproxen', 'black stool', 'tarry',
    ],
    symptomSignatures: [
      'Gnawing upper-middle stomach pain hours after meals or waking at night relieved by food/antacids',
    ],
    requiredAnyKeywords: ['ulcer', 'peptic', 'gnawing', 'empty stomach', 'relieved by food', 'wakes at night', 'tarry'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A break in the lining of the stomach or upper small intestine causing gnawing or burning epigastric pain—often worse on an empty stomach or at night and temporarily eased by food or antacids—frequently linked to NSAIDs or H. pylori.',
    supportingCriteria: [
      'Gnawing epigastric pain linked to fasting/meals or nocturnal awakening',
      'NSAID exposure or H. pylori risk profile',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from simple GERD by focal gnawing epigastric pain tied to fasting/food relief rather than retrosternal acid rising upward.',
    alternativeCondition: 'Gastritis / GERD (ICD-10: K29.7 / K21.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Heals reliably with acid suppression and H. pylori eradication or stopping NSAIDs.',
    selfCareAdvice: [
      'Avoid NSAIDs (ibuprofen/naproxen), alcohol, and smoking; seek immediate care if black tarry stools or vomiting blood occurs.',
    ],
    reference: {
      title: 'Peptic Ulcer Disease Clinical Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDDK / NIH',
      url: 'https://medlineplus.gov/pepticulcer.html',
      snippet: 'Peptic ulcers cause burning or gnawing upper stomach pain between meals or at night, often linked to H. pylori or NSAIDs.',
    },
  },
  {
    id: 'ibd_crohns_colitis',
    name: 'Inflammatory Bowel Disease (Crohn’s Disease / Ulcerative Colitis)',
    icd10: 'ICD-10: K50.9',
    tier: 'tier_2_rare',
    anatomicalSite: 'Small & large intestinal mucosa',
    followUpQuestions: [
      'Have you had chronic diarrhea with blood or mucus, nocturnal bowel movements waking you from sleep, mouth ulcers, or unexplained weight loss?',
    ],
    recommendedTests: [
      'Fecal calprotectin, stool infectious PCR/ova & parasites, CBC, CRP/ESR, and iron/ferritin',
      'Ileocolonoscopy with biopsies and/or MR enterography',
    ],
    category: 'Gastroenterology / Autoimmune',
    allowedRegions: ['torso', 'whole_body'],
    primaryLocations: ['lower_belly', 'abdomen'],
    characteristicKeywords: [
      'crohn', 'ulcerative colitis', 'inflammatory bowel', 'bloody diarrhea', 'blood in stool',
      'nocturnal diarrhea', 'urgency', 'weight loss', 'mouth ulcers', 'mucus', 'chronic diarrhea',
    ],
    symptomSignatures: [
      'Chronic bloody or urgent diarrhea with abdominal cramping and unintentional weight loss',
    ],
    requiredAnyKeywords: ['crohn', 'ulcerative colitis', 'inflammatory bowel', 'bloody diarrhea', 'nocturnal diarrhea'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Chronic immune-mediated inflammation of the digestive tract causing recurring abdominal cramping, persistent or nocturnal diarrhea (often with blood or mucus), bowel urgency, fatigue, and weight loss.',
    supportingCriteria: [
      'Inflammatory warning features (rectal blood, nocturnal stools, weight loss, elevated inflammatory markers)',
      'Chronic recurring intestinal course',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Strictly separated from functional IBS by inflammatory red flags (bloody stools, nocturnal awakening to pass stool, weight loss, or systemic joint/mouth symptoms).',
    alternativeCondition: 'Irritable Bowel Syndrome (IBS) / Celiac Disease (ICD-10: K58.9 / K90.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Modern targeted biologic and immunomodulator therapies effectively control mucosal inflammation.',
    selfCareAdvice: [
      'Arrange gastroenterology evaluation for fecal calprotectin and endoscopic assessment.',
    ],
    reference: {
      title: 'Inflammatory Bowel Disease (Crohn’s & Ulcerative Colitis)',
      source: 'MedlinePlus',
      journalOrOrg: 'National Institutes of Health (NIH)',
      url: 'https://medlineplus.gov/crohnsdisease.html',
      snippet: 'IBD causes chronic intestinal inflammation with abdominal cramps, persistent or bloody diarrhea, fatigue, and weight loss.',
    },
  },
  {
    id: 'acute_pericarditis',
    name: 'Acute Pericarditis (Pericardial Sac Inflammation)',
    icd10: 'ICD-10: I30.9',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(chest\s+pain.*(?:lean(?:ing)?\s+forward|sit(?:ting)?\s+up)|(?:lean(?:ing)?\s+forward|sit(?:ting)?\s+up).*chest\s+pain|pericarditis)\b/i,
    divergenceMarker: 'Sharp pleuritic central chest pain that distinctively WORSENS when lying flat/taking a deep breath and IMPROVES when sitting up and leaning forward.',
    anatomicalSite: 'Pericardium (heart sac)',
    followUpQuestions: [
      'Does the sharp chest pain feel worse when lying flat or inhaling deeply, and distinctly better when sitting upright and leaning forward?',
      'Did you have a viral cold or respiratory illness in the last 1 to 3 weeks?',
    ],
    recommendedTests: [
      '12-lead ECG (assessing diffuse concave ST elevations / PR depressions)',
      'Transthoracic echocardiogram (checking pericardial effusion), hs-Troponin, and CRP/ESR',
    ],
    category: 'Cardiology',
    allowedRegions: ['torso'],
    primaryLocations: ['heart_chest', 'lungs_breathing'],
    characteristicKeywords: [
      'pericarditis', 'leaning forward', 'sitting up', 'worse lying flat', 'sharp chest pain',
      'deep breath', 'pleuritic', 'viral', 'trapezius',
    ],
    symptomSignatures: [
      'Sharp chest pain worse lying flat and relieved by sitting up and leaning forward',
    ],
    requiredAnyKeywords: ['pericarditis', 'leaning forward', 'sitting up', 'worse lying flat'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Inflammation of the thin protective sac surrounding the heart, producing sharp central or left-sided chest pain that worsens with deep breaths or lying flat and characteristically eases when sitting up and leaning forward.',
    supportingCriteria: [
      'Classic positional pattern: worse supine, relieved leaning forward',
      'Sharp pleuritic chest pain often following a viral illness',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Acute Coronary Syndrome and GERD by sharp pleuritic pain relieved specifically by leaning forward (though ECG and troponin are always required to rule out myocardial ischemia).',
    alternativeCondition: 'Acute Coronary Syndrome / Costochondritis (ICD-10: I24.9 / M94.0)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Most viral/idiopathic cases respond well to physician-guided anti-inflammatory therapy and colchicine.',
    selfCareAdvice: [
      'Seek prompt urgent medical evaluation for ECG and troponin testing before assuming any benign cause.',
    ],
    reference: {
      title: 'Pericarditis Clinical Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/pericardialdisorders.html',
      snippet: 'Pericarditis causes sharp chest pain that intensifies when lying flat or inhaling and eases when sitting forward.',
    },
  },
  {
    id: 'atrial_fibrillation_svt',
    name: 'Atrial Fibrillation / Supraventricular Tachycardia (Cardiac Arrhythmia)',
    icd10: 'ICD-10: I48.9',
    tier: 'tier_1_common',
    anatomicalSite: 'Cardiac conduction system',
    followUpQuestions: [
      'Does your pulse feel chaotically irregular or suddenly jump above 130–160 bpm like a sudden switch flipping?',
    ],
    recommendedTests: [
      '12-lead ECG and ambulatory Holter or patch rhythm monitor',
      'TSH (thyroid screen), serum electrolytes (K/Mg), CBC, and echocardiogram',
    ],
    category: 'Cardiology / Electrophysiology',
    allowedRegions: ['torso'],
    primaryLocations: ['heart_chest'],
    characteristicKeywords: [
      'atrial fibrillation', 'afib', 'svt', 'irregular heartbeat', 'chaotic pulse',
      'racing heart', 'palpitations', 'pounding heart', 'dizziness', 'shortness of breath',
    ],
    symptomSignatures: [
      'Irregular rapid heartbeat, flip-flopping chest sensations, dizziness, or breathlessness',
    ],
    requiredAnyKeywords: ['atrial fibrillation', 'afib', 'svt', 'irregular heartbeat', 'chaotic pulse', 'racing heart'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'A cardiac rhythm disturbance causing an irregularly irregular heartbeat (atrial fibrillation) or sudden abrupt bursts of very fast heart rate (SVT), often felt as chest fluttering, racing pulse, fatigue, or lightheadedness.',
    supportingCriteria: [
      'Rapid or irregularly irregular palpitations with systemic fatigue or dizziness',
      'Sustained episodes distinct from isolated occasional skipped beats',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from isolated benign PVCs by sustained rapid bursts or chaotic irregular rhythm; thyroid disease and electrolyte shifts should also be checked.',
    alternativeCondition: 'Benign PVCs / Hyperthyroidism (ICD-10: I49.3 / E05.9)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Rate/rhythm control and stroke-risk evaluation allow safe long-term management.',
    selfCareAdvice: [
      'Seek urgent care if rapid pulse occurs with chest pain, fainting, or shortness of breath.',
    ],
    reference: {
      title: 'Atrial Fibrillation Clinical Information',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/atrialfibrillation.html',
      snippet: 'Atrial fibrillation is an irregular heart rhythm causing fluttering palpitations, fatigue, dizziness, and breathlessness.',
    },
  },
  {
    id: 'heart_failure_screen',
    name: 'Heart Failure / Pulmonary Fluid Overload',
    icd10: 'ICD-10: I50.9',
    tier: 'tier_1_common',
    anatomicalSite: 'Heart & systemic circulation',
    followUpQuestions: [
      'Do you need extra pillows to breathe comfortably when lying flat (orthopnea) or wake up gasping for air at night?',
      'Have both ankles, feet, or lower legs become visibly swollen and leave an indent when pressed?',
    ],
    recommendedTests: [
      'Transthoracic echocardiogram (ejection fraction & valve function) and BNP / NT-proBNP',
      'Chest X-ray, ECG, CMP (renal function/electrolytes), and CBC',
    ],
    category: 'Cardiology',
    allowedRegions: ['torso', 'lower_body', 'whole_body'],
    primaryLocations: ['heart_chest', 'lungs_breathing', 'ankle_foot', 'shin_calf'],
    characteristicKeywords: [
      'heart failure', 'orthopnea', 'lying flat', 'extra pillows', 'pitting edema',
      'both ankles swollen', 'swollen ankles', 'leg swelling', 'waking gasping', 'shortness of breath',
    ],
    symptomSignatures: [
      'Shortness of breath worse lying flat with bilateral ankle/leg swelling and fatigue',
    ],
    requiredAnyKeywords: ['heart failure', 'orthopnea', 'extra pillows', 'pitting edema', 'both ankles swollen', 'waking gasping'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'Reduced pumping efficiency or stiffness of the heart muscle leading to fluid backup in the lungs (shortness of breath on exertion or lying flat) and bilateral swelling in the feet, ankles, and lower legs.',
    supportingCriteria: [
      'Orthopnea / paroxysmal nocturnal dyspnea paired with bilateral ankle swelling',
      'Exertional breathlessness and fatigue',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from isolated unilateral DVT by symmetric bilateral leg edema and positional breathing difficulty lying flat.',
    alternativeCondition: 'Asthma / COPD / Deep Vein Thrombosis',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Guideline-directed medical therapy markedly improves symptoms, heart function, and longevity.',
    selfCareAdvice: [
      'Arrange prompt clinician assessment for BNP blood work and echocardiogram.',
    ],
    reference: {
      title: 'Heart Failure Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/heartfailure.html',
      snippet: 'Heart failure causes shortness of breath during activity or lying down, fatigue, and swelling in the ankles, feet, and legs.',
    },
  },
  {
    id: 'pneumothorax_screen',
    name: 'Pneumothorax (Collapsed Lung Emergency Screen)',
    icd10: 'ICD-10: J93.9',
    tier: 'tier_2_rare',
    anatomicalSite: 'Pleural space (unilateral thorax)',
    followUpQuestions: [
      'Did sharp one-sided chest pain and sudden shortness of breath start abruptly on one side of the chest?',
    ],
    recommendedTests: [
      'IMMEDIATE Emergency chest X-ray / bedside lung ultrasound and pulse oximetry',
    ],
    category: 'Pulmonology / Emergency Thoracic',
    allowedRegions: ['torso'],
    primaryLocations: ['lungs_breathing', 'ribs_breast'],
    characteristicKeywords: [
      'pneumothorax', 'collapsed lung', 'sudden one-sided chest pain', 'sharp chest pain',
      'shortness of breath', 'tall thin', 'smoker', 'chest trauma',
    ],
    symptomSignatures: [
      'Sudden sharp one-sided chest pain with acute shortness of breath',
    ],
    requiredAnyKeywords: ['pneumothorax', 'collapsed lung'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Air leaking into the space between the lung and chest wall causing partial or complete collapse of one lung, marked by sudden sharp unilateral chest pain and rapid shortness of breath.',
    supportingCriteria: [
      'Sudden pleuritic unilateral chest pain with acute dyspnea',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Evaluated alongside Pulmonary Embolism and Pericarditis; urgent chest imaging differentiates collapsed lung immediately.',
    alternativeCondition: 'Acute Pulmonary Embolism / Pericarditis',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Prompt emergency imaging guides observation vs rapid pleural decompression.',
    selfCareAdvice: [
      'Seek emergency medical care immediately.',
    ],
    reference: {
      title: 'Collapsed Lung (Pneumothorax)',
      source: 'MedlinePlus',
      journalOrOrg: 'NHLBI / NIH',
      url: 'https://medlineplus.gov/collapsedlung.html',
      snippet: 'Pneumothorax causes sudden sharp chest pain on one side and shortness of breath.',
    },
  },
  {
    id: 'acute_angle_closure_glaucoma',
    name: 'Acute Angle-Closure Glaucoma (Ocular Emergency)',
    icd10: 'ICD-10: H40.21',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(halos\s+around\s+lights|rainbow\s+halos|hard\s+red\s+eye|angle[-\s]?closure|glaucoma)\b/i,
    divergenceMarker: 'Severe one-sided eye pain + red eye + seeing rainbow halos around lights + blurred vision + nausea/vomiting without nasal congestion or fever.',
    anatomicalSite: 'Anterior chamber / optic nerve of the eye',
    followUpQuestions: [
      'Are you seeing rainbow-colored halos around lights with blurred vision and a painful, firm red eye?',
      'Did this start in dim lighting or after dilating eye drops or cold/decongestant medications?',
    ],
    recommendedTests: [
      'IMMEDIATE Emergency Ophthalmology exam: Intraocular pressure (tonometry), slit-lamp exam, and gonioscopy',
    ],
    category: 'Ophthalmology / Vision Emergency',
    allowedRegions: ['head'],
    primaryLocations: ['eyes_eyelids', 'forehead_temples'],
    characteristicKeywords: [
      'glaucoma', 'halos', 'rainbow halos', 'around lights', 'blurred vision', 'red eye',
      'severe eye pain', 'hard eye', 'dilated pupil', 'nausea', 'vomiting', 'dim light',
    ],
    symptomSignatures: [
      'Severe eye pain with red eye, rainbow halos around lights, blurred vision, and nausea',
    ],
    requiredAnyKeywords: ['glaucoma', 'halos', 'rainbow halos', 'hard eye', 'dilated pupil'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A sudden blockage of fluid drainage inside the eye causing dangerously high eye pressure, severe one-sided eye pain and brow headache, red eye, blurred vision, rainbow halos around lights, and nausea/vomiting.',
    supportingCriteria: [
      'Severe unilateral eye pain/headache with blurred vision and rainbow halos around lights',
      'Concomitant nausea/vomiting mimicking migraine or stomach illness',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Critically distinguished from Migraine, Cluster Headache, and Conjunctivitis by acute blurred vision, rainbow halos around lights, and elevated intraocular pressure; delayed treatment risks permanent blindness.',
    alternativeCondition: 'Cluster Headache / Migraine / Conjunctivitis',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Immediate pressure-lowering eye treatment preserves vision.',
    selfCareAdvice: [
      'Go to an emergency department or emergency eye clinic immediately to check eye pressure.',
    ],
    reference: {
      title: 'Angle-Closure Glaucoma Emergency Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'National Eye Institute / NIH',
      url: 'https://medlineplus.gov/glaucoma.html',
      snippet: 'Acute angle-closure glaucoma causes severe eye pain, redness, blurred vision, halos around lights, headache, and nausea.',
    },
  },
  {
    id: 'retinal_detachment',
    name: 'Retinal Detachment / Posterior Vitreous Tear (Vision Emergency)',
    icd10: 'ICD-10: H33.0',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(retinal\s+detachment|curtain\s+(?:over|across)\s+(?:my\s+)?vision|shower\s+of\s+floaters|flashes\s+of\s+light)\b/i,
    divergenceMarker: 'Painless sudden burst of new floaters, flashes of light, or a dark curtain/shadow creeping across peripheral vision.',
    anatomicalSite: 'Retina (posterior eye)',
    followUpQuestions: [
      'Did you suddenly see many new black floaters, bright lightning-like flashes, or a dark shadow/curtain across part of your vision?',
    ],
    recommendedTests: [
      'IMMEDIATE dilated fundus examination by an ophthalmologist / retina specialist and ocular B-scan ultrasound',
    ],
    category: 'Ophthalmology / Vision Emergency',
    allowedRegions: ['head'],
    primaryLocations: ['eyes_eyelids'],
    characteristicKeywords: [
      'retinal detachment', 'floaters', 'flashes of light', 'curtain', 'shadow over vision',
      'peripheral vision loss', 'cobwebs',
    ],
    symptomSignatures: [
      'Sudden floaters, flashes of light, or dark curtain shadow across vision',
    ],
    requiredAnyKeywords: ['retinal detachment', 'floaters', 'flashes', 'curtain', 'shadow over vision'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Separation of the light-sensitive retina from the back of the eye, typically presenting painlessly with a sudden shower of new floaters, brief flashes of light, or a dark curtain moving across side or central vision.',
    supportingCriteria: [
      'Photopsias (flashes), sudden floaters, or visual field curtain shadow without eye pain',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Migraine aura (which clears within 20-60 minutes in both eyes) by persistent monocular curtain shadow or fixed floaters requiring urgent retinal repair.',
    alternativeCondition: 'Ocular Migraine Aura / Optic Neuritis',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Prompt surgical repair before macular involvement preserves central vision.',
    selfCareAdvice: [
      'Seek emergency ophthalmology evaluation the same day.',
    ],
    reference: {
      title: 'Retinal Detachment Clinical Summary',
      source: 'MedlinePlus',
      journalOrOrg: 'National Eye Institute / NIH',
      url: 'https://medlineplus.gov/retinaldetachment.html',
      snippet: 'Retinal detachment presents with sudden floaters, light flashes, and a shadow or curtain over part of vision.',
    },
  },
  {
    id: 'menieres_disease',
    name: 'Ménière’s Disease (Endolymphatic Hydrops)',
    icd10: 'ICD-10: H81.0',
    tier: 'tier_2_rare',
    anatomicalSite: 'Inner ear cochlea & vestibular labyrinth',
    followUpQuestions: [
      'Do your spinning vertigo episodes last 20 minutes to several hours rather than seconds, paired with roaring ear ringing, ear fullness, and fluctuating muffled hearing in one ear?',
    ],
    recommendedTests: [
      'Pure-tone audiometry (checking low-frequency sensorineural hearing loss)',
      'ENT vestibular evaluation and MRI brain/IAC to exclude vestibular schwannoma',
    ],
    category: 'ENT / Otology',
    allowedRegions: ['head'],
    primaryLocations: ['ears_hearing'],
    characteristicKeywords: [
      'meniere', 'ear fullness', 'fluctuating hearing', 'roaring tinnitus', 'ringing',
      'vertigo lasting hours', 'hours', 'hearing loss', 'salt',
    ],
    symptomSignatures: [
      'Episodic vertigo lasting hours with ear fullness, roaring tinnitus, and fluctuating hearing loss',
    ],
    requiredAnyKeywords: ['meniere', 'ear fullness', 'fluctuating hearing', 'roaring tinnitus'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An inner-ear fluid pressure disorder producing discrete episodes of room-spinning vertigo lasting 20 minutes to several hours alongside fluctuating muffled hearing, roaring ringing (tinnitus), and pressure fullness in one ear.',
    supportingCriteria: [
      'Classic triad/tetrad: prolonged episodic vertigo + tinnitus + ear fullness + fluctuating hearing loss',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from BPPV (which causes <60-second vertigo ONLY on head position changes without hearing loss or ear fullness).',
    alternativeCondition: 'Benign Paroxysmal Positional Vertigo (BPPV) / Vestibular Neuritis',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Low-sodium dietary adjustments and ENT therapy reduce vertigo frequency.',
    selfCareAdvice: [
      'Reduce excess dietary sodium/caffeine and schedule an ENT hearing and balance test.',
    ],
    reference: {
      title: 'Ménière’s Disease Clinical Information',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDCD / NIH',
      url: 'https://medlineplus.gov/menieresdisease.html',
      snippet: 'Meniere disease causes episodes of prolonged vertigo, fluctuating hearing loss, tinnitus, and aural fullness.',
    },
  },
  {
    id: 'vestibular_neuritis',
    name: 'Vestibular Neuritis / Labyrinthitis',
    icd10: 'ICD-10: H81.2',
    tier: 'tier_1_common',
    anatomicalSite: 'Vestibular nerve / inner ear',
    followUpQuestions: [
      'Has the severe spinning vertigo been continuous for over a day following a cold or viral illness, rather than brief 30-second bursts only when rolling over?',
    ],
    recommendedTests: [
      'Neurologic & ENT exam (HINTS bedside exam: Head Impulse, Nystagmus, Test of Skew) and audiometry',
      'Urgent brain MRI if vascular risk factors or central stroke features are present',
    ],
    category: 'ENT / Neurology',
    allowedRegions: ['head'],
    primaryLocations: ['ears_hearing'],
    characteristicKeywords: [
      'vestibular neuritis', 'labyrinthitis', 'continuous vertigo', 'days', 'viral',
      'vertigo', 'nausea', 'vomiting', 'imbalance', 'after a cold',
    ],
    symptomSignatures: [
      'Continuous severe spinning vertigo lasting days with nausea and imbalance after viral illness',
    ],
    requiredAnyKeywords: ['vestibular neuritis', 'labyrinthitis', 'continuous vertigo'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'Post-viral inflammation of the inner ear balance nerve causing sudden, continuous room-spinning vertigo, nausea, and unsteady balance lasting one to several days.',
    supportingCriteria: [
      'Sustained continuous acute vertigo rather than brief positional spins',
      'Recent upper respiratory viral prodrome',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from BPPV by continuous multi-day vertigo present even at rest; clinicians use the HINTS exam to distinguish it from posterior circulation stroke.',
    alternativeCondition: 'BPPV / Posterior Circulation TIA or Stroke',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Acute spinning subsides over days; vestibular rehabilitation speeds full balance recovery.',
    selfCareAdvice: [
      'Seek urgent evaluation if continuous vertigo accompanies slurred speech, double vision, or weakness.',
    ],
    reference: {
      title: 'Vestibular Neuritis & Labyrinthitis Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NIDCD / NIH',
      url: 'https://medlineplus.gov/dizzinessandvertigo.html',
      snippet: 'Vestibular neuritis causes sudden sustained vertigo and imbalance following viral inflammation of the balance nerve.',
    },
  },
  {
    id: 'cervical_radiculopathy',
    name: 'Cervical Radiculopathy (Pinched Neck Nerve Root)',
    icd10: 'ICD-10: M54.12',
    tier: 'tier_1_common',
    anatomicalSite: 'Cervical nerve roots (C5–C8)',
    followUpQuestions: [
      'Does your neck pain shoot down into your shoulder blade, arm, or fingers with tingling, pins-and-needles, or grip weakness?',
    ],
    recommendedTests: [
      'Cervical spine neurologic exam (Spurling test, dermatomal sensation, triceps/biceps reflexes)',
      'Cervical spine MRI if persistent >4-6 weeks or progressive arm weakness develops',
    ],
    category: 'Neurology / Spine Orthopedics',
    allowedRegions: ['head', 'torso'],
    primaryLocations: ['neck_cervical', 'shoulder_armpit', 'upper_arm_elbow', 'hands_palms', 'fingers_thumbs'],
    characteristicKeywords: [
      'cervical radiculopathy', 'pinched nerve', 'neck pain down arm', 'shoots down arm',
      'radiates down arm', 'arm tingling', 'finger numbness', 'neck', 'arm weakness',
    ],
    symptomSignatures: [
      'Neck pain shooting down one shoulder or arm with tingling or numbness in fingers',
    ],
    requiredAnyKeywords: ['cervical radiculopathy', 'pinched nerve', 'down arm', 'shoots down arm', 'radiates down arm'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Compression or irritation of a cervical spinal nerve root as it exits the neck, producing sharp neck/shoulder-blade pain radiating down the arm accompanied by tingling, numbness, or muscle weakness in a specific finger pattern.',
    supportingCriteria: [
      'Neck pain radiating down one upper extremity with tingling or numbness',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from localized Cervical Muscle Strain by radiating nerve pain, tingling, or numbness extending down into the arm/fingers.',
    alternativeCondition: 'Cervical Muscle Strain / Carpal Tunnel Syndrome',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Most cases improve over 6 to 12 weeks with physical therapy and nerve-gliding rehabilitation.',
    selfCareAdvice: [
      'Avoid aggressive neck manipulation; seek prompt evaluation if arm or hand strength worsens.',
    ],
    reference: {
      title: 'Cervical Radiculopathy / Pinched Nerve Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/neckinjuriesanddisorders.html',
      snippet: 'Cervical radiculopathy causes neck pain radiating into the shoulder and arm with tingling, numbness, or weakness.',
    },
  },
  {
    id: 'ankylosing_spondylitis',
    name: 'Ankylosing Spondylitis / Axial Spondyloarthritis',
    icd10: 'ICD-10: M45.9',
    tier: 'tier_2_rare',
    anatomicalSite: 'Sacroiliac joints & axial spine',
    followUpQuestions: [
      'Does your lower back/buttock stiffness last over 30–60 minutes every morning, wake you in the second half of the night, and paradoxically FEEL BETTER after stretching or exercise?',
    ],
    recommendedTests: [
      'Pelvic/sacroiliac X-ray or sacroiliac MRI',
      'Inflammatory markers (CRP/ESR) and HLA-B27 genetic marker',
    ],
    category: 'Rheumatology / Spine',
    allowedRegions: ['torso', 'lower_body', 'whole_body'],
    primaryLocations: ['lower_back_lumbar', 'hip_buttock', 'upper_back_shoulders'],
    characteristicKeywords: [
      'ankylosing spondylitis', 'spondyloarthritis', 'better with exercise', 'improves with movement',
      'worse with rest', 'morning stiffness', 'sacroiliac', 'buttock pain', 'second half of night', 'uveitis',
    ],
    symptomSignatures: [
      'Chronic lower back and buttock stiffness in mornings that improves with exercise and worsens with rest',
    ],
    requiredAnyKeywords: ['ankylosing', 'spondyloarthritis', 'better with exercise', 'improves with movement', 'sacroiliac'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A chronic inflammatory arthritis targeting the spine and sacroiliac joints—classically starting before age 45—with insidious morning back/buttock stiffness lasting >30 minutes that improves with movement and worsens with rest.',
    supportingCriteria: [
      'Inflammatory back pain pattern (younger adult onset, morning stiffness >30m, relief with exercise)',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from mechanical Lumbar Muscle Strain (which worsens with movement and improves with rest) by paradoxical improvement with physical activity.',
    alternativeCondition: 'Lumbar Muscle Strain / Sciatica (ICD-10: M54.5 / M54.3)',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Targeted rheumatology care preserves spinal mobility and prevents progressive fusion.',
    selfCareAdvice: [
      'Discuss inflammatory markers and sacroiliac imaging with a rheumatologist or primary doctor.',
    ],
    reference: {
      title: 'Ankylosing Spondylitis Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/ankylosingspondylitis.html',
      snippet: 'Ankylosing spondylitis causes chronic inflammatory back and buttock stiffness worse at rest and better with exercise.',
    },
  },
  {
    id: 'psoriasis_arthritis',
    name: 'Psoriasis / Psoriatic Arthritis',
    icd10: 'ICD-10: L40.5',
    tier: 'tier_1_common',
    anatomicalSite: 'Extensor skin (elbows, knees, scalp), nails & finger/toe joints',
    followUpQuestions: [
      'Do you have thick silvery-white scaly red plaques on elbows, knees, or scalp, tiny nail pits, or sausage-like swelling of whole fingers or toes?',
    ],
    recommendedTests: [
      'Dermatology / rheumatology skin, nail, and joint exam',
      'Inflammatory markers (CRP/ESR), rheumatoid factor/anti-CCP (typically negative), and hand/foot X-rays',
    ],
    category: 'Dermatology / Rheumatology',
    allowedRegions: ['torso', 'head', 'lower_body', 'whole_body'],
    primaryLocations: ['upper_arm_elbow', 'knee', 'occiput_scalp', 'fingernails', 'fingers_thumbs', 'toes_toenails'],
    characteristicKeywords: [
      'psoriasis', 'psoriatic', 'silvery scale', 'plaque', 'nail pitting', 'dactylitis',
      'sausage digit', 'sausage toe', 'elbows', 'knees', 'scalp',
    ],
    symptomSignatures: [
      'Thick scaly red plaques on elbows, knees, or scalp with nail pitting or swollen joints',
    ],
    requiredAnyKeywords: ['psoriasis', 'psoriatic', 'silvery scale', 'nail pitting', 'dactylitis', 'sausage'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An immune-mediated skin and joint condition creating well-demarcated thick silvery-scaly red patches (often on elbows, knees, or scalp), fingernail pitting, and sometimes asymmetric joint or whole-digit ("sausage") swelling.',
    supportingCriteria: [
      'Silvery scaly plaques on extensor surfaces or scalp with nail pitting',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Eczema (flexural itchy weeping creases) and Rheumatoid Arthritis by silvery extensor plaques, nail pitting, and distal/sausage digit involvement.',
    alternativeCondition: 'Eczema / Rheumatoid Arthritis / Seborrheic Dermatitis',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Topical, phototherapy, and systemic therapies effectively clear plaques and protect joints.',
    selfCareAdvice: [
      'Use gentle fragrance-free emollients and consult dermatology/rheumatology.',
    ],
    reference: {
      title: 'Psoriasis & Psoriatic Arthritis Information',
      source: 'MedlinePlus',
      journalOrOrg: 'NIAMS / NIH',
      url: 'https://medlineplus.gov/psoriasis.html',
      snippet: 'Psoriasis creates thick red silvery-scaly skin plaques, nail changes, and sometimes inflammatory joint pain.',
    },
  },
  {
    id: 'cellulitis_skin',
    name: 'Cellulitis (Acute Bacterial Skin Infection)',
    icd10: 'ICD-10: L03.90',
    tier: 'tier_1_common',
    anatomicalSite: 'Dermis & subcutaneous skin tissue',
    followUpQuestions: [
      'Is the red, hot, swollen area of skin expanding outward over hours with tenderness and fever or chills?',
    ],
    recommendedTests: [
      'Clinical skin border marking, vital signs, and CBC / blood cultures if febrile',
      'Duplex leg ultrasound if deep vein thrombosis (DVT) needs exclusion',
    ],
    category: 'Dermatology / Infectious Disease',
    allowedRegions: ['lower_body', 'torso', 'head', 'whole_body'],
    primaryLocations: ['shin_calf', 'ankle_foot', 'forearm_wrist', 'hands_palms'],
    characteristicKeywords: [
      'cellulitis', 'spreading redness', 'warm red', 'hot swollen skin', 'red streak',
      'tender skin', 'fever', 'chills', 'skin infection', 'scrape', 'bug bite',
    ],
    symptomSignatures: [
      'Spreading warm, red, swollen, tender skin patch with or without fever',
    ],
    requiredAnyKeywords: ['cellulitis', 'spreading redness', 'warm red', 'hot swollen', 'skin infection', 'red streak'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A bacterial infection of the deeper skin layers causing a poorly demarcated, expanding area of redness, warmth, swelling, and tenderness—most commonly on a lower leg or arm—often after a small skin break.',
    supportingCriteria: [
      'Acute unilateral warm, erythematous, expanding skin tenderness',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Gout (centered inside a joint) and DVT (deep calf swelling without vivid spreading surface erythema/warmth, though ultrasound may check both).',
    alternativeCondition: 'Deep Vein Thrombosis (DVT) / Contact Dermatitis',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Resolves rapidly with prompt oral or IV antibiotic treatment.',
    selfCareAdvice: [
      'Outline the red border lightly with a pen to track spread and seek same-day antibiotic evaluation.',
    ],
    reference: {
      title: 'Cellulitis Clinical Summary',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/cellulitis.html',
      snippet: 'Cellulitis is a bacterial skin infection causing expanding redness, warmth, swelling, and tenderness.',
    },
  },
  {
    id: 'myasthenia_gravis',
    name: 'Myasthenia Gravis (Neuromuscular Junction Disorder)',
    icd10: 'ICD-10: G70.0',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(myasthenia|droop(?:ing)?\s+eyelid.*double\s+vision|worse\s+(?:late\s+in\s+the\s+day|in\s+the\s+evening|with\s+use).*better\s+with\s+rest)\b/i,
    divergenceMarker: 'Fluctuating muscle weakness (drooping eyelids/ptosis, double vision, chewing/swallowing fatigue) that worsens with repeated activity or evening and improves after rest.',
    anatomicalSite: 'Neuromuscular junction',
    followUpQuestions: [
      'Do your eyelids droop or does double vision and chewing/speaking fatigue get worse later in the day and improve after resting?',
    ],
    recommendedTests: [
      'Acetylcholine receptor (AChR) and MuSK antibody blood panel',
      'Repetitive nerve stimulation / single-fiber EMG and chest CT (thymoma evaluation)',
    ],
    category: 'Neurology / Neuromuscular',
    allowedRegions: ['head', 'whole_body', 'torso'],
    primaryLocations: ['eyes_eyelids', 'mouth_throat', 'widespread_bone_fatigue'],
    characteristicKeywords: [
      'myasthenia', 'ptosis', 'drooping eyelid', 'double vision', 'diplopia', 'worse in evening',
      'fatigable weakness', 'improves with rest', 'difficulty chewing', 'slurred after talking',
    ],
    symptomSignatures: [
      'Fluctuating drooping eyelids, double vision, and muscle weakness worsening with activity and easing with rest',
    ],
    requiredAnyKeywords: ['myasthenia', 'ptosis', 'drooping eyelid', 'double vision', 'fatigable weakness'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'An autoimmune disorder disrupting nerve-to-muscle communication, creating fluctuating fatigable weakness—especially drooping eyelids (ptosis), double vision, and chewing or limb weakness—that worsens with use and improves with rest.',
    supportingCriteria: [
      'Fatigable ocular/bulbar weakness worsening later in the day',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Stroke by fluctuating diurnal/fatigable symmetry and normal sensation; requires prompt antibody and EMG workup.',
    alternativeCondition: 'Optic Neuritis / Acute Stroke Screen',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Treatable with pyridostigmine and immunomodulatory therapies.',
    selfCareAdvice: [
      'Seek urgent care immediately if swallowing difficulty or breathing weakness occurs.',
    ],
    reference: {
      title: 'Myasthenia Gravis Clinical Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/myastheniagravis.html',
      snippet: 'Myasthenia gravis causes fluctuating drooping eyelids, double vision, and muscle weakness worse with exertion.',
    },
  },
  {
    id: 'multiple_sclerosis_optic_neuritis',
    name: 'Multiple Sclerosis / Optic Neuritis (Demyelinating Screen)',
    icd10: 'ICD-10: G35',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(multiple\s+sclerosis|optic\s+neuritis|lhermitte|electric(?:al)?\s+shock\s+down\s+(?:my\s+)?spine|pain\s+when\s+moving\s+(?:my\s+)?eye)\b/i,
    divergenceMarker: 'Subacute monocular vision dimming with pain on eye movement, or electric-shock tingling down the spine when flexing the neck (Lhermitte sign).',
    anatomicalSite: 'Central nervous system white matter & optic nerve',
    followUpQuestions: [
      'Does moving your affected eye hurt alongside dimmed/washed-out color vision, or do you feel electric shocks down your back when bending your neck?',
    ],
    recommendedTests: [
      'Brain and cervical/thoracic spine MRI with gadolinium contrast',
      'Neurology & ophthalmology exam (visual fields, OCT, and CSF oligoclonal bands if indicated)',
    ],
    category: 'Neurology / Neuroimmunology',
    allowedRegions: ['head', 'whole_body', 'torso', 'lower_body'],
    primaryLocations: ['eyes_eyelids', 'neck_cervical', 'widespread_bone_fatigue'],
    characteristicKeywords: [
      'multiple sclerosis', 'optic neuritis', 'lhermitte', 'electric shock down spine',
      'pain moving eye', 'color vision', 'uhthoff', 'heat worsens vision', 'patchy numbness',
    ],
    symptomSignatures: [
      'Painful blurred vision in one eye or electric-shock spinal tingling when bending neck',
    ],
    requiredAnyKeywords: ['multiple sclerosis', 'optic neuritis', 'lhermitte', 'electric shock down', 'pain moving eye', 'uhthoff'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'Immune-mediated inflammation of the central nervous system myelin sheath, often presenting first with optic neuritis (painful eye movement and dimmed/washed-out vision in one eye) or patchy numbness/tingling episodes across different body regions.',
    supportingCriteria: [
      'Pain on eye movement with monocular visual dimming or Lhermitte sign',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from simple tension headache or eye strain by subacute unilateral visual/color dimming and demyelinating sensory cues.',
    alternativeCondition: 'Retinal Detachment / Myasthenia Gravis / Peripheral Neuropathy',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 86,
    medicalOutlook:
      'Early disease-modifying neurologic treatment significantly lowers relapse frequency.',
    selfCareAdvice: [
      'Consult neurology/ophthalmology promptly for dilated exam and MRI imaging.',
    ],
    reference: {
      title: 'Multiple Sclerosis Clinical Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/multiplesclerosis.html',
      snippet: 'Multiple sclerosis affects central nervous myelin, frequently starting with optic neuritis, numbness, or sensory changes.',
    },
  },
  {
    id: 'parkinsons_disease',
    name: 'Parkinson’s Disease (Movement Disorder Screen)',
    icd10: 'ICD-10: G20',
    tier: 'tier_2_rare',
    anatomicalSite: 'Substantia nigra / basal ganglia',
    followUpQuestions: [
      'Is your tremor most noticeable when your hand is resting in your lap ("pill-rolling") rather than when reaching for a cup, accompanied by slowed movements or smaller handwriting?',
    ],
    recommendedTests: [
      'Neurology movement-disorder examination (assessing bradykinesia, cogwheel rigidity, and resting tremor)',
      'Brain MRI to rule out secondary structural/vascular mimics; DaTscan if diagnosis remains uncertain',
    ],
    category: 'Neurology / Movement Disorders',
    allowedRegions: ['head', 'torso', 'lower_body', 'whole_body'],
    primaryLocations: ['hands_palms', 'fingers_thumbs', 'widespread_bone_fatigue'],
    characteristicKeywords: [
      'parkinson', 'resting tremor', 'pill-rolling', 'shuffling gait', 'slowness',
      'bradykinesia', 'cogwheel', 'small handwriting', 'micrographia', 'stiffness',
    ],
    symptomSignatures: [
      'One-sided resting hand tremor with movement slowness, stiffness, or shuffling steps',
    ],
    requiredAnyKeywords: ['parkinson', 'resting tremor', 'pill-rolling', 'shuffling', 'bradykinesia', 'micrographia'],
    durationPreference: 'chronic',
    plainLanguageExplanation:
      'A progressive basal ganglia movement disorder causing a rhythmic resting tremor (often starting in one hand), generalized movement slowness (bradykinesia), muscle stiffness, and smaller shuffling steps.',
    supportingCriteria: [
      'Resting asymmetric tremor paired with slowed movement and stiffness',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Hyperthyroidism tremor (fine symmetrical postural tremor) by asymmetric resting pill-rolling tremor and bradykinesia.',
    alternativeCondition: 'Essential Tremor / Hyperthyroidism',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Dopaminergic medication and physical therapy markedly improve daily mobility.',
    selfCareAdvice: [
      'Seek neurology evaluation to confirm resting vs postural tremor.',
    ],
    reference: {
      title: 'Parkinson’s Disease Clinical Information',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/parkinsonsdisease.html',
      snippet: 'Parkinson disease causes resting tremor, slowness of movement, limb stiffness, and balance or gait changes.',
    },
  },
  {
    id: 'guillain_barre_syndrome',
    name: 'Guillain-Barré Syndrome (Acute Ascending Neuropathy Emergency)',
    icd10: 'ICD-10: G61.0',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(guillain[-\s]?barre|ascending\s+(?:leg\s+)?weakness|weakness\s+starting\s+in\s+(?:both\s+)?(?:feet|legs).*spreading\s+upward)\b/i,
    divergenceMarker: 'Rapidly progressive symmetric tingling and weakness starting in both feet/legs and climbing upward within days after a GI or respiratory infection.',
    anatomicalSite: 'Peripheral nerve roots & myelin',
    followUpQuestions: [
      'Did symmetrical weakness and tingling start in your feet/legs and climb upward over hours to days after a recent stomach bug or cold?',
    ],
    recommendedTests: [
      'IMMEDIATE Hospital Neurology assessment: Lumbar puncture (albuminocytologic dissociation), nerve conduction studies, and serial breathing capacity checks (NIF/FVC)',
    ],
    category: 'Neurology / Emergency Neuromuscular',
    allowedRegions: ['lower_body', 'whole_body', 'torso'],
    primaryLocations: ['foot_heel_arch', 'shin_calf', 'thigh_quad_hamstring', 'widespread_bone_fatigue'],
    characteristicKeywords: [
      'guillain-barre', 'guillain barre', 'ascending weakness', 'spreading upward',
      'both legs weak', 'tingling feet', 'recent infection', 'diarrhea', 'difficulty climbing stairs',
    ],
    symptomSignatures: [
      'Rapidly ascending symmetric leg tingling and weakness spreading upward after recent infection',
    ],
    requiredAnyKeywords: ['guillain-barre', 'guillain barre', 'ascending', 'spreading upward'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'An acute post-infectious autoimmune attack on peripheral nerves causing rapidly progressive symmetric tingling and weakness starting in the feet and climbing upward toward the thighs, trunk, and breathing muscles.',
    supportingCriteria: [
      'Rapid symmetric ascending weakness over days following viral or Campylobacter GI illness',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Distinguished from chronic diabetic peripheral neuropathy by rapid subacute progression and proximal ascending motor weakness requiring urgent inpatient monitoring.',
    alternativeCondition: 'Peripheral Neuropathy / Acute Lumbar Radiculopathy',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Emergency IVIG or plasmapheresis alongside respiratory monitoring enables strong recovery.',
    selfCareAdvice: [
      'Go to the nearest Emergency Department immediately if leg weakness is rapidly progressing.',
    ],
    reference: {
      title: 'Guillain-Barré Syndrome Clinical Overview',
      source: 'MedlinePlus',
      journalOrOrg: 'NINDS / NIH',
      url: 'https://medlineplus.gov/guillainbarresyndrome.html',
      snippet: 'Guillain-Barre syndrome causes rapidly ascending weakness and tingling starting in the legs after an infection.',
    },
  },
  {
    id: 'diabetic_ketoacidosis',
    name: 'Diabetic Ketoacidosis (DKA Metabolic Emergency)',
    icd10: 'ICD-10: E10.1',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(ketoacidosis|dka|fruity\s+breath|kussmaul)\b/i,
    divergenceMarker: 'Extreme thirst & frequent urination paired with fruity-smelling breath, deep rapid breathing, abdominal pain, and nausea/vomiting.',
    anatomicalSite: 'Systemic metabolic / acid-base system',
    followUpQuestions: [
      'Are you experiencing fruity-smelling breath, deep rapid breathing, extreme thirst, and nausea/abdominal pain?',
    ],
    recommendedTests: [
      'IMMEDIATE Emergency metabolic panel: Capillary/venous blood glucose, venous blood gas (pH/bicarbonate), serum/urine ketones, and potassium',
    ],
    category: 'Endocrinology / Emergency Medicine',
    allowedRegions: ['whole_body', 'torso'],
    primaryLocations: ['endocrine_metabolic_whole', 'abdomen'],
    characteristicKeywords: [
      'ketoacidosis', 'dka', 'fruity breath', 'kussmaul', 'deep rapid breathing',
      'extreme thirst', 'frequent urination', 'nausea', 'vomiting', 'abdominal pain', 'diabetes',
    ],
    symptomSignatures: [
      'Extreme thirst, frequent urination, fruity breath, vomiting, and abdominal pain',
    ],
    requiredAnyKeywords: ['ketoacidosis', 'dka', 'fruity breath', 'kussmaul'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A dangerous acute metabolic crisis caused by severe insulin deficiency, leading to extreme thirst, high blood sugar, ketone buildup (fruity breath), abdominal pain, vomiting, and deep rapid breathing.',
    supportingCriteria: [
      'Hyperglycemic thirst/polyuria combined with ketosis (fruity breath, nausea, deep breathing)',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from simple Viral Gastroenteritis by extreme thirst, excessive urination, fruity breath, and deep rapid breathing.',
    alternativeCondition: 'Diabetes Mellitus / Acute Gastroenteritis',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Requires emergency IV hydration, insulin, and electrolyte stabilization.',
    selfCareAdvice: [
      'Seek emergency medical care immediately.',
    ],
    reference: {
      title: 'Diabetic Ketoacidosis Emergency Guide',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/ency/article/000320.htm',
      snippet: 'DKA presents with extreme thirst, frequent urination, fruity breath, nausea, vomiting, abdominal pain, and deep rapid breathing.',
    },
  },
  {
    id: 'lyme_disease',
    name: 'Lyme Disease (Borrelia Tick-Borne Infection)',
    icd10: 'ICD-10: A69.20',
    tier: 'tier_2_rare',
    paradoxRegex: /\b(bull'?s[-\s]?eye\s+rash|erythema\s+migrans|lyme|tick\s+bite)\b/i,
    divergenceMarker: 'Expanding circular target/bull’s-eye rash (erythema migrans) following tick or wooded outdoor exposure, with fever, fatigue, or joint/facial nerve symptoms.',
    anatomicalSite: 'Skin, joints, nervous system & heart',
    followUpQuestions: [
      'Have you noticed an expanding round or bull’s-eye skin rash after spending time in wooded or grassy tick-endemic areas?',
    ],
    recommendedTests: [
      'Clinical diagnosis if classic Erythema Migrans rash is present; two-tier Lyme serology (ELISA + Western blot) for later/disseminated stages',
    ],
    category: 'Infectious Disease / Vector-Borne',
    allowedRegions: ['whole_body', 'torso', 'lower_body', 'head'],
    primaryLocations: ['widespread_bone_fatigue', 'knee', 'jaw_cheeks'],
    characteristicKeywords: [
      'lyme', 'tick', 'tick bite', 'bulls-eye', 'bulls eye', 'erythema migrans',
      'target rash', 'expanding rash', 'fatigue', 'joint pain', 'facial palsy', 'woods',
    ],
    symptomSignatures: [
      'Expanding bull’s-eye rash after tick exposure with fever, fatigue, and joint aches',
    ],
    requiredAnyKeywords: ['lyme', 'tick', 'erythema migrans', 'target rash', 'bull'],
    durationPreference: 'any',
    plainLanguageExplanation:
      'A tick-borne bacterial infection typically beginning with an expanding circular or bull’s-eye rash (erythema migrans) alongside flu-like fever, fatigue, and muscle aches, which can later affect joints or facial nerves.',
    supportingCriteria: [
      'Expanding erythema migrans rash or wooded tick exposure with fever/arthralgia',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from ringworm (small scaly raised border) by smooth rapidly expanding circular rash and systemic flu-like malaise.',
    alternativeCondition: 'Cellulitis / Influenza / Bell’s Palsy',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 87,
    medicalOutlook:
      'Early antibiotic treatment cures acute infection and prevents chronic joint or nerve complications.',
    selfCareAdvice: [
      'Photograph any expanding rash and see a doctor promptly for evaluation.',
    ],
    reference: {
      title: 'Lyme Disease Clinical Overview',
      source: 'WHO/CDC',
      journalOrOrg: 'Centers for Disease Control and Prevention (CDC)',
      url: 'https://www.cdc.gov/lyme/about/index.html',
      snippet: 'Lyme disease begins with erythema migrans rash, fever, headache, and fatigue following blacklegged tick bites.',
    },
  },
  {
    id: 'septic_arthritis',
    name: 'Septic Arthritis (Acute Joint Infection Emergency)',
    icd10: 'ICD-10: M00.9',
    tier: 'tier_2_rare',
    anatomicalSite: 'Single large synovial joint (knee, hip, ankle, shoulder)',
    followUpQuestions: [
      'Is a single large joint (like the knee or hip) acutely hot, swollen, and impossibly painful even with the tiniest motion alongside fever?',
    ],
    recommendedTests: [
      'URGENT Diagnostic arthrocentesis (joint fluid cell count, Gram stain, crystal exam, culture) and blood cultures',
      'CBC, CRP/ESR, and joint X-ray',
    ],
    category: 'Orthopedics / Infectious Disease Emergency',
    allowedRegions: ['lower_body', 'torso', 'whole_body'],
    primaryLocations: ['knee', 'hip_buttock', 'shoulder_armpit', 'ankle_foot'],
    characteristicKeywords: [
      'septic arthritis', 'hot swollen knee', 'cannot bend knee', 'cannot bear weight',
      'fever', 'chills', 'single joint', 'red hot joint', 'severe knee pain',
    ],
    symptomSignatures: [
      'Acutely hot, red, swollen single large joint with fever and inability to move or bear weight',
    ],
    requiredAnyKeywords: ['septic arthritis', 'hot swollen', 'cannot bear weight', 'cannot bend'],
    durationPreference: 'acute',
    plainLanguageExplanation:
      'A bacterial infection inside a joint space—typically affecting one large joint such as the knee or hip—producing rapid severe swelling, warmth, inability to move the joint or bear weight, and fever.',
    supportingCriteria: [
      'Acute hot swollen monoarthritis paired with systemic fever and loss of range of motion',
    ],
    ruleOutExplanation:
      'Deep Differential Analysis: Differentiated from Osteoarthritis and Gout by prominent systemic fever and extreme pain on minimal passive motion; urgent joint aspiration is mandatory to save cartilage.',
    alternativeCondition: 'Acute Gout / Osteoarthritis Flare',
    evidenceStrength: 'Strong evidence',
    baseConfidence: 88,
    medicalOutlook:
      'Requires emergency orthopedic joint drainage and IV antibiotics to protect joint function.',
    selfCareAdvice: [
      'Seek emergency medical evaluation immediately—do not take antibiotics before joint fluid sampling if advised by urgent care.',
    ],
    reference: {
      title: 'Septic Arthritis Clinical Summary',
      source: 'MedlinePlus',
      journalOrOrg: 'National Library of Medicine / NIH',
      url: 'https://medlineplus.gov/ency/article/000430.htm',
      snippet: 'Septic arthritis is a serious joint infection causing severe single-joint pain, swelling, warmth, fever, and immobility.',
    },
  },
];

export interface ExtractedClinicalSignals {
  bmi: number | null;
  bmiCategory: 'underweight' | 'normal' | 'overweight' | 'elevated' | 'unknown';
  sleepStatus: 'deprived' | 'borderline' | 'adequate' | 'extended';
  positiveFreeTextPhrases: string[];
  uncertainFreeTextPhrases: string[];
  extractedTriggers: string[];
  extractedQualities: string[];
  negatedConcepts: string[];
  allMeaningfulUserTokens: string[];
  detectedParadoxClues: string[];
  crossSystemInvolvement: string[];
  sideLaterality: 'left' | 'right' | 'bilateral' | 'unspecified';
  radiationPattern: string | null;
  urinaryTiming: 'while_urinating' | 'after_urinating' | 'both' | 'unspecified';
  bloodSource: 'urine' | 'stool' | 'vaginal' | 'multiple' | 'unspecified';
  upperExtremitySite: 'thumb_side_wrist' | 'pinky_side_wrist' | 'palmar_nerve_wrist' | 'forearm' | 'outer_elbow' | 'shoulder' | 'unspecified';
  abdomenZone: 'right_upper' | 'left_upper' | 'epigastric' | 'periumbilical' | 'right_lower' | 'left_lower' | 'suprapubic' | 'diffuse' | 'upper' | 'lower' | 'general' | 'unspecified';
  sectionUtilizationSummary: string[];
}

const STOPWORDS = new Set([
  'about', 'after', 'also', 'always', 'around', 'because', 'been', 'before', 'being',
  'between', 'both', 'could', 'doing', 'during', 'every', 'feel', 'feeling', 'feels',
  'from', 'getting', 'going', 'have', 'having', 'here', 'just', 'like', 'little', 'made',
  'make', 'many', 'more', 'most', 'much', 'myself', 'need', 'noticed', 'often', 'only',
  'other', 'really', 'right', 'said', 'same', 'several', 'since', 'slightly', 'some',
  'something', 'sometimes', 'started', 'still', 'such', 'than', 'that', 'their', 'them',
  'then', 'there', 'these', 'they', 'thing', 'things', 'this', 'those', 'though',
  'through', 'today', 'very', 'want', 'week', 'weeks', 'well', 'were', 'what', 'when',
  'where', 'which', 'while', 'with', 'without', 'would', 'years', 'yesterday', 'your',
]);

const TRIGGER_CLUE_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'triggered after eating / meals', regex: /\b(after\s+(eating|meals?|lunch|dinner|breakfast)|postprandial)\b/i },
  { label: 'triggered by milk or dairy', regex: /\b(milk|dairy|cheese|ice\s+cream|yogurt|lactose)\b/i },
  { label: 'triggered by bread, wheat, or gluten', regex: /\b(bread|wheat|pasta|gluten|celiac)\b/i },
  { label: 'triggered by greasy or fatty meals', regex: /\b(fatty|greasy|fried|rich\s+food|oily)\b/i },
  { label: 'triggered by caffeine or coffee', regex: /\b(coffee|caffeine|espresso|energy\s+drink)\b/i },
  { label: 'triggered by stress or anxiety', regex: /\b(stress|stressed|anxiety|anxious|deadline|overworked)\b/i },
  { label: 'worsened by bright light or screens', regex: /\b(bright\s+light|office\s+light|sunlight|screen|monitor|laptop|phone)\b/i },
  { label: 'relieved in dark/quiet room', regex: /\b(dark\s+room|quiet\s+room|lying\s+down\s+in\s+dark)\b/i },
  { label: 'relieved after passing stool or gas', regex: /\b((better|relieved|eases?)\s+after\s+(poop|stool|bowel|bathroom|gas|passing))\b/i },
  { label: 'worse when lying flat or bending over', regex: /\b(lying\s+(down|flat)|bend(ing)?\s+(over|forward))\b/i },
  { label: 'worse in morning / first steps', regex: /\b(in\s+the\s+morning|morning\s+stiffness|first\s+steps|waking\s+up)\b/i },
  { label: 'worse at night / disturbs sleep', regex: /\b(at\s+night|nighttime|wakes\s+me|before\s+bed)\b/i },
  { label: 'triggered when standing up quickly', regex: /\b(stand(ing)?\s+up|getting\s+up|upright)\b/i },
  { label: 'recent antibiotic, travel, or food illness', regex: /\b(antibiotic|travel|restaurant|takeout|spoiled|food\s+poison|stomach\s+bug)\b/i },
  { label: 'recent swimming or water in ear', regex: /\b(swim(ming)?|pool|shower|water\s+in\s+ear)\b/i },
  { label: 'worse gripping, lifting, or moving thumb/elbow/shoulder', regex: /\b(stairs|squat|kneeling|lifting|typing|mouse|repetitive|gripping|pinching|moving\s+thumb|overhead)\b/i },
  { label: 'hematologic / B-symptom clues (night sweats, weight loss, bruising, nodes)', regex: /\b(night\s+sweat|weight\s+loss|petechiae|bruis|swollen\s+(lymph|gland)|jaundice|warm\s+shower|cola[-\s]?colored)\b/i },
  { label: 'menstrual / hormonal cycle link', regex: /\b(period|menstrual|cycle|ovulat|perimenopaus|menopaus|hot\s+flash)\b/i },
  { label: 'urinary voiding timing (while vs after urinating)', regex: /\b((while|during|after|finish(?:ing)?)\s+urinat|voiding|peeing)\b/i },
];

const NEGATION_CHECKS: Array<{ concept: string; keywords: string[]; regex: RegExp }> = [
  { concept: 'fever / infection', keywords: ['fever', 'chills'], regex: /\b(high\s+)?(fever|chills|temperature)\b/i },
  { concept: 'headache / migraine', keywords: ['throbbing', 'migraine', 'headache', 'light sensitivity', 'photophobia'], regex: /\b(headaches?|migraines?|throbbing|photophobia|light\s+sensitivity)\b/i },
  { concept: 'numbness / tingling', keywords: ['numbness', 'tingling', 'pins-and-needles'], regex: /\b(numbness|numb|tingling|pins[\s-]+and[\s-]+needles|paresthesia)\b/i },
  { concept: 'shoulder pain', keywords: ['shoulder pain', 'shoulder stiffness', 'overhead'], regex: /\b(shoulder\s+(?:pain|ache|stiffness|symptoms?)|overhead\s+pain)\b/i },
  { concept: 'thumb movement pain', keywords: ['thumb pain'], regex: /\b(thumb\s+(?:pain|ache|movement\s+pain))\b/i },
  { concept: 'elbow pain', keywords: ['elbow pain'], regex: /\b(elbow\s+(?:pain|ache|tenderness))\b/i },
  { concept: 'blood in urine', keywords: ['blood in urine', 'hematuria'], regex: /\b(blood\s+in\s+(my\s+)?urine|hematuria|bloody\s+urine)\b/i },
  { concept: 'blood in stool/vomit', keywords: ['blood in stool', 'rectal bleeding', 'melena'], regex: /\b(blood\s+in\s+(?:my\s+)?stool|rectal\s+bleeding|bloody\s+stool|vomiting\s+blood|coughing\s+up\s+blood|melena|tarry\s+stool)\b/i },
  { concept: 'nausea / vomiting', keywords: ['nausea', 'vomiting'], regex: /\b(nausea|vomiting|queasy|throwing\s+up)\b/i },
  { concept: 'diarrhea / loose stools', keywords: ['diarrhea', 'watery'], regex: /\b(diarrhea|loose\s+stools?|watery\s+stools?)\b/i },
  { concept: 'chest pain / shortness of breath', keywords: ['chest pain', 'shortness of breath'], regex: /\b(chest\s+pain|shortness\s+of\s+breath|trouble\s+breathing)\b/i },
  { concept: 'pregnancy', keywords: ['pregnant', 'pregnancy'], regex: /\b(pregnant|pregnancy)\b/i },
  { concept: 'testicular / scrotal pain', keywords: ['testicular pain', 'scrotal swelling'], regex: /\b(testicular\s+pain|pain\s+in\s+testicl|scrotal\s+(?:pain|swelling))\b/i },
  { concept: 'weight loss', keywords: ['weight loss'], regex: /\b(weight\s+loss|losing\s+weight)\b/i },
  { concept: 'thunderclap sudden onset', keywords: ['thunderclap', 'sudden worst'], regex: /\b(thunderclap|explosive)\b/i },
  { concept: 'head injury / trauma', keywords: ['head injury', 'trauma'], regex: /\b(head\s+injury|trauma|fall|accident)\b/i },
  { concept: 'cough', keywords: ['cough', 'coughing'], regex: /\b(cough(?:ing)?|dry\s+cough|wet\s+cough|phlegm|sputum)\b/i },
  { concept: 'rash', keywords: ['rash', 'hives'], regex: /\b(rash|hives|skin\s+spots)\b/i },
  { concept: 'stiff neck', keywords: ['stiff neck', 'nuchal rigidity'], regex: /\b(stiff\s+neck|neck\s+stiffness|nuchal\s+rigidity)\b/i },
  { concept: 'vision changes', keywords: ['blurred vision', 'double vision', 'floaters', 'halos'], regex: /\b(blurred\s+vision|double\s+vision|vision\s+loss|floaters|halos)\b/i },
];

const STEM_PREFIX_KEYWORDS = new Set([
  'epicondyl', 'wheez', 'intoxicat', 'ferment', 'diverticul',
  'pancreat', 'hyperventilat', 'bruis', 'photosensitiv', 'pancrea',
]);

const EXACT_TOKEN_KEYWORDS = new Set([
  'acne', 'acnes', 'flu', 'red', 'hot', 'ear', 'arm', 'leg', 'gas',
  'dka', 'ibs', 'uti', 'tmj', 'tia', 'svt', 'afib', 'gerd', 'mcas',
  'pots', 'mals', 'crps', 'heds', 'mefv', 'sunct', 'b12', 'c1', 'pnh',
  'itp', 'sle', 'ana', 'pid', 'csf', 'igm', 'ruq', 'rlq', 'llq', 'luq',
]);

const KEYWORD_REGEX_CACHE = new Map<string, RegExp>();

function hasClinicalKeyword(textLower: string, kw: string): boolean {
  const clean = kw.trim().toLowerCase();
  if (!clean) return false;
  let re = KEYWORD_REGEX_CACHE.get(clean);
  if (!re) {
    const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    if (STEM_PREFIX_KEYWORDS.has(clean)) {
      re = new RegExp(`(?<![a-z0-9])${escaped}`, 'i');
    } else if (EXACT_TOKEN_KEYWORDS.has(clean) || clean.length <= 3) {
      re = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i');
    } else {
      re = new RegExp(`(?<![a-z0-9])${escaped}(?:s|es|ed|ing)?(?![a-z0-9])`, 'i');
    }
    KEYWORD_REGEX_CACHE.set(clean, re);
  }
  return re.test(textLower);
}

export function extractComprehensiveClinicalSignals(
  input: AnonymizedClinicalInput
): ExtractedClinicalSignals {
  const heightMeters = input.heightCm > 0 ? input.heightCm / 100 : 0;
  const bmi =
    heightMeters > 0 && input.weightKg > 0
      ? Number((input.weightKg / (heightMeters * heightMeters)).toFixed(1))
      : null;

  const bmiCategory: ExtractedClinicalSignals['bmiCategory'] =
    bmi === null
      ? 'unknown'
      : bmi < 18.5
        ? 'underweight'
        : bmi < 25
          ? 'normal'
          : bmi < 30
            ? 'overweight'
            : 'elevated';

  const sleepStatus: ExtractedClinicalSignals['sleepStatus'] =
    input.sleepHours < 6
      ? 'deprived'
      : input.sleepHours < 7
        ? 'borderline'
        : input.sleepHours <= 9
          ? 'adequate'
          : 'extended';

  const narrativeSource = [
    input.freeTextDescription,
    input.medicalHistory,
    input.conditionsAndAllergies,
    input.anatomicalNotes,
    input.medications,
    input.familyHistory,
    input.reproductiveHistory?.reproductiveOrGenderAffirmingSurgery,
  ]
    .filter(Boolean)
    .join('. ');

  const clauses = narrativeSource
    .split(/[.;!?\n]+/)
    .map((c) => c.trim())
    .filter((c) => c.length > 2);

  const positiveFreeTextPhrases: string[] = [];
  const uncertainFreeTextPhrases: string[] = [];
  const negatedConceptsSet = new Set<string>();
  const negationCueRegex =
    /\b(?:no|not|without|never|denies|not\s+having|never\s+had)\s+([^,;.\n]+?)(?=\s*(?:,|;|\.|\n|$|\b(?:but|just|however|although|though|except|only|instead|yet|whereas|while)\b))/gi;
  const uncertaintyCueRegex =
    /\b(?:maybe|possibly|not\s+sure|unsure|might\s+be|unclear|think\s+i\s+might|could\s+be|hard\s+to\s+tell|mildly\s+unsure)\b/i;

  for (const clause of clauses) {
    let match: RegExpExecArray | null;
    negationCueRegex.lastIndex = 0;
    while ((match = negationCueRegex.exec(clause)) !== null) {
      const negatedSpan = match[1] || '';
      for (const check of NEGATION_CHECKS) {
        if (check.regex.test(negatedSpan)) {
          negatedConceptsSet.add(check.concept);
        }
      }
    }

    const positiveHalf = clause
      .replace(
        /\b(no|not|without|never|denies|not\s+having|never\s+had)\s+(?!(?:alcohol|drinking|drinks|sweat(?:ing)?|pregnant|pregnancy)\b).*?(?=\s*(?:,|;|\.|\n|$|\b(?:but|just|however|although|though|except|only|instead|yet|whereas|while)\b))/gi,
        ''
      )
      .replace(/^[,\s]+|[,\s]+$/g, '')
      .trim();

    if (positiveHalf.length >= 4) {
      if (uncertaintyCueRegex.test(positiveHalf)) {
        uncertainFreeTextPhrases.push(positiveHalf);
      }
      positiveFreeTextPhrases.push(positiveHalf);
    }
  }

  const negatedConcepts = Array.from(negatedConceptsSet);

  const positiveCombined = [
    ...positiveFreeTextPhrases,
    ...input.selectedSymptoms,
    input.symptomFrequency || '',
    input.anatomicalNotes || '',
  ]
    .filter(Boolean)
    .join(' ');

  const extractedTriggers = TRIGGER_CLUE_PATTERNS
    .filter((p) => p.regex.test(positiveCombined))
    .map((p) => p.label);

  const qualityCandidates = [
    'throbbing', 'pulsating', 'band-like', 'dull', 'sharp', 'stabbing', 'burning', 'gnawing',
    'cramping', 'bloating', 'gas', 'watery', 'mucus', 'alternating', 'tight', 'stiff',
    'tingling', 'numbness', 'pins-and-needles', 'wheezing', 'flutter', 'skipped beats',
    'itchy', 'peeling', 'cracked', 'blistered', 'swollen', 'clicking', 'radiating', 'shooting',
    'colicky', 'wave-like', 'spotting', 'heavy bleeding', 'discharge',
  ];
  const lowerPos = positiveCombined.toLowerCase();
  const extractedQualities = qualityCandidates.filter((q) => lowerPos.includes(q));

  const tokenMatches = positiveFreeTextPhrases
    .join(' ')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  const allMeaningfulUserTokens = Array.from(new Set(tokenMatches)).slice(0, 40);

  // Fine-grained clinical specifics: laterality, radiation, voiding timing, blood source
  const hasLeft = /\b(left|lower[-\s]?left|upper[-\s]?left|llq|luq|left\s+side|left\s+ovary|left\s+testicle)\b/i.test(positiveCombined);
  const hasRight = /\b(right|lower[-\s]?right|upper[-\s]?right|rlq|ruq|right\s+side|right\s+ovary|right\s+testicle)\b/i.test(positiveCombined);
  const sideLaterality: ExtractedClinicalSignals['sideLaterality'] =
    hasLeft && hasRight ? 'bilateral' : hasLeft ? 'left' : hasRight ? 'right' : 'unspecified';

  let radiationPattern: string | null = null;
  if (/\b(spread(?:s|ing)?|radiat(?:es|ing)?)\s+(?:to|into|toward)\s+(?:the\s+|my\s+)?back\b/i.test(positiveCombined)) {
    radiationPattern = 'Pain radiating/spreading to the back';
  } else if (/\b(spread(?:s|ing)?|radiat(?:es|ing)?)\s+(?:to|into|toward)\s+(?:the\s+|my\s+)?(groin|shoulder|arm|jaw|leg|scrotum|tip\s+of\s+penis)\b/i.test(positiveCombined)) {
    radiationPattern = 'Pain radiating along referred nerve/visceral pathway (groin, shoulder, arm, or jaw)';
  } else if (/\b(stays?\s+in\s+one\s+(spot|location)|localized\s+to\s+one)\b/i.test(positiveCombined)) {
    radiationPattern = 'Localized pain staying in one location';
  }

  const hasWhileUr = /\b((?:pain|burn(?:ing)?|sting(?:ing)?)\s+(?:while|during)\s+(?:urinat(?:ing|ion)|peeing|voiding))\b/i.test(positiveCombined);
  const hasAfterUr = /\b((?:pain|burn(?:ing)?|ache|spasm|discomfort)\s+(?:right\s+)?after\s+(?:finish(?:ing)?\s+)?(?:urinat(?:ing|ion)|peeing|voiding))\b/i.test(positiveCombined);
  const urinaryTiming: ExtractedClinicalSignals['urinaryTiming'] =
    hasWhileUr && hasAfterUr
      ? 'both'
      : hasAfterUr
        ? 'after_urinating'
        : hasWhileUr
          ? 'while_urinating'
          : 'unspecified';

  const hasUrineBlood = /\b(blood\s+in\s+(my\s+)?urine|pink(?:ish)?\s+urine|red\s+urine|hematuria)\b/i.test(positiveCombined) && !negatedConcepts.includes('blood in urine');
  const hasStoolBlood = /\b(blood\s+in\s+(my\s+)?stool|rectal\s+bleeding|bloody\s+stool|black\s+tarry\s+stool)\b/i.test(positiveCombined);
  const hasVaginalBlood = /\b(vaginal\s+bleeding|abnormal\s+bleeding|spotting|heavy\s+(?:menstrual\s+)?bleeding|soaking\s+pad)\b/i.test(positiveCombined);
  const bloodSourcesCount = [hasUrineBlood, hasStoolBlood, hasVaginalBlood].filter(Boolean).length;
  const bloodSource: ExtractedClinicalSignals['bloodSource'] =
    bloodSourcesCount > 1
      ? 'multiple'
      : hasUrineBlood
        ? 'urine'
        : hasStoolBlood
          ? 'stool'
          : hasVaginalBlood
            ? 'vaginal'
            : 'unspecified';

  // Fine-grained upper-extremity and abdominal sub-zone disambiguation
  let upperExtremitySite: ExtractedClinicalSignals['upperExtremitySite'] = 'unspecified';
  if (/\b(thumb[-\s]?side|radial\s+(?:wrist|styloid)|de\s+quervain|finkelstein|moving\s+thumb)\b/i.test(positiveCombined)) {
    upperExtremitySite = 'thumb_side_wrist';
  } else if (/\b(little[-\s]?finger|pinky[-\s]?side|ulnar\s+(?:wrist|side)|tfcc|guyon)\b/i.test(positiveCombined)) {
    upperExtremitySite = 'pinky_side_wrist';
  } else if (/\b(carpal\s+tunnel|median\s+nerve)\b/i.test(positiveCombined) || (/\bwrist\b/i.test(positiveCombined) && /\b(numb|tingling|pins[\s-]+and[\s-]+needles)\b/i.test(positiveCombined))) {
    upperExtremitySite = 'palmar_nerve_wrist';
  } else if (/\b(outer\s+(?:bony\s+)?(?:side\s+of\s+)?elbow|lateral\s+epicondyl|tennis\s+elbow)\b/i.test(positiveCombined)) {
    upperExtremitySite = 'outer_elbow';
  } else if (/\b(rotator\s+cuff|shoulder\s+(?:pain|stiffness|ache)|overhead|lying\s+on\s+(?:my\s+)?shoulder|armpit)\b/i.test(positiveCombined) || input.subLocationId === 'shoulder_armpit') {
    upperExtremitySite = 'shoulder';
  } else if (/\b(mid[-\s]?forearm|forearm\s+(?:pain|ache|muscle|tendon)|pronator)\b/i.test(positiveCombined)) {
    upperExtremitySite = 'forearm';
  }

  let abdomenZone: ExtractedClinicalSignals['abdomenZone'] = 'unspecified';
  if (/\b(lower[-\s]?right|right\s+lower|rlq|appendix)\b/i.test(positiveCombined)) {
    abdomenZone = 'right_lower';
  } else if (/\b(lower[-\s]?left|left\s+lower|llq|diverticul)\b/i.test(positiveCombined)) {
    abdomenZone = 'left_lower';
  } else if (/\b(upper[-\s]?right|right\s+upper|ruq|gallbladder|biliary|cholecyst)\b/i.test(positiveCombined)) {
    abdomenZone = 'right_upper';
  } else if (/\b(upper[-\s]?left|left\s+upper|luq|spleen)\b/i.test(positiveCombined)) {
    abdomenZone = 'left_upper';
  } else if (/\b(epigastric|epigastrium|upper\s+middle\s+(?:abdom|belly|stomach))\b/i.test(positiveCombined)) {
    abdomenZone = 'epigastric';
  } else if (/\b(periumbilical|around\s+(?:the\s+)?navel|umbilical)\b/i.test(positiveCombined)) {
    abdomenZone = 'periumbilical';
  } else if (/\b(suprapubic|above\s+pubic)\b/i.test(positiveCombined)) {
    abdomenZone = 'suprapubic';
  } else if (/\b(diffuse|generalized|all\s+over\s+(?:the\s+)?abdom)\b/i.test(positiveCombined)) {
    abdomenZone = 'diffuse';
  } else if (/\b(lower\s+abdomen|lower\s+belly|pelvic)\b/i.test(positiveCombined) || input.subLocationId === 'lower_belly') {
    abdomenZone = 'lower';
  } else if (/\b(upper\s+abdomen|upper\s+belly|stomach\s+burning|heartburn)\b/i.test(positiveCombined) || input.subLocationId === 'belly_stomach') {
    abdomenZone = 'upper';
  } else if (input.subLocationId === 'abdomen') {
    abdomenZone = 'general';
  }

  const crossSystemSet = new Set<string>();
  if (/\b(abdom|belly|stomach|bloating|cramping|stool|diarrhea|constipation|nausea|vomit|heartburn|reflux)\b/i.test(positiveCombined)) {
    crossSystemSet.add('Gastrointestinal');
  }
  if (/\b(hive|rash|flushing|itchy|peeling|blister|burning\s+skin|welts)\b/i.test(positiveCombined)) {
    crossSystemSet.add('Dermatologic / Mast-Cell');
  }
  if (/\b(headache|migraine|dizzy|vertigo|tingling|numbness|tremor|slurred|brain\s+fog|intoxicat)\b/i.test(positiveCombined)) {
    crossSystemSet.add('Neurologic / Autonomic');
  }
  if (/\b(palpitation|heart\s+rac|flutter|tachycardia|standing|orthostatic|wheez|breathless)\b/i.test(positiveCombined)) {
    crossSystemSet.add('Cardiopulmonary / Orthostatic');
  }
  if (/\b(fever|chills|cold\s+intolerance|thyroid|dark\s+urine|purple\s+urine|odor|weight\s+loss|night\s+sweat|jaundice)\b/i.test(positiveCombined)) {
    crossSystemSet.add('Systemic / Metabolic');
  }
  if (/\b(anemia|pallor|pale\s+skin|petechiae|bruis|bleeding\s+gums|nosebleed|lymph\s+node|swollen\s+glands|spleen|splenomegaly|bone\s+pain|platelets|leukemia|lymphoma|myeloma|polycythemia)\b/i.test(positiveCombined)) {
    crossSystemSet.add('Hematologic / Lymphatic / Bone Marrow');
  }
  if (/\b(menstrual|period|vaginal|uterus|ovary|ovarian|pelvic|cervix|pregnan|menopaus|testicl|testicular|scrot|penis|penile|prostate|urinat|hematuria)\b/i.test(positiveCombined)) {
    crossSystemSet.add('Reproductive / Pelvic / Urinary');
  }
  const crossSystemInvolvement = Array.from(crossSystemSet);

  const detectedParadoxClues: string[] = [];
  for (const d of COMPREHENSIVE_DISEASE_CATALOG) {
    if (d.paradoxRegex && d.paradoxRegex.test(positiveCombined)) {
      detectedParadoxClues.push(`${d.name} marker detected (${d.tier === 'tier_3_ultra_rare' ? 'Tier 3 Zebra' : 'Tier 2 Complex'})`);
    }
  }

  const anatomyEntries = Object.entries(input.anatomyStatus || {})
    .filter(([, status]) => Boolean(status))
    .map(([organ, status]) => `${organ}:${status}`);

  const sectionUtilizationSummary: string[] = [
    `Measurements & Sex: Age ${input.ageYears} yrs${input.biologicalSex ? `, Biological sex: ${input.biologicalSex}` : ''}, Height ${input.heightCm} cm, Weight ${input.weightKg} kg${bmi ? ` (BMI ${bmi} kg/m²)` : ''}, Sleep ${input.sleepHours} hrs/night (${sleepStatus})`,
    ...(anatomyEntries.length > 0 ? [`Reported Anatomy Status: ${anatomyEntries.join(', ')}`] : []),
    `Anatomical Target: ${input.region} -> ${input.subLocationLabel} (${input.bodyView} view${sideLaterality !== 'unspecified' ? `, side: ${sideLaterality}` : ''})`,
    `Severity, Onset & Frequency: ${input.severity} intensity, onset ${input.onset}${input.symptomFrequency?.trim() ? `, frequency: ${input.symptomFrequency.trim()}` : ''}`,
    `Checked Symptoms: ${input.selectedSymptoms.length} selected`,
    ...(input.freeTextDescription.trim()
      ? [`Own-Words Description (${allMeaningfulUserTokens.length} extracted cues): "${input.freeTextDescription.trim().slice(0, 180)}${input.freeTextDescription.trim().length > 180 ? '...' : ''}"`]
      : []),
    ...(input.medicalHistory.trim()
      ? [`Medical History: "${input.medicalHistory.trim().slice(0, 140)}"`]
      : []),
    ...(input.conditionsAndAllergies.trim()
      ? [`Existing Conditions & Allergies: "${input.conditionsAndAllergies.trim().slice(0, 140)}"`]
      : []),
    ...(input.medications?.trim() ? [`Current Medications: "${input.medications.trim().slice(0, 120)}"`] : []),
    ...(input.familyHistory?.trim() ? [`Family History: "${input.familyHistory.trim().slice(0, 120)}"`] : []),
    ...(extractedTriggers.length > 0
      ? [`Detected Triggers/Modifiers: ${extractedTriggers.join('; ')}`]
      : []),
    ...(crossSystemInvolvement.length > 1
      ? [`Cross-System Involvement (${crossSystemInvolvement.length} systems): ${crossSystemInvolvement.join(', ')}`]
      : []),
    ...(detectedParadoxClues.length > 0
      ? [`High-Specificity Paradox / Rare Markers: ${detectedParadoxClues.join('; ')}`]
      : []),
    ...(negatedConcepts.length > 0
      ? [`Patient-Ruled-Out Signs: No ${negatedConcepts.join(', no ')}`]
      : []),
  ];

  return {
    bmi,
    bmiCategory,
    sleepStatus,
    positiveFreeTextPhrases,
    uncertainFreeTextPhrases,
    extractedTriggers,
    extractedQualities,
    negatedConcepts,
    allMeaningfulUserTokens,
    detectedParadoxClues,
    crossSystemInvolvement,
    sideLaterality,
    radiationPattern,
    urinaryTiming,
    bloodSource,
    upperExtremitySite,
    abdomenZone,
    sectionUtilizationSummary,
  };
}

export function extractStructuredSymptomProfile(
  input: AnonymizedClinicalInput,
  signals: ExtractedClinicalSignals
): StructuredSymptomProfile {
  const confirmedSymptoms = Array.from(
    new Set([
      ...input.selectedSymptoms,
      ...signals.positiveFreeTextPhrases.filter(
        (p) => !signals.uncertainFreeTextPhrases.includes(p)
      ),
    ])
  ).slice(0, 12);

  const deniedSymptoms = signals.negatedConcepts.map((c) => `Denied: ${c}`);

  const uncertainOrUnclearSymptoms = [...signals.uncertainFreeTextPhrases];
  if (input.reproductiveHistory?.pregnancyPossible === 'not_sure') {
    uncertainOrUnclearSymptoms.push('Pregnancy status uncertain (not yet tested)');
  }
  if (input.reproductiveHistory?.hasMenstrualPeriods === 'not_sure') {
    uncertainOrUnclearSymptoms.push('Current menstrual period status uncertain');
  }
  for (const [organ, status] of Object.entries(input.anatomyStatus || {})) {
    if (status === 'not_sure') {
      uncertainOrUnclearSymptoms.push(`${organ} presence marked as not sure`);
    }
  }

  // Strictly separate unknown / unreported findings from explicitly denied symptoms
  const lowerAll = `${input.subLocationId} ${input.selectedSymptoms.join(' ')} ${input.freeTextDescription} ${input.medicalHistory} ${input.conditionsAndAllergies}`.toLowerCase();
  const deniedJoined = signals.negatedConcepts.join(' ').toLowerCase();
  const unknownOrUnreportedSymptoms: string[] = [];

  const checkUnknown = (label: string, posPattern: RegExp, negKey: string) => {
    if (!posPattern.test(lowerAll) && !deniedJoined.includes(negKey)) {
      unknownOrUnreportedSymptoms.push(`${label}: Unknown / not reported (not explicitly denied)`);
    }
  };
  checkUnknown('Fever or chills', /\b(fever|chills|temperature)\b/i, 'fever');
  checkUnknown('Numbness or tingling', /\b(numb|tingling|pins[\s-]+and[\s-]+needles)\b/i, 'numbness');
  if (['wrist', 'upper_arm_elbow', 'shoulder_armpit', 'hands_palms', 'fingers_thumbs'].includes(input.subLocationId)) {
    checkUnknown('Shoulder overhead pain', /\b(shoulder|overhead)\b/i, 'shoulder');
    checkUnknown('Thumb-movement pain', /\b(thumb\s+pain|moving\s+thumb|finkelstein)\b/i, 'thumb');
  }
  if (!signals.radiationPattern) {
    unknownOrUnreportedSymptoms.push('Pain radiation / spreading pattern: Unknown / not reported');
  }
  if (!input.symptomFrequency?.trim() && !/\b(constant|intermittent|daily|weekly|hourly)\b/i.test(lowerAll)) {
    unknownOrUnreportedSymptoms.push('Exact episode frequency (constant vs intermittent): Unknown / not reported');
  }
  if (!/\b(weight\s+loss|night\s+sweat)\b/i.test(lowerAll) && !deniedJoined.includes('weight loss')) {
    unknownOrUnreportedSymptoms.push('Unexplained weight loss or night sweats: Unknown / not reported');
  }

  const relevantMedicalHistory: string[] = [];
  if (input.medicalHistory.trim()) relevantMedicalHistory.push(`Past history: ${input.medicalHistory.trim()}`);
  if (input.conditionsAndAllergies.trim()) relevantMedicalHistory.push(`Conditions/Allergies: ${input.conditionsAndAllergies.trim()}`);
  if (input.medications?.trim()) relevantMedicalHistory.push(`Medications: ${input.medications.trim()}`);
  if (input.familyHistory?.trim()) relevantMedicalHistory.push(`Family history: ${input.familyHistory.trim()}`);
  if (input.reproductiveHistory?.hasMenstrualPeriods) {
    relevantMedicalHistory.push(`Currently has menstrual periods: ${input.reproductiveHistory.hasMenstrualPeriods}`);
  }
  if (input.reproductiveHistory?.lastPeriodText?.trim()) {
    relevantMedicalHistory.push(`Last menstrual period: ${input.reproductiveHistory.lastPeriodText.trim()}`);
  }
  if (input.reproductiveHistory?.pregnancyPossible) {
    relevantMedicalHistory.push(`Pregnancy possibility: ${input.reproductiveHistory.pregnancyPossible}`);
  }
  if (input.reproductiveHistory?.reproductiveOrGenderAffirmingSurgery?.trim()) {
    relevantMedicalHistory.push(`Reproductive/gender-affirming care: ${input.reproductiveHistory.reproductiveOrGenderAffirmingSurgery.trim()}`);
  }
  if (input.anatomicalNotes?.trim()) {
    relevantMedicalHistory.push(`Anatomical context notes: ${input.anatomicalNotes.trim()}`);
  }

  const missingInformation: string[] = [
    'In-person physical examination and vital signs',
  ];
  if (/\b(urin[a-z]*|bladder|dysuria|flank|kidney|prostate)\b/i.test(lowerAll)) {
    missingInformation.push('Urinalysis & urine culture / targeted renal or bladder imaging');
  }
  if (
    /\b(period|pelvic|ovary|ovaries|uterus|vaginal|missed\s+period)\b/i.test(lowerAll) &&
    input.reproductiveHistory?.pregnancyPossible !== 'no' &&
    input.reproductiveHistory?.pregnancyPossible !== 'not_applicable'
  ) {
    missingInformation.push('Urine or serum beta-hCG pregnancy test and pelvic ultrasound');
  }
  if (/\b(testicl[a-z]*|scrot[a-z]*|epididym[a-z]*)\b/i.test(lowerAll)) {
    missingInformation.push('Scrotal color Doppler ultrasound and physical cremasteric reflex check');
  }
  if (['wrist', 'upper_arm_elbow', 'shoulder_armpit'].includes(input.subLocationId)) {
    missingInformation.push('Targeted orthopedic/neurologic maneuvers (Finkelstein, Phalen/Tinel, resisted wrist extension, or shoulder arc)');
  }
  if (!input.symptomFrequency?.trim()) {
    missingInformation.push('Exact episode frequency (constant vs intermittent pattern)');
  }
  if (!input.medications?.trim()) {
    missingInformation.push('Complete list of current medications, NSAIDs, or hormones');
  }

  const importantRiskFactors: string[] = [];
  if (input.ageYears >= 50) importantRiskFactors.push(`Age ${input.ageYears} yrs (vascular/oncologic/metabolic screen relevance)`);
  if (signals.bmiCategory === 'overweight' || signals.bmiCategory === 'elevated') {
    importantRiskFactors.push(`Elevated BMI (${signals.bmi} kg/m²)`);
  } else if (signals.bmiCategory === 'underweight') {
    importantRiskFactors.push(`Low BMI (${signals.bmi} kg/m²)`);
  }
  if (signals.sleepStatus === 'deprived') {
    importantRiskFactors.push(`Sleep deprivation (${input.sleepHours} hrs/night)`);
  }
  if (input.reproductiveHistory?.pregnancyPossible === 'yes' || input.reproductiveHistory?.pregnancyPossible === 'not_sure') {
    importantRiskFactors.push('Possible pregnancy (ectopic pregnancy must be excluded when pelvic pain or bleeding occurs)');
  }
  if (/\b(nsaid|ibuprofen|naproxen|aspirin)\b/i.test(`${input.medications || ''} ${input.medicalHistory} ${input.freeTextDescription}`)) {
    importantRiskFactors.push('NSAID/anti-inflammatory exposure (gastric irritation risk)');
  }
  if (input.familyHistory?.trim()) {
    importantRiskFactors.push(`Reported family history: ${input.familyHistory.trim()}`);
  }

  const timingNotes: string[] = [];
  if (signals.radiationPattern) timingNotes.push(signals.radiationPattern);
  if (signals.urinaryTiming !== 'unspecified') {
    timingNotes.push(
      signals.urinaryTiming === 'while_urinating'
        ? 'Pain WHILE urinating'
        : signals.urinaryTiming === 'after_urinating'
          ? 'Pain AFTER urinating'
          : 'Pain both during and after urinating'
    );
  }
  if (signals.bloodSource !== 'unspecified') {
    timingNotes.push(`Bleeding source: ${signals.bloodSource}`);
  }
  if (signals.extractedTriggers.length > 0) {
    timingNotes.push(signals.extractedTriggers.join('; '));
  }

  const anatomyEntries = Object.entries(input.anatomyStatus || {})
    .filter(([, st]) => Boolean(st))
    .map(([organ, st]) => `${organ}:${st}`);

  const demographics: NonNullable<StructuredSymptomProfile['demographics']> = {
    age: `${input.ageYears} years`,
    biologicalSex: input.biologicalSex || 'not specified',
    anatomyContext:
      anatomyEntries.length > 0
        ? `Reported organs: ${anatomyEntries.join(', ')}`
        : 'No explicit organ status provided (anatomy never inferred from sex alone)',
    heightWeightBmi: `${input.heightCm} cm / ${input.weightKg} kg${signals.bmi ? ` (BMI ${signals.bmi} kg/m²)` : ''}`,
  };

  const symptomCharacteristics: NonNullable<StructuredSymptomProfile['symptomCharacteristics']> = {
    painQuality: signals.extractedQualities.join(', ') || 'Unknown / not specified',
    radiation: signals.radiationPattern || 'Unknown / not reported',
    triggers: signals.extractedTriggers.filter((t) => !t.startsWith('relieved')).join('; ') || 'Unknown / none reported',
    relievingFactors: signals.extractedTriggers.filter((t) => t.startsWith('relieved')).join('; ') || 'Unknown / not reported',
    timeOfDayPatterns: signals.extractedTriggers.filter((t) => /morning|night/i.test(t)).join('; ') || 'Unknown / not reported',
    activityAndMealRelationship:
      signals.extractedTriggers.filter((t) => /eating|meals|dairy|gluten|fatty|gripping|stairs|lifting/i.test(t)).join('; ') ||
      'Unknown / not reported',
  };

  const clinicalSpecifics: NonNullable<StructuredSymptomProfile['clinicalSpecifics']> = {
    exactLocation: `${input.subLocationLabel} (${input.region})`,
    sideLaterality: signals.sideLaterality,
    duration: input.onset,
    frequency: input.symptomFrequency?.trim() || 'Unknown / not specified',
    severity: input.severity,
    onsetAndProgression: signals.radiationPattern || `Onset: ${input.onset}`,
    triggersAndRelievers: timingNotes.join(' · ') || 'None specified',
    biologicalAndAnatomicalContext: [
      input.biologicalSex ? `Biological sex: ${input.biologicalSex}` : 'Biological sex: unspecified',
      anatomyEntries.length > 0 ? `Organs: ${anatomyEntries.join(', ')}` : 'Organs: unspecified',
      input.reproductiveHistory?.pregnancyPossible ? `Pregnancy possible: ${input.reproductiveHistory.pregnancyPossible}` : '',
    ]
      .filter(Boolean)
      .join(' | '),
    medications: input.medications?.trim() || 'None reported',
    familyHistory: input.familyHistory?.trim() || 'None reported',
  };

  return {
    confirmedSymptoms,
    deniedSymptoms,
    uncertainOrUnclearSymptoms: uncertainOrUnclearSymptoms.slice(0, 6),
    unknownOrUnreportedSymptoms: unknownOrUnreportedSymptoms.slice(0, 7),
    relevantMedicalHistory,
    missingInformation: Array.from(new Set(missingInformation)).slice(0, 6),
    importantRiskFactors,
    demographics,
    symptomCharacteristics,
    clinicalSpecifics,
  };
}

// Explicit symptom cues that unambiguously pinpoint torso/GI/reproductive/urinary or lower-body anatomy
// even if the user left the body selector at its initial default or used "Show All Body Symptoms".
const EXPLICIT_TORSO_GI_MARKERS = [
  'abdomen', 'abdomin', 'abdominal', 'stomach pain', 'stomach ache', 'belly pain', 'belly ache',
  'bloating', 'cramping', 'loose', 'watery stools', 'diarrhea', 'constipation',
  'infrequent, hard', 'bowel', 'stool', 'heartburn', 'acid rising', 'acid burning',
  'upper belly', 'lower belly', 'upper-right', 'right upper', 'ruq', 'lower-right', 'lower-left', 'navel', 'ibs', 'irritable bowel',
  'gerd', 'gastritis', 'ulcer', 'peptic', 'lactose', 'dairy', 'gluten', 'celiac', 'gallbladder', 'cholecystitis', 'hepatitis', 'jaundice', 'food poisoning', 'hernia', 'bulge',
  'urinating', 'dysuria', 'flank', 'kidney', 'rib', 'palpitations', 'heart flutter', 'phlegm', 'sputum', 'cough',
  'wheezing', 'pneumonia', 'pericarditis', 'pneumothorax', 'carpal tunnel', 'knuckles', 'finger joints', 'palms or fingers', 'fingernails',
  'chest pain', 'chest pressure', 'chest tightness', 'squeezing sensation', 'crushing chest', 'squeezing chest',
  'shortness of breath', 'unable to breathe', 'can\'t breathe', 'rigid belly', 'rigid abdomen',
  'vomiting blood', 'black tarry', 'lower back pain', 'back pain',
  // Reproductive & Urinary explicit markers
  'blood in urine', 'hematuria', 'pain while urinating', 'pain after urinating',
  'menstrual', 'missed period', 'irregular period', 'heavy menstrual', 'vaginal', 'ovary', 'ovarian',
  'uterus', 'uterine', 'cervix', 'pelvic pain', 'pregnant', 'pregnancy', 'ectopic', 'endometriosis', 'pcos',
  'menopause', 'hot flashes', 'testicle', 'testicles', 'testicular', 'scrotum', 'scrotal',
  'penis', 'penile', 'prostate', 'prostatitis', 'epididymitis', 'torsion',
];

const EXPLICIT_LOWER_BODY_MARKERS = [
  'big toe', 'toe joint', 'toenail', 'between the toes', 'heel or bottom arch', 'heel or arch',
  'plantar', 'kneecap', 'knee pain', 'swollen knee', 'hot swollen knee', 'climbing stairs', 'shin bone',
  'calf cramping', 'ankle pain', 'swollen ankle', 'foot pain', 'hip pain', 'rolling the foot',
  'soles of feet', 'burning feet', 'hot feet', 'red feet', 'down one leg', 'sciatica',
  'outer side of hip', 'move legs', 'both legs', 'ascending weakness', 'cellulitis',
];

const EXPLICIT_HEAD_MARKERS = [
  'throbbing or pulsating headache', 'band-like pressure around forehead',
  'bright light or loud noise', 'migraine', 'earache', 'tinnitus', 'blocked ear', 'hearing loss', 'fluctuating hearing',
  'cheekbones', 'runny nose', 'sneezing', 'sore, scratchy throat', 'toothache',
  'bleeding gums', 'jaw soreness', 'clicking near ear', 'puffy eyelid', 'red, itchy, watery',
  'halos around lights', 'rainbow halos', 'floaters', 'flashes of light', 'curtain over', 'eye pain', 'blurred vision', 'double vision', 'drooping eyelid',
  'neck stiffness', 'stiff neck', 'vertigo', 'post-nasal', 'eyelid', 'stye', 'loss of taste', 'loss of smell',
];

const EXPLICIT_WHOLE_BODY_BLOOD_MARKERS = [
  'petechiae', 'pinpoint red', 'easy bruising', 'unexplained bruising', 'bleeding gums',
  'swollen lymph', 'lymph node', 'drenching night sweat', 'unintentional weight loss',
  'deep bone pain', 'aquagenic pruritus', 'after a warm shower', 'dark tea/cola-colored urine',
  'cola-colored urine', 'morning urine', 'leukemia', 'lymphoma', 'myeloma', 'polycythemia',
  'amyloidosis', 'macroglossia', 'raccoon eyes', 'pica', 'spoon-shaped nails',
  'enlarged spleen', 'splenomegaly', 'blood clot', 'thrombosis',
  'influenza', 'malaria', 'typhoid', 'chikungunya', 'dengue', 'ketoacidosis', 'dka', 'fruity breath',
  'lyme', 'tick bite', 'erythema migrans', 'bulls-eye', 'cyclic fever', 'shaking chills', 'rigors',
];

function resolveEffectiveRegion(
  input: AnonymizedClinicalInput,
  positiveText: string
): 'head' | 'torso' | 'lower_body' | 'whole_body' {
  const lower = positiveText.toLowerCase();

  const hasExplicitHead = EXPLICIT_HEAD_MARKERS.some((m) => lower.includes(m));
  const hasExplicitTorsoGi = EXPLICIT_TORSO_GI_MARKERS.some((m) => lower.includes(m));
  const hasExplicitLower = EXPLICIT_LOWER_BODY_MARKERS.some((m) => lower.includes(m));
  const hasExplicitWholeBlood = EXPLICIT_WHOLE_BODY_BLOOD_MARKERS.some((m) => lower.includes(m));

  if (input.region !== 'head') {
    return input.region;
  }

  if (!hasExplicitHead && hasExplicitWholeBlood && !hasExplicitTorsoGi && !hasExplicitLower) {
    return 'whole_body';
  }
  if (!hasExplicitHead && hasExplicitTorsoGi && !hasExplicitLower) {
    return 'torso';
  }
  if (!hasExplicitHead && hasExplicitLower && !hasExplicitTorsoGi) {
    return 'lower_body';
  }
  return input.region;
}

export function getTierDisplayLabel(tier: DiagnosticTier): string {
  if (tier === 'tier_3_ultra_rare') return 'Tier 3 · Ultra-Rare / Zebra';
  if (tier === 'tier_2_rare') return 'Tier 2 · Rare / Complex Syndrome';
  return 'Tier 1 · Common Condition';
}

export const RARE_DIFFERENTIAL_FRAMING =
  'Clinical Differential to Investigate / Discuss with a Physician';

function buildDivergenceDecisionPoint(
  primary: DiseaseDefinition,
  alternative: DiseaseDefinition
): string {
  const primaryTier = primary.tier || 'tier_1_common';
  const altTier = alternative.tier || 'tier_1_common';

  if (primaryTier !== 'tier_1_common' && primary.divergenceMarker) {
    return `${primary.divergenceMarker} Separating ${primary.name} (${getTierDisplayLabel(primaryTier)}) from ${alternative.name} (${getTierDisplayLabel(altTier)}) hinges on confirming whether those atypical or cross-system markers appear consistently on clinical testing.`;
  }
  if (altTier !== 'tier_1_common' && alternative.divergenceMarker) {
    return `${alternative.divergenceMarker} Right now ${primary.name} (${getTierDisplayLabel(primaryTier)}) fits your baseline cluster more cleanly, whereas ${alternative.name} (${getTierDisplayLabel(altTier)}) would only move higher if those specific atypical triggers or biochemical markers are confirmed.`;
  }
  return `Between ${primary.name} (${getTierDisplayLabel(primaryTier)}) and ${alternative.name} (${getTierDisplayLabel(altTier)}), the deciding factor is whether symptoms follow classic localized criteria or involve broader systemic triggers.`;
}

function isOrganCompatible(
  disease: DiseaseDefinition,
  input: AnonymizedClinicalInput,
  combinedPositiveText: string
): { compatible: boolean; bonus: number } {
  const reqOrgans = disease.requiredOrgan;
  if (!reqOrgans || reqOrgans.length === 0) {
    return { compatible: true, bonus: 0 };
  }

  const anatomy = input.anatomyStatus || {};
  const anyPresent = reqOrgans.some((o) => anatomy[o] === 'present');
  const anyNotSure = reqOrgans.some((o) => anatomy[o] === 'not_sure');
  const allExplicitlyAbsent = reqOrgans.every((o) => anatomy[o] === 'absent');

  // If the patient explicitly indicated every required organ for this condition is absent, exclude it!
  if (allExplicitlyAbsent) {
    return { compatible: false, bonus: 0 };
  }

  // If explicitly marked present, evaluate openly regardless of biologicalSex selection (zero-assumption rule!)
  if (anyPresent) {
    return { compatible: true, bonus: 22 };
  }
  if (anyNotSure) {
    return { compatible: true, bonus: 6 };
  }

  const femaleOrgans = new Set<AnatomicalOrgan>(['uterus', 'ovaries', 'cervix', 'vagina']);
  const maleOrgans = new Set<AnatomicalOrgan>(['penis', 'testicles', 'prostate']);
  const needsFemaleOrgan = reqOrgans.every((o) => femaleOrgans.has(o));
  const needsMaleOrgan = reqOrgans.every((o) => maleOrgans.has(o));

  const reproText = [
    combinedPositiveText,
    input.anatomicalNotes || '',
    input.reproductiveHistory?.reproductiveOrGenderAffirmingSurgery || '',
    input.reproductiveHistory?.lastPeriodText || '',
  ]
    .join(' ')
    .toLowerCase();

  const mentionsFemaleCues =
    /\b(uterus|womb|ovary|ovaries|ovarian|vagina|vaginal|cervix|cervical|menstrual|period|pregnan|menopaus|hot\s+flash|endometriosis|pcos|fibroid)\b/i.test(
      reproText
    ) ||
    input.reproductiveHistory?.hasMenstrualPeriods === 'yes' ||
    input.reproductiveHistory?.pregnancyPossible === 'yes' ||
    input.subLocationId === 'female_reproductive_pelvic';

  const mentionsMaleCues =
    /\b(penis|penile|testicl|testicular|scrot|prostat|epididym|varicocele|hydrocele)\b/i.test(
      reproText
    ) || input.subLocationId === 'male_reproductive_groin';

  // Only suppress unspecified sex-specific organs if neither biological sex nor symptom text/repro history supports them
  if (needsFemaleOrgan && input.biologicalSex === 'male' && !mentionsFemaleCues) {
    return { compatible: false, bonus: 0 };
  }
  if (needsMaleOrgan && input.biologicalSex === 'female' && !mentionsMaleCues) {
    return { compatible: false, bonus: 0 };
  }

  return { compatible: true, bonus: 0 };
}

interface AnatomicalMatchCheck {
  bonus: number;
  penalty: number;
  compatibilityNote: string;
  isSevereMismatch: boolean;
}

function checkAnatomicalCompatibility(
  disease: DiseaseDefinition,
  input: AnonymizedClinicalInput,
  signals: ExtractedClinicalSignals,
  combinedPositiveText: string
): AnatomicalMatchCheck {
  const siteNote = disease.anatomicalSite || disease.primaryLocations.join(', ');
  let bonus = 0;
  let penalty = 0;
  let compatibilityNote = `Anatomically compatible with ${input.subLocationLabel} (${siteNote}).`;
  let isSevereMismatch = false;

  const hasElbowEvidence =
    /\b(outer\s+elbow|lateral\s+elbow|tennis\s+elbow|epicondyl)\b/i.test(combinedPositiveText) ||
    (input.subLocationId === 'upper_arm_elbow' && /\belbow\b/i.test(combinedPositiveText));
  const hasShoulderEvidence =
    /\b(shoulder|rotator\s+cuff|overhead|armpit|deltoid|subacromial|impingement)\b/i.test(combinedPositiveText) ||
    input.subLocationId === 'shoulder_armpit';
  const deniedShoulder = signals.negatedConcepts.some((c) => c.includes('shoulder'));
  const deniedNumbness = signals.negatedConcepts.some((c) => c.includes('numbness'));

  // 1. Elbow vs. Shoulder anatomical precision (Section 3 & Section 6)
  if (disease.id === 'rotator_cuff_tendinopathy') {
    if ((hasElbowEvidence && !hasShoulderEvidence) || deniedShoulder) {
      penalty += 85;
      isSevereMismatch = true;
      compatibilityNote =
        'Anatomical inconsistency: Rotator Cuff Tendinopathy involves the shoulder/subacromial space, whereas reported findings localize strictly to the elbow without supporting shoulder pain or overhead limitation.';
    } else if (hasShoulderEvidence) {
      bonus += 48;
      compatibilityNote = 'Strong anatomical match: symptoms localize to the shoulder / subacromial region.';
    }
  }
  if (disease.id === 'lateral_epicondylitis') {
    if (hasShoulderEvidence && !hasElbowEvidence) {
      penalty += 85;
      isSevereMismatch = true;
      compatibilityNote =
        'Anatomical inconsistency: Lateral Epicondylitis localizes to the outer elbow, whereas reported symptoms involve the shoulder without elbow findings.';
    } else if (hasElbowEvidence) {
      bonus += 52;
      compatibilityNote = 'Strong anatomical match: localized to the outer (lateral) elbow tendon origin.';
    }
  }

  // 2. Thumb-side (radial) wrist vs. Little-finger (ulnar) wrist vs. Carpal tunnel vs. Forearm
  const hasThumbSideWrist =
    signals.upperExtremitySite === 'thumb_side_wrist' ||
    /\b(thumb[-\s]?side|radial\s+(?:wrist|styloid)|moving\s+thumb|finkelstein|de\s+quervain)\b/i.test(combinedPositiveText);
  const hasPinkySideWrist =
    signals.upperExtremitySite === 'pinky_side_wrist' ||
    /\b(little[-\s]?finger|pinky[-\s]?side|ulnar\s+(?:wrist|side)|tfcc|guyon)\b/i.test(combinedPositiveText);
  const hasMedianTingling =
    /\b(numbness|tingling|pins[\s-]+and[\s-]+needles)\b/i.test(combinedPositiveText) &&
    !/\b(no\s+(?:finger\s+)?numbness|no\s+tingling)\b/i.test(input.freeTextDescription);
  const hasForearmOnly =
    signals.upperExtremitySite === 'forearm' &&
    !/\bwrist\b/i.test(combinedPositiveText) &&
    !hasMedianTingling;

  if (disease.id === 'de_quervains_tenosynovitis') {
    if (hasThumbSideWrist) {
      bonus += 58;
      compatibilityNote = "Strong anatomical match: radial (thumb-side) wrist tendon sheath.";
    } else if (hasPinkySideWrist || hasForearmOnly) {
      penalty += 55;
      isSevereMismatch = true;
      compatibilityNote =
        "Anatomical inconsistency: De Quervain's tenosynovitis affects the thumb-side wrist, whereas symptoms point to the little-finger side or mid-forearm.";
    }
  }

  if (disease.id === 'ulnar_wrist_tfcc_guyon') {
    if (hasPinkySideWrist) {
      bonus += 58;
      compatibilityNote = 'Strong anatomical match: ulnar (little-finger) side of wrist.';
    } else if (hasThumbSideWrist) {
      penalty += 60;
      isSevereMismatch = true;
      compatibilityNote =
        'Anatomical inconsistency: TFCC/ECU disorders affect the little-finger (ulnar) wrist rather than the thumb-side (radial) wrist.';
    }
  }

  if (disease.id === 'carpal_tunnel') {
    if (hasMedianTingling && ['wrist', 'hands_palms', 'fingers_thumbs'].includes(input.subLocationId)) {
      bonus += 44;
      compatibilityNote = 'Anatomical & nerve match: palmar carpal tunnel median-nerve distribution.';
    } else if (hasThumbSideWrist && (deniedNumbness || !hasMedianTingling)) {
      penalty += 24;
      compatibilityNote =
        'Partial wrist proximity only: thumb-side mechanical tendon pain without median-nerve finger tingling reduces carpal tunnel likelihood.';
    } else if (hasForearmOnly) {
      penalty += 30;
      compatibilityNote =
        'Anatomical discrepancy: isolated mid-forearm aching without distal wrist/palmar median nerve tingling.';
    }
  }

  if (disease.id === 'forearm_tendinopathy_pronator') {
    if (hasForearmOnly || /\b(forearm|mid-forearm|pronator)\b/i.test(combinedPositiveText)) {
      bonus += 46;
      compatibilityNote = 'Anatomical match: mid-forearm musculature/tendons.';
    } else if (input.subLocationId === 'wrist' && !/\bforearm\b/i.test(combinedPositiveText)) {
      penalty += 26;
      compatibilityNote = 'Anatomical mismatch: pain is centered at the wrist joint rather than the mid-forearm.';
    }
  }

  // 3. Upper abdomen vs Lower abdomen precision
  if (signals.abdomenZone === 'lower' || signals.abdomenZone === 'right_lower' || signals.abdomenZone === 'left_lower') {
    if (['gerd', 'gastritis_dyspepsia'].includes(disease.id) && !/\b(heartburn|epigastric|upper\s+abdom|upper\s+belly|acid)\b/i.test(combinedPositiveText)) {
      penalty += 34;
      compatibilityNote =
        `Anatomical inconsistency: ${disease.name} typically presents in the upper abdomen/epigastrium, whereas reported pain is in the lower abdomen.`;
    }
  }
  if (signals.abdomenZone === 'upper' || signals.abdomenZone === 'right_upper' || signals.abdomenZone === 'epigastric') {
    if (['appendicitis_rlq_screen', 'diverticulitis_llq_screen'].includes(disease.id) && !/\b(lower|rlq|llq)\b/i.test(combinedPositiveText)) {
      penalty += 40;
      isSevereMismatch = true;
      compatibilityNote =
        `Anatomical inconsistency: ${disease.name} localizes to the lower abdomen, unlike your upper abdominal presentation.`;
    }
  }
  if (signals.abdomenZone === 'right_upper') {
    if (['biliary_colic_gallbladder', 'acute_cholecystitis', 'acute_viral_hepatitis', 'acute_pancreatitis', 'gastritis_dyspepsia'].includes(disease.id)) {
      bonus += 45;
      compatibilityNote = `Anatomical match: Right Upper Quadrant localization aligns with ${disease.name} (gallbladder, biliary, liver, or upper GI structures).`;
    } else if (disease.id === 'ibs') {
      penalty += 35;
      compatibilityNote = 'Anatomical mismatch: Right Upper Quadrant localized pain is structurally distinct from functional IBS unless chronic recurrent altered bowel habits are established.';
    }
  }

  return { bonus, penalty, compatibilityNote, isSevereMismatch };
}

interface ScoredCandidate {
  disease: DiseaseDefinition;
  score: number;
  signatureHits: number;
  matching: string[];
  hasParadoxMatch: boolean;
  anatomicalCheck: AnatomicalMatchCheck;
  contradictions: string[];
  missingExpected: string[];
}

const NEGATED_HISTORY_CLAUSE_RE =
  /\b(?:no|not|without|never|denies|none|zero|no\s+known|negative\s+for|free\s+of)\s+(?:(?!\b(?:but|however|except|although|though)\b)[^,;.\n])+/gi;

function stripNegatedHistoryPhrases(raw: string): string {
  if (!raw) return '';
  return raw
    .toLowerCase()
    .replace(NEGATED_HISTORY_CLAUSE_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface ContextScoringResult {
  delta: number;
  notes: string[];
  contradictions: string[];
}

/**
 * Evaluates EVERY patient profile field (age, sleep, height/weight/BMI, body view,
 * symptom frequency, medications, existing conditions/allergies, medical history,
 * and family history) with strict negation safety so zero supplied clues are ignored.
 * Never overrides hard anatomical organ exclusions or un-triggered Tier 3 gating.
 */
function scoreFullPatientContext(
  disease: DiseaseDefinition,
  input: AnonymizedClinicalInput,
  signals: ExtractedClinicalSignals
): ContextScoringResult {
  let delta = 0;
  const notes: string[] = [];
  const contradictions: string[] = [];
  const id = disease.id;

  const posHistory = stripNegatedHistoryPhrases(
    `${input.medicalHistory || ''} ${input.conditionsAndAllergies || ''}`
  );
  const posMeds = stripNegatedHistoryPhrases(input.medications || '');
  const posFamily = stripNegatedHistoryPhrases(input.familyHistory || '');
  const posFreq = (input.symptomFrequency || '').toLowerCase();

  // A. AGE STRATIFICATION
  const age = input.ageYears;
  if (age > 0) {
    if (age < 18) {
      if (['viral_mononucleosis_ebv', 'pharyngitis', 'otitis_media', 'otitis_externa', 'testicular_torsion_screen', 'appendicitis_rlq_screen', 'asthma_reactive_airway', 'eczema_hand'].includes(id)) {
        delta += 7;
        notes.push(`Age alignment (${age} yrs)`);
      }
      if (['bph_prostate_enlargement', 'giant_cell_arteritis', 'multiple_myeloma', 'waldenstrom_macroglobulinemia', 'knee_hip_oa', 'perimenopause_menopause_transition', 'parkinsons_disease'].includes(id)) {
        delta -= 22;
        contradictions.push(`Condition is uncommon at age ${age} yrs`);
      }
    } else if (age < 40) {
      if (['migraine', 'endometriosis_pelvic', 'pcos_ovarian_syndrome', 'ibs', 'celiac_malabsorption', 'ectopic_pregnancy_screen', 'ankylosing_spondylitis', 'pneumothorax_screen'].includes(id)) {
        delta += 5;
        notes.push(`Age alignment (${age} yrs)`);
      }
      if (['giant_cell_arteritis', 'multiple_myeloma', 'waldenstrom_macroglobulinemia', 'parkinsons_disease'].includes(id)) {
        delta -= 16;
        contradictions.push(`Condition is rare before age 40 (patient is ${age} yrs)`);
      } else if (id === 'bph_prostate_enlargement') {
        delta -= 14;
      }
    } else if (age < 65) {
      if (['biliary_colic_gallbladder', 'gerd', 'peptic_ulcer_disease', 'gout', 'type2_diabetes_hyperglycemia', 'carpal_tunnel', 'sciatica_radiculopathy', 'perimenopause_menopause_transition', 'diverticulitis_llq_screen'].includes(id)) {
        delta += 5;
        notes.push(`Age alignment (${age} yrs)`);
      }
    } else {
      if (['knee_hip_oa', 'bph_prostate_enlargement', 'heart_failure_screen', 'atrial_fibrillation_svt', 'acute_coronary_syndrome', 'acute_ischemic_stroke_tia', 'giant_cell_arteritis', 'multiple_myeloma', 'diverticulitis_llq_screen', 'herpes_zoster_shingles', 'parkinsons_disease', 'acute_cholecystitis'].includes(id)) {
        delta += 9;
        notes.push(`Age risk alignment (${age} yrs)`);
      }
      if (['pcos_ovarian_syndrome', 'ectopic_pregnancy_screen', 'testicular_torsion_screen'].includes(id)) {
        delta -= 18;
      }
    }
  }

  // B. SLEEP DURATION (DEPRIVATION & HYPERSOMNIA)
  if (signals.sleepStatus === 'deprived') {
    if (id === 'sleep_deprivation_stress') {
      delta += 14;
      notes.push(`Short sleep (${input.sleepHours} hrs/night)`);
    } else if (['migraine', 'tension_headache', 'benign_pvcs', 'atrial_fibrillation_svt', 'cluster_headache', 'pots_dysautonomia', 'gerd'].includes(id)) {
      delta += 6;
      notes.push(`Sleep deprivation factor (${input.sleepHours} hrs/night)`);
    }
  } else if (signals.sleepStatus === 'extended') {
    if (['hypothyroidism_screen', 'iron_deficiency_anemia', 'vitamin_b12_folate_deficiency', 'viral_mononucleosis_ebv'].includes(id)) {
      delta += 5;
      notes.push(`Extended sleep / fatigue pattern (${input.sleepHours} hrs/night)`);
    }
  }

  // C. HEIGHT, WEIGHT & BMI
  const bmi = signals.bmi;
  if (bmi !== null) {
    if (bmi >= 30) {
      if (['gerd', 'biliary_colic_gallbladder', 'acute_cholecystitis', 'pcos_ovarian_syndrome', 'knee_hip_oa', 'plantar_fasciitis', 'gout', 'type2_diabetes_hyperglycemia', 'idiopathic_intracranial_hypertension', 'deep_vein_thrombosis_thrombophilia', 'acute_pulmonary_embolism', 'heart_failure_screen'].includes(id)) {
        delta += 10;
        notes.push(`BMI risk alignment (${bmi} kg/m²)`);
      }
    } else if (bmi >= 25) {
      if (['gerd', 'biliary_colic_gallbladder', 'pcos_ovarian_syndrome', 'knee_hip_oa', 'plantar_fasciitis', 'gout', 'type2_diabetes_hyperglycemia', 'heart_failure_screen'].includes(id)) {
        delta += 6;
        notes.push(`BMI context (${bmi} kg/m²)`);
      }
    } else if (bmi < 18.5) {
      if (['celiac_malabsorption', 'hyperthyroidism_graves', 'iron_deficiency_anemia', 'vitamin_b12_folate_deficiency', 'hodgkin_non_hodgkin_lymphoma', 'pancreatic_occult_internal_malignancy', 'superior_mesenteric_artery_syndrome', 'ibd_crohns_colitis', 'addisons_adrenal_insufficiency'].includes(id)) {
        delta += 9;
        notes.push(`Low BMI context (${bmi} kg/m²)`);
      }
    }
    if (input.heightCm >= 178 && bmi < 21.5) {
      if (id === 'pneumothorax_screen') {
        delta += 12;
        notes.push(`Tall/thin habitus (${input.heightCm} cm, BMI ${bmi})`);
      } else if (id === 'ehlers_danlos_hypermobility') {
        delta += 6;
        notes.push(`Tall/slender habitus (${input.heightCm} cm, BMI ${bmi})`);
      }
    }
  }

  // D. CURRENT MEDICATIONS & IATROGENIC / DRUG-RISK EFFECTS
  if (posMeds) {
    if (/\b(nsaid|ibuprofen|naproxen|aspirin|diclofenac|meloxicam|ketorolac|advil|aleve|motrin)\b/.test(posMeds)) {
      if (['gastritis_dyspepsia', 'peptic_ulcer_disease', 'gerd', 'acute_surgical_abdomen_bleed'].includes(id)) {
        delta += 14;
        notes.push('Medication risk: NSAID use');
      }
    }
    if (/\b(antibiotic|amoxicillin|azithromycin|ciprofloxacin|clindamycin|augmentin|doxycycline|cephalexin|fluoroquinolone|levofloxacin)\b/.test(posMeds)) {
      if (['acute_gastroenteritis', 'vulvovaginal_candidiasis_bv', 'acute_anaphylaxis_angioedema'].includes(id)) {
        delta += 10;
        notes.push('Medication context: recent/current antibiotic');
      }
      if (/\b(ciprofloxacin|levofloxacin|fluoroquinolone)\b/.test(posMeds) && ['lateral_epicondylitis', 'rotator_cuff_tendinopathy', 'de_quervains_tenosynovitis', 'forearm_tendinopathy_pronator', 'plantar_fasciitis'].includes(id)) {
        delta += 10;
        notes.push('Fluoroquinolone tendon risk');
      }
    }
    if (/\b(warfarin|apixaban|eliquis|rivaroxaban|xarelto|clopidogrel|plavix|heparin|blood\s+thinner|anticoagulant)\b/.test(posMeds)) {
      if (['iron_deficiency_anemia', 'peptic_ulcer_disease', 'acute_surgical_abdomen_bleed', 'immune_thrombocytopenia_itp'].includes(id)) {
        delta += 10;
        notes.push('Anticoagulant/antiplatelet bleeding risk');
      }
    }
    if (/\b(birth\s+control|oral\s+contraceptive|estrogen|ocp|hormone\s+(?:replacement|therapy)|hrt)\b/.test(posMeds)) {
      if (['deep_vein_thrombosis_thrombophilia', 'acute_pulmonary_embolism', 'migraine', 'biliary_colic_gallbladder'].includes(id)) {
        delta += 11;
        notes.push('Hormonal/estrogen medication risk');
      }
    }
    if (/\b(prednisone|dexamethasone|hydrocortisone|methylprednisolone|steroid|corticosteroid)\b/.test(posMeds)) {
      if (['gastritis_dyspepsia', 'peptic_ulcer_disease', 'type2_diabetes_hyperglycemia', 'sleep_deprivation_stress', 'addisons_adrenal_insufficiency'].includes(id)) {
        delta += 10;
        notes.push('Medication context: corticosteroid use');
      }
    }
    if (/\b(lisinopril|enalapril|ramipril|captopril|benazepril|ace\s+inhibitor)\b/.test(posMeds)) {
      if (['acute_bronchitis', 'asthma_reactive_airway', 'acute_anaphylaxis_angioedema'].includes(id)) {
        delta += 11;
        notes.push('ACE-inhibitor cough/angioedema risk');
      }
    }
    if (/\b(metformin|omeprazole|pantoprazole|esomeprazole|lansoprazole|ppi|acid\s+blocker)\b/.test(posMeds)) {
      if (['vitamin_b12_folate_deficiency', 'peripheral_neuropathy'].includes(id)) {
        delta += 10;
        notes.push('Medication context: B12-depleting agent (metformin/PPI)');
      }
    }
    if (/\b(furosemide|lasix|hydrochlorothiazide|hctz|chlorthalidone|diuretic)\b/.test(posMeds)) {
      if (['gout', 'orthostatic_dehydration', 'pots_dysautonomia'].includes(id)) {
        delta += 11;
        notes.push('Medication context: diuretic use');
      }
    }
    if (/\b(pseudoephedrine|phenylephrine|adderall|ritalin|amphetamine|albuterol|decongestant|stimulant|caffeine)\b/.test(posMeds)) {
      if (['benign_pvcs', 'atrial_fibrillation_svt', 'acute_angle_closure_glaucoma', 'sleep_deprivation_stress'].includes(id)) {
        delta += 10;
        notes.push('Medication context: stimulant/sympathomimetic');
      }
    }
    if (/\b(opioid|oxycodone|morphine|tramadol|codeine|iron\s+supplement|ferrous)\b/.test(posMeds)) {
      if (['ibs', 'gastroparesis'].includes(id)) {
        delta += 6;
        notes.push('Medication context: GI motility effect');
      }
    }
  }

  // E. EXISTING CONDITIONS, ALLERGIES & MEDICAL HISTORY (NEGATION-SAFE)
  if (posHistory) {
    if (/\b(allerg|asthma|eczema|hay\s+fever|atopic|hives|penicillin|peanut|shellfish|latex|pollen|dust\s+mite)\b/.test(posHistory)) {
      if (['allergic_rhinitis', 'asthma_reactive_airway', 'eczema_hand', 'acute_anaphylaxis_angioedema', 'mcas_mast_cell', 'eosinophilic_gastroenteritis', 'aquagenic_cold_urticaria'].includes(id)) {
        delta += 10;
        notes.push('Allergy / atopic history alignment');
      }
    }
    if (/\b(diabet|t1d|t2d|hba1c|insulin)\b/.test(posHistory)) {
      if (['diabetic_ketoacidosis', 'peripheral_neuropathy', 'gastroparesis', 'uti_cystitis_screen', 'pyelonephritis_kidney_infection', 'cellulitis_skin', 'acute_coronary_syndrome', 'vulvovaginal_candidiasis_bv'].includes(id)) {
        delta += 12;
        notes.push('Diabetes history risk alignment');
      }
    }
    if (/\b(hypertension|high\s+blood\s+pressure|hyperlipidemia|high\s+cholesterol|coronary|heart\s+disease|smoker|smoking|tobacco|vaping)\b/.test(posHistory)) {
      if (['acute_coronary_syndrome', 'acute_ischemic_stroke_tia', 'heart_failure_screen', 'atrial_fibrillation_svt', 'pneumothorax_screen'].includes(id)) {
        delta += 10;
        notes.push('Cardiovascular / smoking risk factor');
      }
    }
    if (/\b(lupus|sle|rheumatoid|autoimmune|hashimoto|graves|thyroid|sjogren|celiac)\b/.test(posHistory)) {
      if (['systemic_lupus_erythematosus', 'rheumatoid_arthritis', 'hypothyroidism_screen', 'hyperthyroidism_graves', 'celiac_malabsorption', 'myasthenia_gravis', 'multiple_sclerosis_optic_neuritis', 'autoimmune_hemolytic_anemia', 'vitamin_b12_folate_deficiency'].includes(id)) {
        delta += 10;
        notes.push('Autoimmune / thyroid history alignment');
      }
    }
    if (/\b(hiv|chemo|chemotherapy|transplant|immunosuppress|immunodeficien)\b/.test(posHistory)) {
      if (['pneumonia_bacterial_viral', 'herpes_zoster_shingles', 'cellulitis_skin', 'bacterial_meningitis_screen', 'septic_arthritis'].includes(id)) {
        delta += 12;
        notes.push('Immunocompromised history risk');
      }
    }
    const priorConditionMap: Array<[RegExp, string[], string]> = [
      [/\b(kidney\s+stone|nephrolith|renal\s+colic)\b/, ['nephrolithiasis_kidney_stone', 'flank_strain_stone'], 'Prior kidney stone history'],
      [/\b(blood\s+clot|dvt|pulmonary\s+embolism|thrombophilia|factor\s+v)\b/, ['deep_vein_thrombosis_thrombophilia', 'acute_pulmonary_embolism'], 'Prior clot / thrombophilia history'],
      [/\bmigraine\b/, ['migraine', 'hemiplegic_tac_syndrome'], 'Prior migraine history'],
      [/\bgout\b/, ['gout'], 'Prior gout history'],
      [/\b(crohn|ulcerative\s+colitis|ibd)\b/, ['ibd_crohns_colitis'], 'Prior IBD history'],
      [/\b(gerd|acid\s+reflux|hiatal\s+hernia)\b/, ['gerd', 'gastritis_dyspepsia'], 'Prior reflux / GERD history'],
      [/\b(endometriosis)\b/, ['endometriosis_pelvic'], 'Prior endometriosis history'],
      [/\b(pcos|polycystic\s+ovar)\b/, ['pcos_ovarian_syndrome'], 'Prior PCOS history'],
    ];
    for (const [rx, ids, note] of priorConditionMap) {
      if (rx.test(posHistory) && ids.includes(id)) {
        delta += 12;
        notes.push(note);
      }
    }
  }

  // F. FAMILY HISTORY (NEGATION-SAFE)
  if (posFamily) {
    const familyRules: Array<[RegExp, string[], string]> = [
      [/\b(endometriosis)\b/, ['endometriosis_pelvic'], 'Family history of endometriosis'],
      [/\b(migraine)\b/, ['migraine'], 'Family history of migraine'],
      [/\b(celiac)\b/, ['celiac_malabsorption'], 'Family history of celiac disease'],
      [/\b(crohn|ulcerative\s+colitis|ibd)\b/, ['ibd_crohns_colitis'], 'Family history of IBD'],
      [/\b(blood\s+clot|dvt|pe\b|thrombophilia|factor\s+v|embolism)\b/, ['deep_vein_thrombosis_thrombophilia', 'acute_pulmonary_embolism'], 'Family history of blood clots'],
      [/\b(lupus|autoimmune)\b/, ['systemic_lupus_erythematosus', 'rheumatoid_arthritis', 'celiac_malabsorption', 'hypothyroidism_screen', 'hyperthyroidism_graves'], 'Family history of autoimmune disease'],
      [/\b(rheumatoid)\b/, ['rheumatoid_arthritis'], 'Family history of rheumatoid arthritis'],
      [/\b(psoriasis)\b/, ['psoriasis_arthritis'], 'Family history of psoriasis'],
      [/\b(glaucoma)\b/, ['acute_angle_closure_glaucoma'], 'Family history of glaucoma'],
      [/\b(kidney\s+stone)\b/, ['nephrolithiasis_kidney_stone'], 'Family history of kidney stones'],
      [/\b(gout)\b/, ['gout'], 'Family history of gout'],
      [/\b(diabet)\b/, ['type2_diabetes_hyperglycemia', 'diabetic_ketoacidosis', 'peripheral_neuropathy'], 'Family history of diabetes'],
      [/\b(heart\s+disease|heart\s+attack|coronary|cardiac|stroke)\b/, ['acute_coronary_syndrome', 'acute_ischemic_stroke_tia', 'heart_failure_screen', 'atrial_fibrillation_svt'], 'Family history of cardiovascular disease'],
      [/\b(thyroid|hashimoto|graves)\b/, ['hypothyroidism_screen', 'hyperthyroidism_graves'], 'Family history of thyroid disorder'],
      [/\b(asthma|allerg|eczema)\b/, ['asthma_reactive_airway', 'allergic_rhinitis', 'eczema_hand'], 'Family history of asthma/atopy'],
      [/\b(colon\s+cancer|colorectal|pancreatic\s+cancer|lymphoma|leukemia|myeloma|malignancy)\b/, ['hodgkin_non_hodgkin_lymphoma', 'acute_chronic_leukemia', 'multiple_myeloma', 'pancreatic_occult_internal_malignancy', 'ibd_crohns_colitis'], 'Family history of cancer / hematologic malignancy'],
      [/\b(ehlers|hypermobilit)\b/, ['ehlers_danlos_hypermobility'], 'Family history of EDS/hypermobility'],
      [/\b(ankylosing|spondylitis)\b/, ['ankylosing_spondylitis'], 'Family history of ankylosing spondylitis'],
      [/\b(mediterranean\s+fever|fmf)\b/, ['familial_mediterranean_fever'], 'Family history of FMF'],
      [/\b(porphyria)\b/, ['acute_intermittent_porphyria'], 'Family history of porphyria'],
      [/\b(wilson)\b/, ['wilson_disease'], 'Family history of Wilson disease'],
      [/\b(fabry)\b/, ['fabry_disease'], 'Family history of Fabry disease'],
      [/\b(meniere)\b/, ['menieres_disease'], 'Family history of Meniere disease'],
    ];
    for (const [rx, ids, note] of familyRules) {
      if (rx.test(posFamily) && ids.includes(id)) {
        delta += 12;
        notes.push(note);
      }
    }
  }

  // G. SYMPTOM FREQUENCY (EPISODIC VS CONTINUOUS/PROGRESSIVE)
  if (posFreq) {
    const isEpisodic = /\b(intermittent|episodic|comes?\s+and\s+goes?|on\s+and\s+off|paroxysmal|cyclic|cyclical|periodic|occasional|flare)\b/.test(posFreq);
    const isConstant = /\b(constant|continuous|nonstop|non[-\s]?stop|persistent|progressive|worsening|steady|unrelenting|all\s+day)\b/.test(posFreq);
    if (isEpisodic && ['migraine', 'cluster_headache', 'biliary_colic_gallbladder', 'ibs', 'benign_pvcs', 'atrial_fibrillation_svt', 'bppv', 'gout', 'asthma_reactive_airway', 'nephrolithiasis_kidney_stone', 'cyclic_vomiting_syndrome', 'familial_mediterranean_fever', 'acute_intermittent_porphyria', 'menieres_disease'].includes(id)) {
      delta += 8;
      notes.push(`Episodic frequency pattern (${input.symptomFrequency?.trim()})`);
    } else if (isConstant && ['acute_cholecystitis', 'appendicitis_rlq_screen', 'pyelonephritis_kidney_infection', 'pneumonia_bacterial_viral', 'bacterial_meningitis_screen', 'vestibular_neuritis', 'ibd_crohns_colitis', 'hodgkin_non_hodgkin_lymphoma', 'pancreatic_occult_internal_malignancy', 'gerd', 'peptic_ulcer_disease', 'cervical_radiculopathy', 'sciatica_radiculopathy', 'ankylosing_spondylitis'].includes(id)) {
      delta += 8;
      notes.push(`Persistent/progressive frequency (${input.symptomFrequency?.trim()})`);
    }
  }

  // H. BODY DIAGRAM VIEW (FRONT VS BACK) — gentle tie-breaker only
  if (input.bodyView === 'back') {
    if (['lumbar_strain', 'sciatica_radiculopathy', 'ankylosing_spondylitis', 'pyelonephritis_kidney_infection', 'nephrolithiasis_kidney_stone', 'flank_strain_stone', 'acute_pancreatitis', 'cervical_strain', 'cervical_radiculopathy', 'rotator_cuff_tendinopathy', 'herpes_zoster_shingles', 'tension_headache'].includes(id)) {
      delta += 6;
    }
  } else if (input.bodyView === 'front') {
    if (['acute_coronary_syndrome', 'acute_pericarditis', 'costochondritis', 'gerd', 'gastritis_dyspepsia', 'peptic_ulcer_disease', 'ibs', 'appendicitis_rlq_screen', 'biliary_colic_gallbladder', 'acute_cholecystitis', 'sinusitis', 'conjunctivitis', 'acute_angle_closure_glaucoma', 'ectopic_pregnancy_screen', 'uti_cystitis_screen', 'testicular_torsion_screen'].includes(id)) {
      delta += 4;
    }
  }

  // Keep context adjustments capped so symptoms & anatomy remain primary drivers
  return {
    delta: Math.max(-24, Math.min(34, delta)),
    notes,
    contradictions,
  };
}

interface ConstellationMatch {
  bonus: number;
  isEmergency: boolean;
  label?: string;
}

/**
 * Generalized, clinically grounded symptom-constellation recognizer.
 * Bridges everyday patient phrasing with high-acuity emergencies, frequently masked
 * specialty conditions, and multi-feature rare syndromes — using paired findings
 * (never single generic words) and strictly positive (negation-stripped) text.
 */
function evaluateClinicalConstellations(
  id: string,
  posText: string,
  input: AnonymizedClinicalInput,
  signals: ExtractedClinicalSignals
): ConstellationMatch {
  const t = posText.toLowerCase();
  const none: ConstellationMatch = { bonus: 0, isEmergency: false };
  if (!t) return none;

  const has = (rx: RegExp) => rx.test(t);
  const emergency = (bonus: number, label: string): ConstellationMatch => ({
    bonus,
    isEmergency: true,
    label,
  });
  const boost = (bonus: number, label: string): ConstellationMatch => ({
    bonus,
    isEmergency: false,
    label,
  });

  switch (id) {
    // --- CRITICAL EMERGENCIES ---
    case 'acute_coronary_syndrome': {
      const chest = has(/\b(chest|breastbone|sternum|substernal)\b/) &&
        has(/\b(pressure|tight|tightness|heavy|heaviness|squeezing|crushing|elephant|vise|gripping|weight)\b/);
      const rad = has(/\b(left\s+arm|arm|jaw|neck|left\s+shoulder|shoulder|back)\b/);
      const auto = has(/\b(cold\s+sweat|sweat\w*|diaphores\w*|clammy|nause\w*|short\w*\s+of\s+breath|breathless)\b/);
      const exert = has(/\b(shovel\w*|stairs|uphill|walk\w*|exert\w*|climbing|exercise)\b/);
      if (chest && ((rad && auto) || (rad && exert) || (auto && exert))) {
        return emergency(145, 'Acute cardiac ischemia constellation (pressure + radiation/diaphoresis/exertion)');
      }
      if (chest && (rad || auto)) {
        return emergency(105, 'Possible acute coronary constellation');
      }
      return none;
    }
    case 'acute_ischemic_stroke_tia': {
      // Evaluate the patient's own narrative (excluding compound checkbox label text
      // like "Facial drooping, slurred speech, or sudden one-sided weakness") so Bell's palsy
      // and cyclical hemiplegic migraine mimics are never falsely overridden by checkbox text.
      const nar = stripNegatedHistoryPhrases(input.freeTextDescription || '');
      const isHemiplegicMimic =
        /\b(hemiplegic|cyclical\s+reversible|reversible\s+migraine|gradual\s+aura|mimics?\s+stroke)\b/i.test(
          `${nar} ${input.medicalHistory || ''}`
        );
      if (isHemiplegicMimic) return none;
      const face = /\b(face|facial|mouth|corner\s+of\s+(?:my\s+)?mouth)\b[\s\S]{0,40}\b(droop\w*|lopsided|sag\w*)\b/.test(nar);
      const speech = /\b(slurr\w*|garbled|could\s+not\s+find\s+(?:my\s+)?words|trouble\s+speaking|word[-\s]?finding|aphasia)\b/.test(nar);
      const limb = /\b(arm|hand|leg|side)\b[\s\S]{0,40}\b(weak\w*|limp|heavy|numb\w*|dropped)\b/.test(nar);
      const hits = Number(face) + Number(speech) + Number(limb);
      if (hits >= 2) {
        return emergency(150, 'FAST focal neurologic deficit constellation');
      }
      return none;
    }
    case 'acute_anaphylaxis_angioedema': {
      const swelling = has(/\b(lip|lips|tongue|throat|face|eyelid)\b[\s\S]{0,50}\b(swell\w*|swollen|balloon\w*|closing|tight|hoarse)\b/);
      const systemic = has(/\b(hives|welts|wheez\w*|struggl\w*\s+to\s+breathe|can'?t\s+breathe|tight\s+throat|peanut|nut|shellfish|bee\s+sting|sting|allerg\w*)\b/);
      if (swelling && systemic) {
        return emergency(155, 'Airway/mucocutaneous anaphylaxis constellation');
      }
      return none;
    }
    case 'acute_pulmonary_embolism': {
      const resp = has(/\b(short\w*\s+of\s+breath|breathless|gasped|gasp\w*|air|chest\s+stab|sharp\s+pain[\s\S]{0,30}breath|pleuritic|deep\s+breath)\b/);
      const risk = has(/\b(flight|flew|long\s+(?:flight|trip|drive)|surgery|immobil\w*|calf\s+(?:was\s+)?swoll\w*|dvt|blood\s+clot|coughed\s+up[\s\S]{0,20}blood|hemoptysis|streak\s+of\s+blood|birth\s+control|contraceptive|estrogen)\b/) ||
        /\b(birth\s+control|oral\s+contraceptive|estrogen|ocp|hrt)\b/i.test(input.medications || '');
      if (resp && risk) {
        return emergency(145, 'Acute PE risk + dyspnea/pleuritic chest pain constellation');
      }
      return none;
    }
    case 'acute_surgical_abdomen_bleed': {
      const bleed = has(/\b(coffee[-\s]?ground|black[\s\S]{0,15}(?:tarry|sticky)\s+stool|tarry\s+stool|melena|vomit\w*[\s\S]{0,25}blood|hematemesis)\b/);
      const perit = has(/\b(rock[-\s]?hard|board[-\s]?like|rigid)\b[\s\S]{0,30}\b(belly|abdom\w*|stomach)\b/);
      if (bleed || perit) {
        return emergency(150, 'Upper GI hemorrhage / surgical abdomen red flag');
      }
      return none;
    }
    case 'pneumothorax_screen': {
      const sudden = has(/\b(sudden|suddenly)\b[\s\S]{0,45}\b(sharp|stabbing|tearing)\b[\s\S]{0,45}\b(chest|lung|side)\b/);
      const breath = has(/\b(winded|short\w*\s+of\s+breath|can'?t\s+catch\s+(?:my\s+)?breath|struggl\w*\s+to\s+breathe|inhale|breath\s+in|every\s+breath|deep\s+breath)\b/);
      const habitus = input.heightCm >= 178 && signals.bmi !== null && signals.bmi < 21.5;
      if (sudden && breath && (habitus || has(/\b(tall|skinny|thin|at\s+rest|couch|sitting|coughing\s+hard)\b/))) {
        return emergency(145, 'Spontaneous pneumothorax acute pleuritic constellation');
      }
      if (sudden && breath) {
        return boost(70, 'Sudden unilateral pleuritic pain + dyspnea');
      }
      return none;
    }
    case 'heart_failure_screen': {
      const orthopnea = has(/\b(lying\s+flat|lie\s+flat|three\s+pillows|extra\s+pillows|two\s+pillows|recliner|propped\s+up|waking?\s+up\s+gasping|gasping\s+for\s+air)\b/);
      const edema = has(/\b(both\s+ankles|ankles?\s+(?:are\s+)?(?:swollen|puffy)|pitting|leave[s]?\s+(?:finger\s+)?(?:dents|pits)|gained\s+\d+\s*(?:lb|pound|kg))\b/);
      if (orthopnea && edema) {
        return emergency(140, 'Orthopnea + bilateral edema fluid overload constellation');
      }
      if (orthopnea || edema) {
        return boost(65, 'Cardiopulmonary volume overload feature');
      }
      return none;
    }
    case 'bacterial_meningitis_screen': {
      const fever = has(/\b(fever|10[1-4](?:\.\d)?\s*f?|39|40)\b/);
      const neck = has(/\b(stiff\s+neck|board[-\s]?stiff|chin\s+to\s+(?:my\s+)?chest|neck[\s\S]{0,25}(?:stiff|will\s+not\s+bend|won'?t\s+bend))\b/);
      const cns = has(/\b(light\s+hurts|photophobia|confused|confusion|drowsy|sleepy|purplish\s+dots|petechi\w*|non[-\s]?blanch\w*|not\s+fade\s+when\s+pressed)\b/);
      if (fever && neck && cns) {
        return emergency(155, 'Classic bacterial meningitis triad/petechiae');
      }
      if (fever && neck) {
        return emergency(115, 'Fever + nuchal rigidity red flag');
      }
      return none;
    }
    case 'septic_arthritis': {
      const joint = has(/\b(knee|hip|ankle|elbow|wrist|shoulder|joint)\b/);
      const hot = has(/\b(scorching\s+hot|hot|red|massively\s+swollen|swollen)\b/);
      const move = has(/\b(tiniest\s+wiggle|tiny\s+move|moves?\s+it\s+even|half\s+an\s+inch|unable\s+to\s+move|excruciating[\s\S]{0,30}move)\b/);
      const fever = has(/\b(fever|chills|10[1-4](?:\.\d)?\s*f?)\b/);
      if (joint && hot && fever && move) {
        return emergency(150, 'Acute hot monoarthritis + systemic fever/chills');
      }
      if (joint && hot && fever && has(/\bsingle\s+knee|one\s+(?:single\s+)?knee|right\s+knee|left\s+knee\b/)) {
        return emergency(115, 'Febrile monoarthritis screen');
      }
      return none;
    }
    case 'diabetic_ketoacidosis': {
      const breath = has(/\b(fruity|acetone|sweet[\s\S]{0,15}breath|kussmaul|deep\s+fast\s+(?:panting|gasping)|gasping\s+breaths)\b/);
      const insulin = has(/\b(insulin|type\s*1\s*diabet|dka|ketoacidosis)\b/) ||
        /\b(type\s*1\s*diabet|insulin)\b/i.test(input.medicalHistory || '');
      if (breath && insulin) {
        return emergency(155, 'DKA metabolic ketoacidosis constellation');
      }
      if (breath) {
        return emergency(110, 'Fruity/acetone breath or Kussmaul respiration');
      }
      return none;
    }
    case 'subarachnoid_thunderclap': {
      if (has(/\b(thunderclap|worst\s+headache\s+of\s+(?:my\s+)?(?:entire\s+)?life|worst\s+pain\s+of\s+my\s+life|peak(?:ed)?[\s\S]{0,20}seconds?|hit\s+the\s+back\s+of\s+my\s+head\s+with\s+a\s+bat|explosive[\s\S]{0,25}headache)\b/)) {
        return emergency(150, 'Thunderclap maximal-onset headache red flag');
      }
      return none;
    }
    case 'atrial_fibrillation_svt': {
      const chaos = has(/\b(irregular\w*|chaotic|fish\s+flopping|erratic)\b/);
      const fastHr = has(/\b(1[3-9]\d|2\d\d)\s*(?:bpm|beats\s+per\s+minute)?\b/);
      if (chaos && (fastHr || has(/\b(pulse|heart|heartbeat|racing)\b/))) {
        return boost(105, 'Irregular rapid tachyarrhythmia constellation');
      }
      if (fastHr) return boost(72, 'Sustained rapid heart rate >= 130 bpm');
      return none;
    }
    case 'deep_vein_thrombosis_thrombophilia': {
      const limb = has(/\b(left|right|one[-\s]?sided|unilateral)\s+(?:lower\s+leg|calf|leg|thigh)\b/);
      const signs = has(/\b(swollen|swelling|bigger\s+than)\b/) && has(/\b(warm|red|tender|throbs|pain)\b/);
      const risk = has(/\b(flight|road\s+trip|international\s+flight|car\s+for|immobil\w*|surgery|blood\s+clot)\b/) ||
        /\b(estrogen|birth\s+control|oral\s+contraceptive)\b/i.test(input.medications || '') ||
        /\b(clot|dvt|thrombophilia|factor\s+v)\b/i.test(input.familyHistory || '');
      if (limb && signs && risk) {
        return boost(115, 'Unilateral limb swelling + DVT provocation risk');
      }
      if (limb && signs) return boost(80, 'Unilateral warm swollen calf/leg');
      return none;
    }

    // --- HIGH-SPECIFICITY ACUTE & SPECIALTY ---
    case 'acute_cholecystitis': {
      const ruq = has(/\b(right\s+ribs?|right\s+upper|under\s+(?:my\s+)?right\s+rib|murphy)\b/);
      const cont = has(/\b(constant|unrelenting|not\s+let\s+up|lasting\s+all\s+night|1[2-9]\s*hours|2\d\s*hours)\b/);
      const fever = has(/\b(fever|chills|10[1-3](?:\.\d)?\s*f?)\b/);
      if (ruq && cont && fever) return boost(120, 'Persistent RUQ pain + fever (cholecystitis)');
      return none;
    }
    case 'acute_pancreatitis': {
      const epi = has(/\b(upper\s+(?:stomach|belly)|epigastric)\b/);
      const back = has(/\b(straight\s+(?:through\s+)?to\s+(?:my\s+)?(?:mid[-\s]?)?back|radiat\w*\s+(?:straight\s+)?to\s+(?:my\s+)?back)\b/);
      const lean = has(/\b(curled\s+forward|leaning\s+forward|lean\s+forward)\b/);
      if (epi && back && (lean || has(/\b(vomit\w*|retching|alcohol)\b/))) {
        return boost(115, 'Epigastric pain boring to back + vomiting/positional relief');
      }
      return none;
    }
    case 'pneumonia_bacterial_viral': {
      const fever = has(/\b(10[2-4](?:\.\d)?\s*f?|high\s+fever|shaking\s+chills|shivering\s+chills)\b/);
      const sputum = has(/\b(rusty|rust[-\s]?colored|yellow[-\s]?green|thick[\s\S]{0,15}phlegm|productive\s+cough)\b/);
      const pleuritic = has(/\b(chest\s+pain\s+(?:when\s+)?breath\w*|side[-\s]?chest\s+pain|shallow\s+breathing|breathless\s+walking)\b/);
      if (fever && sputum && pleuritic) return boost(120, 'High fever + purulent/rusty sputum + pleuritic pain');
      if (fever && sputum) return boost(80, 'High fever + productive sputum');
      return none;
    }
    case 'ibd_crohns_colitis': {
      const bloody = has(/\b(bloody\s+(?:diarrhea|loose\s+stools?|stools?))\b/);
      const chronic = has(/\b(months?|weeks?|waking\s+(?:me\s+)?at\s+(?:night|3\s*am)|nocturnal|mouth\s+ulcers|weight\s+loss|lost\s+\d+\s*pounds?|urgency)\b/);
      if (bloody && chronic) return boost(125, 'Chronic bloody stools + nocturnal/systemic IBD features');
      return none;
    }
    case 'vestibular_neuritis': {
      const cont = has(/\b(non[-\s]?stop|nonstop|all\s+day\s+long|24\s*hours?\s+straight|relentless)\b/) &&
        has(/\b(vertigo|spinning|dizziness)\b/);
      const uri = has(/\b(after\s+a\s+cold|viral|cold|bouncing\s+eyes|leaning\s+right|nystagmus|walk\s+straight)\b/);
      if (cont && uri) return boost(105, 'Continuous post-viral vertigo constellation');
      return none;
    }
    case 'cervical_radiculopathy': {
      const neck = has(/\b(neck)\b/);
      const rad = has(/\b(shooting|sending|radiat\w*|pinched\s+nerve)\b/) &&
        has(/\b(shoulder|arm|forearm|hand|thumb|index|fingers?)\b/);
      const neuro = has(/\b(numb\w*|tingl\w*|electric|burning)\b/);
      if (neck && rad && neuro) return boost(105, 'Cervical dermatomal radiculopathy pattern');
      return none;
    }
    case 'cellulitis_skin': {
      const skin = has(/\b(spreading|expanding)\b[\s\S]{0,40}\b(red|warm|hot|tender|patch\s+of\s+skin)\b/);
      const trigger = has(/\b(scrape|cut|bug\s+bite|wound|glossy|fever|10[0-2])\b/);
      if (skin && trigger) return boost(110, 'Expanding warm erythematous skin infection');
      return none;
    }
    case 'guillain_barre_syndrome': {
      const post = has(/\b(after\s+(?:a\s+)?(?:food\s+poisoning|stomach\s+bug|diarrhea|virus|infection))\b/);
      const ascend = has(/\b(creeping\s+upward|climb(?:ed|ing)?\s+(?:steadily\s+)?upward|ascending|spreading\s+up|feet[\s\S]{0,50}(?:calves|thighs|knees|legs))\b/);
      if (post && ascend) return emergency(145, 'Post-infectious ascending symmetric weakness (GBS)');
      return none;
    }
    case 'multiple_sclerosis_optic_neuritis': {
      const optic = has(/\b(colors?\s+look\s+washed\s+out|washed\s+out[\s\S]{0,30}eye|ache\s+behind\s+(?:the\s+)?eye[\s\S]{0,30}(?:look|move)\s+side\s+to\s+side)\b/);
      const lhermitte = has(/\b(electric\s+(?:zap|shock|jolt)[\s\S]{0,30}down\s+(?:my\s+)?spine)\b/);
      if (optic && lhermitte) return boost(135, 'Optic neuritis + Lhermitte sign');
      if (optic || lhermitte) return boost(95, 'Demyelinating optic neuritis or Lhermitte sign');
      return none;
    }
    case 'typhoid_enteric_fever': {
      const travel = has(/\b(travel\w*|street\s+food|south\s+asia|india|bangladesh|pakistan)\b/);
      const step = has(/\b(step[-\s]?by[-\s]?step|stepwise|rose\s+spots|salmon[\s\S]{0,15}spots|slow\s+(?:pulse|heart\s+rate)|bradycardia)\b/);
      if (step && (travel || has(/\bfever\b/))) return boost(115, 'Stepwise enteric fever / rose spots / relative bradycardia');
      return none;
    }
    case 'chikungunya_arbovirus': {
      const mosq = has(/\b(mosquito|tropical|trip|travel|abroad)\b/);
      const joint = has(/\b(wrists?|fingers?|ankles?)\b[\s\S]{0,55}\b(swelling|swollen|stiffness|stiff|pain|hunched\s+over|bent\s+over)\b/);
      if (mosq && joint && has(/\bfever\b/)) return boost(135, 'Post-travel mosquito-borne severe symmetric polyarthritis');
      return none;
    }
    case 'ovarian_torsion_screen': {
      if (has(/\b(sudden|abrupt|after\s+exercis|workout\s+class)\b/) && has(/\b(pelvi[cs]|lower\s+(?:right|left))\b/) && has(/\b(vomit\w*|knife[-\s]?like|twisted|unbearable)\b/) && has(/\bnegative\s+pregnancy\b/)) {
        return emergency(125, 'Acute unilateral adnexal pain + vomiting (negative pregnancy test)');
      }
      return none;
    }
    case 'pelvic_inflammatory_disease': {
      if (has(/\b(yellow[-\s]?green|foul[\s\S]{0,20}discharge)\b/) && has(/\b(fever|10[1-3])\b/) && has(/\b(pelvic|lower\s+belly)\b/)) {
        return boost(115, 'Purulent discharge + fever + pelvic tenderness (PID)');
      }
      return none;
    }
    case 'giant_cell_arteritis': {
      if (input.ageYears >= 50 && has(/\b(temple|scalp\s+(?:hurts|painful)[\s\S]{0,25}(?:comb|brush)|jaw\s+(?:tires|aches)[\s\S]{0,25}chew)\b/)) {
        return boost(100, 'Age >=50 temporal headache + scalp tenderness/jaw claudication');
      }
      return none;
    }
    case 'sciatica_radiculopathy': {
      if (has(/\b(buttock|thigh|calf|toes?|leg)\b/) && has(/\b(shooting|electric|pins\s+and\s+needles|radiat\w*)\b/) && has(/\b(back|lumbar)\b/)) {
        return boost(85, 'Radiating lumbosacral radicular leg pain');
      }
      return none;
    }
    case 'ankylosing_spondylitis': {
      if (has(/\b(morning|second\s+half\s+of\s+the\s+night)\b/) && has(/\b(better\s+after\s+(?:jogging|exercise|stretch|moving)|worse\s+resting|improves?\s+with\s+exercise)\b/)) {
        return boost(105, 'Inflammatory axial back pain improving with exercise');
      }
      return none;
    }
    case 'rheumatoid_arthritis': {
      if (has(/\b(symmetr\w*|both\s+hands)\b/) && has(/\b(knuckles?|wrists?|middle\s+finger)\b/) && has(/\b(60|90|over\s+an\s+hour|hour)\s*(?:minutes?)?\b/)) {
        return boost(85, 'Symmetric small-joint synovitis with prolonged morning stiffness');
      }
      return none;
    }
    case 'viral_mononucleosis_ebv': {
      if (has(/\b(exhaustion|fatigue)\b/) && has(/\b(swollen\s+glands|neck\s+nodes|back\s+of\s+my\s+neck)\b/) && has(/\b(sore\s+throat|left\s+ribs?|spleen)\b/)) {
        return boost(90, 'Mononucleosis triad (fatigue + pharyngitis + posterior adenopathy/splenomegaly)');
      }
      return none;
    }
    case 'gastritis_dyspepsia': {
      const hasNsaid = /\b(ibuprofen|naproxen|nsaid|aspirin)\b/i.test(`${t} ${input.medications || ''}`);
      if (hasNsaid && has(/\b(upper\s+stomach|raw|irritated|gnawing)\b/)) {
        return boost(68, 'NSAID-associated epigastric gastritis');
      }
      return none;
    }
    case 'interstitial_cystitis_bladder': {
      if (has(/\b(negative\s+culture|urine\s+cultures?\s+(?:came\s+back\s+)?(?:completely\s+)?negative|no\s+bacteria|sterile)\b/) && has(/\b(bladder|peeing|urinating|pelvic)\b/)) {
        return boost(95, 'Sterile-culture chronic bladder filling/voiding pain');
      }
      return none;
    }
    case 'eyelid_stye_blepharitis': {
      if (has(/\b(lash\s+line|eyelid\s+edge|pimple[\s\S]{0,20}eyelid|bump[\s\S]{0,20}eyelid)\b/)) {
        return boost(75, 'Focal lash-line eyelid nodule (hordeolum/stye)');
      }
      return none;
    }

    // --- RARE / MULTI-FEATURE PATHOGNOMONIC CONSTELLATIONS ---
    case 'csf_leak_intracranial_hypotension': {
      if (has(/\b(standing\s+upright|when\s+i\s+stand|upright)\b/) && has(/\b(melts?\s+away|goes?\s+away|completely\s+better|relieved?)\b[\s\S]{0,45}\b(lie\s+(?:completely\s+)?flat|lying\s+flat)\b/) && has(/\bheadache\b/)) {
        return boost(135, 'Orthostatic headache resolving supine (CSF leak)');
      }
      return none;
    }
    case 'mals_vascular': {
      if (has(/\b(scared\s+to\s+eat|fear\s+of\s+eating|whooshing\s+sound|bruit)\b/) && has(/\b(after\s+eating|under\s+my\s+breastbone|upper\s+belly)\b/) && has(/\b(hunch\s+over|exhale|lean\s+forward)\b/)) {
        return boost(135, 'Postprandial epigastric pain + food fear/bruit/exhalation relief (MALS)');
      }
      return none;
    }
    case 'acnes_nerve_entrapment': {
      if (has(/\b(fingernail[-\s]?sized|fingertip|one\s+exact\s+spot|pinpoint)\b/) && has(/\b(tense\s+my\s+abs|lift\s+my\s+head|carnett|outer\s+belly\s+muscle)\b/)) {
        return boost(145, 'Positive Carnett localized abdominal wall nerve entrapment (ACNES)');
      }
      return none;
    }
    case 'eosinophilic_gastroenteritis': {
      const hasAtopy = /\b(eczema|asthma|allerg\w*)\b/i.test(`${t} ${input.conditionsAndAllergies || ''}`);
      if (has(/\b(food[\s\S]{0,30}(?:gets?\s+)?stuck|steak\s+and\s+bread|dysphagia|impaction)\b/) && hasAtopy) {
        return boost(135, 'Atopic dysphagia / solid-food impaction (EoE)');
      }
      return none;
    }
    case 'superior_mesenteric_artery_syndrome': {
      if (has(/\b(green\s+bilious|bilious\s+fluid|bilious\s+vomit)\b/) && has(/\b(left\s+side|knees\s+to\s+(?:my\s+)?chest|knee[-\s]?chest)\b/)) {
        return boost(145, 'Weight-loss bilious emesis relieved left-lateral/knee-chest (SMA)');
      }
      return none;
    }
    case 'moyamoya_vasculopathy': {
      if (has(/\b(hyperventilat\w*|blowing\s+on\s+hot\s+soup|cry\s+hard|play\s+the\s+flute)\b/) && has(/\b(weak|slurs?|mini[-\s]?stroke|tia|stroke)\b/)) {
        return boost(145, 'Hyperventilation-provoked transient ischemia (Moyamoya)');
      }
      return none;
    }
    case 'autoimmune_hemolytic_anemia': {
      if (has(/\b(pale|anemia)\b/) && has(/\b(yellow|amber\s+urine|dark\s+amber)\b/) && has(/\b(purple\s+in\s+cold|cold\s+weather|cold\s+agglutinin)\b/)) {
        return boost(130, 'Hemolysis (pallor + jaundice/dark urine) + cold acrocyanosis');
      }
      return none;
    }
    case 'systemic_al_amyloidosis': {
      if (has(/\b(tongue[\s\S]{0,35}(?:bulky|enlarged|teeth\s+marks)|macroglossia|bruises?\s+around\s+both\s+eyes|periorbital\s+purpura|raccoon\s+eyes)\b/) && has(/\b(foamy\s+urine|carpal\s+tunnel|swelling|edema)\b/)) {
        return boost(140, 'Macroglossia / periorbital purpura + nephrotic/amyloid signs');
      }
      return none;
    }
    case 'fabry_disease': {
      if (has(/\b(never\s+sweat|hypohidrosis|don'?t\s+sweat)\b/) && has(/\b(burning\s+pain[\s\S]{0,30}(?:hands|feet)|dark\s+red\s+spots|angiokeratoma|foamy\s+urine)\b/)) {
        return boost(140, 'Acroparesthesia + hypohidrosis + angiokeratoma/proteinuria (Fabry)');
      }
      return none;
    }
    case 'trimethylaminuria': {
      if (has(/\b(smell\w*\s+(?:strongly\s+)?like\s+(?:rotting\s+)?fish|fish\s+odor|fishy\s+odor)\b/)) {
        return boost(145, 'Characteristic fishy body/urine odor (trimethylaminuria)');
      }
      return none;
    }
    case 'cyclic_vomiting_syndrome': {
      if (has(/\b(every\s+\d+\s*(?:weeks?|months?)|like\s+clockwork)\b/) && has(/\b(throw\s+up|vomiting)\b/) && has(/\b(healthy\s+in\s+between|normal\s+with\s+zero|normal\s+in\s+between|totally\s+normal)\b/)) {
        return boost(135, 'Stereotypic episodic vomiting with healthy symptom-free intervals (CVS)');
      }
      return none;
    }
    case 'familial_mediterranean_fever': {
      if (has(/\b(mediterranean|armenian|turkish|sephardic|arab)\b/) && has(/\b(every\s+few\s+weeks|periodic\s+fever)\b/) && has(/\b(fever|serositis|belly\s+pain|chest\s+pain)\b/)) {
        return boost(135, 'Periodic self-limited febrile serositis + heritage (FMF)');
      }
      return none;
    }
    case 'hereditary_angioedema': {
      if (has(/\b(zero\s+hives|no\s+hives|without\s+hives)\b/) && has(/\b(antihistamines?|benadryl)[\s\S]{0,25}(?:nothing|don'?t|didn'?t|failed)\b/) && has(/\b(swelling|cramps)\b/)) {
        return boost(135, 'Non-pruritic antihistamine-refractory angioedema (HAE)');
      }
      return none;
    }
    case 'crps_reflex_sympathetic': {
      if (has(/\b(fracture|sprain|cast|surgery)\b/) && has(/\b(bedsheet\s+(?:barely\s+)?grazes|allodynia|mottled|fast\s+nail\s+growth|icy\s+cold\s+then\s+sweaty)\b/)) {
        return boost(125, 'Post-trauma allodynia + autonomic/trophic changes (CRPS)');
      }
      return none;
    }
    case 'erythromelalgia': {
      if (has(/\b(fiery\s+red|blazing\s+hot|burning)\b/) && has(/\b(ice\s+water|cold\s+water|cooling)\b/) && has(/\b(feet|hands)\b/)) {
        return boost(125, 'Warm-triggered burning erythema relieved by ice water');
      }
      return none;
    }
    case 'waldenstrom_macroglobulinemia': {
      if (has(/\b(thick\s+blood|hyperviscosity)\b/) && has(/\b(nosebleeds?|bleeding\s+gums|blurred\s+vision)\b/)) {
        return boost(125, 'Hyperviscosity mucosal bleeding + visual blur');
      }
      return none;
    }
    case 'hemiplegic_tac_syndrome': {
      if (has(/\b(hemiplegic|weakness[\s\S]{0,40}before[\s\S]{0,30}headache|creeping\s+tingling[\s\S]{0,30}weakness[\s\S]{0,40}headache)\b/)) {
        return boost(115, 'Reversible motor aura preceding migraine headache');
      }
      return none;
    }
    case 'bells_palsy': {
      const forehead = has(/\b(unable\s+to\s+(?:close|raise|wrinkle)|can'?t\s+(?:close|raise|wrinkle))\b[\s\S]{0,35}\b(eye|eyebrow|forehead)\b/);
      const lower = has(/\b(smile[\s\S]{0,15}(?:crooked|lopsided)|food\s+pockets|droop\w*)\b/);
      if (forehead && lower) {
        return boost(130, 'Peripheral facial nerve palsy involving upper forehead + smile');
      }
      return none;
    }
    case 'nephrolithiasis_kidney_stone': {
      const colic = has(/\b(colic|colicky|waves\s+of[\s\S]{0,20}pain)\b/);
      const groin = has(/\b(groin|testicle|inner\s+thigh)\b/);
      const hema = has(/\b(blood\s+in\s+urine|pink\s+(?:bloody\s+)?pee|bloody\s+pee|hematuria|rusty\s+urine)\b/);
      const restless = has(/\b(cannot\s+sit\s+still|can'?t\s+sit\s+still|writhing)\b/);
      if ((colic || restless) && (groin || hema)) {
        return boost(130, 'Acute ureteral colic radiating to groin / hematuria');
      }
      return none;
    }
    case 'ulnar_wrist_tfcc_guyon': {
      const ulnar = has(/\b(pinky\s+side|ulnar\s+side|ring\s+finger\s+and\s+pinky|ring\s+and\s+pinky)\b/);
      if (ulnar && has(/\bwrist\b/)) {
        return boost(95, 'Ulnar-sided wrist / ring-and-pinky distribution');
      }
      return none;
    }
    case 'orthostatic_dehydration': {
      const heat = has(/\b(heat|hot\s+weather|9\d\s*degree|forgot\s+to\s+drink|barely\s+drinking|dehydrat\w*|sweating\s+heavily|diarrhea|vomiting)\b/);
      const signs = has(/\b(dark\s+yellow|concentrated\s+urine|parched|dry\s+mouth|dizzy\s+standing|lightheaded\s+standing|black\s+spots)\b/);
      if (heat && signs) {
        return boost(115, 'Acute volume-depletion orthostatic lightheadedness');
      }
      return none;
    }
    case 'varicocele_hydrocele_scrotal': {
      const classic = has(/\b(bag\s+of\s+worms|shrinks?\s+(?:completely\s+)?(?:flat\s+)?when\s+i\s+lie\s+down|heavy\s+and\s+dull\s+after\s+standing)\b/);
      if (classic) {
        return boost(130, 'Classic positional varicocele (bag of worms, resolves supine)');
      }
      return none;
    }
    case 'tension_headache': {
      const band = has(/\b(headband|tight\s+band|both\s+temples|both\s+sides\s+of\s+(?:my\s+)?head|squeezing\s+(?:headband|pressure))\b/);
      const lightOk = /\blight\s+(?:doesn'?t|does\s+not|did\s+not|didn'?t)\s+bother\b/i.test(input.freeTextDescription || '');
      if (band && lightOk) {
        return boost(75, 'Bilateral band-like headache without photophobia');
      }
      return none;
    }
    default:
      return none;
  }
}

export function analyzeClinicalPresentation(
  input: AnonymizedClinicalInput
): {
  primary: DiseaseDefinition;
  secondary: DiseaseDefinition;
  tertiary?: DiseaseDefinition;
  quaternary?: DiseaseDefinition;
  primaryMatchPercentage: number;
  secondaryMatchPercentage: number;
  tertiaryMatchPercentage?: number;
  quaternaryMatchPercentage?: number;
  primaryAnatomicalNote: string;
  secondaryAnatomicalNote: string;
  tertiaryAnatomicalNote?: string;
  quaternaryAnatomicalNote?: string;
  primaryMissingExpected: string[];
  secondaryMissingExpected: string[];
  primaryContradictions: string[];
  secondaryContradictions: string[];
  primaryTriggeredByParadox: boolean;
  secondaryTriggeredByParadox: boolean;
  divergenceDecisionPoint: string;
  differentialSummary: DifferentialSummary;
  followUpQuestions: string[];
  recommendedTests: string[];
  matchingKeywords: string[];
  signals: ExtractedClinicalSignals;
} {
  const signals = extractComprehensiveClinicalSignals(input);
  const positiveNarrativeText = signals.positiveFreeTextPhrases.join(' ');
  const rawFreeTextLower = input.freeTextDescription.toLowerCase();
  const historyLower = `${input.medicalHistory} ${input.conditionsAndAllergies} ${input.medications || ''} ${input.familyHistory || ''} ${input.anatomicalNotes || ''}`.toLowerCase();

  const positiveCombinedForRegion = [
    positiveNarrativeText,
    input.reproductiveHistory?.pregnancyPossible === 'yes' ? 'possible pregnancy' : '',
    ...input.selectedSymptoms,
  ]
    .filter(Boolean)
    .join(' ');

  const effectiveRegion = resolveEffectiveRegion(input, positiveCombinedForRegion);

  const combinedPositiveText = [
    input.subLocationId,
    input.subLocationLabel,
    effectiveRegion,
    positiveNarrativeText,
    input.reproductiveHistory?.pregnancyPossible === 'yes' ? 'possible pregnancy' : '',
    input.symptomFrequency || '',
    input.anatomicalNotes || '',
    input.reproductiveHistory?.lastPeriodText || '',
    input.reproductiveHistory?.reproductiveOrGenderAffirmingSurgery || '',
    input.onset,
    input.severity,
    ...input.selectedSymptoms,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  // Anatomical filtering: region + multi-system systemic openness + explicit/zero-assumption organ compatibility
  const hasSystemicOrMultiSystemCue = /\b(fever|chills|rigors|rash|jaundice|yellow\s+(?:eyes|skin)|night\s+sweat|weight\s+loss|lymph\s+node|extreme\s+thirst|fruity\s+breath|behind\s+(?:the\s+)?eyes|body\s+ache|muscle\s+ache|tick\s+bite|bull'?s[-\s]?eye|ascending|double\s+vision|drooping\s+eyelid|malaise|mosquito|tropical|endemic|travel)\b/i.test(
    combinedPositiveText
  );
  const regionEligible = COMPREHENSIVE_DISEASE_CATALOG.filter(
    (d) =>
      (d.allowedRegions.includes(effectiveRegion) ||
        (hasSystemicOrMultiSystemCue && d.allowedRegions.includes('whole_body'))) &&
      isOrganCompatible(d, input, combinedPositiveText).compatible
  );

  const isChronicOnset =
    input.onset === '1_6_months' ||
    input.onset === '6_12_months' ||
    input.onset === 'over_year' ||
    input.onset === 'several_years';

  const isVeryAcuteOnset = input.onset === 'today' || input.onset === '1_3_days';
  const positiveNarrativeLower = positiveNarrativeText.toLowerCase();

  const scored: ScoredCandidate[] = regionEligible.map((disease) => {
    const tier: DiagnosticTier = disease.tier || 'tier_1_common';
    const hasParadoxMatch = Boolean(
      disease.paradoxRegex && disease.paradoxRegex.test(positiveCombinedForRegion)
    );
    const hasSpecificHallmark = Boolean(
      disease.requiredAnyKeywords &&
        disease.requiredAnyKeywords.some((kw) =>
          hasClinicalKeyword(combinedPositiveText, kw)
        )
    );

    const anatomicalCheck = checkAnatomicalCompatibility(
      disease,
      input,
      signals,
      combinedPositiveText
    );
    const contradictions: string[] = [];
    const missingExpected: string[] = [...(disease.expectedMissingCriteria || [])];

    if (anatomicalCheck.isSevereMismatch) {
      contradictions.push(anatomicalCheck.compatibilityNote);
    }

    const constellation = evaluateClinicalConstellations(
      disease.id,
      positiveCombinedForRegion,
      input,
      signals
    );

    // Tier 3 Zebra gating: trigger ONLY when pathognomonic paradox, constellation, OR ultra-specific Tier 3 hallmark cues are present
    if (tier === 'tier_3_ultra_rare' && !hasParadoxMatch && !hasSpecificHallmark && constellation.bonus === 0) {
      return {
        disease,
        score: 0,
        signatureHits: 0,
        matching: [],
        hasParadoxMatch: false,
        anatomicalCheck,
        contradictions,
        missingExpected,
      };
    }

    let score = 0;
    const matching: string[] = [];
    const organCompat = isOrganCompatible(disease, input, combinedPositiveText);
    score += organCompat.bonus;
    score += anatomicalCheck.bonus;

    // 1. SubLocation match
    if (
      effectiveRegion === input.region &&
      disease.primaryLocations.includes(input.subLocationId)
    ) {
      score += 34;
    }

    // 2. Word-boundary clinical keyword matching (no false substring collisions or double-counting)
    for (const kw of disease.characteristicKeywords) {
      if (hasClinicalKeyword(combinedPositiveText, kw)) {
        const inOwnWords = hasClinicalKeyword(positiveNarrativeLower, kw);
        score += inOwnWords ? 18 : 12;
        matching.push(kw);
      }
    }

    // 3. Exact symptom signature matching
    let signatureHits = 0;
    for (const s of input.selectedSymptoms) {
      const sLower = s.toLowerCase();
      for (const sig of disease.symptomSignatures) {
        const sigLower = sig.toLowerCase();
        if (sLower.includes(sigLower) || sigLower.includes(sLower)) {
          score += 46;
          signatureHits += 1;
        }
      }
    }

    // 4. Fine-Grained Anatomical, Reproductive, Laterality & Timing Nuances
    if (
      disease.id === 'ectopic_pregnancy_screen' &&
      (input.reproductiveHistory?.pregnancyPossible === 'yes' ||
        input.reproductiveHistory?.pregnancyPossible === 'not_sure')
    ) {
      score += 48;
      if (/\b(missed\s+(?:menstrual\s+)?period|late\s+period|period\s+is\s+[\w\s]{0,12}late|pregnant|spotting|one[-\s]?sided|shoulder\s+tip|dizzy|faint)\b/i.test(combinedPositiveText)) {
        score += 40;
      }
    } else if (
      disease.id === 'ectopic_pregnancy_screen' &&
      (input.reproductiveHistory?.pregnancyPossible === 'no' ||
        input.reproductiveHistory?.pregnancyPossible === 'not_applicable') &&
      !/\b(ectopic|missed\s+period)\b/i.test(rawFreeTextLower)
    ) {
      score = Math.min(score, 8);
      contradictions.push('Pregnancy marked as not possible / not applicable');
    }

    if (
      disease.id === 'ovarian_torsion_screen' &&
      input.reproductiveHistory?.pregnancyPossible === 'yes' &&
      /\b(missed|late|spotting)\b/i.test(combinedPositiveText) &&
      !/\b(ovarian\s+cyst|torsion)\b/i.test(combinedPositiveText)
    ) {
      score = Math.max(0, score - 28);
    }

    if (
      /\b(forehead|unable\s+to\s+close|close\s+my\s+[\w\s]{0,6}eye|wrinkle)\b/i.test(rawFreeTextLower) &&
      /\b(speech[\w\s]{0,20}normal|arm\s+strength[\w\s]{0,20}normal|no\s+arm\s+weakness)\b/i.test(rawFreeTextLower)
    ) {
      if (disease.id === 'bells_palsy') {
        score += 62;
        matching.push('Peripheral CN VII forehead & eyelid involvement with normal speech/arm strength');
      } else if (disease.id === 'acute_ischemic_stroke_tia') {
        score = Math.max(0, score - 26);
        contradictions.push('Peripheral forehead/eyelid paralysis with normal speech and arm strength favors Bell’s Palsy (still verify clinically)');
      }
    }

    if (
      disease.id === 'mcas_mast_cell' &&
      /\b(dry\s+(?:[a-z]+\s+)?flushing|without\s+(?:any\s+)?sweat)\b/i.test(rawFreeTextLower) &&
      !/\b(hives|urticaria|perfume|fragrance|leftovers|mcas|histamine)\b/i.test(rawFreeTextLower)
    ) {
      score = Math.max(0, score - 36);
      contradictions.push('Dry non-sweating flushing without hives favors neuroendocrine carcinoid differential');
    }

    if (
      disease.id === 'pcos_ovarian_syndrome' &&
      /\b(irregular\s+period|months\s+apart|skipped\s+cycles|acne|excess\s+hair|hirsut|pcos)\b/i.test(combinedPositiveText)
    ) {
      score += 38;
    }

    if (
      disease.id === 'perimenopause_menopause_transition' &&
      (input.reproductiveHistory?.hasMenstrualPeriods === 'no' ||
        /\b(hot\s+flash|night\s+sweat|menopaus|perimenopaus|vaginal\s+dryness)\b/i.test(combinedPositiveText)) &&
      input.ageYears >= 38
    ) {
      score += 36;
    }

    if (
      disease.id === 'endometriosis_pelvic' &&
      /\b(severe\s+menstrual\s+cramp|pain\s+with\s+period|painful\s+intercourse|pain\s+during\s+sex|bowel\s+movements\s+during\s+period|endometriosis)\b/i.test(combinedPositiveText)
    ) {
      score += 40;
    }

    // Urinary timing: pain WHILE urinating vs pain AFTER urinating
    if (signals.urinaryTiming === 'while_urinating') {
      if (disease.id === 'uti_cystitis_screen') score += 32;
      if (disease.id === 'urethritis_balanitis_penile') score += 26;
      if (disease.id === 'interstitial_cystitis_bladder') {
        score = Math.max(0, score - 8);
        contradictions.push('Pain occurs while urinating rather than primarily post-void');
      }
    } else if (signals.urinaryTiming === 'after_urinating') {
      if (disease.id === 'interstitial_cystitis_bladder') score += 36;
      if (disease.id === 'prostatitis_pelvic_pain') score += 30;
      if (disease.id === 'nephrolithiasis_kidney_stone') score += 22;
      if (disease.id === 'uti_cystitis_screen') score = Math.max(0, score - 6);
    }

    // Blood source distinction: blood in urine vs blood in stool
    if (signals.bloodSource === 'urine') {
      if (disease.id === 'nephrolithiasis_kidney_stone') score += 36;
      if (disease.id === 'uti_cystitis_screen') score += 28;
      if (['ibs', 'gastritis_dyspepsia', 'lactose_food_intolerance'].includes(disease.id)) {
        score = Math.max(0, score - 22);
        contradictions.push('Blood originates in urine rather than stool');
      }
    } else if (signals.bloodSource === 'stool') {
      if (['uti_cystitis_screen', 'nephrolithiasis_kidney_stone'].includes(disease.id)) {
        score = Math.max(0, score - 25);
        contradictions.push('Blood originates in stool rather than urinary tract');
      }
    }

    // Male reproductive precision: testicles vs penis vs prostate
    if (/\b(testicl|testicular|scrot|scrotal)\b/i.test(combinedPositiveText)) {
      if (disease.id === 'testicular_torsion_screen' && (isVeryAcuteOnset || input.severity === 'severe' || /\b(sudden|torsion|swollen\s+testic|riding\s+high)\b/i.test(combinedPositiveText))) {
        score += 56;
      }
      if (disease.id === 'epididymitis_orchitis' && /\b(gradual|fever|chill|burning\s+urin|discharge|back\s+of\s+testic|epididym)\b/i.test(combinedPositiveText)) {
        score += 42;
      }
      if (disease.id === 'varicocele_hydrocele_scrotal' && /\b(bag\s+of\s+worms|heaviness|standing|varicocele|hydrocele|painless\s+swelling)\b/i.test(combinedPositiveText)) {
        score += 44;
      }
    }
    if (/\b(penis|penile|foreskin|tip\s+of\s+(?:the\s+)?penis|urethral\s+discharge)\b/i.test(combinedPositiveText)) {
      if (disease.id === 'urethritis_balanitis_penile') score += 46;
      if (disease.id === 'testicular_torsion_screen' && !/\b(testicl|scrot)\b/i.test(combinedPositiveText)) {
        score = Math.max(0, score - 45);
        contradictions.push('Pain localizes to penis rather than testicle/scrotum');
      }
    }
    if (/\b(weak\s+urine\s+stream|dribbling|waking\s+at\s+night\s+to\s+urinate|incomplete\s+bladder|prostate)\b/i.test(combinedPositiveText)) {
      if (disease.id === 'bph_prostate_enlargement') score += 44;
      if (disease.id === 'prostatitis_pelvic_pain' && /\b(perineal|between\s+scrotum|ejaculat|pelvic\s+ache|after\s+urinat)\b/i.test(combinedPositiveText)) {
        score += 42;
      }
    }

    // Abdominal side laterality & radiation precision
    if (signals.sideLaterality === 'right') {
      if (disease.id === 'appendicitis_rlq_screen' && /\b(lower[-\s]?right|right\s+lower|rlq|appendix)\b/i.test(combinedPositiveText)) {
        score += 52;
      }
      if (disease.id === 'diverticulitis_llq_screen') {
        score = Math.max(0, score - 40);
        contradictions.push('Left-sided diverticulitis conflicts with right-sided pain');
      }
    } else if (signals.sideLaterality === 'left') {
      if (disease.id === 'diverticulitis_llq_screen' && /\b(lower[-\s]?left|left\s+lower|llq|diverticul)\b/i.test(combinedPositiveText)) {
        score += 52;
      }
      if (disease.id === 'appendicitis_rlq_screen') {
        score = Math.max(0, score - 40);
        contradictions.push('Right-sided appendicitis conflicts with left-sided pain');
      }
    }

    if (signals.radiationPattern?.includes('back')) {
      if (['biliary_colic_gallbladder', 'acute_pancreatitis', 'nephrolithiasis_kidney_stone', 'pancreatic_occult_internal_malignancy'].includes(disease.id)) {
        score += 24;
      }
    }

    // 5. Own-Words & Background Context Boosting
    if (
      disease.id === 'acute_pancreatitis' &&
      (/\b(boring|straight\s+through\s+to\s+(?:my\s+)?mid[-\s]?back)\b/i.test(combinedPositiveText) ||
        (/\b(leaning\s+forward|lean\s+forward)\b/i.test(combinedPositiveText) &&
          /\b(epigastric|upper\s+(?:middle\s+)?stomach|upper\s+abdom|vomit|pancreat)\b/i.test(combinedPositiveText)) ||
        (/\b(epigastric|upper\s+(?:middle\s+)?stomach|upper\s+abdom)\b/i.test(combinedPositiveText) &&
          /\b(vomit|nausea)\b/i.test(combinedPositiveText) &&
          /\b(gallstone|heavy\s+alcohol|binge\s+drink)\b/i.test(`${combinedPositiveText} ${historyLower}`)))
    ) {
      score += 68;
      matching.push('Epigastric-to-mid-back boring pain / positional relief leaning forward');
    }
    if (
      disease.id === 'gerd' &&
      /\b(heartburn|sour\s+acid|acid\s+rising|acid\s+reflux|sour\s+burning)\b/i.test(combinedPositiveText)
    ) {
      score += 52;
      matching.push('Retrosternal burning / acid reflux rising toward chest or throat');
    }
    if (
      disease.id === 'acute_gastroenteritis' &&
      /\b(boring|straight\s+through\s+to\s+(?:my\s+)?mid[-\s]?back|leaning\s+forward|lean\s+forward)\b/i.test(combinedPositiveText) &&
      !/\b(diarrhea|watery\s+stool)\b/i.test(combinedPositiveText)
    ) {
      score = Math.max(0, score - 28);
      contradictions.push('Mid-back boring pain relieved by leaning forward without diarrhea points away from viral gastroenteritis');
    }
    if (
      disease.id === 'hyperthyroidism_graves' &&
      (/\b(heat\s+intolerance|overheated|bulging\s+eyes|exophthalmos|fine\s+hand\s+tremor|tremor|despite\s+eating|eating\s+(?:much\s+)?more)\b/i.test(combinedPositiveText))
    ) {
      score += 70;
      matching.push('Hypermetabolic thyroid pattern (heat intolerance, tremor, weight loss despite appetite, or eye signs)');
    }
    if (
      disease.id === 'hodgkin_non_hodgkin_lymphoma' &&
      /\b(heat\s+intolerance|overheated|bulging\s+eyes|fine\s+hand\s+tremor|despite\s+eating)\b/i.test(combinedPositiveText) &&
      !/\b(lymph\s+node|swollen\s+lymph|neck\s+lump|armpit\s+lump|groin\s+lump|night\s+sweat|spleen)\b/i.test(combinedPositiveText)
    ) {
      score = Math.max(0, score - 34);
      contradictions.push('Hypermetabolic thyroid features without lymphadenopathy or drenching night sweats');
    }
    if (
      disease.id === 'lactose_food_intolerance' &&
      /\b(milk|dairy|cheese|ice\s+cream|yogurt|lactose|fodmap)\b/i.test(rawFreeTextLower)
    ) {
      score += 44;
    }
    if (
      disease.id === 'biliary_colic_gallbladder' &&
      /\b(fatty|greasy|fried|upper[-\s]?right|right\s+rib)\b/i.test(rawFreeTextLower)
    ) {
      score += 48;
    }
    if (
      disease.id === 'acute_gastroenteritis' &&
      isVeryAcuteOnset &&
      /\b(restaurant|takeout|spoiled|food\s+poison|stomach\s+bug|watery|vomit)\b/i.test(combinedPositiveText)
    ) {
      score += 42;
    }
    if (
      disease.id === 'ibs' &&
      /\b(relieved|better)\s+after\s+(stool|poop|bowel|gas|bathroom)\b|\bmucus\b|\balternat/i.test(combinedPositiveText)
    ) {
      score += 36;
    }
    if (
      disease.id === 'gastritis_dyspepsia' &&
      /\b(nsaid|ibuprofen|naproxen|aspirin|empty\s+stomach|coffee|spicy|early\s+fullness)\b/i.test(`${combinedPositiveText} ${historyLower}`)
    ) {
      score += 24;
    }
    if (
      disease.id === 'appendicitis_rlq_screen' &&
      /\b(lower[-\s]?right|right\s+lower|appendix|rlq)\b/i.test(combinedPositiveText)
    ) {
      score += 48;
    }
    if (
      disease.id === 'diverticulitis_llq_screen' &&
      /\b(lower[-\s]?left|left\s+lower|llq|diverticul)\b/i.test(combinedPositiveText)
    ) {
      score += 48;
    }
    if (
      disease.id === 'celiac_malabsorption' &&
      /\b(gluten|wheat|celiac|steatorrhea|floating\s+stools|greasy)\b/i.test(combinedPositiveText) &&
      !/\b(upper[-\s]?right|right\s+rib)\b/i.test(combinedPositiveText)
    ) {
      score += 44;
    }
    if (
      disease.id === 'abdominal_wall_hernia_strain' &&
      /\b(bulge|hernia|lump)\b/i.test(combinedPositiveText)
    ) {
      score += 52;
    }
    if (disease.id === 'dengue_fever_arbovirus') {
      const hasFever = /\b(fever|chills|temperature)\b/i.test(combinedPositiveText);
      const hasHeadacheOrEyes = /\b(headache|retro-orbital|behind\s+(?:the\s+)?eyes|eye\s+pain)\b/i.test(combinedPositiveText);
      const hasMuscleJoint = /\b(muscle|joint|myalgia|arthralgia|body\s+ache|breakbone)\b/i.test(combinedPositiveText);
      const hasRashOrNausea = /\b(rash|nausea|fatigue|tired|weakness)\b/i.test(combinedPositiveText);
      if (hasFever && (hasHeadacheOrEyes || hasMuscleJoint || hasRashOrNausea)) {
        score += 65;
        matching.push('Acute fever with headache, retro-orbital eye pain, muscle/joint aches, and fatigue/rash');
      }
      if (/\b(travel|tropical|subtropical|mosquito|endemic|abroad)\b/i.test(combinedPositiveText)) {
        score += 42;
        matching.push('Geographic exposure / travel history');
      }
      if (/\b(platelet|thrombocytopenia|bruis|bleeding)\b/i.test(combinedPositiveText)) {
        score += 25;
        matching.push('Transient viral platelet / hematologic consideration');
      }
      if (/\b(cough|sore\s+throat|phlegm|runny\s+nose)\b/i.test(combinedPositiveText) && !/\b(dengue|retro-orbital|behind\s+(?:the\s+)?eyes)\b/i.test(combinedPositiveText)) {
        score = Math.max(0, score - 30);
        contradictions.push('Prominent cough/sore throat favors respiratory infection (Influenza/COVID-19) over Dengue');
      }
    }

    // 5b. Full-Body Infectious, Ocular, Vestibular, Cardiopulmonary, Hepatobiliary, GI, MSK & Neuro Disambiguation
    if (disease.id === 'influenza_viral') {
      if (/\b(fever|chills)\b/i.test(combinedPositiveText) && /\b(cough|sore\s+throat|body\s+ache|muscle\s+ache)\b/i.test(combinedPositiveText)) {
        score += 56;
        matching.push('Abrupt fever/chills with cough/sore throat and body aches');
      }
      if (/\b(retro-orbital|behind\s+(?:the\s+)?eyes|rash)\b/i.test(combinedPositiveText) && !/\b(cough|sore\s+throat)\b/i.test(combinedPositiveText)) {
        score = Math.max(0, score - 26);
      }
    }
    if (disease.id === 'covid19_respiratory') {
      if (/\b(loss\s+of\s+(?:taste|smell)|anosmia|ageusia|couldn'?t\s+(?:taste|smell)|can'?t\s+(?:taste|smell))\b/i.test(combinedPositiveText)) {
        score += 78;
        matching.push('Sudden new loss of taste or smell (high SARS-CoV-2 specificity)');
      }
    }
    if (disease.id === 'malaria_plasmodium') {
      if (/\b(cyclic|periodic|every\s+(?:48|72)\s+hours|tropical|endemic|africa|mosquito|malaria)\b/i.test(combinedPositiveText) && /\b(shaking\s+chills|rigors|fever|sweat)\b/i.test(combinedPositiveText)) {
        score += 72;
        matching.push('Cyclical paroxysmal fever or tropical exposure with shaking rigors and sweats');
      }
      if (/\b(cough|sore\s+throat|flank|kidney|burning\s+urinat|painful\s+urinat|dysuria)\b/i.test(combinedPositiveText) && !/\b(cyclic|periodic|malaria|tropical|endemic|mosquito)\b/i.test(combinedPositiveText)) {
        score = Math.max(0, score - 40);
        contradictions.push('Focal respiratory or urinary/flank infection without cyclical fever or endemic exposure');
      }
    }
    if (disease.id === 'typhoid_enteric_fever') {
      if (/\b(step[-\s]?ladder|prolonged\s+fever|rose\s+spots|contaminated\s+water)\b/i.test(combinedPositiveText)) {
        score += 66;
        matching.push('Stepwise prolonged fever with enteric systemic presentation');
      }
    }
    if (disease.id === 'chikungunya_arbovirus') {
      if (/\b(debilitating\s+joint|severe\s+joint\s+pain|symmetric\s+joint|swollen\s+joints)\b/i.test(combinedPositiveText) && /\b(fever|mosquito|rash)\b/i.test(combinedPositiveText)) {
        score += 70;
        matching.push('Acute fever with severe symmetric small/large joint arthritis');
      }
    }
    if (disease.id === 'bacterial_meningitis_screen') {
      if (/\b(fever)\b/i.test(combinedPositiveText) && /\b(stiff\s+neck|nuchal\s+rigidity|chin\s+to\s+chest)\b/i.test(combinedPositiveText)) {
        score += 82;
        matching.push('Fever + headache + true neck stiffness (meningeal triad cue)');
      }
    }
    if (['migraine', 'tension_headache'].includes(disease.id)) {
      if (/\b(fever)\b/i.test(combinedPositiveText) && /\b(stiff\s+neck|nuchal\s+rigidity|chin\s+to\s+chest)\b/i.test(combinedPositiveText)) {
        score = Math.max(0, score - 42);
        contradictions.push('Fever paired with stiff neck requires ruling out CNS infection (Meningitis) before assuming primary headache');
      }
      if (/\b(rainbow\s+halos|halos\s+around\s+lights|hard\s+(?:red\s+)?eye|red\s+eye.*blurred\s+vision)\b/i.test(combinedPositiveText)) {
        score = Math.max(0, score - 36);
        contradictions.push('Painful red eye with halos around lights points to ocular glaucoma rather than primary migraine');
      }
      if (/\b(floaters|flashes\s+of\s+light|curtain\s+(?:over|across)\s+(?:my\s+)?vision|shadow\s+over\s+vision)\b/i.test(combinedPositiveText)) {
        score = Math.max(0, score - 34);
        contradictions.push('Sudden persistent floaters/flashes or curtain shadow requires urgent retinal assessment');
      }
    }
    if (disease.id === 'pneumonia_bacterial_viral') {
      if (/\b(fever|chills)\b/i.test(combinedPositiveText) && /\b(phlegm|sputum|productive\s+cough)\b/i.test(combinedPositiveText) && /\b(shortness\s+of\s+breath|pleuritic|deep\s+breath)\b/i.test(combinedPositiveText)) {
        score += 68;
        matching.push('Fever, productive phlegm cough, and pleuritic breathlessness');
      }
    }
    if (disease.id === 'acute_bronchitis') {
      if (/\b(fever)\b/i.test(combinedPositiveText) && /\b(shortness\s+of\s+breath|pleuritic|rusty\s+sputum)\b/i.test(combinedPositiveText)) {
        score = Math.max(0, score - 26);
        contradictions.push('High fever with dyspnea/pleuritic pain suggests pneumonia rather than uncomplicated bronchitis');
      }
    }
    if (disease.id === 'pyelonephritis_kidney_infection') {
      if (/\b(fever|chills)\b/i.test(combinedPositiveText) && /\b(flank|kidney|costovertebral|mid-back)\b/i.test(combinedPositiveText)) {
        score += 72;
        matching.push('Fever/chills paired with unilateral flank/kidney tenderness');
      }
    }
    if (['uti_cystitis_screen', 'nephrolithiasis_kidney_stone'].includes(disease.id)) {
      if (/\b(fever|chills)\b/i.test(combinedPositiveText) && /\b(flank|kidney|costovertebral)\b/i.test(combinedPositiveText)) {
        score = Math.max(0, score - 24);
        contradictions.push('Systemic fever and chills with flank pain point to ascending kidney infection (Pyelonephritis)');
      }
    }
    if (disease.id === 'acute_cholecystitis') {
      if (/\b(right\s+upper|upper[-\s]?right|ruq|under\s+(?:my\s+)?right\s+rib)\b/i.test(combinedPositiveText) && /\b(fever|constant|6\s+hours|murphy)\b/i.test(combinedPositiveText)) {
        score += 72;
        matching.push('Persistent RUQ gallbladder tenderness with fever/constant duration');
      }
    }
    if (disease.id === 'biliary_colic_gallbladder' && /\b(fever)\b/i.test(combinedPositiveText) && /\b(right\s+upper|upper[-\s]?right|ruq)\b/i.test(combinedPositiveText)) {
      score = Math.max(0, score - 24);
      contradictions.push('Fever with RUQ pain favors acute cholecystitis over uncomplicated biliary colic');
    }
    if (disease.id === 'acute_viral_hepatitis') {
      if (/\b(jaundice|yellow\s+(?:eyes|skin)|scleral\s+icterus)\b/i.test(combinedPositiveText) && /\b(dark\s+urine|pale\s+stool|clay|right\s+upper|ruq|nausea|fatigue|appetite)\b/i.test(combinedPositiveText)) {
        score += 76;
        matching.push('Jaundice with dark urine/pale stools and hepatic prodrome');
      }
    }
    if (disease.id === 'peptic_ulcer_disease') {
      if (/\b(gnawing|ulcer|epigastric|upper\s+middle)\b/i.test(combinedPositiveText) && /\b(empty\s+stomach|wakes\s+(?:me\s+)?at\s+night|relieved\s+by\s+food|eases\s+after\s+eating|antacid|nsaid|ibuprofen|naproxen|black\s+tarry)\b/i.test(`${combinedPositiveText} ${historyLower}`)) {
        score += 72;
        matching.push('Gnawing epigastric fasting/nocturnal pain eased by food/antacids or NSAID exposure');
      }
    }
    if (disease.id === 'ibd_crohns_colitis') {
      if (/\b(bloody\s+diarrhea|blood\s+in\s+(?:my\s+)?stool|nocturnal\s+diarrhea|wakes\s+me\s+from\s+sleep\s+to\s+poop|crohn|ulcerative\s+colitis)\b/i.test(combinedPositiveText)) {
        score += 74;
        matching.push('Inflammatory bowel features (stool blood, nocturnal stools, or weight loss)');
      }
    }
    if (disease.id === 'ibs' && /\b(bloody\s+diarrhea|blood\s+in\s+(?:my\s+)?stool|nocturnal\s+diarrhea|unintentional\s+weight\s+loss|jaundice)\b/i.test(combinedPositiveText)) {
      score = Math.max(0, score - 36);
      contradictions.push('Rectal bleeding, nocturnal diarrhea, or unintentional weight loss requires ruling out IBD/structural disease before IBS');
    }
    if (disease.id === 'acute_pericarditis') {
      if (/\b(leaning\s+forward|sitting\s+up|worse\s+lying\s+flat)\b/i.test(combinedPositiveText) && /\b(chest\s+pain|sharp\s+chest|deep\s+breath)\b/i.test(combinedPositiveText)) {
        score += 76;
        matching.push('Positional pleuritic chest pain worse lying flat and relieved leaning forward');
      }
    }
    if (disease.id === 'gerd' && /\b(leaning\s+forward|relieved\s+by\s+sitting\s+up)\b/i.test(combinedPositiveText) && !/\b(acid|sour|heartburn)\b/i.test(combinedPositiveText)) {
      score = Math.max(0, score - 28);
    }
    if (disease.id === 'atrial_fibrillation_svt') {
      if (/\b(irregular\s+heartbeat|chaotic|atrial\s+fibrillation|afib|svt|racing\s+heart)\b/i.test(combinedPositiveText) && /\b(dizziness|lightheaded|shortness\s+of\s+breath|rapid|150|140|160|irregular)\b/i.test(combinedPositiveText)) {
        score += 68;
        matching.push('Sustained rapid or irregularly irregular cardiac rhythm cues');
      }
    }
    if (disease.id === 'heart_failure_screen') {
      if (/\b(orthopnea|extra\s+pillows|waking\s+gasping|worse\s+(?:when\s+)?lying\s+flat)\b/i.test(combinedPositiveText) && /\b(swollen\s+ankles|both\s+ankles|pitting\s+edema|leg\s+swelling)\b/i.test(combinedPositiveText)) {
        score += 74;
        matching.push('Orthopnea/nocturnal dyspnea paired with bilateral dependent leg swelling');
      }
    }
    if (disease.id === 'dvt_deep_vein_thrombosis' && /\b(both\s+ankles|both\s+legs|bilateral)\b/i.test(combinedPositiveText)) {
      score = Math.max(0, score - 36);
      contradictions.push('Symmetric bilateral leg/ankle swelling points toward systemic fluid overload (heart/renal) rather than unilateral DVT');
    }
    if (disease.id === 'acute_angle_closure_glaucoma') {
      if (/\b(halos|rainbow\s+halos|hard\s+(?:red\s+)?eye)\b/i.test(combinedPositiveText) && /\b(eye\s+pain|red\s+eye|blurred\s+vision|nausea|vomiting)\b/i.test(combinedPositiveText)) {
        score += 82;
        matching.push('Unilateral painful red eye with rainbow halos around lights, blurred vision, and nausea');
      }
    }
    if (disease.id === 'retinal_detachment') {
      if (/\b(floaters|flashes\s+of\s+light|curtain|shadow\s+over\s+vision)\b/i.test(combinedPositiveText)) {
        score += 80;
        matching.push('Acute floaters, photopsias, or peripheral curtain shadow');
      }
    }
    if (disease.id === 'menieres_disease') {
      if (/\b(vertigo|spinning)\b/i.test(combinedPositiveText) && /\b(hours|fluctuating\s+hearing|hearing\s+loss|ear\s+fullness|roaring)\b/i.test(combinedPositiveText)) {
        score += 72;
        matching.push('Hours-long vertigo episodes with ear fullness, tinnitus, and fluctuating hearing');
      }
    }
    if (disease.id === 'vestibular_neuritis') {
      if (/\b(continuous\s+vertigo|days|after\s+a\s+cold|imbalance)\b/i.test(combinedPositiveText) && /\b(vertigo|spinning)\b/i.test(combinedPositiveText)) {
        score += 68;
        matching.push('Sustained multi-day post-viral vertigo and imbalance');
      }
    }
    if (disease.id === 'bppv_vertigo' && /\b(continuous\s+vertigo|lasting\s+hours|lasting\s+days|hearing\s+loss|ear\s+fullness)\b/i.test(combinedPositiveText)) {
      score = Math.max(0, score - 34);
      contradictions.push('Prolonged hours/days-long vertigo or hearing loss argues against brief (<60 sec) positional BPPV');
    }
    if (disease.id === 'cervical_radiculopathy') {
      if (/\b(neck)\b/i.test(combinedPositiveText) && /\b(down\s+(?:my\s+|one\s+)?arm|shoots\s+down|radiat(?:es|ing)\s+(?:down|into)\s+(?:my\s+)?arm|finger\s+numbness|arm\s+tingling|pinched\s+nerve)\b/i.test(combinedPositiveText)) {
        score += 74;
        matching.push('Cervical neck pain radiating down arm with nerve-root tingling/numbness');
      }
    }
    if (disease.id === 'cervical_strain' && /\b(down\s+(?:my\s+|one\s+)?arm|arm\s+tingling|finger\s+numbness|pinched\s+nerve)\b/i.test(combinedPositiveText)) {
      score = Math.max(0, score - 22);
    }
    if (disease.id === 'ankylosing_spondylitis') {
      if (/\b(better\s+with\s+exercise|improves\s+with\s+movement|worse\s+with\s+rest|sacroiliac)\b/i.test(combinedPositiveText)) {
        score += 72;
        matching.push('Inflammatory axial back stiffness improving with movement/exercise');
      }
    }
    if (disease.id === 'psoriasis_arthritis') {
      if (/\b(silvery\s+scale|nail\s+pitting|dactylitis|sausage\s+(?:digit|toe|finger)|psoriasis)\b/i.test(combinedPositiveText)) {
        score += 70;
        matching.push('Silvery scaly plaques, nail pitting, or dactylitis');
      }
    }
    if (disease.id === 'cellulitis_skin') {
      if (/\b(spreading\s+redness|warm\s+red|hot\s+swollen\s+skin|red\s+streak|cellulitis)\b/i.test(combinedPositiveText)) {
        score += 72;
        matching.push('Expanding warm erythematous skin infection');
      }
    }
    if (disease.id === 'septic_arthritis') {
      if (/\b(hot\s+swollen|cannot\s+bear\s+weight|cannot\s+bend)\b/i.test(combinedPositiveText) && /\b(fever|chills)\b/i.test(combinedPositiveText) && /\b(knee|hip|shoulder|ankle)\b/i.test(combinedPositiveText)) {
        score += 82;
        matching.push('Acutely hot swollen single large joint with fever and immobility');
      }
    }
    if (['knee_hip_oa', 'gout'].includes(disease.id) && /\b(hot\s+swollen\s+knee|cannot\s+bear\s+weight)\b/i.test(combinedPositiveText) && /\b(fever|chills)\b/i.test(combinedPositiveText) && !/\b(big\s+toe|podagra)\b/i.test(combinedPositiveText)) {
      score = Math.max(0, score - 42);
      contradictions.push('Febrile acutely hot large joint with inability to bear weight requires emergency Septic Arthritis rule-out');
    }
    if (disease.id === 'myasthenia_gravis') {
      if (/\b(drooping\s+eyelid|ptosis|double\s+vision|diplopia)\b/i.test(combinedPositiveText) && /\b(worse\s+(?:late|in\s+the\s+evening|with\s+use)|improves\s+with\s+rest|better\s+with\s+rest|myasthenia)\b/i.test(combinedPositiveText)) {
        score += 80;
        matching.push('Diurnal/fatigable ocular-bulbar weakness improving after rest');
      }
    }
    if (disease.id === 'multiple_sclerosis_optic_neuritis') {
      if (/\b(pain\s+(?:when\s+)?moving\s+(?:my\s+)?eye|lhermitte|electric(?:al)?\s+shock\s+down|optic\s+neuritis|multiple\s+sclerosis|uhthoff)\b/i.test(combinedPositiveText)) {
        score += 78;
        matching.push('Demyelinating optic neuritis or Lhermitte spinal cue');
      }
    }
    if (disease.id === 'parkinsons_disease') {
      if (/\b(resting\s+tremor|pill-rolling|micrographia|shuffling|bradykinesia|parkinson)\b/i.test(combinedPositiveText)) {
        score += 78;
        matching.push('Asymmetric resting tremor and bradykinesia/gait features');
      }
    }
    if (disease.id === 'guillain_barre_syndrome') {
      if (/\b(ascending|spreading\s+upward|started\s+in\s+(?:both\s+)?(?:feet|toes).*upward)\b/i.test(combinedPositiveText) && /\b(weakness|tingling|legs|feet)\b/i.test(combinedPositiveText)) {
        score += 84;
        matching.push('Rapidly ascending symmetric leg tingling and weakness');
      }
    }
    if (disease.id === 'diabetic_ketoacidosis') {
      if (/\b(fruity\s+breath|kussmaul|ketoacidosis|dka)\b/i.test(combinedPositiveText) && /\b(thirst|urination|vomiting|abdominal\s+pain)\b/i.test(combinedPositiveText)) {
        score += 86;
        matching.push('Hyperglycemic ketosis triad (thirst/polyuria, fruity breath, nausea/abdominal pain)');
      }
    }
    if (disease.id === 'lyme_disease') {
      if (/\b(bull'?s[-\s]?eye|erythema\s+migrans|target\s+rash|tick\s+bite|lyme)\b/i.test(combinedPositiveText)) {
        score += 76;
        matching.push('Expanding erythema migrans rash / tick exposure');
      }
    }

    if (signals.sleepStatus === 'deprived') {
      if (['sleep_deprivation_stress', 'tension_headache', 'migraine', 'benign_pvcs', 'ibs'].includes(disease.id)) {
        score += 14;
      }
    }

    if (input.ageYears >= 45 && ['knee_hip_oa', 'gout', 'hypothyroidism_screen', 'type2_diabetes_hyperglycemia', 'bph_prostate_enlargement'].includes(disease.id)) {
      score += 10;
    }
    if (input.ageYears >= 50 && ['giant_cell_arteritis', 'multiple_myeloma', 'pancreatic_occult_internal_malignancy'].includes(disease.id)) {
      score += 20;
    }
    if (input.ageYears <= 35 && disease.id === 'viral_mononucleosis_ebv') {
      score += 14;
    }
    if (input.ageYears <= 45 && ['ibs', 'migraine', 'tension_headache', 'allergic_rhinitis', 'pcos_ovarian_syndrome', 'ankylosing_spondylitis'].includes(disease.id)) {
      score += 8;
    }
    if (signals.bmiCategory === 'underweight' && ['superior_mesenteric_artery_syndrome', 'mals_vascular'].includes(disease.id)) {
      score += 24;
    }
    if ((signals.bmiCategory === 'overweight' || signals.bmiCategory === 'elevated') && disease.id === 'idiopathic_intracranial_hypertension') {
      score += 20;
    }
    if ((signals.bmiCategory === 'overweight' || signals.bmiCategory === 'elevated') && ['gerd', 'knee_hip_oa', 'plantar_fasciitis', 'gout', 'biliary_colic_gallbladder', 'pcos_ovarian_syndrome'].includes(disease.id)) {
      score += 10;
    }

    if (/\b(asthma|allergy|allergic|hay\s+fever|eczema|atopy)\b/i.test(historyLower)) {
      if (['allergic_rhinitis', 'asthma_reactive_airway', 'eczema_hand'].includes(disease.id)) {
        score += 26;
      }
    }
    if (/\b(diabet|neuropathy|b12)\b/i.test(historyLower) && disease.id === 'peripheral_neuropathy') {
      score += 32;
    }
    if (/\b(diabet|post[-\s]?viral)\b/i.test(`${combinedPositiveText} ${historyLower}`) && disease.id === 'gastroparesis') {
      score += 24;
    }
    if (/\b(anxiety|panic|stress|migraine|ibs|reflux|gerd|thyroid|anemia|pcos|endometriosis)\b/i.test(historyLower)) {
      if (historyLower.includes('anxiety') && ['ibs', 'benign_pvcs', 'tension_headache', 'sleep_deprivation_stress'].includes(disease.id)) score += 18;
      if (historyLower.includes('gerd') && disease.id === 'gerd') score += 22;
      if (historyLower.includes('thyroid') && disease.id === 'hypothyroidism_screen') score += 26;
      if (historyLower.includes('anemia') && disease.id === 'iron_deficiency_anemia') score += 26;
      if (historyLower.includes('pcos') && disease.id === 'pcos_ovarian_syndrome') score += 24;
      if (historyLower.includes('endometriosis') && disease.id === 'endometriosis_pelvic') score += 24;
    }
    if (disease.id === 'otitis_externa') {
      const hasSwimmingOrWater = /\b(swim(ming)?|pool|shower|water\s+in\s+ear|cotton\s+swab)\b/i.test(combinedPositiveText);
      const hasPinnaOrTragus = /\b(pull(ing)?\s+(?:the\s+)?(?:pinna|ear|earlobe)|press(ing)?\s+(?:the\s+)?tragus|tug(ging)?\s+ear)\b/i.test(combinedPositiveText);
      const hasEarItch = /\b(ear\s+canal\s+itch|itchy\s+ear\s+canal|canal\s+itching)\b/i.test(combinedPositiveText);
      if (hasSwimmingOrWater) {
        score += 35;
        matching.push('Water exposure / swimming history');
      }
      if (hasPinnaOrTragus) {
        score += 65;
        matching.push('Pain when pulling pinna or pressing tragus (external ear canal sign)');
      }
      if (hasEarItch) {
        score += 45;
        matching.push('External ear canal itching');
      }
    }
    if (disease.id === 'otitis_media') {
      if (/\b(pull(ing)?\s+(?:the\s+)?(?:pinna|ear)|press(ing)?\s+(?:the\s+)?tragus)\b/i.test(combinedPositiveText)) {
        score = Math.max(0, score - 35);
        contradictions.push('Pain on pulling pinna/tragus favors external Otitis Externa over middle-ear Otitis Media');
      }
    }
    if (disease.id === 'cervical_strain') {
      const hasNeckPrimary = input.subLocationId === 'neck_cervical' || /\b(neck\s+pain|stiff\s+neck|neck\s+tightness|restricted\s+neck)\b/i.test(combinedPositiveText);
      if (hasNeckPrimary) {
        score += 55;
        matching.push('Primary neck pain, muscle tightness, and restricted cervical movement');
      }
    }
    if (disease.id === 'tension_headache') {
      const hasNeckPrimary = input.subLocationId === 'neck_cervical' || /\b(primary\s+complaint\s+is\s+neck|neck\s+pain\s+is\s+(?:the\s+)?primary)\b/i.test(combinedPositiveText);
      const hasHeadachePrimary = /\b(primary\s+complaint\s+is\s+headache|headache\s+is\s+(?:the\s+)?primary)\b/i.test(combinedPositiveText);
      if (hasNeckPrimary && !hasHeadachePrimary) {
        score = Math.max(0, score - 30);
        contradictions.push('Primary complaint is cervical neck pain rather than a primary headache disorder');
      }
    }
    if (
      disease.id === 'acute_ischemic_stroke_tia' &&
      /\b(facial\s+droop|face\s+droop|slurred\s+speech|one[-\s]?sided\s+weakness|arm\s+drift|aphasia)\b/i.test(combinedPositiveText)
    ) {
      score += 55;
    }
    if (
      disease.id === 'bells_palsy' &&
      /\b(facial\s+droop|face\s+droop)\b/i.test(combinedPositiveText) &&
      !/\b(arm\s+weakness|leg\s+weakness|slurred\s+speech)\b/i.test(rawFreeTextLower)
    ) {
      score += 36;
    }
    if (
      disease.id === 'subarachnoid_thunderclap' &&
      /\b(worst\s+headache|thunderclap|explosive\s+headache)\b/i.test(combinedPositiveText)
    ) {
      score += 58;
    }
    if (
      disease.id === 'acute_coronary_syndrome' &&
      /\b(crushing|squeezing|chest\s+pressure|chest\s+pain.*squeezing)\b/i.test(combinedPositiveText)
    ) {
      score += 55;
    }
    if (
      disease.id === 'acute_pulmonary_embolism' &&
      /\b(inability\s+to\s+breathe|can'?t\s+breathe|severe\s+shortness\s+of\s+breath|coughing\s+up\s+blood)\b/i.test(combinedPositiveText)
    ) {
      score += 52;
    }
    if (
      disease.id === 'acute_surgical_abdomen_bleed' &&
      /\b(rigid\s+belly|rigid\s+abdomen|nonstop\s+vomiting|vomiting\s+blood|black\s+tarry)\b/i.test(combinedPositiveText)
    ) {
      score += 56;
    }
    if (
      disease.id === 'acute_anaphylaxis_angioedema' &&
      /\b(anaphylaxis|throat\s+(is\s+)?closing|tongue\s+swelling)\b/i.test(combinedPositiveText)
    ) {
      score += 60;
    }

    // 6. Required-cue gating (with word-boundary keyword matching!)
    if (!hasParadoxMatch && disease.requiredAnyKeywords && disease.requiredAnyKeywords.length > 0) {
      const hasHallmark = disease.requiredAnyKeywords.some((kw) =>
        hasClinicalKeyword(combinedPositiveText, kw)
      );
      if (!hasHallmark) {
        score = Math.min(score, 8);
      }
    }

    // 7. Explicit Negation Penalty (only penalize when EXPLICITLY denied, never for unknown!)
    for (const negConcept of signals.negatedConcepts) {
      if (negConcept.includes('headache') && ['migraine', 'tension_headache', 'cluster_headache'].includes(disease.id)) {
        score = Math.max(0, score - 45);
        contradictions.push('Patient explicitly denied headache/migraine symptoms');
      }
      if (negConcept.includes('numbness') && ['carpal_tunnel', 'peripheral_neuropathy', 'sciatica_radiculopathy', 'cervical_radiculopathy'].includes(disease.id)) {
        score = Math.max(0, score - 40);
        contradictions.push('Patient explicitly denied numbness/tingling');
      }
      if (negConcept.includes('shoulder') && disease.id === 'rotator_cuff_tendinopathy') {
        score = Math.max(0, score - 50);
        contradictions.push('Patient explicitly denied shoulder symptoms');
      }
      if (negConcept.includes('thumb') && disease.id === 'de_quervains_tenosynovitis') {
        score = Math.max(0, score - 35);
        contradictions.push('Patient explicitly denied thumb pain');
      }
      if (negConcept.includes('diarrhea') && ['acute_gastroenteritis', 'ibd_crohns_colitis'].includes(disease.id)) {
        score = Math.max(0, score - 30);
        contradictions.push('Patient explicitly denied diarrhea');
      }
      if (negConcept.includes('blood in urine') && ['uti_cystitis_screen', 'nephrolithiasis_kidney_stone'].includes(disease.id)) {
        score = Math.max(0, score - 12);
        contradictions.push('Patient explicitly denied visible blood in urine');
      }
      if (negConcept.includes('pregnancy') && disease.id === 'ectopic_pregnancy_screen') {
        score = Math.min(score, 8);
        contradictions.push('Patient explicitly denied pregnancy');
      }
      if (negConcept.includes('testicular') && ['testicular_torsion_screen', 'epididymitis_orchitis', 'varicocele_hydrocele_scrotal'].includes(disease.id)) {
        score = Math.max(0, score - 45);
        contradictions.push('Patient explicitly denied testicular/scrotal pain');
      }
      if (negConcept.includes('fever') && ['pharyngitis', 'acute_bronchitis', 'acute_gastroenteritis', 'epididymitis_orchitis', 'pelvic_inflammatory_disease', 'acute_cholecystitis', 'pyelonephritis_kidney_infection', 'bacterial_meningitis_screen', 'septic_arthritis', 'malaria_plasmodium', 'typhoid_enteric_fever'].includes(disease.id)) {
        score = Math.max(0, score - 26);
        contradictions.push('Patient explicitly denied fever');
      }
      if (negConcept === 'cough' && ['influenza_viral', 'pneumonia_bacterial_viral', 'acute_bronchitis', 'covid19_respiratory'].includes(disease.id)) {
        score = Math.max(0, score - 20);
        contradictions.push('Patient explicitly denied cough');
      }
      if (negConcept === 'stiff neck' && disease.id === 'bacterial_meningitis_screen') {
        score = Math.max(0, score - 35);
        contradictions.push('Patient explicitly denied neck stiffness');
      }
    }

    // 8. Chronicity / Duration matching
    if (isChronicOnset && disease.durationPreference === 'chronic') {
      score += 22;
    } else if (isVeryAcuteOnset && disease.durationPreference === 'acute') {
      score += 20;
    } else if (isChronicOnset && disease.durationPreference === 'acute') {
      score = Math.max(0, score - 18);
      contradictions.push('Chronic timeline does not match typical acute onset');
    } else if (isVeryAcuteOnset && disease.durationPreference === 'chronic') {
      score = Math.max(0, score - 8);
    }

    if (
      score > 0 &&
      input.severity === 'severe' &&
      effectiveRegion === input.region &&
      (disease.primaryLocations.includes(input.subLocationId) || matching.length > 0) &&
      ['cluster_headache', 'gout', 'biliary_colic_gallbladder', 'sciatica_radiculopathy', 'testicular_torsion_screen', 'ectopic_pregnancy_screen', 'ovarian_torsion_screen', 'nephrolithiasis_kidney_stone'].includes(disease.id)
    ) {
      score += 8;
    }

    // 9. Three-Tier Equilibrium & Paradox Elevation
    if (tier === 'tier_3_ultra_rare') {
      if (hasParadoxMatch || constellation.bonus >= 120) {
        score += 130;
        matching.push(constellation.label || 'Pathognomonic Tier 3 paradox cue');
      } else if (hasSpecificHallmark && matching.length >= 1) {
        score += 95;
        matching.push('Pathognomonic Tier 3 clinical hallmark');
      } else {
        score = 0;
      }
    } else if (tier === 'tier_2_rare') {
      if (hasParadoxMatch || constellation.bonus >= 110) {
        score += 118;
        matching.push(constellation.label || 'High-specificity Tier 2 paradox cue');
      } else if (constellation.bonus > 0) {
        score += constellation.bonus;
        if (constellation.label) matching.push(constellation.label);
      } else if (hasSpecificHallmark && (matching.length >= 2 || signals.crossSystemInvolvement.length >= 2)) {
        score += 68;
        matching.push('Specific Tier 2 clinical pattern');
      } else if (hasSpecificHallmark) {
        score += 36;
      } else {
        score = Math.min(score, 12);
      }
    } else if (constellation.bonus > 0) {
      score += constellation.bonus;
      if (constellation.label) matching.push(constellation.label);
    }

    // 10. Comprehensive Patient Context Integration (age, sleep, height/weight/BMI,
    // medications, allergies, medical history, family history, frequency, and body view)
    if (score > 0) {
      const ctx = scoreFullPatientContext(disease, input, signals);
      score = Math.max(0, score + ctx.delta);
      for (const n of ctx.notes) matching.push(n);
      for (const c of ctx.contradictions) contradictions.push(c);
    }

    // Apply anatomical mismatch penalty last so anatomically incompatible conditions never falsely climb
    score = Math.max(0, score - anatomicalCheck.penalty);
    if (anatomicalCheck.isSevereMismatch) {
      score = Math.min(score, 6);
    }

    return {
      disease,
      score,
      signatureHits,
      matching: Array.from(new Set(matching)),
      hasParadoxMatch: hasParadoxMatch || constellation.isEmergency || constellation.bonus >= 110,
      anatomicalCheck,
      contradictions: Array.from(new Set(contradictions)),
      missingExpected,
    };
  });

  const EMERGENCY_PRIORITY_IDS = new Set([
    'acute_coronary_syndrome',
    'acute_ischemic_stroke_tia',
    'acute_anaphylaxis_angioedema',
    'acute_pulmonary_embolism',
    'acute_surgical_abdomen_bleed',
    'pneumothorax_screen',
    'heart_failure_screen',
    'bacterial_meningitis_screen',
    'subarachnoid_thunderclap',
    'diabetic_ketoacidosis',
    'septic_arthritis',
    'guillain_barre_syndrome',
    'ovarian_torsion_screen',
  ]);
  const hasConfirmedEmergency = scored.some(
    (s) =>
      EMERGENCY_PRIORITY_IDS.has(s.disease.id) &&
      s.hasParadoxMatch &&
      s.score >= 120 &&
      !s.anatomicalCheck.isSevereMismatch
  );
  if (hasConfirmedEmergency) {
    const benignMimics = new Set([
      'benign_pvcs',
      'ibs',
      'gerd',
      'gastritis_dyspepsia',
      'acute_bronchitis',
      'tension_headache',
      'cervical_strain',
      'lumbar_strain',
      'gout',
      'knee_hip_oa',
      'aquagenic_cold_urticaria',
      'rotator_cuff_tendinopathy',
      'influenza_viral',
      'costochondritis',
      'dental_pulpitis',
      'type2_diabetes_hyperglycemia',
    ]);
    for (const candidate of scored) {
      if (benignMimics.has(candidate.disease.id) && !EMERGENCY_PRIORITY_IDS.has(candidate.disease.id)) {
        candidate.score = Math.round(candidate.score * 0.45);
      }
    }
  }

  const hasHighSpecificityRareMatch = scored.some(
    (s) =>
      (s.disease.tier === 'tier_2_rare' || s.disease.tier === 'tier_3_ultra_rare') &&
      s.score >= 90 &&
      (s.hasParadoxMatch || s.matching.length >= 2)
  );
  if (hasHighSpecificityRareMatch) {
    const broadPopularGeneralists = new Set([
      'ibs',
      'gerd',
      'gastritis_dyspepsia',
      'migraine',
      'tension_headache',
      'sleep_deprivation_stress',
      'allergic_rhinitis',
      'benign_pvcs',
      'peripheral_neuropathy',
      'knee_hip_oa',
      'otitis_externa',
      'dental_pulpitis',
      'tmj_disorder',
      'iron_deficiency_anemia',
      'viral_mononucleosis_ebv',
      'lumbar_strain',
      'cervical_strain',
      'acute_bronchitis',
      'bppv',
    ]);
    for (const candidate of scored) {
      if (
        (candidate.disease.tier || 'tier_1_common') === 'tier_1_common' &&
        broadPopularGeneralists.has(candidate.disease.id)
      ) {
        candidate.score = Math.round(candidate.score * 0.65);
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const defaultCandidate: ScoredCandidate = {
    disease: regionEligible[0] || COMPREHENSIVE_DISEASE_CATALOG[0],
    score: 30,
    signatureHits: 0,
    matching: [],
    hasParadoxMatch: false,
    anatomicalCheck: {
      bonus: 0,
      penalty: 0,
      compatibilityNote: `Evaluated within ${input.subLocationLabel}.`,
      isSevereMismatch: false,
    },
    contradictions: [],
    missingExpected: [],
  };

  const primaryItem: ScoredCandidate = scored[0] || defaultCandidate;
  const primaryTier: DiagnosticTier = primaryItem.disease.tier || 'tier_1_common';

  // Prefer anatomically compatible cross-tier differential when it has genuine clinical relevance
  // OR shares the exact selected anatomical sub-location (prevents unrelated organ hijacks at Rank #2)
  const crossTierItem: ScoredCandidate =
    scored.find(
      (s) =>
        s.disease.id !== primaryItem.disease.id &&
        (s.disease.tier || 'tier_1_common') !== primaryTier &&
        !s.anatomicalCheck.isSevereMismatch &&
        (s.hasParadoxMatch ||
          s.score >= Math.max(30, Math.round(primaryItem.score * 0.48)) ||
          (s.score >= 12 &&
            effectiveRegion === input.region &&
            s.disease.primaryLocations.includes(input.subLocationId)))
    ) ||
    scored.find(
      (s) =>
        s.disease.id !== primaryItem.disease.id &&
        !s.anatomicalCheck.isSevereMismatch &&
        (s.disease.tier !== 'tier_3_ultra_rare' || s.score > 0) &&
        s.score > 0
    ) ||
    scored.find(
      (s) =>
        s.disease.id !== primaryItem.disease.id &&
        (s.disease.tier || 'tier_1_common') !== primaryTier &&
        !s.anatomicalCheck.isSevereMismatch &&
        s.disease.tier !== 'tier_3_ultra_rare'
    ) ||
    COMPREHENSIVE_DISEASE_CATALOG.filter(
      (d) => (d.tier || 'tier_1_common') !== primaryTier && d.tier !== 'tier_3_ultra_rare'
    ).map((d) => ({
      ...defaultCandidate,
      disease: d,
      score: 10,
    }))[0];

  const tertiaryItem = scored.find(
    (s) =>
      s.disease.id !== primaryItem.disease.id &&
      s.disease.id !== crossTierItem.disease.id &&
      !s.anatomicalCheck.isSevereMismatch &&
      (s.disease.tier !== 'tier_3_ultra_rare' || s.score > 0)
  );

  const quaternaryItem = scored.find(
    (s) =>
      s.disease.id !== primaryItem.disease.id &&
      s.disease.id !== crossTierItem.disease.id &&
      s.disease.id !== tertiaryItem?.disease.id &&
      !s.anatomicalCheck.isSevereMismatch &&
      s.score >= 24 &&
      (s.disease.tier !== 'tier_3_ultra_rare' || s.hasParadoxMatch)
  );

  // Calibrated conservative similarity score (never auto-inflates to 90-100%; reflects missing exam/labs)
  const totalTop = Math.max(1, primaryItem.score + crossTierItem.score * 0.6);
  const cueBonus = Math.min(
    7,
    primaryItem.signatureHits * 2 +
      Math.min(3, signals.extractedTriggers.length) +
      (primaryItem.hasParadoxMatch ? 4 : 0)
  );
  const contradictionPenalty = Math.min(18, primaryItem.contradictions.length * 7);
  const missingInfoPenalty = primaryItem.missingExpected.length > 0 ? 4 : 0;
  const rawPrimaryPct = Math.round(
    52 +
      Math.min(28, (primaryItem.score / Math.max(95, totalTop)) * 32) +
      cueBonus -
      contradictionPenalty -
      missingInfoPenalty
  );
  const primaryMatchPercentage = Math.min(88, Math.max(46, rawPrimaryPct));

  const calibrateAltPct = (candidate: ScoredCandidate, ceiling: number, floor: number): number => {
    if (candidate.score <= 0 || candidate.anatomicalCheck.isSevereMismatch) return Math.min(floor, 18);
    if (candidate.score <= 15 && primaryItem.score >= 60) {
      return Math.max(
        floor,
        Math.min(26, Math.round(primaryMatchPercentage * (candidate.score / primaryItem.score) * 1.35))
      );
    }
    const ratio = primaryItem.score > 0 ? candidate.score / primaryItem.score : 0.4;
    return Math.min(
      ceiling,
      Math.max(floor, Math.round(primaryMatchPercentage * Math.min(0.80, Math.max(0.22, ratio))))
    );
  };

  const secondaryMatchPercentage = calibrateAltPct(
    crossTierItem,
    primaryMatchPercentage - 8,
    16
  );

  const tertiaryMatchPercentage = tertiaryItem
    ? calibrateAltPct(tertiaryItem, primaryMatchPercentage - 6, 14)
    : undefined;

  const quaternaryMatchPercentage = quaternaryItem
    ? calibrateAltPct(quaternaryItem, Math.max(18, (tertiaryMatchPercentage ?? primaryMatchPercentage - 10) - 4), 12)
    : undefined;

  const altTier: DiagnosticTier = crossTierItem.disease.tier || 'tier_1_common';
  const divergenceDecisionPoint = buildDivergenceDecisionPoint(
    primaryItem.disease,
    crossTierItem.disease
  );

  const differentialSummary: DifferentialSummary = {
    primaryWorkingMatch: `${primaryItem.disease.name} (${primaryItem.disease.icd10})`,
    primaryTier,
    alternativeDifferential: `${crossTierItem.disease.name} (${crossTierItem.disease.icd10})`,
    alternativeTier: altTier,
    divergenceDecisionPoint,
  };

  // Filter out any follow-up questions that the user ALREADY answered, or intimate questions not medically relevant
  const alreadySuppliedText = [
    input.freeTextDescription,
    ...input.selectedSymptoms,
    input.symptomFrequency || '',
    input.medicalHistory,
    input.medications || '',
    input.reproductiveHistory?.lastPeriodText || '',
    input.reproductiveHistory?.pregnancyPossible || '',
  ]
    .join(' ')
    .toLowerCase();

  const isQuestionAlreadyAnswered = (q: string): boolean => {
    const qLower = q.toLowerCase();
    if (/constant or intermittent/.test(qLower) && Boolean(input.symptomFrequency?.trim())) return true;
    if (/numbness|tingling/.test(qLower) && /\b(numb|tingling|pins[\s-]+and[\s-]+needles)\b/i.test(alreadySuppliedText)) {
      return true;
    }
    if (/moving.*thumb|finkelstein/.test(qLower) && /\b(moving\s+thumb|finkelstein|thumb\s+pain)\b/i.test(alreadySuppliedText)) {
      return true;
    }
    if (/shoulder.*movement|raising.*arm/.test(qLower) && /\b(shoulder|overhead)\b/i.test(alreadySuppliedText)) {
      return true;
    }
    if (/menstrual|period|pregnan|intercourse|vaginal|testicl|penis/.test(qLower)) {
      const hasReproRelevance = /\b(pelvic|period|menstrual|ovary|uterus|vaginal|pregnan|testicl|scrot|penis|prostate|groin|urinat)\b/i.test(
        `${input.subLocationId} ${alreadySuppliedText}`
      );
      if (!hasReproRelevance) return true;
    }
    return false;
  };

  const candidateFollowUps = [
    ...(primaryItem.disease.followUpQuestions || []),
    ...(tertiaryItem?.disease.followUpQuestions || []),
    ...(primaryTier !== 'tier_1_common' || crossTierItem.hasParadoxMatch
      ? crossTierItem.disease.followUpQuestions || []
      : []),
    'Does the pain spread or radiate anywhere else, or remain strictly localized?',
    'Is the discomfort constant throughout the day or intermittent with specific movements or meals?',
  ];

  const dedupedFollowUps = Array.from(new Set(candidateFollowUps)).filter(
    (q) => !isQuestionAlreadyAnswered(q)
  );

  let followUpQuestions: string[] = [];
  if (primaryTier !== 'tier_1_common' && primaryItem.disease.followUpQuestions?.length) {
    followUpQuestions = dedupedFollowUps.slice(0, 3);
  } else if (
    altTier !== 'tier_1_common' &&
    (crossTierItem.hasParadoxMatch ||
      signals.crossSystemInvolvement.length >= 2 ||
      crossTierItem.score >= 16) &&
    crossTierItem.disease.followUpQuestions?.length
  ) {
    followUpQuestions = Array.from(
      new Set([...crossTierItem.disease.followUpQuestions, ...dedupedFollowUps])
    )
      .filter((q) => !isQuestionAlreadyAnswered(q))
      .slice(0, 3);
  } else if (
    (primaryItem.disease.id.startsWith('acute_') || primaryItem.disease.id === 'subarachnoid_thunderclap') &&
    primaryItem.disease.followUpQuestions?.length
  ) {
    followUpQuestions = dedupedFollowUps.slice(0, 3);
  } else if (dedupedFollowUps.length > 0) {
    followUpQuestions = dedupedFollowUps.slice(0, 3);
  }

  const rawTests = [
    ...(primaryItem.disease.recommendedTests || []),
    ...(tertiaryItem?.disease.recommendedTests || []),
  ];
  const recommendedTests =
    rawTests.length > 0
      ? Array.from(new Set(rawTests)).slice(0, 5)
      : [
          'Targeted physical examination and vital signs assessment by a qualified clinician',
          'Symptom-directed laboratory or imaging workup only if clinical exam findings warrant confirmation',
        ];

  return {
    primary: primaryItem.disease,
    secondary: crossTierItem.disease,
    tertiary: tertiaryItem?.disease,
    quaternary: quaternaryItem?.disease,
    primaryMatchPercentage,
    secondaryMatchPercentage,
    tertiaryMatchPercentage,
    quaternaryMatchPercentage,
    primaryAnatomicalNote: primaryItem.anatomicalCheck.compatibilityNote,
    secondaryAnatomicalNote: crossTierItem.anatomicalCheck.compatibilityNote,
    tertiaryAnatomicalNote: tertiaryItem?.anatomicalCheck.compatibilityNote,
    quaternaryAnatomicalNote: quaternaryItem?.anatomicalCheck.compatibilityNote,
    primaryMissingExpected: primaryItem.missingExpected,
    secondaryMissingExpected: crossTierItem.missingExpected,
    primaryContradictions: primaryItem.contradictions,
    secondaryContradictions: crossTierItem.contradictions,
    primaryTriggeredByParadox: primaryItem.hasParadoxMatch,
    secondaryTriggeredByParadox: crossTierItem.hasParadoxMatch,
    divergenceDecisionPoint,
    differentialSummary,
    followUpQuestions,
    recommendedTests,
    matchingKeywords: primaryItem.matching,
    signals,
  };
}

export const MATCH_SCORE_SIMILARITY_DISCLAIMER =
  'Clinical presentation similarity score — not a validated diagnostic probability (not a statistical disease probability). Experimental ranking score based on reported symptoms, anatomy, and risk alignment.';

export function buildEvidenceAnalysisTable(
  input: AnonymizedClinicalInput,
  signals: ExtractedClinicalSignals,
  primary: DiseaseDefinition,
  primaryAnatomicalNote: string,
  structured: StructuredSymptomProfile
): EvidenceAnalysisRow[] {
  const rows: EvidenceAnalysisRow[] = [];

  rows.push({
    clinicalFinding: `Anatomical site: ${input.subLocationLabel} (${input.bodyView} view${signals.sideLaterality !== 'unspecified' ? `, ${signals.sideLaterality} side` : ''})`,
    evidenceStatus: 'Supports',
    diagnosticRelevance: primaryAnatomicalNote,
  });

  rows.push({
    clinicalFinding: `Demographics & vitals: Age ${input.ageYears} yrs, sex ${input.biologicalSex || 'unspecified'}, ${input.heightCm} cm / ${input.weightKg} kg${signals.bmi ? ` (BMI ${signals.bmi} kg/m² · ${signals.bmiCategory})` : ''}, sleep ${input.sleepHours} hrs/night (${signals.sleepStatus})`,
    evidenceStatus:
      signals.sleepStatus === 'deprived' ||
      signals.bmiCategory === 'underweight' ||
      signals.bmiCategory === 'overweight' ||
      signals.bmiCategory === 'elevated' ||
      input.ageYears >= 65 ||
      input.ageYears < 18
        ? 'Supports'
        : 'Unknown',
    diagnosticRelevance: `Integrated into age, metabolic/BMI, and sleep-related risk stratification for ${primary.name}.`,
  });

  if (structured.confirmedSymptoms.length > 0) {
    rows.push({
      clinicalFinding: `Reported symptoms: ${structured.confirmedSymptoms.slice(0, 3).join('; ')}`,
      evidenceStatus: 'Supports',
      diagnosticRelevance: `Aligns with core diagnostic features of ${primary.name}.`,
    });
  }

  const backgroundParts = [
    input.medications?.trim() ? `Meds: ${input.medications.trim()}` : '',
    input.conditionsAndAllergies.trim() ? `Conditions/allergies: ${input.conditionsAndAllergies.trim()}` : '',
    input.medicalHistory.trim() ? `History: ${input.medicalHistory.trim()}` : '',
    input.familyHistory?.trim() ? `Family: ${input.familyHistory.trim()}` : '',
  ].filter(Boolean);
  if (backgroundParts.length > 0) {
    rows.push({
      clinicalFinding: `Background & risk factors: ${backgroundParts.join(' | ').slice(0, 200)}`,
      evidenceStatus: 'Supports',
      diagnosticRelevance: `Screened for medication side effects, atopic/allergy links, prior diagnoses, and hereditary risk.`,
    });
  }

  if (signals.extractedTriggers.length > 0 || signals.urinaryTiming !== 'unspecified' || signals.radiationPattern || input.symptomFrequency?.trim()) {
    const details = [
      input.symptomFrequency?.trim() ? `Frequency: ${input.symptomFrequency.trim()}` : '',
      ...signals.extractedTriggers.slice(0, 2),
      signals.urinaryTiming !== 'unspecified' ? signals.urinaryTiming.replace('_', ' ') : '',
      signals.radiationPattern || '',
    ]
      .filter(Boolean)
      .join('; ');
    rows.push({
      clinicalFinding: `Timeline, frequency & modifiers: ${details}`,
      evidenceStatus: 'Supports',
      diagnosticRelevance: `Refines distinction between ${primary.name} and overlapping mimics.`,
    });
  }

  for (const denied of signals.negatedConcepts.slice(0, 2)) {
    rows.push({
      clinicalFinding: `Explicitly denied: ${denied}`,
      evidenceStatus: 'Contradicts',
      diagnosticRelevance: `Rules against alternative diagnoses heavily dependent on ${denied}.`,
    });
  }

  for (const unknown of (structured.unknownOrUnreportedSymptoms || []).slice(0, 1)) {
    rows.push({
      clinicalFinding: unknown,
      evidenceStatus: 'Unknown',
      diagnosticRelevance: 'Unreported (never assumed negative); physician clarification would refine ranking.',
    });
  }

  rows.push({
    clinicalFinding: 'Physical examination & diagnostic tests',
    evidenceStatus: 'Unknown',
    diagnosticRelevance: 'Not yet performed; clinical confirmation is required before finalizing diagnosis.',
  });

  return rows.slice(0, 9);
}

/**
 * Section 12 internal consistency & safety check enforced on both local fallback and AI synthesis reports.
 */
export function performReportQualityControl(
  report: MedicalResearchReport,
  input: AnonymizedClinicalInput
): MedicalResearchReport {
  const validRefIds = new Set(report.references.map((r) => r.id));
  const anatomy = input.anatomyStatus || {};
  const positiveLower = `${input.subLocationId} ${input.selectedSymptoms.join(' ')} ${input.freeTextDescription}`.toLowerCase();
  const hasElbowOnly =
    (/\b(outer\s+elbow|lateral\s+elbow|tennis\s+elbow|epicondyl)\b/i.test(positiveLower) ||
      input.subLocationId === 'upper_arm_elbow') &&
    !/\b(shoulder|rotator\s+cuff|overhead|armpit)\b/i.test(positiveLower);

  const organRequirements: Array<{ pattern: RegExp; organs: AnatomicalOrgan[] }> = [
    { pattern: /\b(uterus|uterine|endometriosis|fibroid)\b/i, organs: ['uterus'] },
    { pattern: /\b(ovary|ovarian|pcos|ectopic)\b/i, organs: ['ovaries'] },
    { pattern: /\b(prostat)\b/i, organs: ['prostate'] },
    { pattern: /\b(testic|scrot|epididym|varicocele)\b/i, organs: ['testicles'] },
    { pattern: /\b(penis|penile|balanitis)\b/i, organs: ['penis'] },
  ];

  const filteredConditions = report.possibleConditions.filter((cond) => {
    for (const req of organRequirements) {
      if (req.pattern.test(cond.name) && req.organs.every((o) => anatomy[o] === 'absent')) {
        return false;
      }
    }
    if (hasElbowOnly && /rotator\s+cuff/i.test(cond.name) && report.possibleConditions.length > 1) {
      return false;
    }
    return true;
  });

  const activeConditions = (
    filteredConditions.length > 0 ? filteredConditions : report.possibleConditions
  )
    .map((cond) => {
      const cappedPct =
        typeof cond.matchPercentage === 'number' && !Number.isNaN(cond.matchPercentage)
          ? Math.min(88, Math.max(12, Math.round(cond.matchPercentage)))
          : undefined;
      return {
        ...cond,
        ...(cappedPct !== undefined
          ? {
              matchPercentage: cappedPct,
              confidenceLabel: `${cappedPct}/100 Experimental Similarity Score`,
              matchScoreDisclaimer: MATCH_SCORE_SIMILARITY_DISCLAIMER,
            }
          : {}),
        referenceIds: (cond.referenceIds || []).filter((id) => validRefIds.has(id)),
      };
    })
    .sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0));

  let safeDiffSummary = report.differentialSummary;
  if (safeDiffSummary && activeConditions.length >= 2) {
    const first = activeConditions[0];
    const altStillPresent = activeConditions.some((c) =>
      c.name.toLowerCase().includes(safeDiffSummary!.alternativeDifferential.split('(')[0].trim().toLowerCase())
    );
    if (!altStillPresent || (hasElbowOnly && /rotator\s+cuff/i.test(safeDiffSummary.alternativeDifferential))) {
      const replacementAlt =
        activeConditions.find(
          (c) => c.name !== first.name && (c.tier || 'tier_1_common') !== (first.tier || 'tier_1_common')
        ) || activeConditions[1];
      safeDiffSummary = {
        primaryWorkingMatch: first.name,
        primaryTier: first.tier || 'tier_1_common',
        alternativeDifferential: replacementAlt.name,
        alternativeTier: replacementAlt.tier || 'tier_1_common',
        divergenceDecisionPoint:
          replacementAlt.distinguishingInfoNeeded ||
          replacementAlt.differentialAnalysis ||
          safeDiffSummary.divergenceDecisionPoint,
      };
    }
  }

  return {
    ...report,
    possibleConditions: activeConditions,
    ...(safeDiffSummary ? { differentialSummary: safeDiffSummary } : {}),
    qualityControlPassed: true,
  };
}

export function synthesizeAccurateDiseaseReport(
  input: AnonymizedClinicalInput,
  retrievedReferences: ResearchReference[] = [],
  queriesUsed: string[] = [],
  researchAvailabilityNotice?: string
): MedicalResearchReport {
  const analysis = analyzeClinicalPresentation(input);
  const {
    primary,
    secondary,
    tertiary,
    quaternary,
    primaryMatchPercentage,
    secondaryMatchPercentage,
    tertiaryMatchPercentage,
    quaternaryMatchPercentage,
    primaryAnatomicalNote,
    secondaryAnatomicalNote,
    tertiaryAnatomicalNote,
    quaternaryAnatomicalNote,
    primaryMissingExpected,
    secondaryMissingExpected,
    primaryContradictions,
    secondaryContradictions,
    primaryTriggeredByParadox,
    secondaryTriggeredByParadox,
    divergenceDecisionPoint,
    differentialSummary,
    followUpQuestions,
    recommendedTests,
    signals,
  } = analysis;

  const structuredSymptomProfile = extractStructuredSymptomProfile(input, signals);
  const evidenceAnalysisTable = buildEvidenceAnalysisTable(
    input,
    signals,
    primary,
    primaryAnatomicalNote,
    structuredSymptomProfile
  );

  const primaryRefId = `PUBMED-MED-${primary.id.toUpperCase()}`;
  const secondaryRefId = `PUBMED-MED-${secondary.id.toUpperCase()}`;

  const primaryRef: ResearchReference = {
    id: primaryRefId,
    source: primary.reference.source,
    title: primary.reference.title,
    journalOrOrg: primary.reference.journalOrOrg,
    publishedDate: primary.icd10,
    url: primary.reference.url,
    snippet: primary.reference.snippet,
  };

  const secondaryRef: ResearchReference = {
    id: secondaryRefId,
    source: secondary.reference.source,
    title: secondary.reference.title,
    journalOrOrg: secondary.reference.journalOrOrg,
    publishedDate: secondary.icd10,
    url: secondary.reference.url,
    snippet: secondary.reference.snippet,
  };

  const combinedRefs = [
    primaryRef,
    secondaryRef,
    ...retrievedReferences.filter(
      (r) => r.url !== primary.reference.url && r.url !== secondary.reference.url
    ),
  ].slice(0, 6);

  const ownWordClues = signals.positiveFreeTextPhrases.slice(0, 3);
  const triggerBullets = signals.extractedTriggers.map((t) => `Reported modifier: ${t}`);
  const paradoxBullets = signals.detectedParadoxClues.map((p) => `Unique signature marker: ${p}`);
  const matchedSymptoms = Array.from(
    new Set([
      ...input.selectedSymptoms,
      ...ownWordClues.map((p) => `From your description: "${p}"`),
      ...triggerBullets,
      ...paradoxBullets,
    ])
  );

  const finalSupporting =
    matchedSymptoms.length > 0 ? matchedSymptoms : primary.supportingCriteria.slice(0, 3);

  const extraRuleOutNotes: string[] = [
    `Anatomical check: ${primaryAnatomicalNote}`,
    `Divergence Decision Point vs. ${secondary.name}: ${divergenceDecisionPoint}`,
    `Integrated patient context: Age ${input.ageYears}${input.biologicalSex ? `, Biological sex: ${input.biologicalSex}` : ''}, Sleep ${input.sleepHours}h/night${signals.bmi ? `, BMI ${signals.bmi}` : ''}${input.conditionsAndAllergies.trim() ? `, background (${input.conditionsAndAllergies.trim()})` : ''}.`,
  ];
  if (signals.crossSystemInvolvement.length >= 2) {
    extraRuleOutNotes.push(
      `Cross-system overlap evaluated (${signals.crossSystemInvolvement.join(', ')}).`
    );
  }
  if (signals.negatedConcepts.length > 0) {
    extraRuleOutNotes.push(
      `Ruled out mimics using your explicit denials: no ${signals.negatedConcepts.join(', no ')}.`
    );
  }

  const primaryTier: DiagnosticTier = primary.tier || 'tier_1_common';
  const secondaryTier: DiagnosticTier = secondary.tier || 'tier_1_common';
  const tertiaryTier: DiagnosticTier = tertiary?.tier || 'tier_1_common';

  const contradictoryPrimary = [
    ...primaryContradictions,
    ...(signals.negatedConcepts.length > 0
      ? [`Explicitly denied: ${signals.negatedConcepts.join(', ')}`]
      : []),
    ...(signals.uncertainFreeTextPhrases.length > 0
      ? ['Uncertain narrative details require clinician clarification']
      : []),
  ];

  const primaryCondition: PossibleCondition = {
    name: `${primary.name} (${primary.icd10})`,
    icd10: primary.icd10,
    tier: primaryTier,
    tierLabel: getTierDisplayLabel(primaryTier),
    framingNotice: primaryTier !== 'tier_1_common' ? RARE_DIFFERENTIAL_FRAMING : undefined,
    triggeredByParadox: primaryTriggeredByParadox,
    matchPercentage: primaryMatchPercentage,
    confidenceLabel: `${primaryMatchPercentage}/100 Experimental Similarity Score`,
    matchScoreDisclaimer: MATCH_SCORE_SIMILARITY_DISCLAIMER,
    anatomicalCompatibility: primaryAnatomicalNote,
    ageAndDurationCompatibility: `Age ${input.ageYears} yrs · Onset ${input.onset}`,
    expectedMissingSymptoms: primaryMissingExpected,
    distinguishingInfoNeeded: followUpQuestions[0] || divergenceDecisionPoint,
    differentialAnalysis: primary.ruleOutExplanation,
    ruleOutFactors: extraRuleOutNotes,
    plainLanguageExplanation: primary.plainLanguageExplanation,
    supportingSymptoms: finalSupporting,
    contradictorySymptoms: contradictoryPrimary.length > 0 ? Array.from(new Set(contradictoryPrimary)) : undefined,
    nonFittingSymptoms:
      primaryMissingExpected.length > 0
        ? primaryMissingExpected
        : [
            'In-person physical exam findings not yet performed',
            'Confirmatory lab or diagnostic test results pending',
          ],
    alternativeExplanations: `Alternative considered: ${secondary.name} (${getTierDisplayLabel(secondaryTier)})${tertiary ? `; also weighed ${tertiary.name}` : ''}.`,
    evidenceStrength: primary.evidenceStrength,
    evidenceRationale: `Clinical reference alignment from ${primary.reference.journalOrOrg} integrating anatomical location, structured symptoms, timeline, and background history.`,
    referenceIds: [primaryRefId],
  };

  const secondaryCondition: PossibleCondition = {
    name: `${secondary.name} (${secondary.icd10})`,
    icd10: secondary.icd10,
    tier: secondaryTier,
    tierLabel: getTierDisplayLabel(secondaryTier),
    framingNotice: secondaryTier !== 'tier_1_common' ? RARE_DIFFERENTIAL_FRAMING : undefined,
    triggeredByParadox: secondaryTriggeredByParadox,
    matchPercentage: secondaryMatchPercentage,
    confidenceLabel: `${secondaryMatchPercentage}/100 Experimental Similarity Score`,
    matchScoreDisclaimer: MATCH_SCORE_SIMILARITY_DISCLAIMER,
    anatomicalCompatibility: secondaryAnatomicalNote,
    expectedMissingSymptoms: secondaryMissingExpected,
    distinguishingInfoNeeded: divergenceDecisionPoint,
    differentialAnalysis: divergenceDecisionPoint,
    ruleOutFactors: [
      `Cross-tier alternative (${getTierDisplayLabel(secondaryTier)}) sharing overlapping features with ${primary.name}.`,
    ],
    plainLanguageExplanation: secondary.plainLanguageExplanation,
    supportingSymptoms: secondary.supportingCriteria.slice(0, 2),
    contradictorySymptoms:
      secondaryContradictions.length > 0
        ? secondaryContradictions
        : secondaryTier !== 'tier_1_common' && !secondaryTriggeredByParadox
          ? ['Atypical/rare markers remain unconfirmed without diagnostic testing']
          : [`Fewer exact pattern cues matched than ${primary.name}`],
    nonFittingSymptoms:
      secondaryMissingExpected.length > 0
        ? secondaryMissingExpected
        : [
            secondaryTier !== 'tier_1_common' && !secondaryTriggeredByParadox
              ? 'No specific pathognomonic biochemical or paradox trigger confirmed yet'
              : `Overall pattern aligns less closely than ${primary.name}`,
          ],
    alternativeExplanations: `Alternative clinical pathway in a distinct diagnostic tier (${getTierDisplayLabel(secondaryTier)}).`,
    evidenceStrength: 'Moderate evidence',
    evidenceRationale: 'Differential comparison indexed in NIH medical literature.',
    referenceIds: [secondaryRefId],
  };

  const conditions: PossibleCondition[] = [primaryCondition, secondaryCondition];

  if (tertiary && tertiaryMatchPercentage) {
    conditions.push({
      name: `${tertiary.name} (${tertiary.icd10})`,
      icd10: tertiary.icd10,
      tier: tertiaryTier,
      tierLabel: getTierDisplayLabel(tertiaryTier),
      framingNotice: tertiaryTier !== 'tier_1_common' ? RARE_DIFFERENTIAL_FRAMING : undefined,
      matchPercentage: tertiaryMatchPercentage,
      confidenceLabel: `${tertiaryMatchPercentage}/100 Experimental Similarity Score`,
      matchScoreDisclaimer: MATCH_SCORE_SIMILARITY_DISCLAIMER,
      anatomicalCompatibility: tertiaryAnatomicalNote,
      distinguishingInfoNeeded: buildDivergenceDecisionPoint(primary, tertiary),
      differentialAnalysis: 'Additional anatomically compatible condition evaluated to avoid single-condition anchoring.',
      ruleOutFactors: [
        `Evaluated within ${getTierDisplayLabel(tertiaryTier)} to keep the clinical differential balanced.`,
      ],
      plainLanguageExplanation: tertiary.plainLanguageExplanation,
      supportingSymptoms: tertiary.supportingCriteria.slice(0, 1),
      nonFittingSymptoms: [`Fewer matching cues than ${primary.name}`],
      alternativeExplanations: 'Worth keeping on the differential list if symptoms evolve or initial workup is inconclusive.',
      evidenceStrength: 'Limited evidence',
      evidenceRationale: 'Broad differential safety check from NIH clinical topics.',
      referenceIds: [],
    });
  }

  if (quaternary && quaternaryMatchPercentage) {
    const quaternaryTier: DiagnosticTier = quaternary.tier || 'tier_1_common';
    conditions.push({
      name: `${quaternary.name} (${quaternary.icd10})`,
      icd10: quaternary.icd10,
      tier: quaternaryTier,
      tierLabel: getTierDisplayLabel(quaternaryTier),
      framingNotice: quaternaryTier !== 'tier_1_common' ? RARE_DIFFERENTIAL_FRAMING : undefined,
      matchPercentage: quaternaryMatchPercentage,
      confidenceLabel: `${quaternaryMatchPercentage}/100 Experimental Similarity Score`,
      matchScoreDisclaimer: MATCH_SCORE_SIMILARITY_DISCLAIMER,
      anatomicalCompatibility: quaternaryAnatomicalNote,
      distinguishingInfoNeeded: buildDivergenceDecisionPoint(primary, quaternary),
      differentialAnalysis: buildDivergenceDecisionPoint(primary, quaternary),
      ruleOutFactors: [
        `Evaluated as a fourth open-minded differential within ${getTierDisplayLabel(quaternaryTier)}.`,
      ],
      plainLanguageExplanation: quaternary.plainLanguageExplanation,
      supportingSymptoms: quaternary.supportingCriteria.slice(0, 2),
      nonFittingSymptoms: [`Secondary overlap compared to ${primary.name}`],
      alternativeExplanations: 'Additional diagnostic avenue to consider if primary workup is negative.',
      evidenceStrength: 'Limited evidence',
      evidenceRationale: 'Extended multi-specialty differential check.',
      referenceIds: [],
    });
  }

  const [heroCondition, ...otherConditions] = conditions;
  otherConditions.sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0));
  const orderedConditions = [heroCondition, ...otherConditions];

  const contextHighlights = [
    input.selectedSymptoms.slice(0, 2).join(', '),
    signals.extractedTriggers[0],
    signals.detectedParadoxClues[0],
    ownWordClues[0] ? `"${ownWordClues[0].slice(0, 60)}"` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const urgentAlertCheck = evaluateEmergencySigns({
    selectedSymptoms: input.selectedSymptoms,
    freeTextDescription: [
      input.freeTextDescription,
      input.reproductiveHistory?.pregnancyPossible === 'yes' ? 'pregnancy possible' : '',
    ]
      .filter(Boolean)
      .join(' '),
    severity: input.severity,
    subLocationId: input.subLocationId,
  });

  const draftReport: MedicalResearchReport = {
    reportId: `cm-diag-${globalThis.crypto.randomUUID().slice(0, 8)}`,
    generatedAt: new Date().toISOString(),
    overviewSummary: `Three-tier differential evaluation (${contextHighlights || input.subLocationLabel}; age ${input.ageYears}${input.biologicalSex ? `, ${input.biologicalSex}` : ''}, ${input.sleepHours}h sleep, ${input.severity} severity, ${input.onset}) identifies ${primary.name} [${getTierDisplayLabel(primaryTier)}] as the highest pattern-similarity match (${primaryMatchPercentage}/100 experimental similarity score — not a probability), weighed against cross-tier alternative ${secondary.name} [${getTierDisplayLabel(secondaryTier)}] (${secondaryMatchPercentage}/100 similarity).`,
    structuredSymptomProfile,
    evidenceAnalysisTable,
    possibleConditions: orderedConditions,
    differentialSummary,
    followUpQuestions: followUpQuestions.length > 0 ? followUpQuestions : undefined,
    recommendedTests,
    researchAvailabilityNotice:
      researchAvailabilityNotice ||
      (retrievedReferences.length === 0
        ? 'Live external biomedical search was offline or returned no results for this query; references shown come strictly from the verified offline clinical literature catalog without invented citations.'
        : undefined),
    ...(urgentAlertCheck.isEmergency ? { urgentAlert: urgentAlertCheck } : {}),
    medicalUncertainty: {
      whyPossibilityOnly:
        primaryTier !== 'tier_1_common'
          ? 'Clinical Differential to Investigate / Discuss with a Physician: This educational assessment uses uncalibrated experimental symptom similarity scores (not clinical disease probabilities) and cannot diagnose rare or complex conditions without physical examination and diagnostic testing.'
          : 'This educational summary ranks experimental symptom similarity against medical literature (not clinical disease probability) and cannot replace an in-person clinical exam, diagnosis, or laboratory testing.',
      insufficientInformationNotice:
        'Physical exam findings, vital signs, and laboratory or imaging tests were not performed during this educational check; unreported symptoms are treated as unknown rather than absent.',
      missingInformation: structuredSymptomProfile.missingInformation,
    },
    safeSelfCare: {
      suggestions: primary.selfCareAdvice,
      precautionsAndWhenInappropriate: [
        'Do not ignore worsening, severe, or spreading symptoms.',
        'Consult a clinician before starting or stopping prescription medications.',
      ],
    },
    recoveryInformation: {
      evidenceBasedOutlook: primary.medicalOutlook,
      variabilityNotice:
        'Individual recovery varies based on underlying triggers, anatomy, overall health, and medical guidance.',
    },
    medicalAttention: {
      whenToConsultDoctor: [
        'If symptoms persist beyond 1–2 weeks, follow unusual triggers, or span multiple body systems.',
        'If symptoms interfere with daily life, work, nutrition, reproductive health, or sleep.',
      ],
      emergencyWarningSigns: [
        'Sudden severe abdominal, pelvic, or testicular/scrotal pain, heavy unexplained bleeding, fainting, or possible pregnancy with pain/bleeding.',
        'Sudden chest pressure, severe difficulty breathing, high fever, vomiting blood, or sudden neurological weakness.',
      ],
    },
    references: combinedRefs,
    searchQueriesUsed:
      queriesUsed.length > 0
        ? queriesUsed
        : [primary.name, `${primary.name} differential diagnosis`],
  };

  return performReportQualityControl(draftReport, input);
}


