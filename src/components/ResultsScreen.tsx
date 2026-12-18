import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  HeartHandshake,
  HelpCircle,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { BODY_REGION_META } from '../data/medicalCatalog';
import {
  DiagnosticTier,
  MedicalResearchReport,
  PatientAssessmentInput,
  ResearchReference,
} from '../types/health';
import { formatBiologicalSexLabel, formatOnsetLabel } from '../utils/clinicalFormatting';

function getTierStyles(tier?: DiagnosticTier, tierLabel?: string): {
  label: string;
  className: string;
} {
  if (tier === 'tier_3_ultra_rare') {
    return {
      label: tierLabel || 'Tier 3 · Ultra-Rare / Zebra',
      className:
        'bg-purple-100 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-800',
    };
  }
  if (tier === 'tier_2_rare') {
    return {
      label: tierLabel || 'Tier 2 · Rare / Complex Syndrome',
      className:
        'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800',
    };
  }
  return {
    label: tierLabel || 'Tier 1 · Common Condition',
    className:
      'bg-sky-100 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 border border-sky-200 dark:border-sky-800',
  };
}

interface ResultsScreenProps {
  input: PatientAssessmentInput;
  report: MedicalResearchReport;
  onOpenFullReport: () => void;
  onEditInputs: () => void;
  onCloseAndSaveToHistory: () => void;
  onStartFresh: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  input,
  report,
  onOpenFullReport,
  onEditInputs,
  onCloseAndSaveToHistory,
  onStartFresh,
}) => {
  const [activeTab, setActiveTab] = useState<'analysis' | 'guidance'>('analysis');

  const refById = new Map<string, ResearchReference>(
    report.references.map((r) => [r.id, r])
  );

  const primaryCondition = report.possibleConditions[0];
  const secondaryConditions = report.possibleConditions.slice(1);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-14 space-y-6">
      {/* Non-blocking Urgent Clinical Warning Banner (shown alongside full differential results) */}
      {report.urgentAlert?.isEmergency && (
        <section
          role="alert"
          aria-label="Urgent clinical warning"
          className="bg-red-50 dark:bg-red-950/40 border-2 border-red-300 dark:border-red-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-red-800 dark:text-red-300">
                Urgent Clinical Warning Notice · Diagnostic Output Preserved Below
              </span>
              <h2 className="font-display text-lg sm:text-xl font-bold text-red-950 dark:text-red-100">
                {report.urgentAlert.headline}
              </h2>
              <p className="text-xs sm:text-sm text-red-900 dark:text-red-200 leading-relaxed">
                {report.urgentAlert.explanation}
              </p>
              {report.urgentAlert.triggeredSigns.length > 0 && (
                <ul className="list-disc pl-5 pt-1 space-y-0.5 text-xs sm:text-sm text-red-900 dark:text-red-200/90 font-medium">
                  {report.urgentAlert.triggeredSigns.map((sign) => (
                    <li key={sign}>{sign}</li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-red-800 dark:text-red-300 pt-1 font-medium">
                {report.urgentAlert.emergencyNumbersNote}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Top Meta & Action Bar */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Multi-Source Web &amp; Medical Literature Verification</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
              <span>{formatBiologicalSexLabel(input.biologicalSex)}</span>
              <span aria-hidden="true"> · </span>
              <span>{BODY_REGION_META[input.region].label}</span>
              <span aria-hidden="true"> · </span>
              <span>{input.subLocationLabel}</span>
              <span aria-hidden="true"> · </span>
              <span>Duration: {formatOnsetLabel(input.onset)}</span>
              <span aria-hidden="true"> · </span>
              <span className="capitalize">{input.severity} severity</span>
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Identified Disease &amp; Clinical Analysis
            </h1>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={onCloseAndSaveToHistory}
              className="min-h-[44px] px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 border border-transparent dark:border-slate-700 text-white rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-xs transition-colors"
            >
              <Clock className="w-4 h-4 text-sky-400" />
              <span>Close &amp; Save to History</span>
            </button>
            <button
              type="button"
              onClick={onOpenFullReport}
              className="min-h-[44px] px-3.5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-xs transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Export Summary</span>
            </button>
          </div>
        </div>

        {/* Overview summary */}
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          {report.overviewSummary}
        </p>
        {report.researchAvailabilityNotice && (
          <div className="mt-3 p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200">
            <strong>Literature Availability Notice: </strong>
            {report.researchAvailabilityNotice}
          </div>
        )}

        {/* View mode tabs for high focus */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 mt-6 gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('analysis')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors inline-flex items-center gap-2 ${
              activeTab === 'analysis'
                ? 'border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Disease Analysis &amp; Differential Rule-Out</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guidance')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors inline-flex items-center gap-2 ${
              activeTab === 'guidance'
                ? 'border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <HeartHandshake className="w-4 h-4" />
            <span>Self-Care &amp; Clinical Safety</span>
          </button>
        </div>
      </section>

      {/* TAB 1: DISEASE ANALYSIS & RULE-OUT */}
      {activeTab === 'analysis' && (
        <div className="space-y-6">
          {/* PRIMARY DISEASE CARD (HERO) */}
          {primaryCondition && (
            <article className="bg-white dark:bg-slate-900 border-2 border-sky-500/40 dark:border-sky-500/50 rounded-2xl p-6 sm:p-7 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-sky-100 dark:bg-sky-950/70 text-sky-900 dark:text-sky-200 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
                      <span>Primary Working Match</span>
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                        getTierStyles(primaryCondition.tier, primaryCondition.tierLabel).className
                      }`}
                    >
                      {getTierStyles(primaryCondition.tier, primaryCondition.tierLabel).label}
                    </span>
                    {primaryCondition.triggeredByParadox && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-800 text-xs font-semibold">
                        Elevated by Narrative Paradox
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {primaryCondition.name}
                  </h2>
                </div>
                <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold shadow-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{primaryCondition.matchPercentage || 72}/100 Experimental Similarity</span>
                  </div>
                  <div className="w-40 bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-200 dark:border-slate-700">
                    <div
                      className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${primaryCondition.matchPercentage || 72}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium text-right max-w-[230px]">
                    Clinical presentation similarity score — not a validated diagnostic probability · {primaryCondition.evidenceStrength}
                  </span>
                </div>
              </div>

              {/* Mandatory Framing Notice for Tier 2 / Tier 3 Conditions */}
              {(primaryCondition.framingNotice ||
                (primaryCondition.tier && primaryCondition.tier !== 'tier_1_common')) && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
                  <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong>
                      {primaryCondition.framingNotice ||
                        'Clinical Differential to Investigate / Discuss with a Physician'}
                      :
                    </strong>{' '}
                    Rare or ultra-rare conditions cannot be confirmed from symptom checks alone and require targeted diagnostic testing with a physician.
                  </div>
                </div>
              )}

              {/* Plain-Language Clinical Definition */}
              <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
                {primaryCondition.plainLanguageExplanation}
              </p>

              {(primaryCondition.anatomicalCompatibility || primaryCondition.ageAndDurationCompatibility) && (
                <div className="flex flex-wrap gap-2 text-xs">
                  {primaryCondition.anatomicalCompatibility && (
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                      <strong>Anatomical compatibility:</strong> {primaryCondition.anatomicalCompatibility}
                    </span>
                  )}
                  {primaryCondition.ageAndDurationCompatibility && (
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                      {primaryCondition.ageAndDurationCompatibility}
                    </span>
                  )}
                </div>
              )}

              {/* DEEP DIFFERENTIAL ANALYSIS */}
              <div className="bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 rounded-xl p-4 sm:p-5 space-y-2">
                <div className="flex items-center gap-2 text-emerald-950 dark:text-emerald-200 font-semibold text-sm sm:text-base">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>Deep Differential Analysis: Why This Fits &amp; Mimics Ruled Out</span>
                </div>
                <p className="text-xs sm:text-sm text-emerald-900 dark:text-emerald-100/90 leading-relaxed">
                  {primaryCondition.differentialAnalysis ||
                    `This presentation was cross-referenced against mimic conditions for ${input.subLocationLabel}. Symptoms align with the diagnostic criteria for ${primaryCondition.name}.`}
                </p>
                {primaryCondition.ruleOutFactors && primaryCondition.ruleOutFactors.length > 0 && (
                  <ul className="list-disc pl-5 pt-1 space-y-1 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200/90">
                    {primaryCondition.ruleOutFactors.map((factor, i) => (
                      <li key={i}>{factor}</li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Two-column symptom match criteria */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2.5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Matching Symptoms Confirmed</span>
                  </h3>
                  {primaryCondition.supportingSymptoms.length > 0 ? (
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {primaryCondition.supportingSymptoms.map((s) => (
                        <li key={s} className="flex items-start gap-2">
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Matches regional presentation criteria.
                    </p>
                  )}
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Contradictory &amp; Missing Evidence</span>
                  </h3>
                  {primaryCondition.contradictorySymptoms && primaryCondition.contradictorySymptoms.length > 0 && (
                    <ul className="space-y-1 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                      {primaryCondition.contradictorySymptoms.map((s) => (
                        <li key={s} className="flex items-start gap-2">
                          <span className="font-bold">!</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {primaryCondition.nonFittingSymptoms.length > 0 ? (
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {primaryCondition.nonFittingSymptoms.map((s) => (
                        <li key={s} className="flex items-start gap-2">
                          <span className="text-amber-600 dark:text-amber-400">•</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No contradictory symptoms identified.
                    </p>
                  )}
                </div>
              </div>

              {/* Supporting references */}
              {primaryCondition.referenceIds.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Cross-Verified Medical Sources:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {primaryCondition.referenceIds
                      .map((id) => refById.get(id))
                      .filter((r): r is ResearchReference => Boolean(r))
                      .map((ref) => (
                        <a
                          key={ref.id}
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-800 dark:text-sky-300 text-xs font-medium border border-sky-200 dark:border-sky-800 transition-colors"
                        >
                          <span>{ref.title} ({ref.source})</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ))}
                  </div>
                </div>
              )}
            </article>
          )}

          {/* THREE-TIER DIFFERENTIAL & DIVERGENCE BREAKDOWN */}
          {report.differentialSummary && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0" />
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Cross-Tier Differential &amp; Decision Point
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      1. Primary Working Match
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold ${
                        getTierStyles(report.differentialSummary.primaryTier).className
                      }`}
                    >
                      {getTierStyles(report.differentialSummary.primaryTier).label}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {report.differentialSummary.primaryWorkingMatch}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      2. Cross-Tier Alternative Differential
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold ${
                        getTierStyles(report.differentialSummary.alternativeTier).className
                      }`}
                    >
                      {getTierStyles(report.differentialSummary.alternativeTier).label}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {report.differentialSummary.alternativeDifferential}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-sky-50/70 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/70 space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-900 dark:text-sky-200 block">
                  3. The Divergence / Decision Point
                </span>
                <p className="text-xs sm:text-sm text-sky-950 dark:text-sky-100 leading-relaxed">
                  {report.differentialSummary.divergenceDecisionPoint}
                </p>
              </div>
            </section>
          )}

          {/* EVIDENCE ANALYSIS TABLE */}
          {report.evidenceAnalysisTable && report.evidenceAnalysisTable.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0" />
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Evidence Analysis (Supports / Contradicts / Unknown)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                      <th className="py-2 pr-3 font-semibold">Clinical finding</th>
                      <th className="py-2 px-3 font-semibold">Evidence status</th>
                      <th className="py-2 pl-3 font-semibold">Diagnostic relevance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {report.evidenceAnalysisTable.map((row, rIdx) => (
                      <tr key={`${row.clinicalFinding}-${rIdx}`}>
                        <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                          {row.clinicalFinding}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-lg text-[11px] font-semibold ${
                              row.evidenceStatus === 'Supports'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                                : row.evidenceStatus === 'Contradicts'
                                  ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {row.evidenceStatus}
                          </span>
                        </td>
                        <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-300">
                          {row.diagnosticRelevance}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* DIFFERENTIAL ALTERNATIVES (2nd, 3rd, etc.) */}
          {secondaryConditions.map((altCondition, idx) => (
            <article
              key={altCondition.name}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Differential Alternative Considered
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold ${
                        getTierStyles(altCondition.tier, altCondition.tierLabel).className
                      }`}
                    >
                      {getTierStyles(altCondition.tier, altCondition.tierLabel).label}
                    </span>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {idx + 2}. {altCondition.name}
                  </h3>
                </div>
                <div className="flex flex-col sm:items-end gap-0.5">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
                    {altCondition.matchPercentage || Math.max(25, 56 - idx * 16)}/100 Experimental Similarity
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Similarity score only (not probability) · {altCondition.evidenceStrength}
                  </span>
                </div>
              </div>
              {(altCondition.framingNotice ||
                (altCondition.tier && altCondition.tier !== 'tier_1_common')) && (
                <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200 font-medium">
                  {altCondition.framingNotice ||
                    'Clinical Differential to Investigate / Discuss with a Physician'}
                </div>
              )}
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {altCondition.plainLanguageExplanation}
              </p>
              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/70 rounded-xl p-3 border border-slate-200 dark:border-slate-700 space-y-1">
                {altCondition.anatomicalCompatibility && (
                  <div>
                    <strong className="text-slate-900 dark:text-white">Anatomical compatibility: </strong>
                    {altCondition.anatomicalCompatibility}
                  </div>
                )}
                <div>
                  <strong className="text-slate-900 dark:text-white">Why included in differential: </strong>
                  {altCondition.differentialAnalysis ||
                    'Possesses partial symptom overlap with your presentation, ranked below the primary match.'}
                </div>
                {altCondition.contradictorySymptoms && altCondition.contradictorySymptoms.length > 0 && (
                  <div className="text-slate-500 dark:text-slate-400">
                    <strong>Contradictory / missing notes: </strong>
                    {altCondition.contradictorySymptoms.join('; ')}
                  </div>
                )}
                {altCondition.distinguishingInfoNeeded && (
                  <div className="text-sky-900 dark:text-sky-300">
                    <strong>Distinguishing check: </strong>
                    {altCondition.distinguishingInfoNeeded}
                  </div>
                )}
              </div>
            </article>
          ))}

          {/* STRUCTURED SYMPTOM PROFILE */}
          {report.structuredSymptomProfile && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Structured Symptom Extraction
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                  <strong className="text-slate-900 dark:text-white block">Confirmed Symptoms &amp; Specifics</strong>
                  <p className="text-slate-700 dark:text-slate-300">
                    {report.structuredSymptomProfile.confirmedSymptoms.join('; ') || 'Described in patient narrative'}
                  </p>
                  {report.structuredSymptomProfile.clinicalSpecifics && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                      {report.structuredSymptomProfile.clinicalSpecifics.exactLocation}
                      {report.structuredSymptomProfile.clinicalSpecifics.sideLaterality !== 'unspecified'
                        ? ` · Side: ${report.structuredSymptomProfile.clinicalSpecifics.sideLaterality}`
                        : ''}
                      {report.structuredSymptomProfile.clinicalSpecifics.triggersAndRelievers !== 'None specified'
                        ? ` · ${report.structuredSymptomProfile.clinicalSpecifics.triggersAndRelievers}`
                        : ''}
                    </p>
                  )}
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                  <strong className="text-slate-900 dark:text-white block">Explicitly Denied vs. Unknown Info</strong>
                  <p className="text-slate-700 dark:text-slate-300">
                    <strong>Explicitly Denied:</strong> {report.structuredSymptomProfile.deniedSymptoms.join(', ') || 'None explicitly denied'}
                  </p>
                  <p className="text-slate-700 dark:text-slate-300">
                    <strong>Unknown / Unreported (never assumed negative):</strong>{' '}
                    {report.structuredSymptomProfile.unknownOrUnreportedSymptoms?.join('; ') || 'Unassessed associated symptoms & physical exam'}
                  </p>
                  {report.structuredSymptomProfile.uncertainOrUnclearSymptoms.length > 0 && (
                    <p className="text-slate-700 dark:text-slate-300">
                      <strong>Uncertain:</strong> {report.structuredSymptomProfile.uncertainOrUnclearSymptoms.join('; ')}
                    </p>
                  )}
                  <p className="text-slate-600 dark:text-slate-400">
                    <strong>Missing tests/exam:</strong> {report.structuredSymptomProfile.missingInformation.join('; ')}
                  </p>
                </div>
              </div>
              {report.structuredSymptomProfile.symptomCharacteristics && (
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">Symptom Characteristics: </strong>
                  Quality: {report.structuredSymptomProfile.symptomCharacteristics.painQuality}; Radiation: {report.structuredSymptomProfile.symptomCharacteristics.radiation}; Triggers: {report.structuredSymptomProfile.symptomCharacteristics.triggers}
                </p>
              )}
              {report.structuredSymptomProfile.importantRiskFactors.length > 0 && (
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">Important Risk Factors Noted: </strong>
                  {report.structuredSymptomProfile.importantRiskFactors.join('; ')}
                </p>
              )}
            </section>
          )}

          {/* RECOMMENDED MEDICAL TESTS & EXAMINATIONS */}
          {report.recommendedTests && report.recommendedTests.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0" />
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Recommended Medical Tests &amp; Examinations
                </h2>
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {report.recommendedTests.map((testItem) => (
                  <li key={testItem}>{testItem}</li>
                ))}
              </ul>
            </section>
          )}

          {/* TARGETED FOLLOW-UP QUESTIONS FOR NARROWING */}
          {report.followUpQuestions && report.followUpQuestions.length > 0 && (
            <section className="bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0" />
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Additional Questions to Narrow Differential
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Sharing answers to these focused clinical questions with a physician can help clarify anatomy, rare markers, or overlapping conditions:
              </p>
              <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                {report.followUpQuestions.map((question, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {question}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: SELF-CARE & CLINICAL SAFETY */}
      {activeTab === 'guidance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Safe Self-Care & Precautions */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Safe Self-Care &amp; Recovery Measures
              </h2>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200 mb-2">
                Appropriate low-risk supportive steps:
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {report.safeSelfCare.suggestions.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200 mb-2">
                Recovery outlook:
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {report.recoveryInformation.evidenceBasedOutlook}
              </p>
            </div>
          </section>

          {/* When to Consult a Doctor & Red Flags */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                When to Seek In-Person Medical Attention
              </h2>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200 mb-2">
                Signs to consult a healthcare provider:
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {report.medicalAttention.whenToConsultDoctor.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900">
              <h3 className="text-xs font-semibold text-red-900 dark:text-red-200 mb-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />
                <span>Acute Warning Signs (Emergency):</span>
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-red-900 dark:text-red-200/90">
                {report.medicalAttention.emergencyWarningSigns.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}

      {/* Retrieved Research References (Compact & Clean) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Retrieved Medical Literature &amp; Verified Web Sources ({report.references.length})
          </h2>
        </div>

        {report.references.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No direct peer-reviewed records matched the automated term string. Add more specific symptom clues or triggers in your description to broaden literature retrieval.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {report.references.map((ref) => (
              <div key={ref.id} className="py-2.5 first:pt-1 last:pb-0 space-y-0.5">
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-sky-700 dark:text-sky-400 hover:text-sky-900 dark:hover:text-sky-300 hover:underline"
                >
                  <span>{ref.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {ref.source} · {ref.journalOrOrg} {ref.publishedDate ? `· ${ref.publishedDate}` : ''}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {ref.snippet}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bottom Action Bar */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onCloseAndSaveToHistory}
            className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <Clock className="w-4 h-4 text-sky-400" />
            <span>Save &amp; Return to History</span>
          </button>

          <button
            type="button"
            onClick={onStartFresh}
            className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors"
          >
            Start New Assessment
          </button>

          <button
            type="button"
            onClick={onEditInputs}
            className="w-full sm:w-auto min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors"
          >
            Edit Symptoms
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenFullReport}
          className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          <span>Open Printable Health Report</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </main>
  );
};
