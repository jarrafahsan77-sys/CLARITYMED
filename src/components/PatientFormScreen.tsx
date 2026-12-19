import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BODY_REGION_META,
  ONSET_OPTIONS,
  SEVERITY_OPTIONS,
  SYMPTOM_CATALOG,
} from '../data/medicalCatalog';
import {
  AnatomicalOrgan,
  BiologicalSex,
  OrganPresenceStatus,
  PatientAssessmentInput,
  SymptomOnset,
  SymptomSeverity,
} from '../types/health';
import { evaluateEmergencySigns } from '../utils/emergencyScreening';
import { searchSymptomsFuzzy } from '../utils/fuzzySymptomSearch';

const BIOLOGICAL_SEX_OPTIONS: Array<{ value: BiologicalSex; label: string }> = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const OPTIONAL_ORGANS: Array<{ key: AnatomicalOrgan; label: string }> = [
  { key: 'uterus', label: 'Uterus' },
  { key: 'ovaries', label: 'Ovaries' },
  { key: 'cervix', label: 'Cervix' },
  { key: 'vagina', label: 'Vagina' },
  { key: 'penis', label: 'Penis' },
  { key: 'testicles', label: 'Testicles' },
  { key: 'prostate', label: 'Prostate' },
];

const ORGAN_STATUS_OPTIONS: Array<{ value: OrganPresenceStatus; label: string }> = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'not_sure', label: 'Not sure' },
];

interface PatientFormScreenProps {
  input: PatientAssessmentInput;
  validationErrors: string[];
  researchError: string | null;
  onChange: (updated: PatientAssessmentInput) => void;
  onBackToBody: () => void;
  onSubmit: () => void;
}

export const PatientFormScreen: React.FC<PatientFormScreenProps> = ({
  input,
  validationErrors,
  researchError,
  onChange,
  onBackToBody,
  onSubmit,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllRegions, setShowAllRegions] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(
    input.selectedSymptoms.length === 0
  );
  const [isAnatomyOpen, setIsAnatomyOpen] = useState(
    Object.values(input.anatomyStatus || {}).some(Boolean) ||
      Boolean(
        input.reproductiveHistory?.hasMenstrualPeriods ||
          input.reproductiveHistory?.lastPeriodText ||
          input.reproductiveHistory?.pregnancyPossible ||
          input.reproductiveHistory?.reproductiveOrGenderAffirmingSurgery ||
          input.anatomicalNotes
      )
  );

  const regionMeta = BODY_REGION_META[input.region];

  const liveEmergency = useMemo(
    () =>
      evaluateEmergencySigns({
        selectedSymptoms: input.selectedSymptoms,
        freeTextDescription: input.freeTextDescription,
        severity: input.severity,
        subLocationId: input.subLocationId,
      }),
    [
      input.selectedSymptoms,
      input.freeTextDescription,
      input.severity,
      input.subLocationId,
    ]
  );

  const searchResult = useMemo(
    () =>
      searchSymptomsFuzzy(SYMPTOM_CATALOG, searchQuery, {
        region: input.region,
        showAllRegions,
        subLocationId: input.subLocationId,
      }),
    [searchQuery, showAllRegions, input.region, input.subLocationId]
  );

  const filteredSymptoms = searchResult.matches;

  const toggleSymptom = (label: string) => {
    const exists = input.selectedSymptoms.includes(label);
    const nextSymptoms = exists
      ? input.selectedSymptoms.filter((s) => s !== label)
      : [...input.selectedSymptoms, label];

    onChange({ ...input, selectedSymptoms: nextSymptoms });
  };

  const handleField = <K extends keyof PatientAssessmentInput>(
    key: K,
    value: PatientAssessmentInput[K]
  ) => {
    onChange({ ...input, [key]: value });
  };

  const toggleOrganStatus = (organ: AnatomicalOrgan, status: OrganPresenceStatus) => {
    const current = input.anatomyStatus?.[organ];
    const nextMap = { ...(input.anatomyStatus || {}) };
    if (current === status) {
      delete nextMap[organ];
    } else {
      nextMap[organ] = status;
    }
    onChange({ ...input, anatomyStatus: nextMap });
  };

  const updateReproductiveField = <K extends keyof NonNullable<PatientAssessmentInput['reproductiveHistory']>>(
    key: K,
    value: NonNullable<PatientAssessmentInput['reproductiveHistory']>[K]
  ) => {
    const nextRepro = { ...(input.reproductiveHistory || {}), [key]: value };
    onChange({ ...input, reproductiveHistory: nextRepro });
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-14">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <button
            type="button"
            onClick={onBackToBody}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-300 mb-2 min-h-[36px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Change body region ({regionMeta.label} · {input.subLocationLabel})</span>
          </button>
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            Step 2 of 2 · Patient Context &amp; Symptoms
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">
            Describe your symptoms and context
          </h1>
        </div>
      </div>

      {/* Non-blocking Urgent Warning Banner if red-flag text/severity detected */}
      {liveEmergency.isEmergency && (
        <div
          role="alert"
          className="mb-6 bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 rounded-2xl p-5 flex items-start gap-3"
        >
          <AlertTriangle className="w-6 h-6 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display font-bold text-base text-red-900 dark:text-red-200">
              Acute Warning Indicators Detected (Non-Blocking Notice)
            </h2>
            <p className="text-sm text-red-800 dark:text-red-200/90 mt-1 leading-relaxed">
              {liveEmergency.explanation} You can still submit below to receive the complete differential breakdown comparing acute emergencies against specialized mimics.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-6"
        noValidate
      >
        {/* Section 1: Selected Location Summary & Vitals/Metrics */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Patient Measurements &amp; Selected Location
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Location: {regionMeta.label} — {input.subLocationLabel} ({input.bodyView} view)
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="patient-age"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Age (years)
              </label>
              <input
                id="patient-age"
                type="number"
                inputMode="numeric"
                min={1}
                max={120}
                placeholder="e.g. 34"
                value={input.age}
                onChange={(e) => handleField('age', e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              />
            </div>

            <div>
              <label
                htmlFor="patient-weight"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Weight (kg)
              </label>
              <input
                id="patient-weight"
                type="number"
                inputMode="decimal"
                min={10}
                max={350}
                step="0.5"
                placeholder="e.g. 68"
                value={input.weightKg}
                onChange={(e) => handleField('weightKg', e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              />
            </div>

            <div>
              <label
                htmlFor="patient-height"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Height (cm)
              </label>
              <input
                id="patient-height"
                type="number"
                inputMode="numeric"
                min={50}
                max={250}
                placeholder="e.g. 170"
                value={input.heightCm}
                onChange={(e) => handleField('heightCm', e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              />
            </div>

            <div>
              <label
                htmlFor="patient-sleep"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Sleep (hrs/night)
              </label>
              <input
                id="patient-sleep"
                type="number"
                inputMode="decimal"
                min={0}
                max={24}
                step="0.5"
                placeholder="e.g. 7"
                value={input.sleepHours}
                onChange={(e) => handleField('sleepHours', e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              />
            </div>
          </div>

          {/* Biological Sex Selection (Required) */}
          <div className="pt-5 mt-5 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Biological Sex <span className="text-red-600 dark:text-red-400">*</span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Used strictly as clinical context; anatomy is never assumed from this alone.
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="group" aria-label="Biological sex">
              {BIOLOGICAL_SEX_OPTIONS.map((opt) => {
                const active = input.biologicalSex === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleField('biologicalSex', opt.value)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-600 dark:border-sky-500 text-sky-950 dark:text-white font-semibold'
                        : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Anatomy & Reproductive History Panel */}
          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsAnatomyOpen((prev) => !prev)}
              aria-expanded={isAnatomyOpen}
              className="w-full flex items-center justify-between gap-2 text-left py-1.5 text-xs sm:text-sm font-semibold text-teal-800 dark:text-teal-300 hover:text-teal-950 dark:hover:text-teal-200"
            >
              <div>
                <span>Optional Anatomy &amp; Reproductive History</span>
                <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                  Share organ status or menstrual/pregnancy history when relevant so the AI never guesses your anatomy.
                </span>
              </div>
              {isAnatomyOpen ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>

            {isAnatomyOpen && (
              <div className="mt-4 space-y-5 bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
                {/* Per-organ selector */}
                <div className="space-y-2.5">
                  <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Relevant Organs (optional — click again to clear)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {OPTIONAL_ORGANS.map((organ) => {
                      const currentStatus = input.anatomyStatus?.[organ.key];
                      return (
                        <div
                          key={organ.key}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        >
                          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                            {organ.label}
                          </span>
                          <div className="flex gap-1">
                            {ORGAN_STATUS_OPTIONS.map((st) => {
                              const active = currentStatus === st.value;
                              return (
                                <button
                                  key={st.value}
                                  type="button"
                                  onClick={() => toggleOrganStatus(organ.key, st.value)}
                                  aria-pressed={active}
                                  className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                                    active
                                      ? 'bg-teal-600 border-teal-600 text-white'
                                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                                  }`}
                                >
                                  {st.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Reproductive History Questions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-700">
                  <div>
                    <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Do you currently have menstrual periods?
                    </span>
                    <div className="flex gap-1.5">
                      {(['yes', 'no', 'not_sure'] as const).map((val) => {
                        const active = input.reproductiveHistory?.hasMenstrualPeriods === val;
                        const label = val === 'yes' ? 'Yes' : val === 'no' ? 'No' : 'Not sure';
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() =>
                              updateReproductiveField(
                                'hasMenstrualPeriods',
                                active ? '' : val
                              )
                            }
                            aria-pressed={active}
                            className={`flex-1 min-h-[38px] px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                              active
                                ? 'bg-sky-600 border-sky-600 text-white'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="last-period-text"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      When was your last period? (optional)
                    </label>
                    <input
                      id="last-period-text"
                      type="text"
                      placeholder="e.g. 2 weeks ago, missed by 10 days, N/A..."
                      value={input.reproductiveHistory?.lastPeriodText || ''}
                      onChange={(e) =>
                        updateReproductiveField('lastPeriodText', e.target.value)
                      }
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-600"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Is pregnancy possible? (when relevant)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(['yes', 'no', 'not_sure', 'not_applicable'] as const).map((val) => {
                        const active = input.reproductiveHistory?.pregnancyPossible === val;
                        const label =
                          val === 'yes'
                            ? 'Yes'
                            : val === 'no'
                              ? 'No'
                              : val === 'not_sure'
                                ? 'Not sure'
                                : 'N/A';
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() =>
                              updateReproductiveField(
                                'pregnancyPossible',
                                active ? '' : val
                              )
                            }
                            aria-pressed={active}
                            className={`flex-1 min-h-[38px] px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                              active
                                ? 'bg-sky-600 border-sky-600 text-white'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="repro-surgery"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Reproductive or gender-affirming surgery / hormones (optional)
                    </label>
                    <input
                      id="repro-surgery"
                      type="text"
                      placeholder="e.g. Hysterectomy, oophorectomy, testosterone/estrogen therapy..."
                      value={input.reproductiveHistory?.reproductiveOrGenderAffirmingSurgery || ''}
                      onChange={(e) =>
                        updateReproductiveField(
                          'reproductiveOrGenderAffirmingSurgery',
                          e.target.value
                        )
                      }
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-600"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 2: Searchable Symptom Selector & Free-Text Description */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Symptoms Experienced
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Select all symptoms that genuinely apply (you can select 6–7 or
                more if applicable, or just 1–2—never invent symptoms).
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400 whitespace-nowrap">
              {input.selectedSymptoms.length} selected
            </span>
          </div>

          {/* Selected Symptoms Summary List (Always visible when symptoms are selected) */}
          {input.selectedSymptoms.length > 0 && (
            <div className="bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-sky-950 dark:text-sky-200">
                  Selected symptoms ({input.selectedSymptoms.length}):
                </span>
                <span className="text-[11px] text-emerald-800 dark:text-emerald-300 font-medium inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Included in clinical analysis</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {input.selectedSymptoms.map((symLabel) => (
                  <button
                    key={symLabel}
                    type="button"
                    onClick={() => toggleSymptom(symLabel)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-950 dark:text-sky-100 bg-white dark:bg-slate-800 border border-sky-300 dark:border-sky-700 hover:border-red-300 dark:hover:border-red-700 hover:text-red-700 dark:hover:text-red-300 rounded-lg px-2.5 py-1.5 min-h-[34px] text-left transition-colors shadow-2xs"
                    title={`Click to remove ${symLabel}`}
                  >
                    <span>{symLabel}</span>
                    <X className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Collapsed Bar: When catalog is hidden */}
          {!isCatalogOpen && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl">
              <button
                type="button"
                onClick={() => setIsCatalogOpen(true)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-900 dark:text-sky-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors self-start shadow-2xs"
              >
                <Plus className="w-4 h-4 text-sky-700 dark:text-sky-400" />
                <span>
                  {input.selectedSymptoms.length > 0
                    ? `Add / Change Symptoms (${filteredSymptoms.length} catalog options)`
                    : `Browse & Select Symptoms for ${regionMeta.label}`}
                </span>
                <ChevronDown className="w-4 h-4 text-sky-600 dark:text-sky-400 ml-1" />
              </button>

              <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {input.selectedSymptoms.length > 0
                    ? `Only your ${input.selectedSymptoms.length} checked symptom(s) will be analyzed. Unselected catalog items are excluded.`
                    : 'Check any symptoms that apply, or type your own description below.'}
                </span>
              </div>
            </div>
          )}

          {/* Expanded Catalog: Only appears when clicked */}
          {isCatalogOpen && (
            <div className="space-y-3 pt-1 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    Symptom Catalog Checklist
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                    Check all symptoms that match your condition, then tap Done.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCatalogOpen(false)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs transition-colors shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Done</span>
                </button>
              </div>

              {/* Search Bar + Region Filter Toggle */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    aria-label="Search symptoms"
                    placeholder="Type a symptom — typos and everyday words are okay (e.g., hedache, tummy, nausia)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (searchResult.suggestions.length > 0 && searchResult.suggestionKind !== 'recommended') {
                          setSearchQuery(searchResult.suggestions[0]);
                        }
                      }
                    }}
                    className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear symptom search"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllRegions((prev) => !prev)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  {showAllRegions
                    ? `Filter to ${regionMeta.label}`
                    : 'Show All Body Symptoms'}
                </button>
              </div>

              {/* Live Search Recommendations / Typo Corrections */}
              {searchResult.suggestions.length > 0 && (
                <div
                  aria-live="polite"
                  className="flex flex-wrap items-center gap-1.5 text-xs"
                >
                  <span className="text-slate-500 dark:text-slate-400 font-medium mr-0.5">
                    {searchResult.suggestionKind === 'did_you_mean'
                      ? 'Did you mean:'
                      : searchResult.suggestionKind === 'autocomplete'
                        ? 'Suggestions:'
                        : 'Try:'}
                  </span>
                  {searchResult.suggestions.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearchQuery(term)}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors min-h-[30px] ${
                        searchResult.suggestionKind === 'did_you_mean'
                          ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400 hover:text-sky-700 dark:hover:text-sky-300'
                      }`}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              )}

              {searchResult.didFuzzyFallback && (
                <p className="text-xs text-teal-800 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/35 border border-teal-200 dark:border-teal-800/70 rounded-lg px-3 py-2">
                  Showing closest matching symptoms for{' '}
                  <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong> — tap any
                  suggestion above to refine.
                </p>
              )}

              {/* Scrollable Symptom Checklist */}
              <div
                role="group"
                aria-label="Symptom checklist"
                className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                {filteredSymptoms.length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 dark:text-slate-400 text-center space-y-2">
                    <p>
                      No close matches for &ldquo;{searchQuery.trim()}&rdquo;.
                      Try a simpler word, pick a suggestion above, or describe
                      your symptom in the notes box below.
                    </p>
                  </div>
                ) : (
                  filteredSymptoms.map(({ symptom: sym, matchType, matchedTerm }) => {
                    const isSelected = input.selectedSymptoms.includes(sym.label);
                    return (
                      <button
                        key={sym.id}
                        type="button"
                        onClick={() => toggleSymptom(sym.label)}
                        aria-pressed={isSelected}
                        className={`w-full min-h-[48px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                          isSelected
                            ? 'bg-sky-50 dark:bg-sky-950/50 text-slate-900 dark:text-white'
                            : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="text-sm font-medium block leading-snug">
                            {sym.label}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                            {sym.category}
                            {sym.isRedFlag ? ' · Immediate screening check' : ''}
                            {searchQuery.trim() && matchedTerm && matchType !== 'exact'
                              ? matchType === 'alias'
                                ? ` · Matches "${matchedTerm}"`
                                : ` · Close match: "${matchedTerm}"`
                              : ''}
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-sky-600 border-sky-600 text-white'
                              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Free-text description — Deep AI Word-by-Word Context */}
          <div className="bg-sky-50/50 dark:bg-sky-950/25 border border-sky-200/80 dark:border-sky-800/70 rounded-xl p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="symptom-notes"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                Additional symptom description (in your own words)
              </label>
              <span className="text-[11px] font-medium text-sky-800 dark:text-sky-300">
                Every detail &amp; word analyzed deeply
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Write in <strong>any language or mixed wording</strong> (for example, &ldquo;amr bhoi/chinta hochilo&rdquo;, &ldquo;sin fiebre&rdquo;, &ldquo;mujhe sar dard hai&rdquo;, or native script). Share what the discomfort feels like, triggers (foods, stress, posture, exercise, swimming), what relieves it, timing, and what you are <strong>not</strong> experiencing (e.g., &ldquo;no fever&rdquo;). Every detail here is combined with your age, sleep, BMI, timeline, medications, family history, and allergies.
            </p>
            <textarea
              id="symptom-notes"
              rows={4}
              placeholder="Example: Lower belly cramps after eating dairy or stressful days, no fever — or in any language / mixed script (e.g., 'amr anxious feel hochilo, jwor nai, buke chap lagche')..."
              value={input.freeTextDescription}
              onChange={(e) =>
                handleField('freeTextDescription', e.target.value)
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
            />
          </div>
        </section>

        {/* Section 3: Severity, Onset, Medical History & Allergies */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Timeline, Severity &amp; Background
          </h2>

          {/* Severity */}
          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Symptom severity
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {SEVERITY_OPTIONS.map((opt) => {
                const active = input.severity === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      handleField('severity', opt.value as SymptomSeverity)
                    }
                    aria-pressed={active}
                    className={`min-h-[56px] p-3 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-600 dark:border-sky-500 text-slate-900 dark:text-white'
                        : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-sm font-semibold block">
                      {opt.label}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      {opt.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* When symptoms started & frequency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="symptom-onset"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                When symptoms started
              </label>
              <select
                id="symptom-onset"
                value={input.onset}
                onChange={(e) =>
                  handleField('onset', e.target.value as SymptomOnset)
                }
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              >
                {ONSET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="symptom-frequency"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Symptom frequency &amp; pattern (optional)
              </label>
              <input
                id="symptom-frequency"
                type="text"
                placeholder="e.g. Constant, intermittent, after urinating, monthly with periods..."
                value={input.symptomFrequency || ''}
                onChange={(e) => handleField('symptomFrequency', e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              />
            </div>
          </div>

          {/* Relevant Medical History, Conditions, Medications & Family History */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="medical-history"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Relevant medical history (optional)
              </label>
              <textarea
                id="medical-history"
                rows={2}
                placeholder="Recent illness, injury, surgery, or similar past episodes..."
                value={input.medicalHistory}
                onChange={(e) => handleField('medicalHistory', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              />
            </div>

            <div>
              <label
                htmlFor="conditions-allergies"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Existing conditions &amp; allergies (optional)
              </label>
              <textarea
                id="conditions-allergies"
                rows={2}
                placeholder="e.g. Asthma, hypertension, PCOS, seasonal allergies, medication allergies..."
                value={input.conditionsAndAllergies}
                onChange={(e) =>
                  handleField('conditionsAndAllergies', e.target.value)
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              />
            </div>

            <div>
              <label
                htmlFor="current-medications"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Current medications &amp; supplements (optional)
              </label>
              <input
                id="current-medications"
                type="text"
                placeholder="e.g. Ibuprofen, birth control pills, antibiotics, hormones..."
                value={input.medications || ''}
                onChange={(e) => handleField('medications', e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              />
            </div>

            <div>
              <label
                htmlFor="family-history"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Family medical history (optional)
              </label>
              <input
                id="family-history"
                type="text"
                placeholder="e.g. Endometriosis, blood clots, autoimmune disease, colon cancer..."
                value={input.familyHistory || ''}
                onChange={(e) => handleField('familyHistory', e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              />
            </div>
          </div>
        </section>

        {/* Section 4: Explicit Consent & Privacy */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-start gap-3">
            <input
              id="storage-consent"
              type="checkbox"
              checked={input.storageConsent}
              onChange={(e) => handleField('storageConsent', e.target.checked)}
              className="mt-1 w-5 h-5 rounded border-slate-300 dark:border-slate-600 text-sky-600 focus:ring-sky-500 shrink-0"
            />
            <label
              htmlFor="storage-consent"
              className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed cursor-pointer"
            >
              <strong className="text-slate-900 dark:text-white">
                Auto-save my Personal Health Report to my account history:
              </strong>{' '}
              Recommended so your assessment and results stay saved if you leave or reload this page (you can delete any report anytime). Without this checked, your report stays in active session memory unless you click &ldquo;Save &amp; View History&rdquo;. Your name and email are never sent to external research searches.
            </label>
          </div>
        </section>

        {/* Validation & API Errors */}
        {validationErrors.length > 0 && (
          <div
            role="alert"
            className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-4 text-xs sm:text-sm text-red-900 dark:text-red-200 space-y-1"
          >
            <strong className="block font-semibold">
              Please check the following before continuing:
            </strong>
            <ul className="list-disc pl-5 space-y-0.5">
              {validationErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {researchError && !researchError.toLowerCase().includes('starting up') && !researchError.toLowerCase().includes('connecting') && (
          <div
            role="alert"
            className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-xs sm:text-sm text-amber-950 dark:text-amber-200"
          >
            <strong className="font-semibold">Research Engine Notice: </strong>
            {researchError}
          </div>
        )}

        {/* Submit CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Urgent warning checks appear alongside your full multi-source differential analysis and never cancel diagnostic results.
          </p>
          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Screen &amp; Research Conditions</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </main>
  );
};
