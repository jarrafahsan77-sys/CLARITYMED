import { SYMPTOM_CATALOG } from '../data/medicalCatalog.ts';
import type {
  EmergencyScreeningResult,
  PatientAssessmentInput,
} from '../types/health.ts';
import { normalizeMultilingualText } from './multilingualNormalizer.ts';

interface TextRedFlagRule {
  pattern: RegExp;
  label: string;
  reason: string;
}

const TEXT_RED_FLAG_RULES: TextRedFlagRule[] = [
  {
    pattern: /\b(crushing|squeezing)\s+(chest|heart)\b|\bsudden\s+chest\s+pressure\b/i,
    label: 'Acute crushing chest pressure reported',
    reason: 'Sudden crushing chest pressure requires urgent in-person evaluation.',
  },
  {
    pattern: /\b(can'?t\s+breathe|unable\s+to\s+breathe|gasping\s+for\s+air|severe\s+shortness\s+of\s+breath)\b/i,
    label: 'Severe breathing difficulty at rest reported',
    reason: 'Acute inability to breathe requires immediate emergency care.',
  },
  {
    pattern: /\b(worst\s+headache(\s+of\s+(my|all)\s+life)?|thunderclap\s+headache|explosive\s+headache)\b/i,
    label: 'Sudden severe "worst headache" reported',
    reason: 'Sudden-onset explosive headache requires urgent emergency evaluation.',
  },
  {
    pattern: /\b(face\s+droop|facial\s+droop|slurred\s+speech|one[-\s]?sided\s+weakness)\b/i,
    label: 'Possible acute neurological / stroke warning signs',
    reason: 'Facial drooping, speech difficulty, or sudden one-sided weakness require immediate care.',
  },
  {
    pattern: /\b(coughing\s+(up\s+)?blood|vomiting\s+blood|throwing\s+up\s+blood|black\s+tarry\s+stool)\b/i,
    label: 'Active bleeding signs reported',
    reason: 'Coughing or vomiting blood requires immediate hospital evaluation.',
  },
  {
    pattern: /\b(anaphylaxis|throat\s+(is\s+)?closing|tongue\s+swelling)\b/i,
    label: 'Possible severe allergic reaction (anaphylaxis)',
    reason: 'Airway or tongue swelling is an immediate medical emergency.',
  },
  {
    pattern: /\b(suicidal|kill\s+myself|end\s+my\s+life|self[-\s]?harm)\b/i,
    label: 'Crisis or self-harm distress reported',
    reason: 'Immediate crisis support is essential—please reach out to a trusted crisis service or local emergency care right away.',
  },
  {
    pattern: /\b(passed\s+out|lost\s+consciousness|unconscious|seizure|convulsion|fainted|fainting|syncope)\b/i,
    label: 'Fainting, loss of consciousness, or seizure reported',
    reason: 'Fainting, unresponsiveness, or seizures require urgent medical evaluation.',
  },
  {
    pattern: /\b(sudden\s+severe\s+(testicular|scrotal|testicle)|severe\s+(testicular|testicle|scrotum)\s+pain|twisted\s+testicle|testicular\s+torsion)\b/i,
    label: 'Sudden severe testicular or scrotal pain (time-sensitive emergency)',
    reason: 'Sudden severe testicular pain can indicate testicular torsion, which requires emergency care within hours.',
  },
  {
    pattern: /\b(sudden\s+severe\s+(abdom|belly|pelvic|pelvis)|severe\s+unbearable\s+(abdom|pelvic)|rigid\s+(abdomen|belly))\b/i,
    label: 'Sudden severe abdominal or pelvic pain',
    reason: 'Sudden severe abdominal or pelvic pain can reflect an acute surgical, vascular, or organ emergency.',
  },
  {
    pattern: /\b(possible\s+pregnan|might\s+be\s+pregnant|positive\s+pregnancy|missed\s+period|pregnant)\b.*\b(pain|cramp|bleed|spot|dizzy|faint)\b|\b(pain|bleed)\b.*\b(possible\s+pregnan|might\s+be\s+pregnant|pregnant)\b/i,
    label: 'Possible pregnancy with abdominal/pelvic pain or bleeding',
    reason: 'Abdominal or pelvic pain or bleeding during a possible pregnancy requires urgent assessment to rule out ectopic pregnancy or pregnancy complications.',
  },
  {
    pattern: /\b(heavy\s+(unexplained\s+)?bleeding|soaking\s+(through\s+)?(pad|tampon)|severe\s+(vaginal\s+|unexplained\s+)?bleeding|hemorrhag)\b/i,
    label: 'Heavy unexplained bleeding reported',
    reason: 'Heavy unexplained or soaking bleeding requires prompt emergency medical assessment.',
  },
  {
    pattern: /\b(severe\s+headache|worst\s+headache)\b.*\b(blur|vision|double\s+vision|weakness|numbness|confusion|slurred|stiff\s+neck|fever|faint)\b/i,
    label: 'Severe headache with neurological warning symptoms',
    reason: 'A severe headache paired with vision changes, weakness, numbness, confusion, or stiff neck requires urgent medical assessment.',
  },
];

export function evaluateEmergencySigns(
  input: Pick<
    PatientAssessmentInput,
    'selectedSymptoms' | 'freeTextDescription' | 'severity' | 'subLocationId'
  >
): EmergencyScreeningResult {
  const triggeredSigns: string[] = [];
  const reasons: string[] = [];

  const redFlagSymptoms = new Map(
    SYMPTOM_CATALOG.filter((item) => item.isRedFlag).map((item) => [item.label, item])
  );

  for (const selected of input.selectedSymptoms) {
    const match = redFlagSymptoms.get(selected);
    if (match) {
      triggeredSigns.push(match.label);
      if (match.redFlagReason) {
        reasons.push(match.redFlagReason);
      }
    }
  }

  const description = input.freeTextDescription || '';
  const normalizedDesc = normalizeMultilingualText(description).normalizedEnglish;
  const combinedForCompoundRules = [
    description,
    normalizedDesc !== description ? normalizedDesc : '',
    ...input.selectedSymptoms,
  ]
    .filter(Boolean)
    .join(' ');
  for (const rule of TEXT_RED_FLAG_RULES) {
    if (rule.pattern.test(combinedForCompoundRules)) {
      if (!triggeredSigns.includes(rule.label)) {
        triggeredSigns.push(rule.label);
        reasons.push(rule.reason);
      }
    }
  }

  if (triggeredSigns.length === 0) {
    return {
      isEmergency: false,
      urgencyLevel: 'none',
      triggeredSigns: [],
      headline: '',
      explanation: '',
      immediateActions: [],
      emergencyNumbersNote: '',
    };
  }

  return {
    isEmergency: true,
    urgencyLevel: 'immediate_emergency',
    triggeredSigns,
    headline: 'Urgent Medical Evaluation Recommended',
    explanation:
      reasons[0] ||
      'One or more acute warning signs reported may require urgent in-person evaluation before continuing online disease research.',
    immediateActions: [
      'Seek prompt in-person medical evaluation if these acute warning signs are happening right now.',
      'If symptoms are long-term or selected by mistake, you can go back and adjust your symptom selections to continue disease research.',
    ],
    emergencyNumbersNote:
      'Online informational research cannot substitute for emergency care during acute life-threatening symptoms.',
  };
}
