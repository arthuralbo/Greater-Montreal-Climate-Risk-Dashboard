import type { BoundingBox, DAFeature, SearchGeometry, SearchResultItem } from '../types/climate';
import { getFeatureBounds, getFeatureCenter } from './scoring';

// Greater Montreal (CMA 462) strict bounding box: west, south, east, north
export const MONTREAL_BBOX: BoundingBox = {
  west: -74.3,
  south: 45.2,
  east: -73.1,
  north: 45.9,
};

function isInsideMontrealBbox(lon: number, lat: number): boolean {
  return (
    lon >= MONTREAL_BBOX.west &&
    lon <= MONTREAL_BBOX.east &&
    lat >= MONTREAL_BBOX.south &&
    lat <= MONTREAL_BBOX.north
  );
}

function normalizeOsmType(raw: unknown): 'N' | 'W' | 'R' | undefined {
  if (typeof raw !== 'string') return undefined;
  const upper = raw.trim().toUpperCase();
  if (upper === 'N' || upper === 'NODE') return 'N';
  if (upper === 'W' || upper === 'WAY') return 'W';
  if (upper === 'R' || upper === 'RELATION') return 'R';
  return undefined;
}

function extractSearchGeometry(raw: unknown): SearchGeometry | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const g = raw as { type?: string; coordinates?: unknown };
  if (
    (g.type === 'Polygon' ||
      g.type === 'MultiPolygon' ||
      g.type === 'LineString' ||
      g.type === 'MultiLineString') &&
    Array.isArray(g.coordinates)
  ) {
    return g as SearchGeometry;
  }
  return undefined;
}

/**
 * Fetches the exact OSM GeoJSON boundary (polygon/street line) for a Photon/Nominatim result
 * so searched neighborhoods, boroughs, cities, parks, or streets show their true outline on the map.
 */
export async function fetchOsmBoundaryGeometry(
  osmType: 'N' | 'W' | 'R',
  osmId: number,
  signal?: AbortSignal
): Promise<SearchGeometry | null> {
  if (osmType === 'N' || !Number.isFinite(osmId)) return null;
  try {
    const url = new URL('https://nominatim.openstreetmap.org/lookup');
    url.searchParams.set('osm_ids', `${osmType}${osmId}`);
    url.searchParams.set('format', 'geojson');
    url.searchParams.set('polygon_geojson', '1');
    url.searchParams.set('polygon_threshold', '0.0002');

    const res = await fetch(url.toString(), { signal });
    if (!res.ok) return null;
    const data = await res.json();
    const first = Array.isArray(data?.features) ? data.features[0] : null;
    return extractSearchGeometry(first?.geometry) ?? null;
  } catch {
    return null;
  }
}

/**
 * Searches local DAUIDs & labels first, then queries OpenStreetMap Photon API
 * (with Nominatim fallback) strictly bounded to Greater Montreal (-74.3, 45.2, -73.1, 45.9).
 */
export async function searchGreaterMontreal(
  query: string,
  features: DAFeature[],
  signal?: AbortSignal
): Promise<SearchResultItem[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const lower = trimmed.toLowerCase();
  const localMatches: SearchResultItem[] = [];

  for (const f of features) {
    const dauid = String(f.properties?.dauid ?? '');
    const label = f.properties?._label ? String(f.properties._label) : '';
    if (dauid.includes(trimmed) || (label && label.toLowerCase().includes(lower))) {
      const [lon, lat] = getFeatureCenter(f);
      const bbox = getFeatureBounds(f);
      localMatches.push({
        id: `da-${dauid}`,
        label: label ? `${dauid} · ${label}` : `DA ${dauid}`,
        sublabel: label
          ? 'Dissemination Area (Greater Montreal)'
          : `Greater Montreal · Pop. ${f.properties.pop_total ?? 'NaN'}`,
        lat,
        lon,
        bbox,
        hasRealExtent: true,
        geometry: f.geometry,
        dauid,
        source: 'local-da',
      });
      if (localMatches.length >= 6) break;
    }
  }

  // If user is typing a pure 8-digit DAUID prefix, return local matches immediately
  if (/^\d{4,}$/.test(trimmed) && localMatches.length > 0) {
    return localMatches;
  }

  // Query Photon API bounded to Greater Montreal
  let remoteMatches: SearchResultItem[] = [];
  try {
    const photonUrl = new URL('https://photon.komoot.io/api/');
    photonUrl.searchParams.set('q', trimmed);
    photonUrl.searchParams.set(
      'bbox',
      `${MONTREAL_BBOX.west},${MONTREAL_BBOX.south},${MONTREAL_BBOX.east},${MONTREAL_BBOX.north}`
    );
    photonUrl.searchParams.set('limit', '6');

    const res = await fetch(photonUrl.toString(), { signal });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.features)) {
        remoteMatches = data.features
          .map(
            (
              item: { geometry?: { coordinates?: [number, number] }; properties?: Record<string, unknown> },
              idx: number
            ): SearchResultItem | null => {
              const coords = item.geometry?.coordinates;
              if (!coords || coords.length < 2) return null;
              const [lon, lat] = coords;
              if (!isInsideMontrealBbox(lon, lat)) return null;

              const p = item.properties ?? {};
              const streetAddr = p.housenumber && p.street ? `${p.housenumber} ${p.street}` : null;
              const name = String(p.name || streetAddr || p.street || p.city || trimmed);
              const parts = [streetAddr, p.street, p.district, p.city, p.state]
                .filter(Boolean)
                .map(String)
                .filter((v, i, arr) => v !== name && arr.indexOf(v) === i);

              const extent = Array.isArray(p.extent) && p.extent.length === 4 ? (p.extent as number[]) : null;
              const hasRealExtent = Boolean(
                extent &&
                  Math.abs(extent[2] - extent[0]) > 0.0002 &&
                  Math.abs(extent[3] - extent[1]) > 0.0002
              );
              const bbox: BoundingBox | undefined = extent
                ? {
                    west: Math.min(extent[0], extent[2]),
                    south: Math.min(extent[1], extent[3]),
                    east: Math.max(extent[0], extent[2]),
                    north: Math.max(extent[1], extent[3]),
                  }
                : undefined;

              const osmType = normalizeOsmType(p.osm_type);
              const osmId = typeof p.osm_id === 'number' ? p.osm_id : Number(p.osm_id) || undefined;
              const osmKind = typeof p.type === 'string' ? p.type : undefined;

              return {
                id: `photon-${idx}-${lon.toFixed(4)}-${lat.toFixed(4)}`,
                label: name,
                sublabel: parts.join(', ') || 'Greater Montreal, QC',
                lat,
                lon,
                bbox,
                hasRealExtent,
                osmType,
                osmId,
                osmKind,
                source: 'photon',
              };
            }
          )
          .filter((x: SearchResultItem | null): x is SearchResultItem => x !== null);
      }
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') return localMatches;
    // Fallback to Nominatim if Photon is blocked or unavailable
    try {
      const nomUrl = new URL('https://nominatim.openstreetmap.org/search');
      nomUrl.searchParams.set('format', 'json');
      nomUrl.searchParams.set('polygon_geojson', '1');
      nomUrl.searchParams.set('polygon_threshold', '0.0002');
      nomUrl.searchParams.set('q', trimmed);
      nomUrl.searchParams.set(
        'viewbox',
        `${MONTREAL_BBOX.west},${MONTREAL_BBOX.north},${MONTREAL_BBOX.east},${MONTREAL_BBOX.south}`
      );
      nomUrl.searchParams.set('bounded', '1');
      nomUrl.searchParams.set('limit', '6');

      const res = await fetch(nomUrl.toString(), { signal });
      if (res.ok) {
        const items = await res.json();
        if (Array.isArray(items)) {
          remoteMatches = items
            .map((item: Record<string, unknown>, idx: number): SearchResultItem | null => {
              const lat = Number(item.lat);
              const lon = Number(item.lon);
              if (!Number.isFinite(lat) || !Number.isFinite(lon) || !isInsideMontrealBbox(lon, lat)) {
                return null;
              }
              const bb =
                Array.isArray(item.boundingbox) && item.boundingbox.length === 4
                  ? (item.boundingbox as string[]).map(Number)
                  : null;
              const bbox: BoundingBox | undefined = bb
                ? { south: bb[0], north: bb[1], west: bb[2], east: bb[3] }
                : undefined;
              const hasRealExtent = Boolean(
                bbox &&
                  Math.abs(bbox.east - bbox.west) > 0.0005 &&
                  Math.abs(bbox.north - bbox.south) > 0.0005
              );

              const displayName = String(item.display_name || trimmed);
              const [first, ...rest] = displayName.split(',').map((s) => s.trim());

              return {
                id: `nom-${idx}-${item.place_id ?? idx}`,
                label: first,
                sublabel: rest.slice(0, 3).join(', '),
                lat,
                lon,
                bbox,
                hasRealExtent,
                osmType: normalizeOsmType(item.osm_type),
                osmId: typeof item.osm_id === 'number' ? item.osm_id : Number(item.osm_id) || undefined,
                osmKind: typeof item.type === 'string' ? item.type : undefined,
                geometry: extractSearchGeometry(item.geojson),
                source: 'nominatim',
              };
            })
            .filter((x: SearchResultItem | null): x is SearchResultItem => x !== null);
        }
      }
    } catch {
      // Ignore network errors, return local matches
    }
  }

  return [...localMatches, ...remoteMatches].slice(0, 8);
}
