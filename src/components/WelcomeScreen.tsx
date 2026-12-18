import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Lock, Moon, ShieldAlert, Sun } from 'lucide-react';
import { BackendCapabilities } from '../types/health';
import { signInWithGoogleOAuth } from '../lib/supabase';
import {
  getFirebaseAuthorizedDomainsUrl,
  isFirebaseConfigured,
  signInWithFirebaseGoogle,
} from '../lib/firebase';

interface WelcomeScreenProps {
  capabilities: BackendCapabilities;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onStartGuestSession: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  capabilities,
  theme,
  onToggleTheme,
  onStartGuestSession,
}) => {
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [unauthorizedHost, setUnauthorizedHost] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const firebaseReady =
    isFirebaseConfigured() || Boolean(capabilities.firebaseConfigured);

  // Optional Google One-Tap initialization when a valid Google OAuth client ID is configured
  useEffect(() => {
    const clientId =
      capabilities.googleClientId ||
      (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined);
    if (
      !clientId ||
      !clientId.trim().endsWith('.apps.googleusercontent.com') ||
      (!capabilities.supabaseConfigured && !firebaseReady)
    ) {
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const win = window as unknown as {
        google?: {
          accounts?: {
            id?: {
              initialize: (cfg: Record<string, unknown>) => void;
              prompt: () => void;
            };
          };
        };
      };
      if (win.google?.accounts?.id) {
        win.google.accounts.id.initialize({
          client_id: clientId,
          auto_select: true,
          callback: async () => {
            if (firebaseReady) {
              await signInWithFirebaseGoogle();
            } else {
              await signInWithGoogleOAuth();
            }
          },
        });
        win.google.accounts.id.prompt();
      }
    };
    document.head.appendChild(script);
    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [capabilities.supabaseConfigured, capabilities.googleClientId, firebaseReady]);

  const handleGoogleLogin = async () => {
    setOauthError(null);
    setUnauthorizedHost(null);
    setIsRedirecting(true);

    if (firebaseReady) {
      const result = await signInWithFirebaseGoogle();
      setIsRedirecting(false);
      if (!result.ok) {
        setOauthError(result.error || 'Unable to sign in with Google.');
        if (result.unauthorizedHost) {
          setUnauthorizedHost(result.unauthorizedHost);
        }
      }
      return;
    }

    if (!capabilities.supabaseConfigured) {
      setIsRedirecting(false);
      const originUrl =
        typeof window !== 'undefined' ? window.location.origin : '';
      setOauthError(
        `To enable Google Sign-In, add VITE_FIREBASE_API_KEY (for your Firebase project) or VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Settings > Secrets, enable Google under Authentication Providers, and allow ${originUrl || 'this app URL'} under Redirect / Authorized domains.`
      );
      return;
    }

    const result = await signInWithGoogleOAuth();
    if (!result.ok) {
      setIsRedirecting(false);
      setOauthError(
        result.error ||
          'Google OAuth is awaiting backend configuration.'
      );
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between transition-colors">
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-14 flex-1 flex flex-col justify-center">
        {/* Top Wordmark & Environment Preference Toggle */}
        <div className="flex items-center justify-between gap-3 mb-8 sm:mb-12">
          <div className="flex items-center gap-3">
            <svg
              width="36"
              height="36"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="36" height="36" rx="10" fill="#0284C7" />
              <path
                d="M18 9.5V26.5M9.5 18H26.5"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <span className="font-display font-bold text-xl text-slate-900 dark:text-white tracking-tight block leading-none">
                ClarityMed
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                Evidence-Grounded Health Information
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Switch to light background environment'
                : 'Switch to dark background environment'
            }
            className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-700" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>

        {/* Two-column balanced desktop layout, single column mobile-first */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Introduction & Trust Principles */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
              Clear health research built around your symptoms.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Locate where you feel discomfort, share relevant context, and
              review plain-language medical information cross-checked across
              Mayo Clinic, NHS, CDC, WHO, PubMed, Europe PMC, and MedlinePlus.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <ShieldAlert className="w-5 h-5 text-teal-700 dark:text-teal-400 mb-2" />
                <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                  Emergency First
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Screens for urgent warning signs immediately before any
                  research step.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <BookOpen className="w-5 h-5 text-sky-700 dark:text-sky-400 mb-2" />
                <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                  Multi-Source Verified
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Cross-checks PubMed, Europe PMC, MedlinePlus, WHO, CDC, and
                  clinical guidelines with deep reasoning.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <Lock className="w-5 h-5 text-teal-700 dark:text-teal-400 mb-2" />
                <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                  Private by Design
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  No passwords stored, consent required before saving, and
                  instant data deletion.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Authentication Card */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Sign in to begin
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
              Use secure Google sign-in via OAuth. ClarityMed never asks you to
              enter your Google password directly.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isRedirecting}
                className="w-full min-h-[48px] px-4 py-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 active:bg-slate-100 border border-slate-300 dark:border-slate-700 rounded-xl flex items-center justify-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 disabled:opacity-60"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
                  />
                  <path
                    fill="#34A853"
                    d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
                  />
                  <path
                    fill="#EA4335"
                    d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
                  />
                </svg>
                <span>
                  {isRedirecting
                    ? 'Connecting to Google...'
                    : 'Continue with Google'}
                </span>
              </button>

              {oauthError && (
                <div
                  role="status"
                  className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-2"
                >
                  <div>
                    <strong className="text-slate-900 dark:text-white">Sign-in notice: </strong>
                    {oauthError}
                  </div>
                  {unauthorizedHost && (
                    <div className="pt-1 border-t border-sky-200/70 dark:border-sky-800/70 flex flex-col gap-1">
                      <span className="font-mono text-[11px] bg-white dark:bg-slate-900 px-2 py-1 rounded border border-sky-200 dark:border-sky-800 select-all text-slate-900 dark:text-slate-100">
                        {unauthorizedHost}
                      </span>
                      <a
                        href={getFirebaseAuthorizedDomainsUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-700 dark:text-sky-300 font-semibold underline hover:text-sky-800 dark:hover:text-sky-200"
                      >
                        Open Firebase Authorized Domains Settings →
                      </a>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Begin a private health assessment immediately without signing in,
                  or sign in with Google above to keep your personal report history
                  isolated to your account:
                </p>

                <button
                  type="button"
                  onClick={onStartGuestSession}
                  className="w-full min-h-[46px] px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <span>Start Health Assessment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="mt-5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              For educational health information only. ClarityMed does not
              provide medical diagnoses or replace professional clinical care.
            </p>
          </div>
        </div>
      </div>

      <footer className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>ClarityMed Health Information Platform</span>
        <span>
          Research sources: PubMed · MedlinePlus · Europe PMC · WHO/CDC · Global Web Guidelines
        </span>
      </footer>
    </main>
  );
};
