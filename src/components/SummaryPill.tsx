import { BarChart3, ChevronDown, ChevronUp } from 'lucide-react';
import type { Language, MetricKey, SummaryStats } from '../types/climate';
import type { Translations } from '../i18n/translations';
import { ALL_RAW_METRICS, formatMetricValue } from '../utils/scoring';

interface SummaryPillProps {
  open: boolean;
  onToggle: () => void;
  summary: SummaryStats;
  lang: Language;
  t: Translations;
  scaleMax: 1 | 100;
  onPointerEnter?: () => void;
}

const PILLAR_KEYS: MetricKey[] = [
  'CLIMATE_VULNERABILITY_INDEX',
  'PILLAR1_ENV_EXPOSURE',
  'PILLAR2_SOCIO_VULNERABILITY',
];

export function SummaryPill({
  open,
  onToggle,
  summary,
  lang,
  t,
  scaleMax,
  onPointerEnter,
}: SummaryPillProps) {
  const numLocale = lang === 'fr' ? 'fr-CA' : 'en-CA';

  return (
    <div
      onPointerEnter={onPointerEnter}
      className="absolute bottom-3.5 left-3.5 z-20 max-w-[calc(100vw-28px)]"
    >
      {open && (
        <div className="mb-2 w-[332px] max-w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white/97 dark:bg-[#111827]/97 backdrop-blur-md shadow-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.summaryCmaHeader}
            </h3>
            <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              <span>
                {t.summaryValidCount}: {(summary.valid_das ?? 6356).toLocaleString(numLocale)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                NaN: {(summary.suppressed_or_nan_das ?? 218).toLocaleString(numLocale)}
              </span>
            </div>
          </div>

          <div className="max-h-[340px] overflow-y-auto px-4 py-3 space-y-3.5">
            <div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                {t.summaryPillarsSection}
              </div>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {PILLAR_KEYS.map((key) => (
                  <div key={key} className="py-1.5 flex items-center justify-between gap-2 text-xs">
                    <dt className="text-slate-700 dark:text-slate-300 truncate">
                      {t.layers[key].shortLabel}
                    </dt>
                    <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                      {formatMetricValue(key, summary.medians[key] ?? null, lang, scaleMax)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                {t.summaryVariablesSection}
              </div>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {ALL_RAW_METRICS.map((key) => (
                  <div key={key} className="py-1.5 flex items-center justify-between gap-2 text-xs">
                    <dt className="text-slate-700 dark:text-slate-300 truncate">
                      {t.layers[key].shortLabel}
                    </dt>
                    <dd className="font-mono font-medium text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                      {formatMetricValue(key, summary.medians[key] ?? null, lang, scaleMax)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 shadow-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
      >
        <BarChart3 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
        <span>{t.summaryPillTitle}</span>
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        ) : (
          <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
        )}
      </button>
    </div>
  );
}
