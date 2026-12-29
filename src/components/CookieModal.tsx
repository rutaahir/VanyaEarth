import { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import type { CookiePreferences } from '../shared/types';

export const COOKIE_CONSENT_KEY = 'vanya_cookie_consent';

export function loadCookiePreferences(): CookiePreferences {
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (raw) {
      return JSON.parse(raw) as CookiePreferences;
    }
  } catch {
    // ignore storage errors
  }
  return {
    necessary: true,
    preferences: false,
    analytics: false,
    marketing: false,
    updatedAt: '',
  };
}

interface CookieModalProps {
  open: boolean;
  onClose: () => void;
  onSaved?: (prefs: CookiePreferences) => void;
}

export function CookieModal({ open, onClose, onSaved }: CookieModalProps) {
  const initial = loadCookiePreferences();
  const [preferences, setPreferences] = useState(initial.preferences);
  const [analytics, setAnalytics] = useState(initial.analytics);
  const [marketing, setMarketing] = useState(initial.marketing);

  if (!open) return null;

  const persist = (next: Omit<CookiePreferences, 'necessary' | 'updatedAt'>) => {
    const record: CookiePreferences = {
      necessary: true,
      ...next,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(record));
    } catch {
      // ignore storage errors
    }
    onSaved?.(record);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-plum-night/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-lilac-border bg-white p-6 shadow-2xl md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-violet-royal uppercase">
              <ShieldCheck className="h-4 w-4" /> UK PECR & GDPR
            </p>
            <h2 id="cookie-modal-title" className="mt-1 font-display text-2xl font-medium text-plum-deep">
              Cookie Preference Centre
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cookie preferences"
            className="cursor-pointer rounded-full p-2 text-ink-muted hover:bg-mist hover:text-plum-deep"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
          Manage your consent preferences for Vanya Earth. Strictly necessary cookies remain active
          for bag persistence and secure checkout.
        </p>

        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-lilac-border bg-porcelain p-3.5">
            <div>
              <p className="text-sm font-semibold text-plum-deep">
                Category A: Strictly Necessary
              </p>
              <p className="text-xs text-ink-muted">
                Session, shopping bag, and consent storage (Always Active)
              </p>
            </div>
            <span className="rounded-full bg-mist px-2.5 py-1 text-[11px] font-semibold text-violet-royal">
              Always On
            </span>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-lilac-border p-3.5">
            <div>
              <p className="text-sm font-semibold text-plum-deep">Category B: Preferences</p>
              <p className="text-xs text-ink-muted">Remembers GBP currency & UI preferences</p>
            </div>
            <input
              type="checkbox"
              checked={preferences}
              onChange={(e) => setPreferences(e.target.checked)}
              className="h-4 w-4 accent-violet-royal"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-lilac-border p-3.5">
            <div>
              <p className="text-sm font-semibold text-plum-deep">Category C: Analytics</p>
              <p className="text-xs text-ink-muted">Anonymous traffic & site speed telemetry</p>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="h-4 w-4 accent-violet-royal"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-lilac-border p-3.5">
            <div>
              <p className="text-sm font-semibold text-plum-deep">Category D: Marketing</p>
              <p className="text-xs text-ink-muted">Optional promotional & social measurement</p>
            </div>
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="h-4 w-4 accent-violet-royal"
            />
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => persist({ preferences: false, analytics: false, marketing: false })}
            className="cursor-pointer rounded-full border border-lilac-border px-4 py-2 text-xs font-medium text-ink-secondary hover:text-plum-deep"
          >
            Reject Optional
          </button>
          <button
            type="button"
            onClick={() => persist({ preferences, analytics, marketing })}
            className="cursor-pointer rounded-full border border-violet-royal px-4 py-2 text-xs font-medium text-violet-royal hover:bg-mist"
          >
            Save Preferences
          </button>
          <button
            type="button"
            onClick={() => persist({ preferences: true, analytics: true, marketing: true })}
            className="cursor-pointer rounded-full bg-violet-royal px-5 py-2 text-xs font-medium text-white hover:bg-violet-hover"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
