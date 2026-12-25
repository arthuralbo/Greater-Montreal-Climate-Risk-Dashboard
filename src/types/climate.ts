import type {
  Feature,
  FeatureCollection,
  LineString,
  MultiLineString,
  MultiPolygon,
  Polygon,
} from 'geojson';

export type Language = 'en' | 'fr';
export type ThemeMode = 'light' | 'dark';

export type MetricKey =
  | 'CLIMATE_VULNERABILITY_INDEX'
  | 'PILLAR1_ENV_EXPOSURE'
  | 'PILLAR2_SOCIO_VULNERABILITY'
  | 'TEMP_SURF_DEV_MEAN'
  | 'IMPERMEABLE_PCT'
  | 'CANOPEE_DEFICIT_PCT'
  | 'SENIORS_PCT'
  | 'LIVING_ALONE_PCT'
  | 'RENTER_PCT'
  | 'MAJOR_REPAIRS_PCT'
  | 'PRE_1960_HOUSING_PCT'
  | 'LOW_INCOME_PCT';

export type LayerId = MetricKey | 'BIVARIATE_MATRIX';

export type SplitEnvMetric = 'TEMP_SURF_DEV_MEAN' | 'IMPERMEABLE_PCT' | 'CANOPEE_DEFICIT_PCT';
export type SplitHousingMetric = 'MAJOR_REPAIRS_PCT' | 'PRE_1960_HOUSING_PCT';

export interface DAProperties {
  dauid: string;
  landarea: number | null;
  pop_total: number | null;
  TEMP_SURF_DEV_MEAN: number | null;
  IMPERMEABLE_PCT: number | null;
  CANOPEE_DEFICIT_PCT: number | null;
  SENIORS_PCT: number | null;
  LIVING_ALONE_PCT: number | null;
  RENTER_PCT: number | null;
  MAJOR_REPAIRS_PCT: number | null;
  PRE_1960_HOUSING_PCT: number | null;
  LOW_INCOME_PCT: number | null;
  PILLAR1_ENV_EXPOSURE: number | null;
  PILLAR2_SOCIO_VULNERABILITY: number | null;
  CLIMATE_VULNERABILITY_INDEX: number | null;
  CLIMATE_RESILIENCY_SCORE: number | null;
  ENV_TERTILE: number | string | null;
  SOCIO_TERTILE: number | string | null;
  RISK_CATEGORY: string | null;
  /** Optional neighborhood/label used for graceful mock fallback & local search */
  _label?: string;
}

export type DAFeature = Feature<Polygon | MultiPolygon, DAProperties>;
export type DAFeatureCollection = FeatureCollection<Polygon | MultiPolygon, DAProperties>;

export interface SummaryStats {
  cma_code?: string;
  total_das?: number;
  valid_das?: number;
  suppressed_or_nan_das?: number;
  medians: Record<MetricKey, number>;
  /** Optional min/max metadata if provided in cma462_summary.json */
  ranges?: Partial<Record<MetricKey, { min: number; max: number }>>;
}

export interface WeightConfig {
  /** Weight for Pillar 1 (Environmental Exposure), 0 to 100 (default 50) */
  pillar1: number;
  /** Weight for Pillar 2 (Socioeconomic Vulnerability), 0 to 100 (default 50) */
  pillar2: number;
}

export interface BoundingBox {
  west: number;
  south: number;
  east: number;
  north: number;
}

export type SearchGeometry = Polygon | MultiPolygon | LineString | MultiLineString;

export interface SearchResultItem {
  id: string;
  label: string;
  sublabel?: string;
  lat: number;
  lon: number;
  bbox?: BoundingBox;
  hasRealExtent?: boolean;
  osmType?: 'N' | 'W' | 'R';
  osmId?: number;
  osmKind?: string;
  geometry?: SearchGeometry;
  dauid?: string;
  source: 'local-da' | 'photon' | 'nominatim';
}

export interface SearchHighlight {
  id: string;
  label: string;
  lat: number;
  lon: number;
  kind: 'point' | 'area';
  bbox?: BoundingBox;
  geometry?: SearchGeometry;
}

export interface MapViewState {
  longitude: number;
  latitude: number;
  zoom: number;
  pitch?: number;
  bearing?: number;
}
