import React, { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';

const RESEARCH_STAGES = [
  'Analyzing body region, blood/systemic markers & narrative clues',
  'Parallel search across PubMed, Europe PMC, MedlinePlus, ClinicalTrials.gov, Orphanet & Mayo Clinic',
  'Running open-minded broad & rare/internal cross-verification',
  'Sharpening differential divergence, rule-out criteria & guidance',
];

export const ResearchLoadingScreen: React.FC = () => {
  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    const t1 = window.setTimeout(() => setActiveStep(2), 1400);
    const t2 = window.setTimeout(() => setActiveStep(3), 3200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <main className="max-w-xl mx-auto px-4 sm:px-6 pt-12 pb-24">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-center">
        {/* Lightweight compositor-only SVG emblem */}
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 flex items-center justify-center animate-pulse-soft">
          <Loader2 className="w-7 h-7 text-sky-600 dark:text-sky-400 animate-spin" />
        </div>

        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Cross-verifying medical evidence worldwide
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
          Running parallel open-minded research across global guidelines, PubMed,
          Orphanet, ClinicalTrials.gov, Europe PMC, and MedlinePlus.
        </p>

        <ol className="mt-6 space-y-2.5 text-left">
          {RESEARCH_STAGES.map((stage, idx) => {
            const done = idx < activeStep;
            const current = idx === activeStep;
            return (
              <li
                key={stage}
                className={`p-3 rounded-xl border text-xs sm:text-sm flex items-center gap-3 transition-colors ${
                  done
                    ? 'bg-teal-50/70 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800 text-teal-950 dark:text-teal-200'
                    : current
                      ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800 text-slate-900 dark:text-white font-medium'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    done
                      ? 'bg-teal-600 text-white'
                      : current
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {done ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <span className="text-[11px] font-mono tabular-nums">
                      {idx + 1}
                    </span>
                  )}
                </span>
                <span>{stage}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
};
