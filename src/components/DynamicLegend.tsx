import type {
  Language,
  LayerId,
  MetricKey,
  SplitEnvMetric,
  SplitHousingMetric,
  ThemeMode,
  WeightConfig,
} from '../types/climate';
import type { Translations } from '../i18n/translations';
import {
  BIVARIATE_PALETTE,
  METRIC_DOMAINS,
  NAN_HEX_DARK,
  NAN_HEX_LIGHT,
  formatMetricValue,
} from '../utils/scoring';

interface DynamicLegendProps {
  activeLayer: LayerId;
  splitView: boolean;
  splitLeftMetric: SplitEnvMetric;
  splitRightMetric: SplitHousingMetric;
  weights: WeightConfig;
  theme: ThemeMode;
  lang: Language;
  t: Translations;
  scaleMax: 1 | 100;
  onPointerEnter?: () => void;
}

function RampBlock({
  metric,
  lang,
  t,
  scaleMax,
}: {
  metric: MetricKey;
  lang: Language;
  t: Translations;
  scaleMax: 1 | 100;
}) {
  const domain = METRIC_DOMAINS[metric];
  const gradient = `linear-gradient(to right, ${domain.ramp.join(', ')})`;
  const isPillar = metric === 'PILLAR1_ENV_EXPOSURE' || metric === 'PILLAR2_SOCIO_VULNERABILITY';
  const mid = (domain.min + domain.max) / 2;
  const numLocale = lang === 'fr' ? 'fr-CA' : 'en-CA';

  const formatPillarTick = (v: number, decimals: number) =>
    v.toLocaleString(numLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  return (
    <div>
      <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 leading-snug">
        {t.layers[metric].label}
      </div>
      <div
        className="mt-2 h-2.5 w-full rounded-sm border border-black/5 dark:border-white/10"
        style={{ background: gradient }}
      />
      {isPillar ? (
        <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
          <span>{formatPillarTick(0, 1)}</span>
          <span>{formatPillarTick(0.25, 2)}</span>
          <span>{formatPillarTick(0.5, 2)}</span>
          <span>{formatPillarTick(0.75, 2)}</span>
          <span>{formatPillarTick(1, 1)}</span>
        </div>
      ) : (
        <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
          <span>{formatMetricValue(metric, domain.min, lang, scaleMax === 1 && domain.max === 100 ? 100 : 100)}</span>
          <span>{formatMetricValue(metric, mid, lang, 100)}</span>
          <span>{formatMetricValue(metric, domain.max, lang, 100)}</span>
        </div>
      )}
      {metric === 'TEMP_SURF_DEV_MEAN' && (
        <p className="mt-1.5 text-[10px] leading-snug text-slate-500 dark:text-slate-400">
          {t.heatScaleNote}
        </p>
      )}
    </div>
  );
}

export function DynamicLegend({
  activeLayer,
  splitView,
  splitLeftMetric,
  splitRightMetric,
  weights,
  theme,
  lang,
  t,
  scaleMax,
  onPointerEnter,
}: DynamicLegendProps) {
  const nanHex = theme === 'dark' ? NAN_HEX_DARK : NAN_HEX_LIGHT;
  const isCustomWeights = weights.pillar1 !== 50 || weights.pillar2 !== 50;
  const usesWeights = !splitView && activeLayer === 'CLIMATE_VULNERABILITY_INDEX';
  const showingHeatLayer = splitView
    ? splitLeftMetric === 'TEMP_SURF_DEV_MEAN'
    : activeLayer === 'TEMP_SURF_DEV_MEAN';

  return (
    <div
      aria-label={t.legendTitle}
      onPointerEnter={onPointerEnter}
      className="absolute bottom-7 right-3.5 z-20 w-[264px] max-w-[calc(100vw-28px)] rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md shadow-lg px-3.5 py-3"
    >
      {splitView ? (
        <div className="space-y-3">
          <RampBlock metric={splitLeftMetric} lang={lang} t={t} scaleMax={scaleMax} />
          <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5">
            <RampBlock metric={splitRightMetric} lang={lang} t={t} scaleMax={scaleMax} />
          </div>
        </div>
      ) : activeLayer === 'BIVARIATE_MATRIX' ? (
        <div>
          <div className="text-[11px] font-semibold text-slate-900 dark:text-slate-100 mb-2">
            {t.layers.BIVARIATE_MATRIX.label}
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex flex-col items-center justify-center">
              <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400 [writing-mode:vertical-rl] rotate-180 tracking-tight whitespace-nowrap">
                {t.legendBivariateSocioAxis}
              </span>
            </div>
            <div className="flex-1">
              <div className="grid grid-cols-3 gap-0.5 aspect-square w-24">
                {[2, 1, 0].map((rowIdx) =>
                  [0, 1, 2].map((colIdx) => (
                    <div
                      key={`${rowIdx}-${colIdx}`}
                      className="rounded-[2px] border border-black/10 dark:border-white/10"
                      style={{ backgroundColor: BIVARIATE_PALETTE[rowIdx][colIdx] }}
                      title={`Socio T${rowIdx + 1} × Env T${colIdx + 1}`}
                    />
                  ))
                )}
              </div>
              <div className="mt-1.5 text-[9px] font-medium text-slate-500 dark:text-slate-400">
                {t.legendBivariateEnvAxis}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <RampBlock metric={activeLayer} lang={lang} t={t} scaleMax={scaleMax} />
          {usesWeights && isCustomWeights && (
            <div className="mt-1.5 text-[10px] font-mono text-teal-700 dark:text-teal-400 tabular-nums">
              {t.legendCustomWeightsNote}: {weights.pillar1}% P1 / {weights.pillar2}% P2
            </div>
          )}
        </div>
      )}

      {/* Mandatory neutral gray NaN swatch on every legend */}
      <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-[3px] shrink-0 border border-slate-300 dark:border-slate-600"
            style={{ backgroundColor: nanHex }}
          />
          <span className="text-[11px] text-slate-600 dark:text-slate-300 leading-tight">
            {t.legendNanLabel}
          </span>
        </div>
        {showingHeatLayer && (
          <p className="pl-5 text-[10px] leading-snug text-slate-500 dark:text-slate-400">
            {t.heatMissingNote}
          </p>
        )}
      </div>
    </div>
  );
}
