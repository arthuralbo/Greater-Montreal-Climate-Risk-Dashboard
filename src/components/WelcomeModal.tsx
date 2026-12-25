import { useEffect } from 'react';
import { BarChart3, BookOpen, Compass, Flame, Map, X } from 'lucide-react';
import type { Translations } from '../i18n/translations';

export const WELCOME_STORAGE_KEY = 'hasSeenWelcome_cma462';

let memoryHasSeenWelcome = false;

export function hasSeenWelcomeModal(): boolean {
  if (memoryHasSeenWelcome) return true;
  try {
    return localStorage.getItem(WELCOME_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markWelcomeModalSeen(): void {
  memoryHasSeenWelcome = true;
  try {
    localStorage.setItem(WELCOME_STORAGE_KEY, 'true');
  } catch {
    // ignore storage errors
  }
}

interface WelcomeModalProps {
  open: boolean;
  onDismiss: () => void;
  onExploreMap?: () => void;
  onOpenMethodology: () => void;
  onClearHover?: () => void;
  t: Translations;
}

export function WelcomeModal({
  open,
  onDismiss,
  onExploreMap,
  onOpenMethodology,
  onClearHover,
  t,
}: WelcomeModalProps) {
  useEffect(() => {
    if (!open) return;

    onClearHover?.();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onDismiss, onClearHover]);

  if (!open) return null;

  const w = t.welcome;

  const rows = [
    {
      key: 'why',
      label: w.whyLabel,
      body: w.whyBody,
      icon: Flame,
      iconClasses:
        'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
    },
    {
      key: 'what',
      label: w.whatLabel,
      body: w.whatBody,
      icon: BarChart3,
      iconClasses:
        'bg-teal-500/12 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300',
    },
    {
      key: 'how',
      label: w.howLabel,
      body: w.howBody,
      icon: Compass,
      iconClasses:
        'bg-sky-500/12 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300',
    },
  ];

  const handlePrimaryClick = () => {
    if (onExploreMap) {
      onExploreMap();
    } else {
      onDismiss();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      onPointerEnter={onClearHover}
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/35 backdrop-blur-[2px] transition-opacity duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerEnter={onClearHover}
        className="relative w-full max-w-lg backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-white/40 dark:border-slate-700/60 shadow-2xl rounded-2xl p-6 sm:p-7 text-slate-900 dark:text-slate-100"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.close}
          className="absolute top-4 right-4 h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="pr-8">
          <p className="text-xs font-medium text-teal-700 dark:text-teal-300 tracking-wide tabular-nums">
            {w.subtitleBadge}
          </p>
          <h2
            id="welcome-modal-title"
            className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-slate-950 dark:text-white leading-snug"
            style={{ textWrap: 'balance' }}
          >
            {w.title}
          </h2>
        </div>

        {/* 3 Compact Icon-Backed Rows: Why, What, How */}
        <div className="mt-5 divide-y divide-slate-200/70 dark:divide-slate-700/60 border-y border-slate-200/70 dark:border-slate-700/60">
          {rows.map((row) => {
            const Icon = row.icon;
            return (
              <div key={row.key} className="py-3.5 flex items-start gap-3.5">
                <div
                  className={`mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${row.iconClasses}`}
                  aria-hidden="true"
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                    {row.label}
                  </h3>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {row.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onOpenMethodology}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-slate-300/80 dark:border-slate-600/80 bg-white/60 dark:bg-slate-800/60 text-slate-800 dark:text-slate-100 hover:bg-white/90 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>{w.secondaryCta}</span>
          </button>
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 shadow-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-900"
          >
            <Map className="w-4 h-4 shrink-0" />
            <span>{w.primaryCta}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
