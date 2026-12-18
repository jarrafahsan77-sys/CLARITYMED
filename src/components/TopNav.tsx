import React from 'react';
import {
  Activity,
  Clock,
  FileText,
  LogOut,
  MapPin,
  Moon,
  Sun,
} from 'lucide-react';
import { AuthSession } from '../types/health';

export type AppScreen =
  | 'welcome'
  | 'body'
  | 'patient'
  | 'loading'
  | 'results'
  | 'report'
  | 'history';

interface TopNavProps {
  currentScreen: AppScreen;
  session: AuthSession | null;
  hasResults: boolean;
  savedCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  onStartNew: () => void;
  onSignOut: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentScreen,
  session,
  hasResults,
  savedCount,
  theme,
  onToggleTheme,
  onNavigate,
  onStartNew,
  onSignOut,
}) => {
  if (!session || currentScreen === 'welcome') {
    return null;
  }

  return (
    <>
      <header className="no-print sticky top-0 z-30 h-13 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('body')}
            className="flex items-center gap-2 text-slate-900 dark:text-white font-display font-bold text-lg tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 rounded-md px-1 -ml-1 min-h-[44px]"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="28" height="28" rx="8" fill="#0284C7" />
              <path
                d="M14 7.5V20.5M7.5 14H20.5"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
            <span>ClarityMed</span>
          </button>

          {/* Zone 2: Concise single-line navigation links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-400"
          >
            <button
              type="button"
              onClick={() => onNavigate('body')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                currentScreen === 'body'
                  ? 'border-sky-600 dark:border-sky-400 text-slate-900 dark:text-white'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Body Area
            </button>
            <button
              type="button"
              onClick={() => onNavigate('patient')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                currentScreen === 'patient'
                  ? 'border-sky-600 dark:border-sky-400 text-slate-900 dark:text-white'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Symptoms
            </button>
            <button
              type="button"
              onClick={() => hasResults && onNavigate('results')}
              disabled={!hasResults}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                currentScreen === 'results'
                  ? 'border-sky-600 dark:border-sky-400 text-slate-900 dark:text-white'
                  : hasResults
                    ? 'border-transparent hover:text-slate-900 dark:hover:text-white'
                    : 'border-transparent text-slate-300 dark:text-slate-600 cursor-not-allowed'
              }`}
            >
              Results
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                currentScreen === 'report'
                  ? 'border-sky-600 dark:border-sky-400 text-slate-900 dark:text-white'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Report
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                currentScreen === 'history'
                  ? 'border-sky-600 dark:border-sky-400 text-slate-900 dark:text-white'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              History{savedCount > 0 ? ` (${savedCount})` : ''}
            </button>
          </nav>

          {/* Zone 3: Theme Environment Preference + Primary Action + Account Exit */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Switch to light background environment'
                  : 'Switch to dark background environment'
              }
              title={theme === 'dark' ? 'Light Environment' : 'Dark Environment'}
              className="px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors min-h-[38px] inline-flex items-center gap-1.5"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden lg:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-700" />
                  <span className="hidden lg:inline">Dark</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onStartNew}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              New Check
            </button>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center transition-colors"
      >
        <button
          type="button"
          onClick={() => onNavigate('body')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium transition-colors ${
            currentScreen === 'body'
              ? 'text-sky-700 dark:text-sky-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <MapPin className="w-5 h-5 mb-0.5" />
          <span className="whitespace-nowrap">Body</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('patient')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium transition-colors ${
            currentScreen === 'patient'
              ? 'text-sky-700 dark:text-sky-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Activity className="w-5 h-5 mb-0.5" />
          <span className="whitespace-nowrap">Symptoms</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('history')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium transition-colors ${
            currentScreen === 'history'
              ? 'text-sky-700 dark:text-sky-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Clock className="w-5 h-5 mb-0.5" />
          <span className="whitespace-nowrap">History</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(hasResults ? 'results' : 'report')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium transition-colors ${
            currentScreen === 'results' || currentScreen === 'report'
              ? 'text-sky-700 dark:text-sky-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <FileText className="w-5 h-5 mb-0.5" />
          <span className="whitespace-nowrap">Report</span>
        </button>
      </nav>
    </>
  );
};
