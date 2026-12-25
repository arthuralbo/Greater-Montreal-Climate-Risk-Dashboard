import type {
  BoundingBox,
  DAFeature,
  DAProperties,
  Language,
  LayerId,
  MetricKey,
  SummaryStats,
  ThemeMode,
  WeightConfig,
} from '../types/climate';
import { translateRiskCategory } from '../i18n/translations';

export type RGBA = [number, number, number, number];

export const RAW_ENV_METRICS: MetricKey[] = [
  'TEMP_SURF_DEV_MEAN',
  'IMPERMEABLE_PCT',
  'CANOPEE_DEFICIT_PCT',
];

export const RAW_SOCIO_METRICS: MetricKey[] = [
  'SENIORS_PCT',
  'LIVING_ALONE_PCT',
  'RENTER_PCT',
  'MAJOR_REPAIRS_PCT',
  'PRE_1960_HOUSING_PCT',
  'LOW_INCOME_PCT',
];

export const ALL_RAW_METRICS: MetricKey[] = [...RAW_ENV_METRICS, ...RAW_SOCIO_METRICS];

export const COMPOSITE_LAYERS: LayerId[] = [
  'CLIMATE_VULNERABILITY_INDEX',
  'PILLAR1_ENV_EXPOSURE',
  'PILLAR2_SOCIO_VULNERABILITY',
  'BIVARIATE_MATRIX',
];

export function isValidNumber(val: unknown): val is number {
  if (val === null || val === undefined || val === '') return false;
  if (typeof val === 'number') return Number.isFinite(val);
  const parsed = Number(val);
  return Number.isFinite(parsed);
}

export function toNullableNumber(val: unknown): number | null {
  if (!isValidNumber(val)) return null;
  return typeof val === 'number' ? val : Number(val);
}

/**
 * Detects whether composite CLIMATE_VULNERABILITY_INDEX is stored on a 0-1 or 0-100 scale.
 * Pillar 1 & Pillar 2 are always normalized on a 0.0 to 1.0 scale.
 */
export function detectScoreScale(features: DAFeature[]): 1 | 100 {
  for (const f of features) {
    const v = toNullableNumber(f.properties?.CLIMATE_VULNERABILITY_INDEX);
    if (v !== null && v > 1.5) return 100;
  }
  return 100;
}

/**
 * Recalculates vulnerability dynamically when custom weights differ from 50/50.
 * Preserves NaN / null when either pillar is missing.
 */
export function computeEffectiveScores(
  props: DAProperties,
  weights: WeightConfig,
  scaleMax: 1 | 100 = 100
): {
  vulnerability: number | null;
  pillar1: number | null;
  pillar2: number | null;
  isCustom: boolean;
} {
  const pillar1 = toNullableNumber(props.PILLAR1_ENV_EXPOSURE);
  const pillar2 = toNullableNumber(props.PILLAR2_SOCIO_VULNERABILITY);
  const baseVuln = toNullableNumber(props.CLIMATE_VULNERABILITY_INDEX);

  const isCustom = weights.pillar1 !== 50 || weights.pillar2 !== 50;

  if (!isCustom) {
    return {
      vulnerability: baseVuln,
      pillar1,
      pillar2,
      isCustom: false,
    };
  }

  if (pillar1 === null || pillar2 === null || baseVuln === null) {
    return {
      vulnerability: null,
      pillar1,
      pillar2,
      isCustom: true,
    };
  }

  const w1 = weights.pillar1 / 100;
  const w2 = weights.pillar2 / 100;
  // Pillar 1 & Pillar 2 are on [0, 1]; multiply weighted average by scaleMax (100) for composite index
  const p1Unit = pillar1 > 1.5 ? pillar1 / 100 : pillar1;
  const p2Unit = pillar2 > 1.5 ? pillar2 / 100 : pillar2;
  const weighted01 = w1 * p1Unit + w2 * p2Unit;
  const vulnerability = Number(
    Math.max(0, Math.min(scaleMax, weighted01 * scaleMax)).toFixed(2)
  );

  return {
    vulnerability,
    pillar1,
    pillar2,
    isCustom: true,
  };
}

export function getFeatureMetricValue(
  props: DAProperties,
  metric: MetricKey,
  weights: WeightConfig,
  scaleMax: 1 | 100 = 100
): number | null {
  if (metric === 'CLIMATE_VULNERABILITY_INDEX') {
    return computeEffectiveScores(props, weights, scaleMax).vulnerability;
  }
  return toNullableNumber(props[metric]);
}

export interface MetricDomain {
  min: number;
  max: number;
  unit: string;
  decimals: number;
  /** 'higher-better' for resiliency, 'higher-worse' for vulnerability & hazard metrics */
  polarity: 'higher-better' | 'higher-worse';
  ramp: string[];
}

export const METRIC_DOMAINS: Record<MetricKey, MetricDomain> = {
  CLIMATE_VULNERABILITY_INDEX: {
    min: 0,
    max: 100,
    unit: '/ 100',
    decimals: 1,
    polarity: 'higher-worse',
    // Low vulnerability (cool pale teal) -> amber -> high vulnerability (deep crimson)
    ramp: ['#0f766e', '#5fb0a2', '#f4d35e', '#e07a5f', '#991b1b'],
  },
  PILLAR1_ENV_EXPOSURE: {
    min: 0,
    max: 1,
    unit: '',
    decimals: 2,
    polarity: 'higher-worse',
    ramp: ['#ecfdf5', '#99f6e4', '#fbbf24', '#ea580c', '#9a3412'],
  },
  PILLAR2_SOCIO_VULNERABILITY: {
    min: 0,
    max: 1,
    unit: '',
    decimals: 2,
    polarity: 'higher-worse',
    ramp: ['#eff6ff', '#bfdbfe', '#93c5fd', '#4f46e5', '#312e81'],
  },
  TEMP_SURF_DEV_MEAN: {
    min: 1,
    max: 9,
    unit: '/ 9',
    decimals: 2,
    polarity: 'higher-worse',
    ramp: ['#2563eb', '#93c5fd', '#fef3c7', '#f97316', '#b91c1c'],
  },
  IMPERMEABLE_PCT: {
    min: 0,
    max: 100,
    unit: '%',
    decimals: 1,
    polarity: 'higher-worse',
    ramp: ['#e2e8f0', '#94a3b8', '#64748b', '#475569', '#1e293b'],
  },
  CANOPEE_DEFICIT_PCT: {
    min: 0,
    max: 100,
    unit: '%',
    decimals: 1,
    polarity: 'higher-worse',
    ramp: ['#14532d', '#4d7c0f', '#ca8a04', '#d97706', '#9a3412'],
  },
  SENIORS_PCT: {
    min: 0,
    max: 50,
    unit: '%',
    decimals: 1,
    polarity: 'higher-worse',
    ramp: ['#f0f9ff', '#bae6fd', '#38bdf8', '#0284c7', '#0c4a6e'],
  },
  LIVING_ALONE_PCT: {
    min: 0,
    max: 65,
    unit: '%',
    decimals: 1,
    polarity: 'higher-worse',
    ramp: ['#f5f3ff', '#ddd6fe', '#a78bfa', '#7c3aed', '#4c1d95'],
  },
  RENTER_PCT: {
    min: 0,
    max: 100,
    unit: '%',
    decimals: 1,
    polarity: 'higher-worse',
    ramp: ['#fdf4ff', '#f0abfc', '#c026d3', '#86198f', '#4a044e'],
  },
  MAJOR_REPAIRS_PCT: {
    min: 0,
    max: 25,
    unit: '%',
    decimals: 1,
    polarity: 'higher-worse',
    ramp: ['#fffbeb', '#fde68a', '#f59e0b', '#c2410c', '#7c2d12'],
  },
  PRE_1960_HOUSING_PCT: {
    min: 0,
    max: 100,
    unit: '%',
    decimals: 1,
    polarity: 'higher-worse',
    ramp: ['#fefce8', '#fed7aa', '#fb923c', '#c2410c', '#7c2d12'],
  },
  LOW_INCOME_PCT: {
    min: 0,
    max: 45,
    unit: '%',
    decimals: 1,
    polarity: 'higher-worse',
    ramp: ['#fff1f2', '#fecdd3', '#fb7185', '#e11d48', '#881337'],
  },
};

/**
 * 3x3 Bivariate Choropleth Color Matrix (Stevens / ColorBrewer Teal × Plum-Crimson)
 * Rows = SOCIO_TERTILE (0 = Low, 1 = Med, 2 = High)
 * Cols = ENV_TERTILE   (0 = Low, 1 = Med, 2 = High)
 */
export const BIVARIATE_PALETTE: string[][] = [
  ['#e8f1f2', '#a8d5ce', '#2a9d8f'], // Low Socio (Low/Med/High Env)
  ['#dfc5d8', '#a59cb5', '#526b8c'], // Med Socio (Low/Med/High Env)
  ['#c95b7a', '#913863', '#3d1e4a'], // High Socio (Low/Med/High Env)
];

export const NAN_HEX_LIGHT = '#cbd5e1';
export const NAN_HEX_DARK = '#475569';

export function hexToRgba(hex: string, alpha = 195): RGBA {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b, alpha];
}

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

export function interpolateRamp(ramp: string[], tRaw: number, alpha = 195): RGBA {
  const t = Math.max(0, Math.min(1, tRaw));
  const segments = ramp.length - 1;
  const scaled = t * segments;
  const idx = Math.min(segments - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const c1 = hexToRgba(ramp[idx], alpha);
  const c2 = hexToRgba(ramp[idx + 1], alpha);
  return [
    lerp(c1[0], c2[0], localT),
    lerp(c1[1], c2[1], localT),
    lerp(c1[2], c2[2], localT),
    alpha,
  ];
}

export function parseTertile(val: number | string | null | undefined): 0 | 1 | 2 | null {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return null;
    if (val <= 1) return 0;
    if (val === 2) return 1;
    return 2;
  }
  const s = String(val).trim().toLowerCase();
  if (s === '1' || s === 'low' || s === 'faible' || s === 't1') return 0;
  if (s === '2' || s === 'medium' || s === 'moderate' || s === 'moyen' || s === 't2') return 1;
  if (s === '3' || s === 'high' || s === 'élevé' || s === 'eleve' || s === 't3') return 2;
  return null;
}

export function getFeatureFillColor(
  props: DAProperties,
  layer: LayerId,
  weights: WeightConfig,
  theme: ThemeMode,
  scaleMax: 1 | 100 = 100,
  alpha = 255
): RGBA {
  // With GeoJsonLayer opacity: 0.75:
  // - Scored DAs use full alpha (255 * 0.75 = 0.75 effective fill opacity)
  // - NaN / Unpopulated DAs use ~0.53 alpha (136 * 0.75 ≈ 0.40 effective opacity)
  const nanAlpha = Math.round(alpha * 0.53);
  const nanColor = hexToRgba(theme === 'dark' ? NAN_HEX_DARK : NAN_HEX_LIGHT, nanAlpha);

  if (layer === 'BIVARIATE_MATRIX') {
    const scores = computeEffectiveScores(props, weights, scaleMax);
    if (scores.vulnerability === null) return nanColor;
    let envT = parseTertile(props.ENV_TERTILE);
    let socT = parseTertile(props.SOCIO_TERTILE);
    // Fallback if tertile keys aren't populated but 0-1 pillar scores are
    if (envT === null && scores.pillar1 !== null) {
      const p1Norm = scores.pillar1 > 1.5 ? scores.pillar1 / 100 : scores.pillar1;
      envT = p1Norm < 0.333 ? 0 : p1Norm < 0.666 ? 1 : 2;
    }
    if (socT === null && scores.pillar2 !== null) {
      const p2Norm = scores.pillar2 > 1.5 ? scores.pillar2 / 100 : scores.pillar2;
      socT = p2Norm < 0.333 ? 0 : p2Norm < 0.666 ? 1 : 2;
    }
    if (envT === null || socT === null) return nanColor;
    return hexToRgba(BIVARIATE_PALETTE[socT][envT], alpha);
  }

  const val = getFeatureMetricValue(props, layer, weights, scaleMax);
  if (val === null) return nanColor;

  const domain = METRIC_DOMAINS[layer];
  const effectiveMax =
    layer === 'CLIMATE_VULNERABILITY_INDEX' && scaleMax === 1 ? 1 : domain.max;

  const t = (val - domain.min) / (effectiveMax - domain.min || 1);
  return interpolateRamp(domain.ramp, t, alpha);
}

export function formatMetricValue(
  metric: MetricKey,
  val: number | null,
  lang: Language,
  scaleMax: 1 | 100 = 100
): string {
  if (val === null || !Number.isFinite(val)) {
    return 'NaN';
  }
  const domain = METRIC_DOMAINS[metric];
  const displayVal =
    metric === 'CLIMATE_VULNERABILITY_INDEX' && scaleMax === 1 ? val * 100 : val;
  const formatted = displayVal.toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
    minimumFractionDigits: domain.decimals,
    maximumFractionDigits: domain.decimals,
  });

  if (metric === 'TEMP_SURF_DEV_MEAN') {
    return `${formatted} / 9`;
  }
  if (domain.unit === '%') {
    return `${formatted}%`;
  }
  return `${formatted}`;
}

export function getFeatureBounds(feature: DAFeature): BoundingBox {
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;

  const walk = (coords: unknown): void => {
    if (!Array.isArray(coords) || coords.length === 0) return;
    if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
      const lon = coords[0] as number;
      const lat = coords[1] as number;
      if (lon < west) west = lon;
      if (lon > east) east = lon;
      if (lat < south) south = lat;
      if (lat > north) north = lat;
    } else {
      for (const item of coords) walk(item);
    }
  };

  walk(feature.geometry?.coordinates);
  return { west, south, east, north };
}

export function getFeatureCenter(feature: DAFeature): [number, number] {
  const b = getFeatureBounds(feature);
  return [(b.west + b.east) / 2, (b.south + b.north) / 2];
}

export function featureIntersectsBounds(feature: DAFeature, bounds: BoundingBox): boolean {
  const fb = getFeatureBounds(feature);
  return !(
    fb.east < bounds.west ||
    fb.west > bounds.east ||
    fb.north < bounds.south ||
    fb.south > bounds.north
  );
}

/**
 * Normalizes a raw variable value onto a 0-100 visual scale for radar / bar comparisons
 * against the CMA 462 median.
 */
export function normalizeForChart(metric: MetricKey, val: number | null, scaleMax: 1 | 100 = 100): number | null {
  if (val === null || !Number.isFinite(val)) return null;
  const domain = METRIC_DOMAINS[metric];
  const scaledVal =
    metric === 'CLIMATE_VULNERABILITY_INDEX' && scaleMax === 1 ? val * 100 : val;
  const pct = ((scaledVal - domain.min) / (domain.max - domain.min || 1)) * 100;
  return Number(Math.max(0, Math.min(100, pct)).toFixed(1));
}

export function exportDaToCsv(
  feature: DAFeature,
  summary: SummaryStats,
  weights: WeightConfig,
  lang: Language,
  scaleMax: 1 | 100 = 100
): void {
  const props = feature.properties;
  const scores = computeEffectiveScores(props, weights, scaleMax);

  const rows: Array<[string, string, string]> = [
    [
      lang === 'fr' ? 'Indicateur' : 'Indicator',
      lang === 'fr' ? `AD ${props.dauid}` : `DA ${props.dauid}`,
      lang === 'fr' ? 'Médiane Grand Montréal' : 'Greater Montreal Median',
    ],
    ['DAUID', String(props.dauid), lang === 'fr' ? 'Grand Montréal' : 'Greater Montreal'],
    [
      lang === 'fr' ? 'Population totale' : 'Total Population',
      props.pop_total !== null ? String(props.pop_total) : 'NaN',
      '—',
    ],
    [
      lang === 'fr' ? 'Superficie (km²)' : 'Land Area (km²)',
      props.landarea !== null ? String(props.landarea) : 'NaN',
      '—',
    ],
    [
      lang === 'fr' ? 'Catégorie de risque' : 'Risk Category',
      translateRiskCategory(props.RISK_CATEGORY, lang),
      '—',
    ],
    [
      'RISK_CATEGORY (raw)',
      props.RISK_CATEGORY ?? 'Unpopulated / No Socio Data',
      '—',
    ],
    [
      lang === 'fr' ? 'Poids Pilier 1 / Pilier 2' : 'Weights Pillar 1 / Pillar 2',
      `${weights.pillar1}% / ${weights.pillar2}%`,
      '50% / 50%',
    ],
    [
      'CLIMATE_VULNERABILITY_INDEX',
      scores.vulnerability !== null ? String(scores.vulnerability) : 'NaN',
      String(summary.medians.CLIMATE_VULNERABILITY_INDEX ?? ''),
    ],
    [
      'PILLAR1_ENV_EXPOSURE',
      scores.pillar1 !== null ? String(scores.pillar1) : 'NaN',
      String(summary.medians.PILLAR1_ENV_EXPOSURE ?? ''),
    ],
    [
      'PILLAR2_SOCIO_VULNERABILITY',
      scores.pillar2 !== null ? String(scores.pillar2) : 'NaN',
      String(summary.medians.PILLAR2_SOCIO_VULNERABILITY ?? ''),
    ],
    ...ALL_RAW_METRICS.map((key): [string, string, string] => [
      key,
      props[key] !== null && props[key] !== undefined ? String(props[key]) : 'NaN',
      summary.medians[key] !== undefined ? String(summary.medians[key]) : '',
    ]),
  ];

  const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const csvContent = '\uFEFF' + rows.map((r) => r.map(escapeCsv).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cma462_da_${props.dauid}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
