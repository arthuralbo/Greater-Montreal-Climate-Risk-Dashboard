import { useMemo } from 'react';
import { Download, Info, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  DAFeature,
  Language,
  MetricKey,
  SummaryStats,
  ThemeMode,
  WeightConfig,
} from '../types/climate';
import type { Translations } from '../i18n/translations';
import {
  ALL_RAW_METRICS,
  computeEffectiveScores,
  exportDaToCsv,
  formatMetricValue,
  normalizeForChart,
} from '../utils/scoring';

interface DaInspectorDrawerProps {
  feature: DAFeature | null;
  onClose: () => void;
  summary: SummaryStats;
  weights: WeightConfig;
  theme: ThemeMode;
  lang: Language;
  t: Translations;
  scaleMax: 1 | 100;
  chartMode: 'bar' | 'radar';
  onChangeChartMode: (mode: 'bar' | 'radar') => void;
}

const SHORT_AXIS_LABELS: Record<Language, Record<MetricKey, string>> = {
  en: {
    CLIMATE_VULNERABILITY_INDEX: 'Vulnerability',
    PILLAR1_ENV_EXPOSURE: 'Env. Pillar',
    PILLAR2_SOCIO_VULNERABILITY: 'Socio Pillar',
    TEMP_SURF_DEV_MEAN: 'Heat',
    IMPERMEABLE_PCT: 'Impervious',
    CANOPEE_DEFICIT_PCT: 'Canopy Def.',
    SENIORS_PCT: 'Seniors',
    LIVING_ALONE_PCT: 'Alone',
    RENTER_PCT: 'Renters',
    MAJOR_REPAIRS_PCT: 'Repairs',
    PRE_1960_HOUSING_PCT: 'Pre-1960',
    LOW_INCOME_PCT: 'Low Inc.',
  },
  fr: {
    CLIMATE_VULNERABILITY_INDEX: 'Vulnérab.',
    PILLAR1_ENV_EXPOSURE: 'Pilier Env.',
    PILLAR2_SOCIO_VULNERABILITY: 'Pilier Socio.',
    TEMP_SURF_DEV_MEAN: 'Chaleur',
    IMPERMEABLE_PCT: 'Imperm.',
    CANOPEE_DEFICIT_PCT: 'Canopée',
    SENIORS_PCT: 'Aînés',
    LIVING_ALONE_PCT: 'Seules',
    RENTER_PCT: 'Locataires',
    MAJOR_REPAIRS_PCT: 'Réparat.',
    PRE_1960_HOUSING_PCT: 'Pré-1960',
    LOW_INCOME_PCT: 'Faible rev.',
  },
};

export function DaInspectorDrawer({
  feature,
  onClose,
  summary,
  weights,
  theme,
  lang,
  t,
  scaleMax,
  chartMode,
  onChangeChartMode,
}: DaInspectorDrawerProps) {

  const chartData = useMemo(() => {
    if (!feature) return [];
    const p = feature.properties;
    return ALL_RAW_METRICS.map((key) => {
      const daRaw = p[key];
      const medRaw = summary.medians[key] ?? null;
      return {
        metricKey: key,
        name: SHORT_AXIS_LABELS[lang][key],
        fullLabel: t.layers[key].shortLabel,
        daNorm: normalizeForChart(key, daRaw, scaleMax),
        medianNorm: normalizeForChart(key, medRaw, scaleMax),
        daFormatted: formatMetricValue(key, daRaw, lang, scaleMax),
        medianFormatted: formatMetricValue(key, medRaw, lang, scaleMax),
      };
    });
  }, [feature, summary, lang, t, scaleMax]);

  if (!feature) return null;

  const props = feature.properties;
  const scores = computeEffectiveScores(props, weights, scaleMax);
  const isNanComposite = scores.vulnerability === null;
  const numLocale = lang === 'fr' ? 'fr-CA' : 'en-CA';

  const validRawMetrics = ALL_RAW_METRICS.filter((k) => props[k] !== null && Number.isFinite(props[k]));
  const riskLabel = props.RISK_CATEGORY
    ? t.riskCategories[props.RISK_CATEGORY] ?? props.RISK_CATEGORY
    : t.inspectorNoData;

  const axisColor = theme === 'dark' ? '#94a3b8' : '#475569';
  const gridColor = theme === 'dark' ? '#1e293b' : '#e2e8f0';
  const daColor = theme === 'dark' ? '#2dd4bf' : '#0d9488';
  const medianColor = theme === 'dark' ? '#64748b' : '#94a3b8';

  const getRiskToneClass = () => {
    if (isNanComposite) return 'text-slate-500 dark:text-slate-400';
    const v = scores.vulnerability ?? 0;
    const normalizedV = scaleMax === 1 ? v * 100 : v;
    if (normalizedV <= 35) return 'text-teal-700 dark:text-teal-400';
    if (normalizedV <= 60) return 'text-amber-700 dark:text-amber-400';
    return 'text-rose-700 dark:text-rose-400';
  };

  return (
    <aside
      aria-label={t.inspectorTitle}
      className="fixed top-14 right-0 bottom-0 z-30 w-full sm:w-[420px] border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141F] shadow-2xl flex flex-col"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{t.inspectorTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{t.inspectorRegionLabel}</span>
          </div>
          <h2 className="mt-0.5 text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {t.inspectorDaLabel} {props.dauid}
          </h2>
          {props._label && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{props._label}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* Core Spatial Metadata Strip */}
        <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.inspectorPopulation}</div>
            <div className="mt-0.5 text-lg font-semibold font-mono text-slate-900 dark:text-white tabular-nums">
              {props.pop_total !== null ? props.pop_total.toLocaleString(numLocale) : 'NaN'}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.inspectorLandArea}</div>
            <div className="mt-0.5 text-lg font-semibold font-mono text-slate-900 dark:text-white tabular-nums">
              {props.landarea !== null
                ? `${props.landarea.toLocaleString(numLocale, { maximumFractionDigits: 2 })} km²`
                : 'NaN'}
            </div>
          </div>
        </div>

        {/* Composite Vulnerability Index & Pillars */}
        <div className="space-y-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.inspectorRiskCategory}</span>
            <span className={`text-xs font-semibold ${getRiskToneClass()}`}>{riskLabel}</span>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.inspectorVulnerability}
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-3xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                {formatMetricValue('CLIMATE_VULNERABILITY_INDEX', scores.vulnerability, lang, scaleMax)}
              </span>
              {!isNanComposite && (
                <span className="text-xs font-mono text-slate-400 dark:text-slate-500">/ 100</span>
              )}
            </div>
            <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {t.inspectorPillar1}
                </div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                  {formatMetricValue('PILLAR1_ENV_EXPOSURE', scores.pillar1, lang, scaleMax)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {t.inspectorPillar2}
                </div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                  {formatMetricValue('PILLAR2_SOCIO_VULNERABILITY', scores.pillar2, lang, scaleMax)}
                </div>
              </div>
            </div>
          </div>

          {scores.isCustom && !isNanComposite && (
            <div className="text-[11px] font-mono text-teal-700 dark:text-teal-400 tabular-nums">
              {t.inspectorCustomBadge}: {weights.pillar1}% P1 / {weights.pillar2}% P2
            </div>
          )}
        </div>

        {/* NaN Explanatory Note for the 218 suppressed/unpopulated DAs */}
        {isNanComposite && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <Info className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              <span>{t.inspectorNanTitle}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.inspectorNanBody}
            </p>
          </div>
        )}

        {/* Recharts Comparison Chart (Bar / Radar toggle) */}
        {validRawMetrics.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {t.inspectorChartTitle}
              </h3>
              <div className="flex items-center p-0.5 rounded-md bg-slate-100 dark:bg-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeChartMode('bar')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                    chartMode === 'bar'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {t.inspectorChartBar}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeChartMode('radar')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                    chartMode === 'radar'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {t.inspectorChartRadar}
                </button>
              </div>
            </div>

            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartMode === 'bar' ? (
                  <BarChart
                    data={chartData.filter((d) => d.daNorm !== null)}
                    layout="vertical"
                    margin={{ top: 4, right: 12, left: 6, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      tick={{ fill: axisColor, fontSize: 10 }}
                      axisLine={{ stroke: gridColor }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={76}
                      tick={{ fill: axisColor, fontSize: 10 }}
                      axisLine={{ stroke: gridColor }}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || payload.length === 0) return null;
                        const row = payload[0].payload as (typeof chartData)[number];
                        return (
                          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] px-3 py-2 shadow-lg text-xs">
                            <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                              {row.fullLabel}
                            </div>
                            <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
                              <span className="text-teal-700 dark:text-teal-400">
                                {t.inspectorChartDaSeries}:
                              </span>
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {row.daFormatted}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-4 font-mono tabular-nums mt-0.5">
                              <span className="text-slate-500 dark:text-slate-400">
                                {t.inspectorChartMedianSeries}:
                              </span>
                              <span className="text-slate-700 dark:text-slate-300">
                                {row.medianFormatted}
                              </span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }}
                      iconType="square"
                      iconSize={8}
                    />
                    <Bar
                      dataKey="daNorm"
                      name={t.inspectorChartDaSeries}
                      fill={daColor}
                      radius={[0, 3, 3, 0]}
                      barSize={8}
                    />
                    <Bar
                      dataKey="medianNorm"
                      name={t.inspectorChartMedianSeries}
                      fill={medianColor}
                      radius={[0, 3, 3, 0]}
                      barSize={8}
                    />
                  </BarChart>
                ) : (
                  <RadarChart
                    data={chartData.map((d) => ({
                      ...d,
                      daRadar: d.daNorm ?? 0,
                      medRadar: d.medianNorm ?? 0,
                    }))}
                    outerRadius="68%"
                  >
                    <PolarGrid stroke={gridColor} />
                    <PolarAngleAxis dataKey="name" tick={{ fill: axisColor, fontSize: 10 }} />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      tick={{ fill: axisColor, fontSize: 9 }}
                    />
                    <Radar
                      name={t.inspectorChartMedianSeries}
                      dataKey="medRadar"
                      stroke={medianColor}
                      fill={medianColor}
                      fillOpacity={0.18}
                    />
                    <Radar
                      name={t.inspectorChartDaSeries}
                      dataKey="daRadar"
                      stroke={daColor}
                      fill={daColor}
                      fillOpacity={0.32}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </RadarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Tabular Breakdown of All / Available Raw Metrics */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
            {isNanComposite ? t.inspectorValidMetricsTitle : t.inspectorAllMetricsTitle}
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            <div className="py-1.5 grid grid-cols-[1fr_auto_auto] gap-3 text-[11px] font-medium text-slate-400 dark:text-slate-500">
              <span>{t.methodology.sections.indicators.colName}</span>
              <span className="text-right w-16">{t.inspectorChartDaSeries}</span>
              <span className="text-right w-24 truncate">{t.inspectorRegionLabel}</span>
            </div>
            {(
              [
                'PILLAR1_ENV_EXPOSURE',
                'PILLAR2_SOCIO_VULNERABILITY',
                ...ALL_RAW_METRICS,
              ] as MetricKey[]
            ).map((key) => {
              const val = props[key];
              const med = summary.medians[key] ?? null;
              const isMissing = val === null || !Number.isFinite(val);
              return (
                <div
                  key={key}
                  className={`py-2 grid grid-cols-[1fr_auto_auto] gap-3 items-center ${
                    isMissing ? 'opacity-50' : ''
                  }`}
                >
                  <span className="text-slate-700 dark:text-slate-300 truncate">
                    {t.layers[key].shortLabel}
                  </span>
                  <span className="font-mono font-semibold text-right w-16 text-slate-900 dark:text-white tabular-nums">
                    {formatMetricValue(key, val, lang, scaleMax)}
                  </span>
                  <span className="font-mono text-right w-24 text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatMetricValue(key, med, lang, scaleMax)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Export CSV Action */}
      <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 shrink-0 bg-slate-50/70 dark:bg-[#0B0F17]">
        <button
          type="button"
          onClick={() => exportDaToCsv(feature, summary, weights, lang, scaleMax)}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-teal-500 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-teal-400 transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.inspectorExportCsv}</span>
        </button>
      </div>
    </aside>
  );
}
