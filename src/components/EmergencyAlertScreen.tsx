import React from 'react';
import { AlertOctagon, ArrowLeft, PhoneCall, RotateCcw } from 'lucide-react';
import { EmergencyScreeningResult } from '../types/health';

interface EmergencyAlertScreenProps {
  result: EmergencyScreeningResult;
  onEditSymptoms: () => void;
  onStartNew: () => void;
}

export const EmergencyAlertScreen: React.FC<EmergencyAlertScreenProps> = ({
  result,
  onEditSymptoms,
  onStartNew,
}) => {
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-24 md:pb-14">
      <div
        role="alert"
        aria-live="assertive"
        className="bg-white dark:bg-slate-900 border border-red-300 dark:border-red-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400 flex items-center justify-center shrink-0">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-red-700 dark:text-red-400">
              Assessment Stopped · Immediate Safety Screening
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
              {result.headline}
            </h1>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
              {result.explanation}
            </p>
          </div>
        </div>

        {/* Triggered Signs */}
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl p-4 sm:p-5">
          <h2 className="font-display text-sm font-semibold text-red-900 dark:text-red-200 mb-2">
            Warning signs reported:
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-sm text-red-900 dark:text-red-200/90">
            {result.triggeredSigns.map((sign) => (
              <li key={sign}>{sign}</li>
            ))}
          </ul>
        </div>

        {/* Emergency Guidance */}
        <div className="space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-red-700 dark:text-red-400" />
            <span>What to do right now</span>
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {result.immediateActions.map((action) => (
              <li
                key={action}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
              >
                {action}
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
            {result.emergencyNumbersNote}
          </p>
        </div>

        {/* Recovery navigation only if entered by mistake */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3 justify-between">
          <button
            type="button"
            onClick={onEditSymptoms}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Revise Symptoms (if selected in error)</span>
          </button>

          <button
            type="button"
            onClick={onStartNew}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-sm font-medium inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Start a New Assessment</span>
          </button>
        </div>
      </div>
    </main>
  );
};
