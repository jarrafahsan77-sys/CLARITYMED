import { BODY_REGION_META } from '../data/medicalCatalog';
import { StoredHealthReport } from '../types/health';
import { formatOnsetLabel } from './clinicalFormatting';

interface PdfLine {
  text: string;
  size: number;
  bold?: boolean;
  spacingBefore?: number;
}

function escapePdfText(text: string): string {
  // Normalize non-ASCII punctuation to clean ASCII for standard PDF Type1 Helvetica encoding
  const ascii = text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00B7/g, '|')
    .replace(/\u2022/g, '*')
    .replace(/[^\x20-\x7E]/g, ' ');

  return ascii
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || (words.length === 1 && words[0] === '')) {
    return [];
  }
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

function buildPdfLines(entry: StoredHealthReport): PdfLine[] {
  const { input, report } = entry;
  const regionLabel = BODY_REGION_META[input.region]?.label || input.region;
  const lines: PdfLine[] = [];

  const addHeading = (title: string, size = 12) => {
    lines.push({ text: title, size, bold: true, spacingBefore: 10 });
  };

  const addParagraph = (text: string, size = 10, maxChars = 86) => {
    for (const wrapped of wrapText(text, maxChars)) {
      lines.push({ text: wrapped, size, bold: false, spacingBefore: 2 });
    }
  };

  const addBullet = (text: string, size = 10) => {
    const wrapped = wrapText(text, 82);
    wrapped.forEach((line, idx) => {
      lines.push({
        text: idx === 0 ? `- ${line}` : `  ${line}`,
        size,
        bold: false,
        spacingBefore: 2,
      });
    });
  };

  lines.push({
    text: 'ClarityMed Personal Health Information Report',
    size: 16,
    bold: true,
    spacingBefore: 0,
  });
  addParagraph(
    `Report ID: ${report.reportId} | Generated: ${new Date(report.generatedAt).toLocaleString()}`,
    9,
    92
  );
  addParagraph(
    'MEDICAL NOTICE: Educational health information grounded in published medical literature. Not a confirmed diagnosis. Consult a qualified clinician for evaluation.',
    9,
    92
  );

  addHeading('A. Patient Summary & Information');
  addBullet(
    `Biological Sex: ${input.biologicalSex === 'male' ? 'Male' : input.biologicalSex === 'female' ? 'Female' : input.biologicalSex === 'prefer_not_to_say' ? 'Prefer not to say' : 'Not specified'} (anatomy never assumed from sex alone)`
  );
  if (input.anatomyStatus && Object.keys(input.anatomyStatus).length > 0) {
    const anatomyItems = Object.entries(input.anatomyStatus)
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${k}: ${String(v).replace('_', ' ')}`);
    if (anatomyItems.length > 0) {
      addBullet(`Reported Anatomy: ${anatomyItems.join('; ')}`);
    }
  }
  if (input.reproductiveHistory?.hasMenstrualPeriods) {
    addBullet(`Menstrual Periods: ${input.reproductiveHistory.hasMenstrualPeriods.replace('_', ' ')}${input.reproductiveHistory.lastPeriodText ? ` | Last period: ${input.reproductiveHistory.lastPeriodText}` : ''}`);
  }
  if (input.reproductiveHistory?.pregnancyPossible) {
    addBullet(`Pregnancy Possible: ${input.reproductiveHistory.pregnancyPossible.replace('_', ' ')}`);
  }
  if (input.reproductiveHistory?.reproductiveOrGenderAffirmingSurgery?.trim()) {
    addBullet(`Reproductive / Gender-Affirming Care: ${input.reproductiveHistory.reproductiveOrGenderAffirmingSurgery.trim()}`);
  }
  addBullet(
    `Age: ${input.age} years | Height: ${input.heightCm} cm | Weight: ${input.weightKg} kg | Sleep: ${input.sleepHours} hrs/night`
  );
  addBullet(
    `Selected Area: ${regionLabel} - ${input.subLocationLabel} (${input.bodyView} view)`
  );
  addBullet(
    `Severity: ${input.severity} | Onset: ${formatOnsetLabel(input.onset)}${input.symptomFrequency ? ` | Frequency: ${input.symptomFrequency}` : ''}`
  );
  if (input.medications?.trim()) {
    addBullet(`Current Medications: ${input.medications.trim()}`);
  }
  if (input.medicalHistory.trim()) {
    addBullet(`Medical History: ${input.medicalHistory.trim()}`);
  }
  if (input.familyHistory?.trim()) {
    addBullet(`Family History: ${input.familyHistory.trim()}`);
  }
  if (input.conditionsAndAllergies.trim()) {
    addBullet(`Conditions & Allergies: ${input.conditionsAndAllergies.trim()}`);
  }

  addHeading('B. Structured Symptom Extraction & Profile');
  if (report.structuredSymptomProfile) {
    const sp = report.structuredSymptomProfile;
    addBullet(`Confirmed symptoms: ${sp.confirmedSymptoms.join('; ') || 'None specified'}`);
    addBullet(`Explicitly denied symptoms: ${sp.deniedSymptoms.join('; ') || 'None explicitly denied'}`);
    addBullet(`Unknown or unreported symptoms: ${sp.unknownOrUnreportedSymptoms?.join('; ') || 'Unassessed associated symptoms & physical exam'}`);
    addBullet(`Uncertain or unclear symptoms: ${sp.uncertainOrUnclearSymptoms.join('; ') || 'None noted'}`);
    if (sp.symptomCharacteristics) {
      addBullet(`Characteristics: Quality ${sp.symptomCharacteristics.painQuality}; Radiation ${sp.symptomCharacteristics.radiation}; Triggers ${sp.symptomCharacteristics.triggers}`);
    }
    addBullet(`Relevant medical history: ${sp.relevantMedicalHistory.join('; ') || 'None reported'}`);
    addBullet(`Important risk factors: ${sp.importantRiskFactors.join('; ') || 'None identified'}`);
    addBullet(`Missing information: ${sp.missingInformation.join('; ') || 'Physical exam & lab testing'}`);
  } else {
    addBullet(
      `Confirmed symptoms (${input.selectedSymptoms.length}): ${input.selectedSymptoms.join('; ') || 'Described in patient notes'}`
    );
    if (input.freeTextDescription.trim()) {
      addBullet(`Description: ${input.freeTextDescription.trim()}`);
    }
  }

  addHeading('C. Primary Possible Diagnosis & Research Overview');
  if (report.urgentAlert?.isEmergency) {
    addHeading(`URGENT CLINICAL WARNING NOTICE: ${report.urgentAlert.headline}`, 11);
    addParagraph(report.urgentAlert.explanation);
    if (report.urgentAlert.triggeredSigns.length > 0) {
      addBullet(`Flagged indicators: ${report.urgentAlert.triggeredSigns.join('; ')}`);
    }
  }
  addParagraph(report.overviewSummary);
  if (report.researchAvailabilityNotice) {
    addParagraph(`Literature Note: ${report.researchAvailabilityNotice}`);
  }
  if (report.differentialSummary) {
    addHeading('Cross-Tier Differential & Decision Point', 11);
    addBullet(`Primary Working Match: ${report.differentialSummary.primaryWorkingMatch}`);
    addBullet(`Alternative Differential: ${report.differentialSummary.alternativeDifferential}`);
    addBullet(`Divergence / Decision Point: ${report.differentialSummary.divergenceDecisionPoint}`);
  }

  if (report.evidenceAnalysisTable && report.evidenceAnalysisTable.length > 0) {
    addHeading('D. Evidence Analysis');
    report.evidenceAnalysisTable.forEach((row) => {
      addBullet(`[${row.evidenceStatus}] ${row.clinicalFinding}: ${row.diagnosticRelevance}`);
    });
  }

  addHeading('E. Differential Diagnoses & Possible Conditions (Educational)');
  report.possibleConditions.forEach((cond, idx) => {
    const tierText = cond.tierLabel ? ` [${cond.tierLabel}]` : '';
    addHeading(`${idx + 1}. ${cond.name} (${cond.evidenceStrength})${tierText}`, 11);
    if (cond.framingNotice || (cond.tier && cond.tier !== 'tier_1_common')) {
      addBullet(
        cond.framingNotice || 'Clinical Differential to Investigate / Discuss with a Physician'
      );
    }
    addParagraph(cond.plainLanguageExplanation);
    if (cond.matchPercentage) {
      addBullet(
        `Experimental Similarity Score: ${cond.matchPercentage} / 100 (Clinical presentation similarity score - not a validated diagnostic probability)`
      );
    }
    if (cond.anatomicalCompatibility) {
      addBullet(`Anatomical compatibility: ${cond.anatomicalCompatibility}`);
    }
    addBullet(
      `Supporting evidence: ${cond.supportingSymptoms.join(', ') || 'Partial match'}`
    );
    addBullet(
      `Contradictory or missing evidence: ${[...(cond.contradictorySymptoms || []), ...cond.nonFittingSymptoms].join(', ') || 'None noted'}`
    );
    addBullet(`Why considered / alternative explanations: ${cond.differentialAnalysis || cond.alternativeExplanations}`);
    if (cond.distinguishingInfoNeeded) {
      addBullet(`Distinguishing information needed: ${cond.distinguishingInfoNeeded}`);
    }
    addBullet(`Evidence rationale: ${cond.evidenceRationale}`);
  });

  if (report.followUpQuestions && report.followUpQuestions.length > 0) {
    addHeading('F. Missing Information & Additional Questions Needed', 11);
    report.followUpQuestions.forEach((q, idx) => addBullet(`${idx + 1}. ${q}`));
  }

  if (report.recommendedTests && report.recommendedTests.length > 0) {
    addHeading('G. Suggested Confirmation & Recommended Medical Tests', 11);
    report.recommendedTests.forEach((t) => addBullet(t));
  }

  addHeading('H. Reliable Medical References');
  if (report.researchAvailabilityNotice) {
    addParagraph(report.researchAvailabilityNotice);
  }
  if (report.references.length === 0) {
    addParagraph('No external PubMed or MedlinePlus citations linked.');
  } else {
    report.references.forEach((ref) => {
      addBullet(
        `[${ref.id}] ${ref.title} (${ref.source} - ${ref.journalOrOrg}, ${ref.publishedDate}) ${ref.url}`
      );
    });
  }

  addHeading('I. Safety, Medical Uncertainty & Next Steps');
  addParagraph(report.medicalUncertainty.whyPossibilityOnly);
  addParagraph(report.medicalUncertainty.insufficientInformationNotice);
  report.medicalUncertainty.missingInformation.forEach((m) =>
    addBullet(`Missing clinical check: ${m}`)
  );
  report.safeSelfCare.suggestions.forEach((s) => addBullet(`Self-care: ${s}`));
  report.safeSelfCare.precautionsAndWhenInappropriate.forEach((p) =>
    addBullet(`Precaution: ${p}`)
  );
  addParagraph(report.recoveryInformation.evidenceBasedOutlook);
  addParagraph(report.recoveryInformation.variabilityNotice);
  report.medicalAttention.whenToConsultDoctor.forEach((w) =>
    addBullet(`See a doctor: ${w}`)
  );
  report.medicalAttention.emergencyWarningSigns.forEach((e) =>
    addBullet(`URGENT WARNING: ${e}`)
  );

  return lines;
}

/**
 * Generates a lightweight, standards-compliant PDF 1.4 document with zero
 * external dependencies so low-end smartphones can export reports immediately.
 */
export function buildReportPdfString(entry: StoredHealthReport): string {
  const allLines = buildPdfLines(entry);
  const pageWidth = 612;
  const pageHeight = 792;
  const marginX = 48;
  const topY = 744;
  const bottomY = 52;

  const pages: string[][] = [];
  let currentOps: string[] = [];
  let y = topY;

  for (const line of allLines) {
    const lineHeight = line.size + 4;
    const needed = (line.spacingBefore || 0) + lineHeight;
    if (y - needed < bottomY && currentOps.length > 0) {
      pages.push(currentOps);
      currentOps = [];
      y = topY;
    }

    y -= line.spacingBefore || 0;
    const fontName = line.bold ? '/F2' : '/F1';
    currentOps.push(
      `BT ${fontName} ${line.size} Tf ${marginX} ${y} Td (${escapePdfText(line.text)}) Tj ET`
    );
    y -= lineHeight;
  }

  if (currentOps.length > 0) {
    pages.push(currentOps);
  }

  // Build PDF object table
  // 1: Catalog, 2: Pages, 3: Font Helvetica, 4: Font Helvetica-Bold, 5..N: Page + Content pairs
  const objects: string[] = [];
  const pageObjNums: number[] = [];

  let nextObjNum = 5;
  const pageEntries: { pageObj: number; contentObj: number; stream: string }[] = [];

  for (const ops of pages) {
    const pageObj = nextObjNum++;
    const contentObj = nextObjNum++;
    pageObjNums.push(pageObj);
    pageEntries.push({
      pageObj,
      contentObj,
      stream: ops.join('\n'),
    });
  }

  objects[1] = '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';
  objects[2] = `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums
    .map((n) => `${n} 0 R`)
    .join(' ')}] /Count ${pageObjNums.length} >>\nendobj\n`;
  objects[3] =
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n';
  objects[4] =
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n';

  for (const entryObj of pageEntries) {
    objects[entryObj.pageObj] =
      `${entryObj.pageObj} 0 obj\n` +
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${entryObj.contentObj} 0 R >>\n` +
      `endobj\n`;
    objects[entryObj.contentObj] =
      `${entryObj.contentObj} 0 obj\n<< /Length ${entryObj.stream.length} >>\nstream\n` +
      `${entryObj.stream}\nendstream\nendobj\n`;
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 1; i < objects.length; i++) {
    offsets[i] = pdf.length;
    pdf += objects[i];
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return pdf;
}

export function buildReportPdfBlob(entry: StoredHealthReport): Blob {
  const pdfString = buildReportPdfString(entry);
  return new Blob([pdfString], { type: 'application/pdf' });
}
