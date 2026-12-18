import React, { useState } from 'react';
import {
  AlertTriangle,
  Download,
  ExternalLink,
  FileDown,
  Printer,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { BODY_REGION_META } from '../data/medicalCatalog';
import { AuthSession, StoredHealthReport } from '../types/health';
import {
  buildDownloadableReportMarkdown,
  formatAnatomySummaryLines,
  formatBiologicalSexLabel,
  formatOnsetLabel,
  sanitizeCsvOrFilename,
} from '../utils/clinicalFormatting';
import { buildReportPdfBlob } from '../utils/pdfExport';

interface ReportViewScreenProps {
  activeEntry: StoredHealthReport | null;
  savedEntries: StoredHealthReport[];
  session: AuthSession;
  onSelectEntry: (entry: StoredHealthReport) => void;
  onDeleteAllData: () => Promise<{ ok: boolean; message: string }>;
  onStartNew: () => void;
}

export const ReportViewScreen: React.FC<ReportViewScreenProps> = ({
  activeEntry,
  savedEntries,
  session,
  onSelectEntry,
  onDeleteAllData,
  onStartNew,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteNotice, setDeleteNotice] = useState<string | null>(null);

  const handleSavePdf = (entry: StoredHealthReport) => {
    const blob = buildReportPdfBlob(entry);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `claritymed-report-${sanitizeCsvOrFilename(entry.subLocationLabel)}-${entry.report.reportId}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadMarkdown = (entry: StoredHealthReport) => {
    const md = buildDownloadableReportMarkdown(entry);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `claritymed-report-${sanitizeCsvOrFilename(entry.subLocationLabel)}-${entry.report.reportId}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    const result = await onDeleteAllData();
    setDeleting(false);
    setConfirmDelete(false);
    setDeleteNotice(result.message);
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-14 space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Personal Health Report &amp; Privacy
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Review, save as PDF, download, or print your structured assessment
            report, or permanently remove stored health data.
          </p>
        </div>

        {activeEntry && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSavePdf(activeEntry)}
              className="min-h-[44px] px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" />
              <span>Save as PDF</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadMarkdown(activeEntry)}
              className="min-h-[44px] px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Download (.md)</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
          </div>
        )}
      </div>

      {/* Saved Reports Selector if multiple exist */}
      {savedEntries.length > 0 && (
        <section className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Saved Reports ({savedEntries.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {savedEntries.map((item) => {
              const isActive = activeEntry?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectEntry(item)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs transition-colors ${
                    isActive
                      ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-600 dark:border-sky-500 text-slate-900 dark:text-white font-semibold'
                      : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="block">{item.title}</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Printable Report Content */}
      {activeEntry ? (
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <header className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
            <div>
              <span className="text-xs font-medium text-teal-700 dark:text-teal-400">
                ClarityMed Personal Health Report
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                {activeEntry.title}
              </h2>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              ID: {activeEntry.report.reportId} ·{' '}
              {new Date(activeEntry.report.generatedAt).toLocaleString()}
            </div>
          </header>

          {/* 1. Patient-Provided Info */}
          <section className="space-y-2">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              1. Patient-Provided Information
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-xs sm:text-sm">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block text-xs">Age</span>
                <strong className="text-slate-900 dark:text-white font-mono tabular-nums">
                  {activeEntry.input.age} yrs
                </strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block text-xs">Biological Sex</span>
                <strong className="text-slate-900 dark:text-white">
                  {formatBiologicalSexLabel(activeEntry.input.biologicalSex)}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block text-xs">Height / Weight</span>
                <strong className="text-slate-900 dark:text-white font-mono tabular-nums">
                  {activeEntry.input.heightCm} cm / {activeEntry.input.weightKg} kg
                </strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block text-xs">Sleep</span>
                <strong className="text-slate-900 dark:text-white font-mono tabular-nums">
                  {activeEntry.input.sleepHours} hrs/night
                </strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block text-xs">Severity &amp; Onset</span>
                <strong className="text-slate-900 dark:text-white capitalize">
                  {activeEntry.input.severity} · {formatOnsetLabel(activeEntry.input.onset)}
                </strong>
              </div>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-1.5 pt-2">
              <p>
                <strong className="text-slate-900 dark:text-white">Body region &amp; location: </strong>
                {BODY_REGION_META[activeEntry.input.region].label} —{' '}
                {activeEntry.input.subLocationLabel} ({activeEntry.input.bodyView} view)
              </p>
              {formatAnatomySummaryLines(activeEntry.input).map((line) => (
                <p key={line}>
                  <strong className="text-slate-900 dark:text-white">Anatomy / reproductive context: </strong>
                  {line}
                </p>
              ))}
              {activeEntry.input.symptomFrequency && (
                <p>
                  <strong className="text-slate-900 dark:text-white">Frequency: </strong>
                  {activeEntry.input.symptomFrequency}
                </p>
              )}
              <p>
                <strong className="text-slate-900 dark:text-white">Symptoms ({activeEntry.input.selectedSymptoms.length}): </strong>
                {activeEntry.input.selectedSymptoms.join('; ') || 'Described in notes'}
              </p>
              {activeEntry.input.freeTextDescription && (
                <p>
                  <strong className="text-slate-900 dark:text-white">Patient notes: </strong>
                  {activeEntry.input.freeTextDescription}
                </p>
              )}
              {activeEntry.input.medicalHistory && (
                <p>
                  <strong className="text-slate-900 dark:text-white">Medical history: </strong>
                  {activeEntry.input.medicalHistory}
                </p>
              )}
              {activeEntry.input.conditionsAndAllergies && (
                <p>
                  <strong className="text-slate-900 dark:text-white">Conditions &amp; allergies: </strong>
                  {activeEntry.input.conditionsAndAllergies}
                </p>
              )}
              {activeEntry.input.medications && (
                <p>
                  <strong className="text-slate-900 dark:text-white">Medications: </strong>
                  {activeEntry.input.medications}
                </p>
              )}
              {activeEntry.input.familyHistory && (
                <p>
                  <strong className="text-slate-900 dark:text-white">Family history: </strong>
                  {activeEntry.input.familyHistory}
                </p>
              )}
            </div>
          </section>

          {/* 2. Research Findings & Possible Conditions */}
          <section className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              2. Research Findings &amp; Possible Conditions
            </h3>
            {activeEntry.report.urgentAlert?.isEmergency && (
              <div className="p-4 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 space-y-1.5 text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-bold text-red-950 dark:text-red-100">
                  <AlertTriangle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />
                  <span>Urgent Clinical Warning Notice: {activeEntry.report.urgentAlert.headline}</span>
                </div>
                <p className="text-red-900 dark:text-red-200">
                  {activeEntry.report.urgentAlert.explanation}
                </p>
                {activeEntry.report.urgentAlert.triggeredSigns.length > 0 && (
                  <p className="text-red-900 dark:text-red-200">
                    <strong>Triggered indicators:</strong>{' '}
                    {activeEntry.report.urgentAlert.triggeredSigns.join('; ')}
                  </p>
                )}
              </div>
            )}
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeEntry.report.overviewSummary}
            </p>
            {activeEntry.report.researchAvailabilityNotice && (
              <div className="p-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200">
                <strong>Literature Availability Notice: </strong>
                {activeEntry.report.researchAvailabilityNotice}
              </div>
            )}
            {activeEntry.report.structuredSymptomProfile && (
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 space-y-1 text-xs sm:text-sm">
                <p className="text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">Explicitly Denied Symptoms: </strong>
                  {activeEntry.report.structuredSymptomProfile.deniedSymptoms.join(', ') || 'None explicitly denied'}
                </p>
                <p className="text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">Unknown / Unreported Symptoms: </strong>
                  {activeEntry.report.structuredSymptomProfile.unknownOrUnreportedSymptoms?.join('; ') || 'Unassessed associated symptoms & physical exam'}
                </p>
              </div>
            )}
            {activeEntry.report.differentialSummary && (
              <div className="p-4 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/30 space-y-1.5 text-xs sm:text-sm">
                <p className="text-slate-800 dark:text-slate-200">
                  <strong>Primary Working Match:</strong>{' '}
                  {activeEntry.report.differentialSummary.primaryWorkingMatch}
                </p>
                <p className="text-slate-800 dark:text-slate-200">
                  <strong>Cross-Tier Alternative Differential:</strong>{' '}
                  {activeEntry.report.differentialSummary.alternativeDifferential}
                </p>
                <p className="text-sky-950 dark:text-sky-100">
                  <strong>Divergence / Decision Point:</strong>{' '}
                  {activeEntry.report.differentialSummary.divergenceDecisionPoint}
                </p>
              </div>
            )}
            {activeEntry.report.evidenceAnalysisTable &&
              activeEntry.report.evidenceAnalysisTable.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/40">
                  <strong className="text-xs sm:text-sm text-slate-900 dark:text-white block mb-2">
                    Evidence Analysis (Supports / Contradicts / Unknown)
                  </strong>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                        <th className="py-1.5 pr-3">Clinical finding</th>
                        <th className="py-1.5 px-3">Evidence status</th>
                        <th className="py-1.5 pl-3">Diagnostic relevance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeEntry.report.evidenceAnalysisTable.map((row, rIdx) => (
                        <tr key={`${row.clinicalFinding}-${rIdx}`}>
                          <td className="py-1.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                            {row.clinicalFinding}
                          </td>
                          <td className="py-1.5 px-3 whitespace-nowrap font-semibold text-slate-700 dark:text-slate-300">
                            {row.evidenceStatus}
                          </td>
                          <td className="py-1.5 pl-3 text-slate-600 dark:text-slate-400">
                            {row.diagnosticRelevance}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            <div className="space-y-3">
              {activeEntry.report.possibleConditions.map((c) => (
                <div
                  key={c.name}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 space-y-1.5 text-xs sm:text-sm"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-slate-900 dark:text-white">{c.name}</strong>
                      {c.tierLabel && (
                        <span className="px-2 py-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[11px] font-semibold">
                          {c.tierLabel}
                        </span>
                      )}
                    </div>
                    <span className="text-teal-800 dark:text-teal-300 font-medium">
                      {c.matchPercentage ? `${c.matchPercentage}/100 experimental similarity score (not validated diagnostic probability) · ` : ''}{c.evidenceStrength}
                    </span>
                  </div>
                  {(c.framingNotice || (c.tier && c.tier !== 'tier_1_common')) && (
                    <p className="text-xs font-semibold text-amber-900 dark:text-amber-300">
                      {c.framingNotice ||
                        'Clinical Differential to Investigate / Discuss with a Physician'}
                    </p>
                  )}
                  <p className="text-slate-700 dark:text-slate-300">{c.plainLanguageExplanation}</p>
                  {c.anatomicalCompatibility && (
                    <p className="text-slate-600 dark:text-slate-400">
                      <strong className="text-slate-800 dark:text-slate-200">Anatomical compatibility:</strong> {c.anatomicalCompatibility}
                    </p>
                  )}
                  <p className="text-slate-600 dark:text-slate-400">
                    <strong className="text-slate-800 dark:text-slate-200">Supporting:</strong> {c.supportingSymptoms.join(', ') || 'Partial match'}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">
                    <strong className="text-slate-800 dark:text-slate-200">Contradictory / missing:</strong>{' '}
                    {[...(c.contradictorySymptoms || []), ...c.nonFittingSymptoms].join(', ') || 'None noted'}
                  </p>
                </div>
              ))}
            </div>
            {activeEntry.report.recommendedTests &&
              activeEntry.report.recommendedTests.length > 0 && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 space-y-1.5 text-xs sm:text-sm">
                  <strong className="text-slate-900 dark:text-white block">
                    Recommended Medical Tests &amp; Examinations:
                  </strong>
                  <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                    {activeEntry.report.recommendedTests.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            {activeEntry.report.followUpQuestions &&
              activeEntry.report.followUpQuestions.length > 0 && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 space-y-1.5 text-xs sm:text-sm">
                  <strong className="text-slate-900 dark:text-white block">
                    Targeted Follow-Up Questions for Your Physician:
                  </strong>
                  <ol className="list-decimal pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                    {activeEntry.report.followUpQuestions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ol>
                </div>
              )}
          </section>

          {/* 3. Self-Care & Safety Warnings */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm">
            <div>
              <h3 className="font-display font-semibold text-slate-900 dark:text-white mb-1.5">
                3. Safe Self-Care Guidance
              </h3>
              <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                {activeEntry.report.safeSelfCare.suggestions.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                {activeEntry.report.safeSelfCare.precautionsAndWhenInappropriate.join(' ')}
              </p>
            </div>

            <div>
              <h3 className="font-display font-semibold text-slate-900 dark:text-white mb-1.5">
                4. Medical Safety Warnings
              </h3>
              <ul className="list-disc pl-4 space-y-1 text-red-900 dark:text-red-300">
                {activeEntry.report.medicalAttention.emergencyWarningSigns.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                {activeEntry.report.medicalUncertainty.whyPossibilityOnly}
              </p>
            </div>
          </section>

          {/* 4. Evidence References */}
          <section className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              5. Evidence &amp; References ({activeEntry.report.references.length})
            </h3>
            {activeEntry.report.references.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No external PubMed/MedlinePlus/Web documents were linked to this session.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {activeEntry.report.references.map((ref) => (
                  <li key={ref.id}>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 hover:underline font-medium"
                    >
                      <span>[{ref.id}] {ref.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <span className="text-slate-500 dark:text-slate-400">
                      {' '}— {ref.source} ({ref.publishedDate})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </article>
      ) : (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No report open right now
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Complete a body region and symptom assessment to generate a
            downloadable Personal Health Report.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="min-h-[44px] px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold"
          >
            Start Health Assessment
          </button>
        </section>
      )}

      {/* Privacy, Session & Account/Data Deletion */}
      <section className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Data Privacy &amp; Account Deletion
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Session mode:{' '}
              <strong className="text-slate-900 dark:text-white">
                {session.mode === 'firebase_google' || session.mode === 'supabase_google'
                  ? `Google Account (${session.email || session.displayName})`
                  : 'Private Guest Session (Device Only)'}
              </strong>
              . Health data is only persisted when you opt in. You can delete
              all stored health reports and your account data at any time.
            </p>
          </div>
        </div>

        {deleteNotice && (
          <div
            role="status"
            className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-xs sm:text-sm text-teal-900 dark:text-teal-200"
          >
            {deleteNotice}
          </div>
        )}

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 hover:bg-red-100/80 dark:hover:bg-red-900/50 text-red-800 dark:text-red-300 text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete All Health Data &amp; Account</span>
          </button>
        ) : (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 space-y-3">
            <p className="text-xs sm:text-sm text-red-900 dark:text-red-200 font-medium">
              Confirm permanent deletion of all saved health reports
              {session.mode === 'firebase_google'
                ? ' and your Google account session data'
                : session.mode === 'supabase_google'
                  ? ' and your Supabase user account'
                  : ' from this browser'}
              ? This action cannot be undone.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="min-h-[40px] px-4 py-2 bg-red-700 hover:bg-red-800 text-white rounded-lg text-xs font-semibold"
              >
                {deleting ? 'Deleting...' : 'Yes, Permanently Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
                className="min-h-[40px] px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
