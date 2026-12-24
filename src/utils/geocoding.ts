import type { BoundingBox, DAFeature, SearchResultItem } from '../types/climate';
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
        sublabel: label ? 'Dissemination Area (Greater Montreal)' : `Greater Montreal · Pop. ${f.properties.pop_total ?? 'NaN'}`,
        lat,
        lon,
        bbox,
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
          .map((item: { geometry?: { coordinates?: [number, number] }; properties?: Record<string, unknown> }, idx: number): SearchResultItem | null => {
            const coords = item.geometry?.coordinates;
            if (!coords || coords.length < 2) return null;
            const [lon, lat] = coords;
            if (!isInsideMontrealBbox(lon, lat)) return null;

            const p = item.properties ?? {};
            const name = String(p.name || p.street || p.city || trimmed);
            const parts = [p.housenumber && p.street ? `${p.housenumber} ${p.street}` : p.street, p.district, p.city, p.state]
              .filter(Boolean)
              .map(String)
              .filter((v, i, arr) => v !== name && arr.indexOf(v) === i);

            const extent = Array.isArray(p.extent) && p.extent.length === 4 ? (p.extent as number[]) : null;
            const bbox: BoundingBox | undefined = extent
              ? {
                  west: Math.min(extent[0], extent[2]),
                  south: Math.min(extent[1], extent[3]),
                  east: Math.max(extent[0], extent[2]),
                  north: Math.max(extent[1], extent[3]),
                }
              : {
                  west: lon - 0.015,
                  south: lat - 0.012,
                  east: lon + 0.015,
                  north: lat + 0.012,
                };

            return {
              id: `photon-${idx}-${lon.toFixed(4)}-${lat.toFixed(4)}`,
              label: name,
              sublabel: parts.join(', ') || 'Greater Montreal, QC',
              lat,
              lon,
              bbox,
              source: 'photon',
            };
          })
          .filter((x: SearchResultItem | null): x is SearchResultItem => x !== null);
      }
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') return localMatches;
    // Fallback to Nominatim if Photon is blocked or unavailable
    try {
      const nomUrl = new URL('https://nominatim.openstreetmap.org/search');
      nomUrl.searchParams.set('format', 'json');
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
              const bb = Array.isArray(item.boundingbox) && item.boundingbox.length === 4
                ? (item.boundingbox as string[]).map(Number)
                : null;
              const bbox: BoundingBox = bb
                ? { south: bb[0], north: bb[1], west: bb[2], east: bb[3] }
                : { west: lon - 0.015, south: lat - 0.012, east: lon + 0.015, north: lat + 0.012 };

              const displayName = String(item.display_name || trimmed);
              const [first, ...rest] = displayName.split(',').map((s) => s.trim());

              return {
                id: `nom-${idx}-${item.place_id ?? idx}`,
                label: first,
                sublabel: rest.slice(0, 3).join(', '),
                lat,
                lon,
                bbox,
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
