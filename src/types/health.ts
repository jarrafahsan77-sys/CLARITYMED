export type BodyRegion = 'head' | 'torso' | 'lower_body' | 'whole_body';

export type BodyView = 'front' | 'back';

export type SymptomSeverity = 'mild' | 'moderate' | 'severe';

export type SymptomOnset =
  | 'today'
  | '1_3_days'
  | '4_7_days'
  | '1_4_weeks'
  | '1_6_months'
  | '6_12_months'
  | 'over_year'
  | 'several_years';

export type BiologicalSex = 'male' | 'female' | 'prefer_not_to_say';

export type AnatomicalOrgan =
  | 'uterus'
  | 'ovaries'
  | 'cervix'
  | 'vagina'
  | 'penis'
  | 'testicles'
  | 'prostate';

export type OrganPresenceStatus = 'present' | 'absent' | 'not_sure';

export type AnatomyStatusMap = Partial<Record<AnatomicalOrgan, OrganPresenceStatus>>;

export interface ReproductiveHistoryInput {
  hasMenstrualPeriods?: 'yes' | 'no' | 'not_sure' | '';
  lastPeriodText?: string;
  pregnancyPossible?: 'yes' | 'no' | 'not_sure' | 'not_applicable' | '';
  reproductiveOrGenderAffirmingSurgery?: string;
}

export interface BodySubLocation {
  id: string;
  region: BodyRegion;
  label: string;
  clinicalArea: string;
  views: BodyView[];
  description: string;
  group?: string;
  keywords?: string[];
}

export interface SymptomItem {
  id: string;
  label: string;
  regions: (BodyRegion | 'general')[];
  category: string;
  isRedFlag?: boolean;
  redFlagReason?: string;
  aliases?: string[];
}

export interface PatientAssessmentInput {
  biologicalSex: BiologicalSex | '';
  anatomyStatus: AnatomyStatusMap;
  reproductiveHistory?: ReproductiveHistoryInput;
  anatomicalNotes?: string;
  age: string;
  weightKg: string;
  heightCm: string;
  sleepHours: string;
  region: BodyRegion;
  subLocationId: string;
  subLocationLabel: string;
  bodyView: BodyView;
  selectedSymptoms: string[];
  freeTextDescription: string;
  severity: SymptomSeverity;
  onset: SymptomOnset;
  symptomFrequency?: string;
  medicalHistory: string;
  medications?: string;
  familyHistory?: string;
  conditionsAndAllergies: string;
  storageConsent: boolean;
}

export interface EmergencyScreeningResult {
  isEmergency: boolean;
  urgencyLevel: 'immediate_emergency' | 'none';
  triggeredSigns: string[];
  headline: string;
  explanation: string;
  immediateActions: string[];
  emergencyNumbersNote: string;
}

export interface ResearchReference {
  id: string;
  source: 'PubMed' | 'MedlinePlus' | 'WHO/CDC' | 'NLM Conditions' | 'Web Research';
  pmid?: string;
  title: string;
  journalOrOrg: string;
  publishedDate: string;
  url: string;
  snippet: string;
}

export type DiagnosticTier = 'tier_1_common' | 'tier_2_rare' | 'tier_3_ultra_rare';

export interface EvidenceAnalysisRow {
  clinicalFinding: string;
  evidenceStatus: 'Supports' | 'Contradicts' | 'Unknown';
  diagnosticRelevance: string;
}

export interface StructuredSymptomProfile {
  confirmedSymptoms: string[];
  deniedSymptoms: string[];
  uncertainOrUnclearSymptoms: string[];
  unknownOrUnreportedSymptoms?: string[];
  relevantMedicalHistory: string[];
  missingInformation: string[];
  importantRiskFactors: string[];
  demographics?: {
    age: string;
    biologicalSex: string;
    anatomyContext: string;
    heightWeightBmi: string;
  };
  symptomCharacteristics?: {
    painQuality: string;
    radiation: string;
    triggers: string;
    relievingFactors: string;
    timeOfDayPatterns: string;
    activityAndMealRelationship: string;
  };
  clinicalSpecifics?: {
    exactLocation: string;
    sideLaterality: string;
    duration: string;
    frequency: string;
    severity: string;
    onsetAndProgression: string;
    triggersAndRelievers: string;
    biologicalAndAnatomicalContext: string;
    medications: string;
    familyHistory: string;
  };
}

export interface PossibleCondition {
  name: string;
  icd10?: string;
  tier?: DiagnosticTier;
  tierLabel?: string;
  framingNotice?: string;
  triggeredByParadox?: boolean;
  matchPercentage?: number;
  confidenceLabel?: string;
  matchScoreDisclaimer?: string;
  anatomicalCompatibility?: string;
  ageAndDurationCompatibility?: string;
  expectedMissingSymptoms?: string[];
  distinguishingInfoNeeded?: string;
  differentialAnalysis?: string;
  ruleOutFactors?: string[];
  plainLanguageExplanation: string;
  supportingSymptoms: string[];
  contradictorySymptoms?: string[];
  nonFittingSymptoms: string[];
  alternativeExplanations: string;
  evidenceStrength: 'Strong evidence' | 'Moderate evidence' | 'Limited evidence';
  evidenceRationale: string;
  referenceIds: string[];
}

export interface DifferentialSummary {
  primaryWorkingMatch: string;
  primaryTier: DiagnosticTier;
  alternativeDifferential: string;
  alternativeTier: DiagnosticTier;
  divergenceDecisionPoint: string;
}

export interface MedicalResearchReport {
  reportId: string;
  generatedAt: string;
  overviewSummary: string;
  structuredSymptomProfile?: StructuredSymptomProfile;
  evidenceAnalysisTable?: EvidenceAnalysisRow[];
  possibleConditions: PossibleCondition[];
  differentialSummary?: DifferentialSummary;
  followUpQuestions?: string[];
  recommendedTests?: string[];
  researchAvailabilityNotice?: string;
  qualityControlPassed?: boolean;
  urgentAlert?: EmergencyScreeningResult;
  medicalUncertainty: {
    whyPossibilityOnly: string;
    insufficientInformationNotice: string;
    missingInformation: string[];
  };
  safeSelfCare: {
    suggestions: string[];
    precautionsAndWhenInappropriate: string[];
  };
  recoveryInformation: {
    evidenceBasedOutlook: string;
    variabilityNotice: string;
  };
  medicalAttention: {
    whenToConsultDoctor: string[];
    emergencyWarningSigns: string[];
  };
  references: ResearchReference[];
  searchQueriesUsed: string[];
}

export interface StoredHealthReport {
  id: string;
  createdAt: string;
  title: string;
  regionLabel: string;
  subLocationLabel: string;
  input: PatientAssessmentInput;
  report: MedicalResearchReport;
}

export interface AuthSession {
  mode: 'firebase_google' | 'supabase_google' | 'local_preview';
  userId: string;
  displayName: string;
  email?: string;
  accessToken?: string;
}

export interface BackendCapabilities {
  geminiConfigured: boolean;
  firebaseConfigured?: boolean;
  supabaseConfigured: boolean;
  googleOneTapConfigured: boolean;
  pubmedAvailable: boolean;
  firebaseApiKey?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  googleClientId?: string;
}
