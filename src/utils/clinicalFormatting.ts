import { BODY_REGION_META, ONSET_OPTIONS } from '../data/medicalCatalog';
import {
  DiagnosticTier,
  MedicalResearchReport,
  PatientAssessmentInput,
  StoredHealthReport,
} from '../types/health';

function formatDiagnosticTierLabel(tier?: DiagnosticTier, explicitLabel?: string): string {
  if (explicitLabel) return explicitLabel;
  if (tier === 'tier_3_ultra_rare') return 'Tier 3 · Ultra-Rare / Zebra';
  if (tier === 'tier_2_rare') return 'Tier 2 · Rare / Complex Syndrome';
  return 'Tier 1 · Common Condition';
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function formatBiologicalSexLabel(sex?: PatientAssessmentInput['biologicalSex']): string {
  if (sex === 'male') return 'Male';
  if (sex === 'female') return 'Female';
  if (sex === 'prefer_not_to_say') return 'Prefer not to say';
  return 'Not specified';
}

export function formatAnatomySummaryLines(input: Pick<PatientAssessmentInput, 'anatomyStatus' | 'reproductiveHistory' | 'anatomicalNotes'>): string[] {
  const lines: string[] = [];
  const organLabels: Record<string, string> = {
    uterus: 'Uterus',
    ovaries: 'Ovaries',
    cervix: 'Cervix',
    vagina: 'Vagina',
    penis: 'Penis',
    testicles: 'Testicles',
    prostate: 'Prostate',
  };
  const statusLabels: Record<string, string> = {
    present: 'Present',
    absent: 'Absent',
    not_sure: 'Not sure',
  };

  const entries = Object.entries(input.anatomyStatus || {})
    .filter(([, status]) => status === 'present' || status === 'absent' || status === 'not_sure')
    .map(([organ, status]) => `${organLabels[organ] || organ}: ${statusLabels[status!] || status}`);

  if (entries.length > 0) {
    lines.push(`Reported anatomy: ${entries.join('; ')}`);
  }

  const rh = input.reproductiveHistory;
  if (rh) {
    if (rh.hasMenstrualPeriods) {
      lines.push(`Currently has menstrual periods: ${rh.hasMenstrualPeriods.replace('_', ' ')}`);
    }
    if (rh.lastPeriodText?.trim()) {
      lines.push(`Last menstrual period: ${rh.lastPeriodText.trim()}`);
    }
    if (rh.pregnancyPossible) {
      lines.push(`Pregnancy possible: ${rh.pregnancyPossible.replace('_', ' ')}`);
    }
    if (rh.reproductiveOrGenderAffirmingSurgery?.trim()) {
      lines.push(`Reproductive / gender-affirming surgery or care: ${rh.reproductiveOrGenderAffirmingSurgery.trim()}`);
    }
  }

  if (input.anatomicalNotes?.trim()) {
    lines.push(`Additional anatomical notes: ${input.anatomicalNotes.trim()}`);
  }

  return lines;
}

export function validateAssessmentInput(
  input: PatientAssessmentInput
): ValidationResult {
  const errors: string[] = [];

  if (
    input.biologicalSex !== 'male' &&
    input.biologicalSex !== 'female' &&
    input.biologicalSex !== 'prefer_not_to_say'
  ) {
    errors.push('Select an option for biological sex (Male, Female, or Prefer not to say).');
  }

  const ageNum = Number(input.age);
  if (!input.age.trim() || Number.isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
    errors.push('Enter a valid age between 1 and 120 years.');
  }

  const weightNum = Number(input.weightKg);
  if (
    !input.weightKg.trim() ||
    Number.isNaN(weightNum) ||
    weightNum < 10 ||
    weightNum > 350
  ) {
    errors.push('Enter a valid body weight between 10 and 350 kg.');
  }

  const heightNum = Number(input.heightCm);
  if (
    !input.heightCm.trim() ||
    Number.isNaN(heightNum) ||
    heightNum < 50 ||
    heightNum > 250
  ) {
    errors.push('Enter a valid height between 50 and 250 cm.');
  }

  const sleepNum = Number(input.sleepHours);
  if (
    !input.sleepHours.trim() ||
    Number.isNaN(sleepNum) ||
    sleepNum < 0 ||
    sleepNum > 24
  ) {
    errors.push('Enter typical daily sleep duration between 0 and 24 hours.');
  }

  if (!input.region || !input.subLocationId) {
    errors.push('Select a body region and specific discomfort location.');
  }

  if (
    input.selectedSymptoms.length === 0 &&
    input.freeTextDescription.trim().length < 5
  ) {
    errors.push(
      'Select at least one symptom or briefly describe what you are experiencing.'
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Strips any direct user identity fields and forwards strictly clinical assessment
 * parameters to the medical research endpoint (data minimization).
 */
export function buildAnonymizedResearchPayload(input: PatientAssessmentInput) {
  return {
    biologicalSex: input.biologicalSex || 'prefer_not_to_say',
    anatomyStatus: input.anatomyStatus || {},
    reproductiveHistory: {
      hasMenstrualPeriods: input.reproductiveHistory?.hasMenstrualPeriods || '',
      lastPeriodText: input.reproductiveHistory?.lastPeriodText?.trim() || '',
      pregnancyPossible: input.reproductiveHistory?.pregnancyPossible || '',
      reproductiveOrGenderAffirmingSurgery:
        input.reproductiveHistory?.reproductiveOrGenderAffirmingSurgery?.trim() || '',
    },
    anatomicalNotes: input.anatomicalNotes?.trim() || '',
    ageYears: Number(input.age),
    weightKg: Number(input.weightKg),
    heightCm: Number(input.heightCm),
    sleepHours: Number(input.sleepHours),
    region: input.region,
    subLocationId: input.subLocationId,
    subLocationLabel: input.subLocationLabel,
    bodyView: input.bodyView,
    selectedSymptoms: [...input.selectedSymptoms],
    freeTextDescription: input.freeTextDescription.trim(),
    severity: input.severity,
    onset: input.onset,
    symptomFrequency: input.symptomFrequency?.trim() || '',
    medicalHistory: input.medicalHistory.trim(),
    medications: input.medications?.trim() || '',
    familyHistory: input.familyHistory?.trim() || '',
    conditionsAndAllergies: input.conditionsAndAllergies.trim(),
  };
}

export function formatOnsetLabel(onset: PatientAssessmentInput['onset']): string {
  return (
    ONSET_OPTIONS.find((item) => item.value === onset)?.label || onset
  );
}

export function buildDownloadableReportMarkdown(
  entry: StoredHealthReport
): string {
  const { input, report } = entry;
  const regionLabel = BODY_REGION_META[input.region]?.label || input.region;
  const anatomyLines = formatAnatomySummaryLines(input);
  const lines: string[] = [];

  lines.push(`# ClarityMed Personal Health Information Report`);
  lines.push(`Generated: ${new Date(report.generatedAt).toLocaleString()}`);
  lines.push(`Report ID: ${report.reportId}`);
  lines.push('');
  lines.push(
    `> **Educational Information Notice:** This report provides educational health information synthesized from published medical literature and clinical guidelines. It is NOT a confirmed medical diagnosis and does NOT replace an in-person clinician evaluation. Clinical presentation similarity score — not a validated diagnostic probability (experimental ranking score only).`
  );
  lines.push('');
  lines.push(`## A. Patient Summary & Information`);
  lines.push(`- **Biological Sex:** ${formatBiologicalSexLabel(input.biologicalSex)} *(anatomy is never assumed from sex alone)*`);
  if (anatomyLines.length > 0) {
    anatomyLines.forEach((al) => lines.push(`- **${al.split(':')[0]}:** ${al.split(':').slice(1).join(':').trim()}`));
  }
  lines.push(`- **Age:** ${input.age} years`);
  lines.push(`- **Height / Weight:** ${input.heightCm} cm / ${input.weightKg} kg`);
  lines.push(`- **Typical Sleep:** ${input.sleepHours} hours/night`);
  lines.push(
    `- **Selected Region & Location:** ${regionLabel} — ${input.subLocationLabel} (${input.bodyView} view)`
  );
  lines.push(`- **Severity:** ${input.severity}`);
  lines.push(`- **Onset & Duration:** ${formatOnsetLabel(input.onset)}`);
  if (input.symptomFrequency?.trim()) {
    lines.push(`- **Frequency:** ${input.symptomFrequency.trim()}`);
  }
  if (input.medications?.trim()) {
    lines.push(`- **Current Medications:** ${input.medications.trim()}`);
  }
  if (input.medicalHistory.trim()) {
    lines.push(`- **Relevant Medical History:** ${input.medicalHistory.trim()}`);
  }
  if (input.familyHistory?.trim()) {
    lines.push(`- **Family History:** ${input.familyHistory.trim()}`);
  }
  if (input.conditionsAndAllergies.trim()) {
    lines.push(
      `- **Existing Conditions & Allergies:** ${input.conditionsAndAllergies.trim()}`
    );
  }
  lines.push('');

  lines.push(`## B. Structured Symptom Extraction (Confirmed, Denied & Unknown)`);
  if (report.structuredSymptomProfile) {
    const sp = report.structuredSymptomProfile;
    lines.push(`- **Confirmed symptoms:** ${sp.confirmedSymptoms.join('; ') || 'None specified'}`);
    lines.push(`- **Explicitly denied symptoms:** ${sp.deniedSymptoms.join('; ') || 'None explicitly denied'}`);
    lines.push(
      `- **Unknown or unreported symptoms (never assumed absent):** ${
        sp.unknownOrUnreportedSymptoms?.join('; ') || 'Unassessed associated symptoms, physical exam, and labs'
      }`
    );
    lines.push(`- **Uncertain or unclear statements:** ${sp.uncertainOrUnclearSymptoms.join('; ') || 'None noted'}`);
    if (sp.symptomCharacteristics) {
      lines.push(
        `- **Symptom characteristics:** Quality: ${sp.symptomCharacteristics.painQuality}; Radiation: ${sp.symptomCharacteristics.radiation}; Triggers: ${sp.symptomCharacteristics.triggers}; Relieving factors: ${sp.symptomCharacteristics.relievingFactors}; Time-of-day: ${sp.symptomCharacteristics.timeOfDayPatterns}; Activity/meals: ${sp.symptomCharacteristics.activityAndMealRelationship}`
      );
    }
    lines.push(`- **Relevant medical history:** ${sp.relevantMedicalHistory.join('; ') || 'None reported'}`);
    lines.push(`- **Important risk factors:** ${sp.importantRiskFactors.join('; ') || 'None identified'}`);
    lines.push(`- **Missing clinical information:** ${sp.missingInformation.join('; ') || 'In-person exam and targeted diagnostics'}`);
  } else {
    lines.push(
      `- **Confirmed symptoms (${input.selectedSymptoms.length}):** ${
        input.selectedSymptoms.length > 0
          ? input.selectedSymptoms.join('; ')
          : 'See description'
      }`
    );
    if (input.freeTextDescription.trim()) {
      lines.push(`- **Patient description:** ${input.freeTextDescription.trim()}`);
    }
  }
  lines.push('');

  lines.push(`## C. Primary Possible Diagnosis & Research Overview`);
  if (report.urgentAlert?.isEmergency) {
    lines.push(
      `> **Urgent Clinical Warning Notice:** ${report.urgentAlert.headline} — ${report.urgentAlert.explanation}`
    );
    if (report.urgentAlert.triggeredSigns.length > 0) {
      lines.push(
        `> **Flagged indicators:** ${report.urgentAlert.triggeredSigns.join('; ')}`
      );
    }
    lines.push('');
  }
  lines.push(report.overviewSummary);
  if (report.researchAvailabilityNotice) {
    lines.push('');
    lines.push(`> **Literature Retrieval Note:** ${report.researchAvailabilityNotice}`);
  }
  lines.push('');
  if (report.possibleConditions[0]) {
    const primaryCond = report.possibleConditions[0];
    lines.push(
      `- **Primary Possible Condition:** ${primaryCond.name} (${formatDiagnosticTierLabel(primaryCond.tier, primaryCond.tierLabel)})`
    );
    if (primaryCond.matchPercentage) {
      lines.push(
        `- **Experimental Similarity Score:** ${primaryCond.matchPercentage} / 100 (Clinical presentation similarity score — not a validated diagnostic probability; Relative pattern similarity only)`
      );
    }
    if (primaryCond.anatomicalCompatibility) {
      lines.push(`- **Anatomical Compatibility:** ${primaryCond.anatomicalCompatibility}`);
    }
    lines.push('');
  }
  if (report.differentialSummary) {
    lines.push(`### Three-Tier Differential & Divergence Breakdown`);
    lines.push(
      `- **Primary Possible Condition:** ${report.differentialSummary.primaryWorkingMatch} (${formatDiagnosticTierLabel(report.differentialSummary.primaryTier)})`
    );
    lines.push(
      `- **Cross-Tier Alternative Differential:** ${report.differentialSummary.alternativeDifferential} (${formatDiagnosticTierLabel(report.differentialSummary.alternativeTier)})`
    );
    lines.push(
      `- **Divergence / Decision Point:** ${report.differentialSummary.divergenceDecisionPoint}`
    );
    lines.push('');
  }

  lines.push(`## D. Evidence Analysis`);
  lines.push(`| Clinical finding | Evidence status | Diagnostic relevance |`);
  lines.push(`| --- | --- | --- |`);
  const evidenceRows =
    report.evidenceAnalysisTable && report.evidenceAnalysisTable.length > 0
      ? report.evidenceAnalysisTable
      : [
          {
            clinicalFinding: `Location: ${input.subLocationLabel}`,
            evidenceStatus: 'Supports' as const,
            diagnosticRelevance: report.possibleConditions[0]?.anatomicalCompatibility || 'Matches reported anatomical site.',
          },
          {
            clinicalFinding: `Reported symptoms (${input.selectedSymptoms.length})`,
            evidenceStatus: 'Supports' as const,
            diagnosticRelevance: `Used as baseline symptom alignment for ${report.possibleConditions[0]?.name || 'primary candidate'}.`,
          },
          {
            clinicalFinding: 'Physical examination & lab testing',
            evidenceStatus: 'Unknown' as const,
            diagnosticRelevance: 'Not yet performed; clinician confirmation required.',
          },
        ];
  evidenceRows.forEach((row) => {
    const cleanFinding = row.clinicalFinding.replace(/\|/g, '/');
    const cleanRel = row.diagnosticRelevance.replace(/\|/g, '/');
    lines.push(`| ${cleanFinding} | ${row.evidenceStatus} | ${cleanRel} |`);
  });
  lines.push('');

  lines.push(`## E. Differential Diagnoses & Possible Conditions (Educational Differential)`);
  report.possibleConditions.forEach((cond, idx) => {
    const tierSuffix = cond.tier || cond.tierLabel ? ` — ${formatDiagnosticTierLabel(cond.tier, cond.tierLabel)}` : '';
    const roleLabel = idx === 0 ? 'Primary Working Match' : 'Alternative Consideration';
    lines.push(`### ${idx + 1}. ${cond.name} [${roleLabel}] (${cond.evidenceStrength})${tierSuffix}`);
    if (cond.framingNotice || (cond.tier && cond.tier !== 'tier_1_common')) {
      lines.push(
        `> **Clinical Framing:** ${cond.framingNotice || 'Clinical Differential to Investigate / Discuss with a Physician'}`
      );
    }
    lines.push(cond.plainLanguageExplanation);
    if (cond.matchPercentage) {
      lines.push(
        `- **Experimental Similarity Score:** ${cond.matchPercentage} / 100 (Relative pattern similarity only — Clinical presentation similarity score — not a validated diagnostic probability)`
      );
    }
    if (cond.anatomicalCompatibility) {
      lines.push(`- **Anatomical compatibility:** ${cond.anatomicalCompatibility}`);
    }
    lines.push(
      `- **What supports it:** ${
        cond.supportingSymptoms.length > 0
          ? cond.supportingSymptoms.join(', ')
          : 'Matches regional presentation criteria'
      }`
    );
    lines.push(
      `- **What contradicts it / missing expected signs:** ${
        [...(cond.contradictorySymptoms || []), ...cond.nonFittingSymptoms].length > 0
          ? [...(cond.contradictorySymptoms || []), ...cond.nonFittingSymptoms].join(', ')
          : 'No major contradictions noted from provided data'
      }`
    );
    lines.push(`- **Why included / differential reasoning:** ${cond.differentialAnalysis || cond.alternativeExplanations}`);
    if (cond.distinguishingInfoNeeded) {
      lines.push(`- **What information distinguishes it:** ${cond.distinguishingInfoNeeded}`);
    }
    lines.push(`- **Evidence notes:** ${cond.evidenceRationale}`);
    if (cond.referenceIds.length > 0) {
      lines.push(`- **Cited reference IDs:** ${cond.referenceIds.join(', ')}`);
    }
    lines.push('');
  });

  lines.push(`## F. Missing Information & Targeted Follow-Up Questions to Narrow Differential`);
  if (report.medicalUncertainty.missingInformation.length > 0) {
    lines.push(`**Important missing clinical details:**`);
    report.medicalUncertainty.missingInformation.forEach((item) =>
      lines.push(`- ${item}`)
    );
    lines.push('');
  }
  if (report.followUpQuestions && report.followUpQuestions.length > 0) {
    lines.push(`**Targeted follow-up questions:**`);
    report.followUpQuestions.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q}`);
    });
    lines.push('');
  }

  if (report.recommendedTests && report.recommendedTests.length > 0) {
    lines.push(`## G. Suggested Confirmation & Recommended Medical Tests`);
    report.recommendedTests.forEach((t) => lines.push(`- ${t}`));
    lines.push('');
  }

  lines.push(`## H. Reliable Medical References`);
  if (report.researchAvailabilityNotice) {
    lines.push(`- **Availability Notice:** ${report.researchAvailabilityNotice}`);
  }
  if (report.references.length === 0) {
    lines.push(`- No external literature URLs linked in this session.`);
  } else {
    report.references.forEach((ref) => {
      lines.push(
        `- **[${ref.id}] ${ref.title}** — ${ref.source} (${ref.journalOrOrg}, ${ref.publishedDate}) · ${ref.url}`
      );
    });
  }
  lines.push('');

  lines.push(`## I. Safety and Next Steps`);
  lines.push(`### Medical Uncertainty & Information Gaps`);
  lines.push(report.medicalUncertainty.whyPossibilityOnly);
  lines.push('');
  lines.push(report.medicalUncertainty.insufficientInformationNotice);
  lines.push('');
  lines.push(`### Safe, Low-Risk Self-Care & Precautions`);
  report.safeSelfCare.suggestions.forEach((s) => lines.push(`- ${s}`));
  lines.push('');
  lines.push(`**Precautions & when self-care is inappropriate:**`);
  report.safeSelfCare.precautionsAndWhenInappropriate.forEach((p) =>
    lines.push(`- ${p}`)
  );
  lines.push('');
  lines.push(`**Expected Recovery Information:** ${report.recoveryInformation.evidenceBasedOutlook}`);
  lines.push(`*${report.recoveryInformation.variabilityNotice}*`);
  lines.push('');
  lines.push(`### When to Seek Medical Attention & Safety Warnings`);
  lines.push(`**Consult a doctor if:**`);
  report.medicalAttention.whenToConsultDoctor.forEach((w) =>
    lines.push(`- ${w}`)
  );
  lines.push('');
  lines.push(`**Seek urgent emergency care immediately if you notice:**`);
  report.medicalAttention.emergencyWarningSigns.forEach((e) =>
    lines.push(`- ${e}`)
  );

  return lines.join('\n');
}

export function sanitizeCsvOrFilename(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function summarizeReportTitle(
  input: PatientAssessmentInput,
  report: MedicalResearchReport
): string {
  const firstCondition = report.possibleConditions[0]?.name;
  if (firstCondition) {
    return `${input.subLocationLabel} — ${firstCondition}`;
  }
  return `${BODY_REGION_META[input.region].label}: ${input.subLocationLabel}`;
}
