import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Clock,
  FileDown,
  FileText,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { BODY_REGION_META } from '../data/medicalCatalog';
import { AuthSession, BodyRegion, StoredHealthReport } from '../types/health';
import {
  formatOnsetLabel,
  sanitizeCsvOrFilename,
} from '../utils/clinicalFormatting';
import { buildReportPdfBlob } from '../utils/pdfExport';

interface HistoryScreenProps {
  entries: StoredHealthReport[];
  session: AuthSession;
  onOpenReport: (entry: StoredHealthReport) => void;
  onDeleteEntry: (id: string) => Promise<void>;
  onStartNew: () => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  entries,
  session,
  onOpenReport,
  onDeleteEntry,
  onStartNew,
}) => {
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [regionFilter, setRegionFilter] = useState<'all' | BodyRegion>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const sortedEntries = useMemo(() => {
    const filtered =
      regionFilter === 'all'
        ? entries
        : entries.filter((e) => e.input.region === regionFilter);

    return [...filtered].sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
    });
  }, [entries, sortOrder, regionFilter]);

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

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    await onDeleteEntry(id);
    setDeletingId(null);
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-14 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-1">
            Chronological Assessment Log
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Assessment History
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Review saved assessments, export any report as a PDF, or remove individual records at any time.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNew}
          className="min-h-[44px] px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Assessment</span>
        </button>
      </div>

      {/* Privacy & Storage Notice */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
        <Lock className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">
            {session.mode === 'firebase_google' || session.mode === 'supabase_google'
              ? `Account history (${session.email || session.displayName}): `
              : 'Guest device session: '}
          </strong>
          {session.mode === 'firebase_google' || session.mode === 'supabase_google'
            ? 'Showing only assessments saved to this signed-in account. Reports from other accounts or guest sessions are never mixed.'
            : 'Assessments saved during this guest session are isolated to this browser and never mixed with signed-in accounts.'}
        </div>
      </section>

      {/* Filter & Chronological Sort Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter history by body region"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start"
        >
          {(
            [
              { key: 'all', label: 'All Regions' },
              { key: 'head', label: 'Head' },
              { key: 'torso', label: 'Torso' },
              { key: 'lower_body', label: 'Lower Body' },
              { key: 'whole_body', label: 'Whole Body & Blood' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRegionFilter(tab.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors min-h-[36px] whitespace-nowrap ${
                regionFilter === tab.key
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
          }
          className="min-h-[40px] px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          <ArrowDownUp className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
          <span>
            Order: {sortOrder === 'newest' ? 'Newest first' : 'Oldest first'}
          </span>
        </button>
      </div>

      {/* Chronological Assessment List */}
      {sortedEntries.length === 0 ? (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-10 text-center space-y-3">
          <Clock className="w-8 h-8 text-slate-400 dark:text-slate-500 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {entries.length === 0
              ? 'No saved assessments yet'
              : 'No assessments match this body region'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {entries.length === 0
              ? 'When you complete an assessment and save your report to history, it will appear here in chronological order.'
              : 'Try selecting All Regions above to view your full chronological history.'}
          </p>
        </section>
      ) : (
        <ol className="space-y-3">
          {sortedEntries.map((entry) => {
            const topCondition = entry.report.possibleConditions[0];
            return (
              <li
                key={entry.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span>{new Date(entry.createdAt).toLocaleString()}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{BODY_REGION_META[entry.input.region].label}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="capitalize">
                      {entry.input.severity} severity
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{formatOnsetLabel(entry.input.onset)}</span>
                  </div>

                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {entry.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                    {entry.input.selectedSymptoms.length} symptom(s) reported
                    {topCondition
                      ? ` · Primary match: ${topCondition.name}${topCondition.matchPercentage ? ` (${topCondition.matchPercentage}%)` : ''}`
                      : ''}
                    {` · ${entry.report.references.length} source(s)`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenReport(entry)}
                    className="min-h-[42px] px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Report</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSavePdf(entry)}
                    className="min-h-[42px] px-3.5 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <FileDown className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                    <span>Save PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    disabled={deletingId === entry.id}
                    aria-label={`Delete assessment ${entry.title}`}
                    className="min-h-[42px] min-w-[42px] px-2.5 py-2 bg-white dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/60 border border-slate-200 dark:border-slate-700 hover:border-red-200 dark:hover:border-red-800 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 rounded-xl text-xs inline-flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </main>
  );
};
