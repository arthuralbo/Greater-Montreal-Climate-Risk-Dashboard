import { useEffect, useState } from 'react';
import { MOCK_GEOJSON, MOCK_SUMMARY_STATS } from '../data/mockMontrealData';
import type { DAFeature, DAFeatureCollection, MetricKey, SummaryStats } from '../types/climate';
import { ALL_RAW_METRICS, detectScoreScale, toNullableNumber } from '../utils/scoring';

const METRIC_KEYS: MetricKey[] = [
  'CLIMATE_VULNERABILITY_INDEX',
  'PILLAR1_ENV_EXPOSURE',
  'PILLAR2_SOCIO_VULNERABILITY',
  ...ALL_RAW_METRICS,
];

function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? Number(sorted[mid].toFixed(2))
    : Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2));
}

function deriveSummaryFromFeatures(features: DAFeature[]): SummaryStats {
  const medians = {} as Record<MetricKey, number>;
  for (const key of METRIC_KEYS) {
    const vals: number[] = [];
    for (const f of features) {
      const n = toNullableNumber(f.properties?.[key]);
      if (n !== null) vals.push(n);
    }
    medians[key] = computeMedian(vals);
  }

  let valid = 0;
  for (const f of features) {
    if (toNullableNumber(f.properties?.CLIMATE_VULNERABILITY_INDEX) !== null) valid += 1;
  }

  return {
    cma_code: '462',
    total_das: features.length,
    valid_das: valid,
    suppressed_or_nan_das: features.length - valid,
    medians,
  };
}

function normalizeSummaryJson(raw: Record<string, unknown>, fallback: SummaryStats): SummaryStats {
  const sourceMedians =
    raw && typeof raw.medians === 'object' && raw.medians !== null
      ? (raw.medians as Record<string, unknown>)
      : raw;

  const medians = { ...fallback.medians };
  for (const key of METRIC_KEYS) {
    const candidate = toNullableNumber(sourceMedians?.[key]);
    if (candidate !== null) {
      medians[key] = candidate;
    }
  }

  return {
    cma_code: typeof raw.cma_code === 'string' ? raw.cma_code : fallback.cma_code,
    total_das: toNullableNumber(raw.total_das) ?? fallback.total_das,
    valid_das: toNullableNumber(raw.valid_das) ?? fallback.valid_das,
    suppressed_or_nan_das:
      toNullableNumber(raw.suppressed_or_nan_das ?? raw.nan_das) ?? fallback.suppressed_or_nan_das,
    medians,
  };
}

function sanitizeFeatureCollection(raw: DAFeatureCollection): DAFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: raw.features.map((f) => {
      const p = f.properties;
      return {
        ...f,
        properties: {
          ...p,
          dauid: String(p.dauid ?? ''),
          landarea: toNullableNumber(p.landarea),
          pop_total: toNullableNumber(p.pop_total),
          TEMP_SURF_DEV_MEAN: toNullableNumber(p.TEMP_SURF_DEV_MEAN),
          IMPERMEABLE_PCT: toNullableNumber(p.IMPERMEABLE_PCT),
          CANOPEE_DEFICIT_PCT: toNullableNumber(p.CANOPEE_DEFICIT_PCT),
          SENIORS_PCT: toNullableNumber(p.SENIORS_PCT),
          LIVING_ALONE_PCT: toNullableNumber(p.LIVING_ALONE_PCT),
          RENTER_PCT: toNullableNumber(p.RENTER_PCT),
          MAJOR_REPAIRS_PCT: toNullableNumber(p.MAJOR_REPAIRS_PCT),
          PRE_1960_HOUSING_PCT: toNullableNumber(p.PRE_1960_HOUSING_PCT),
          LOW_INCOME_PCT: toNullableNumber(p.LOW_INCOME_PCT),
          PILLAR1_ENV_EXPOSURE: toNullableNumber(p.PILLAR1_ENV_EXPOSURE),
          PILLAR2_SOCIO_VULNERABILITY: toNullableNumber(p.PILLAR2_SOCIO_VULNERABILITY),
          CLIMATE_VULNERABILITY_INDEX: toNullableNumber(p.CLIMATE_VULNERABILITY_INDEX),
          CLIMATE_RESILIENCY_SCORE: toNullableNumber(p.CLIMATE_RESILIENCY_SCORE),
          ENV_TERTILE: p.ENV_TERTILE ?? null,
          SOCIO_TERTILE: p.SOCIO_TERTILE ?? null,
          RISK_CATEGORY: p.RISK_CATEGORY && String(p.RISK_CATEGORY) !== 'NaN' ? String(p.RISK_CATEGORY) : null,
        },
      };
    }),
  };
}

export interface ClimateDataState {
  geojson: DAFeatureCollection;
  summary: SummaryStats;
  loading: boolean;
  isMockData: boolean;
  scoreScale: 1 | 100;
}

export function useClimateData(): ClimateDataState {
  const [state, setState] = useState<ClimateDataState>({
    geojson: MOCK_GEOJSON,
    summary: MOCK_SUMMARY_STATS,
    loading: true,
    isMockData: false,
    scoreScale: 100,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [geoRes, sumRes] = await Promise.allSettled([
          fetch('/data/cma462_das.geojson'),
          fetch('/data/cma462_summary.json'),
        ]);

        let loadedGeo: DAFeatureCollection | null = null;
        if (geoRes.status === 'fulfilled' && geoRes.value.ok) {
          const contentType = geoRes.value.headers.get('content-type') || '';
          if (!contentType.includes('text/html')) {
            const parsed = (await geoRes.value.json()) as DAFeatureCollection;
            if (parsed?.type === 'FeatureCollection' && Array.isArray(parsed.features) && parsed.features.length > 0) {
              loadedGeo = sanitizeFeatureCollection(parsed);
            }
          }
        }

        const effectiveGeo = loadedGeo ?? MOCK_GEOJSON;
        const derivedFallbackSummary = loadedGeo ? deriveSummaryFromFeatures(loadedGeo.features) : MOCK_SUMMARY_STATS;

        let loadedSummary: SummaryStats = derivedFallbackSummary;
        if (sumRes.status === 'fulfilled' && sumRes.value.ok) {
          const contentType = sumRes.value.headers.get('content-type') || '';
          if (!contentType.includes('text/html')) {
            const parsedSum = (await sumRes.value.json()) as Record<string, unknown>;
            if (parsedSum && typeof parsedSum === 'object') {
              loadedSummary = normalizeSummaryJson(parsedSum, derivedFallbackSummary);
            }
          }
        }

        if (!cancelled) {
          setState({
            geojson: effectiveGeo,
            summary: loadedSummary,
            loading: false,
            isMockData: loadedGeo === null,
            scoreScale: detectScoreScale(effectiveGeo.features),
          });
        }
      } catch {
        if (!cancelled) {
          setState({
            geojson: MOCK_GEOJSON,
            summary: MOCK_SUMMARY_STATS,
            loading: false,
            isMockData: true,
            scoreScale: 100,
          });
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
