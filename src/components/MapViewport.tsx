import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { GeoJsonLayer } from '@deck.gl/layers';
import type { PickingInfo } from '@deck.gl/core';
import type {
  BoundingBox,
  DAFeature,
  DAFeatureCollection,
  Language,
  LayerId,
  MetricKey,
  SearchHighlight,
  SplitEnvMetric,
  SplitHousingMetric,
  ThemeMode,
  WeightConfig,
} from '../types/climate';
import { translateRiskCategory, type Translations } from '../i18n/translations';
import {
  computeEffectiveScores,
  formatMetricValue,
  getFeatureFillColor,
  getFeatureMetricValue,
} from '../utils/scoring';
import type { SavedCamera } from '../context/DashboardStateContext';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

const BASEMAP_STYLES: Record<ThemeMode, string> = {
  light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
};

export interface FlyTarget {
  center?: [number, number];
  zoom?: number;
  bounds?: BoundingBox;
  seq: number;
}

function buildSearchOutlineGeoJson(highlight: SearchHighlight | null) {
  if (!highlight) return null;
  if (highlight.geometry) {
    return {
      type: 'FeatureCollection' as const,
      features: [
        {
          type: 'Feature' as const,
          properties: { label: highlight.label },
          geometry: highlight.geometry,
        },
      ],
    };
  }
  if (highlight.kind === 'area' && highlight.bbox) {
    const { west, south, east, north } = highlight.bbox;
    return {
      type: 'FeatureCollection' as const,
      features: [
        {
          type: 'Feature' as const,
          properties: { label: highlight.label },
          geometry: {
            type: 'Polygon' as const,
            coordinates: [
              [
                [west, south],
                [east, south],
                [east, north],
                [west, north],
                [west, south],
              ],
            ],
          },
        },
      ],
    };
  }
  return null;
}

function createPinMarkerElement(label: string, theme: ThemeMode): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.style.pointerEvents = 'none';
  wrapper.style.display = 'flex';
  wrapper.style.flexDirection = 'column';
  wrapper.style.alignItems = 'center';

  const pill = document.createElement('div');
  pill.textContent = label;
  pill.style.maxWidth = '190px';
  pill.style.overflow = 'hidden';
  pill.style.textOverflow = 'ellipsis';
  pill.style.whiteSpace = 'nowrap';
  pill.style.fontSize = '11px';
  pill.style.fontWeight = '600';
  pill.style.lineHeight = '1.2';
  pill.style.padding = '3px 8px';
  pill.style.borderRadius = '9999px';
  pill.style.marginBottom = '4px';
  pill.style.boxShadow = '0 2px 8px rgba(15, 23, 42, 0.22)';
  if (theme === 'dark') {
    pill.style.background = 'rgba(17, 24, 39, 0.94)';
    pill.style.color = '#f8fafc';
    pill.style.border = '1px solid rgba(45, 212, 191, 0.55)';
  } else {
    pill.style.background = 'rgba(255, 255, 255, 0.96)';
    pill.style.color = '#0f172a';
    pill.style.border = '1px solid rgba(15, 118, 110, 0.45)';
  }

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('width', '28');
  svg.setAttribute('height', '34');
  svg.setAttribute('viewBox', '0 0 28 34');
  svg.style.display = 'block';
  svg.style.filter = 'drop-shadow(0 2px 5px rgba(15, 23, 42, 0.35))';

  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute(
    'd',
    'M14 1.5C7.1 1.5 1.5 7.1 1.5 14c0 8.6 10.6 17.5 11.8 18.5a1.1 1.1 0 0 0 1.4 0C15.9 31.5 26.5 22.6 26.5 14 26.5 7.1 20.9 1.5 14 1.5Z'
  );
  path.setAttribute('fill', theme === 'dark' ? '#14b8a6' : '#0f766e');
  path.setAttribute('stroke', theme === 'dark' ? '#0f172a' : '#ffffff');
  path.setAttribute('stroke-width', '2.2');

  const dot = document.createElementNS(svgNS, 'circle');
  dot.setAttribute('cx', '14');
  dot.setAttribute('cy', '13.5');
  dot.setAttribute('r', '4.2');
  dot.setAttribute('fill', '#ffffff');

  svg.appendChild(path);
  svg.appendChild(dot);

  wrapper.appendChild(pill);
  wrapper.appendChild(svg);
  return wrapper;
}

interface SingleMapPaneProps {
  paneId: string;
  geojson: DAFeatureCollection;
  activeLayer: LayerId;
  weights: WeightConfig;
  theme: ThemeMode;
  lang: Language;
  t: Translations;
  scaleMax: 1 | 100;
  selectedDauid: string | null;
  hoveredDauid: string | null;
  onHoverDa: (info: { feature: DAFeature | null; x: number; y: number; paneId: string }) => void;
  onClearHover: () => void;
  onSelectDa: (feature: DAFeature) => void;
  flyTarget: FlyTarget | null;
  initialCamera: SavedCamera;
  onSaveCamera?: (cam: SavedCamera) => void;
  onViewportBoundsChange?: (bounds: BoundingBox) => void;
  externalCamera?: { center: [number, number]; zoom: number; bearing: number; pitch: number; sourceId: string } | null;
  onCameraMove?: (cam: { center: [number, number]; zoom: number; bearing: number; pitch: number; sourceId: string }) => void;
  showNavControls?: boolean;
  searchHighlight?: SearchHighlight | null;
}

function SingleMapPane({
  paneId,
  geojson,
  activeLayer,
  weights,
  theme,
  scaleMax,
  selectedDauid,
  hoveredDauid,
  onHoverDa,
  onClearHover,
  onSelectDa,
  flyTarget,
  initialCamera,
  onSaveCamera,
  onViewportBoundsChange,
  externalCamera,
  onCameraMove,
  showNavControls = true,
  searchHighlight,
}: SingleMapPaneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const overlayRef = useRef<MapboxOverlay | null>(null);
  const searchMarkerRef = useRef<maplibregl.Marker | null>(null);
  const currentThemeRef = useRef<ThemeMode>(theme);
  const initialCameraRef = useRef<SavedCamera>(initialCamera);
  const isSyncingRef = useRef(false);
  const lastFlySeqRef = useRef<number>(0);
  const [overlayReady, setOverlayReady] = useState(false);

  const onHoverRef = useRef(onHoverDa);
  onHoverRef.current = onHoverDa;
  const onClearHoverRef = useRef(onClearHover);
  onClearHoverRef.current = onClearHover;
  const onSelectRef = useRef(onSelectDa);
  onSelectRef.current = onSelectDa;
  const onBoundsRef = useRef(onViewportBoundsChange);
  onBoundsRef.current = onViewportBoundsChange;
  const onCameraMoveRef = useRef(onCameraMove);
  onCameraMoveRef.current = onCameraMove;
  const onSaveCameraRef = useRef(onSaveCamera);
  onSaveCameraRef.current = onSaveCamera;

  // Initialize MapLibre + Deck.gl MapboxOverlay once per pane mount
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const cam = initialCameraRef.current;
    const map = new maplibregl.Map({
      container,
      style: BASEMAP_STYLES[currentThemeRef.current],
      center: cam.center,
      zoom: cam.zoom,
      bearing: cam.bearing,
      pitch: cam.pitch,
      minZoom: 8.5,
      maxZoom: 17.5,
      attributionControl: { compact: true },
    });

    if (showNavControls) {
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    }

    mapRef.current = map;

    let cancelled = false;

    const emitBoundsAndSave = () => {
      if (onBoundsRef.current) {
        const b = map.getBounds();
        onBoundsRef.current({
          west: b.getWest(),
          south: b.getSouth(),
          east: b.getEast(),
          north: b.getNorth(),
        });
      }
      if (onSaveCameraRef.current) {
        const c = map.getCenter();
        onSaveCameraRef.current({
          center: [c.lng, c.lat],
          zoom: map.getZoom(),
          bearing: map.getBearing(),
          pitch: map.getPitch(),
        });
      }
    };

    const mountOverlay = () => {
      if (cancelled || overlayRef.current) return;
      const overlay = new MapboxOverlay({
        interleaved: false,
        layers: [],
      });
      map.addControl(overlay as unknown as maplibregl.IControl);
      overlayRef.current = overlay;
      setOverlayReady(true);
    };

    map.on('style.load', mountOverlay);
    map.on('load', () => {
      mountOverlay();
      emitBoundsAndSave();
    });
    map.on('moveend', emitBoundsAndSave);

    map.on('move', () => {
      if (isSyncingRef.current || !onCameraMoveRef.current) return;
      const c = map.getCenter();
      onCameraMoveRef.current({
        center: [c.lng, c.lat],
        zoom: map.getZoom(),
        bearing: map.getBearing(),
        pitch: map.getPitch(),
        sourceId: paneId,
      });
    });

    const handleCanvasLeave = () => {
      if (containerRef.current) {
        containerRef.current.style.cursor = 'grab';
      }
      onClearHoverRef.current();
    };

    const handleControlPointerOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('.maplibregl-ctrl')) {
        handleCanvasLeave();
      }
    };

    const canvas = map.getCanvas();
    const canvasContainer = map.getCanvasContainer();
    canvas.addEventListener('pointerleave', handleCanvasLeave);
    canvas.addEventListener('mouseleave', handleCanvasLeave);
    canvasContainer.addEventListener('pointerleave', handleCanvasLeave);
    canvasContainer.addEventListener('mouseleave', handleCanvasLeave);
    container.addEventListener('pointerover', handleControlPointerOver);

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(container);

    return () => {
      cancelled = true;
      canvas.removeEventListener('pointerleave', handleCanvasLeave);
      canvas.removeEventListener('mouseleave', handleCanvasLeave);
      canvasContainer.removeEventListener('pointerleave', handleCanvasLeave);
      canvasContainer.removeEventListener('mouseleave', handleCanvasLeave);
      container.removeEventListener('pointerover', handleControlPointerOver);
      if (onSaveCameraRef.current) {
        const c = map.getCenter();
        onSaveCameraRef.current({
          center: [c.lng, c.lat],
          zoom: map.getZoom(),
          bearing: map.getBearing(),
          pitch: map.getPitch(),
        });
      }
      resizeObserver.disconnect();
      searchMarkerRef.current?.remove();
      searchMarkerRef.current = null;
      setOverlayReady(false);
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
    };
  }, [paneId, showNavControls]);

  // Render searched location pin marker on the map
  useEffect(() => {
    const map = mapRef.current;
    searchMarkerRef.current?.remove();
    searchMarkerRef.current = null;

    if (!map || !searchHighlight) return;

    const el = createPinMarkerElement(searchHighlight.label, theme);
    const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
      .setLngLat([searchHighlight.lon, searchHighlight.lat])
      .addTo(map);
    searchMarkerRef.current = marker;

    return () => {
      marker.remove();
      if (searchMarkerRef.current === marker) {
        searchMarkerRef.current = null;
      }
    };
  }, [searchHighlight, theme, overlayReady]);

  // Switch Carto Positron / Dark Matter basemap when theme toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map || currentThemeRef.current === theme) return;
    currentThemeRef.current = theme;
    map.setStyle(BASEMAP_STYLES[theme]);
  }, [theme]);

  // Sync camera from sibling map in Split View
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !externalCamera || externalCamera.sourceId === paneId) return;
    isSyncingRef.current = true;
    map.jumpTo({
      center: externalCamera.center,
      zoom: externalCamera.zoom,
      bearing: externalCamera.bearing,
      pitch: externalCamera.pitch,
    });
    requestAnimationFrame(() => {
      isSyncingRef.current = false;
    });
  }, [externalCamera, paneId]);

  // Fly to search result or ranked DA
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyTarget || flyTarget.seq === lastFlySeqRef.current) return;
    lastFlySeqRef.current = flyTarget.seq;

    if (flyTarget.bounds) {
      const { west, south, east, north } = flyTarget.bounds;
      const isTinyPoint = Math.abs(east - west) < 0.002 && Math.abs(north - south) < 0.002;
      if (isTinyPoint && flyTarget.center) {
        map.flyTo({ center: flyTarget.center, zoom: flyTarget.zoom ?? 14, duration: 900 });
      } else {
        map.fitBounds(
          [
            [west, south],
            [east, north],
          ],
          { padding: 90, maxZoom: 14.5, duration: 900 }
        );
      }
    } else if (flyTarget.center) {
      map.flyTo({ center: flyTarget.center, zoom: flyTarget.zoom ?? 13.5, duration: 900 });
    }
  }, [flyTarget]);

  // Update Deck.gl GeoJsonLayer whenever data, active layer, weights, theme, hover, or selection changes
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay || !overlayReady) return;

    // Subtle low-opacity borders so DA shapes stay legible without cluttering Carto street labels
    const strokeBase: [number, number, number, number] =
      theme === 'dark' ? [148, 163, 184, 80] : [15, 23, 42, 65];
    const strokeSelected: [number, number, number, number] =
      theme === 'dark' ? [248, 250, 252, 255] : [15, 23, 42, 255];
    const strokeHovered: [number, number, number, number] =
      theme === 'dark' ? [45, 212, 191, 255] : [13, 148, 136, 255];

    const layer = new GeoJsonLayer<DAFeature['properties']>({
      id: `cma462-da-layer-${paneId}`,
      data: geojson,
      opacity: 0.5,
      pickable: true,
      stroked: true,
      filled: true,
      extruded: false,
      lineWidthUnits: 'pixels',
      lineWidthMinPixels: 0.5,
      getFillColor: (d) =>
        getFeatureFillColor(d.properties, activeLayer, weights, theme, scaleMax, 255),
      getLineColor: (d) => {
        const id = d.properties?.dauid;
        if (id && id === selectedDauid) return strokeSelected;
        if (id && id === hoveredDauid) return strokeHovered;
        return strokeBase;
      },
      getLineWidth: (d) => {
        const id = d.properties?.dauid;
        if (id && id === selectedDauid) return 2.8;
        if (id && id === hoveredDauid) return 2.0;
        return 0.6;
      },
      updateTriggers: {
        getFillColor: [activeLayer, weights.pillar1, weights.pillar2, theme, scaleMax],
        getLineColor: [selectedDauid, hoveredDauid, theme],
        getLineWidth: [selectedDauid, hoveredDauid],
      },
      onHover: (info: PickingInfo) => {
        const feature = (info.object as DAFeature | undefined) ?? null;
        if (containerRef.current) {
          containerRef.current.style.cursor = feature ? 'pointer' : 'grab';
        }
        onHoverRef.current({
          feature,
          x: info.x ?? 0,
          y: info.y ?? 0,
          paneId,
        });
      },
      onClick: (info: PickingInfo) => {
        const feature = info.object as DAFeature | undefined;
        if (feature) {
          onSelectRef.current(feature);
        }
      },
    });

    const layers = [layer];

    const searchOutlineData = buildSearchOutlineGeoJson(searchHighlight ?? null);
    if (searchOutlineData) {
      const haloColor: [number, number, number, number] =
        theme === 'dark' ? [15, 23, 42, 225] : [255, 255, 255, 235];
      const outlineColor: [number, number, number, number] =
        theme === 'dark' ? [45, 212, 191, 255] : [15, 118, 110, 255];
      const tintFill: [number, number, number, number] =
        theme === 'dark' ? [45, 212, 191, 26] : [15, 118, 110, 20];

      layers.push(
        new GeoJsonLayer({
          id: `search-area-halo-${paneId}`,
          data: searchOutlineData,
          pickable: false,
          filled: true,
          stroked: true,
          extruded: false,
          lineWidthUnits: 'pixels',
          lineWidthMinPixels: 5,
          getFillColor: tintFill,
          getLineColor: haloColor,
          getLineWidth: 5,
          updateTriggers: {
            getFillColor: [theme],
            getLineColor: [theme],
          },
        }) as unknown as GeoJsonLayer<DAFeature['properties']>
      );

      layers.push(
        new GeoJsonLayer({
          id: `search-area-outline-${paneId}`,
          data: searchOutlineData,
          pickable: false,
          filled: false,
          stroked: true,
          extruded: false,
          lineWidthUnits: 'pixels',
          lineWidthMinPixels: 2.5,
          getLineColor: outlineColor,
          getLineWidth: 2.5,
          updateTriggers: {
            getLineColor: [theme],
          },
        }) as unknown as GeoJsonLayer<DAFeature['properties']>
      );
    }

    overlay.setProps({ layers });
  }, [
    geojson,
    activeLayer,
    weights,
    theme,
    scaleMax,
    selectedDauid,
    hoveredDauid,
    paneId,
    overlayReady,
    searchHighlight,
  ]);

  return (
    <div
      ref={containerRef}
      onPointerLeave={onClearHover}
      onMouseLeave={onClearHover}
      className="relative w-full h-full"
    />
  );
}

export interface MapViewportProps {
  geojson: DAFeatureCollection;
  activeLayer: LayerId;
  weights: WeightConfig;
  theme: ThemeMode;
  lang: Language;
  t: Translations;
  scaleMax: 1 | 100;
  selectedDauid: string | null;
  onSelectDa: (feature: DAFeature) => void;
  flyTarget: FlyTarget | null;
  initialCamera: SavedCamera;
  onSaveCamera: (cam: SavedCamera) => void;
  onViewportBoundsChange: (bounds: BoundingBox) => void;
  splitView: boolean;
  splitLeftMetric: SplitEnvMetric;
  splitRightMetric: SplitHousingMetric;
  onChangeSplitLeft: (m: SplitEnvMetric) => void;
  onChangeSplitRight: (m: SplitHousingMetric) => void;
  searchHighlight?: SearchHighlight | null;
  clearHoverRef?: MutableRefObject<(() => void) | null>;
}

export function MapViewport({
  geojson,
  activeLayer,
  weights,
  theme,
  lang,
  t,
  scaleMax,
  selectedDauid,
  onSelectDa,
  flyTarget,
  initialCamera,
  onSaveCamera,
  onViewportBoundsChange,
  splitView,
  splitLeftMetric,
  splitRightMetric,
  onChangeSplitLeft,
  onChangeSplitRight,
  searchHighlight,
  clearHoverRef,
}: MapViewportProps) {
  const [hoverInfo, setHoverInfo] = useState<{
    feature: DAFeature | null;
    x: number;
    y: number;
    paneId: string;
  }>({ feature: null, x: 0, y: 0, paneId: 'main' });

  const [syncedCamera, setSyncedCamera] = useState<{
    center: [number, number];
    zoom: number;
    bearing: number;
    pitch: number;
    sourceId: string;
  } | null>(null);

  const clearHover = useCallback(() => {
    setHoverInfo((prev) => (prev.feature ? { feature: null, x: 0, y: 0, paneId: prev.paneId } : prev));
  }, []);

  useEffect(() => {
    if (!clearHoverRef) return;
    clearHoverRef.current = clearHover;
    return () => {
      if (clearHoverRef.current === clearHover) {
        clearHoverRef.current = null;
      }
    };
  }, [clearHoverRef, clearHover]);

  useEffect(() => {
    clearHover();
  }, [splitView, clearHover]);

  const handleHover = useCallback(
    (info: { feature: DAFeature | null; x: number; y: number; paneId: string }) => {
      setHoverInfo(info);
    },
    []
  );

  const handleCameraMove = useCallback(
    (cam: { center: [number, number]; zoom: number; bearing: number; pitch: number; sourceId: string }) => {
      setSyncedCamera(cam);
    },
    []
  );

  const hoveredDauid = hoverInfo.feature?.properties?.dauid ?? null;

  const tooltipLayer: LayerId = useMemo(() => {
    if (!splitView) return activeLayer;
    return hoverInfo.paneId === 'split-left' ? splitLeftMetric : splitRightMetric;
  }, [splitView, activeLayer, hoverInfo.paneId, splitLeftMetric, splitRightMetric]);

  const renderTooltip = () => {
    const f = hoverInfo.feature;
    if (!f) return null;
    const p = f.properties;
    const scores = computeEffectiveScores(p, weights, scaleMax);
    const isHeatLayer = tooltipLayer === 'TEMP_SURF_DEV_MEAN';
    const isMissingHeat = isHeatLayer && p.TEMP_SURF_DEV_MEAN === null;

    let valueText: string;
    if (tooltipLayer === 'BIVARIATE_MATRIX') {
      if (scores.vulnerability === null) {
        valueText = t.inspectorNoData;
      } else {
        const p1Str = formatMetricValue('PILLAR1_ENV_EXPOSURE', scores.pillar1, lang, scaleMax);
        const p2Str = formatMetricValue('PILLAR2_SOCIO_VULNERABILITY', scores.pillar2, lang, scaleMax);
        valueText = `P1: ${p1Str} · P2: ${p2Str}`;
      }
    } else {
      const val = getFeatureMetricValue(p, tooltipLayer as MetricKey, weights, scaleMax);
      valueText = val === null ? t.inspectorNoData : formatMetricValue(tooltipLayer as MetricKey, val, lang, scaleMax);
    }

    const leftOffset =
      splitView && hoverInfo.paneId === 'split-right' && typeof window !== 'undefined' && window.innerWidth >= 768
        ? window.innerWidth / 2 + hoverInfo.x
        : hoverInfo.x;

    return (
      <div
        className="pointer-events-none fixed z-30 max-w-[280px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md px-3 py-2.5 shadow-lg text-xs"
        style={{
          left: Math.min(leftOffset + 16, (typeof window !== 'undefined' ? window.innerWidth : 1200) - 295),
          top: Math.max(68, Math.min(hoverInfo.y + 72, (typeof window !== 'undefined' ? window.innerHeight : 800) - 160)),
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {t.tooltipDaPrefix} {p.dauid}
          </span>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {t.tooltipPopPrefix} {p.pop_total !== null ? p.pop_total.toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA') : 'NaN'}
          </span>
        </div>
        {p._label && (
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">{p._label}</p>
        )}
        <div className="mt-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between gap-2">
          <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
            {t.layers[tooltipLayer].shortLabel}
          </span>
          <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
            {valueText}
          </span>
        </div>
        <p className="mt-1 text-[10px] leading-snug text-slate-600 dark:text-slate-300">
          {translateRiskCategory(p.RISK_CATEGORY, lang)}
        </p>
        {isMissingHeat ? (
          <p className="mt-1 text-[10px] leading-snug text-slate-500 dark:text-slate-400">
            {t.heatMissingNote}
          </p>
        ) : isHeatLayer ? (
          <p className="mt-1 text-[10px] leading-snug text-slate-500 dark:text-slate-400">
            {t.heatScaleNote}
          </p>
        ) : null}
        <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">{t.tooltipClickInspect}</p>
      </div>
    );
  };

  if (!splitView) {
    return (
      <div
        className="w-full h-full relative"
        onPointerLeave={clearHover}
        onMouseLeave={clearHover}
      >
        <SingleMapPane
          paneId="main"
          geojson={geojson}
          activeLayer={activeLayer}
          weights={weights}
          theme={theme}
          lang={lang}
          t={t}
          scaleMax={scaleMax}
          selectedDauid={selectedDauid}
          hoveredDauid={hoveredDauid}
          onHoverDa={handleHover}
          onClearHover={clearHover}
          onSelectDa={onSelectDa}
          flyTarget={flyTarget}
          initialCamera={initialCamera}
          onSaveCamera={onSaveCamera}
          onViewportBoundsChange={onViewportBoundsChange}
          showNavControls
          searchHighlight={searchHighlight}
        />
        {renderTooltip()}
      </div>
    );
  }

  return (
    <div
      className="w-full h-full grid grid-cols-1 md:grid-cols-2 relative"
      onPointerLeave={clearHover}
      onMouseLeave={clearHover}
    >
      {/* Left Split Pane: Environmental Exposure */}
      <div className="relative w-full h-full min-h-0 border-b md:border-b-0 md:border-r border-slate-300 dark:border-slate-700">
        <SingleMapPane
          paneId="split-left"
          geojson={geojson}
          activeLayer={splitLeftMetric}
          weights={weights}
          theme={theme}
          lang={lang}
          t={t}
          scaleMax={scaleMax}
          selectedDauid={selectedDauid}
          hoveredDauid={hoveredDauid}
          onHoverDa={handleHover}
          onClearHover={clearHover}
          onSelectDa={onSelectDa}
          flyTarget={flyTarget}
          initialCamera={initialCamera}
          onSaveCamera={onSaveCamera}
          onViewportBoundsChange={onViewportBoundsChange}
          externalCamera={syncedCamera}
          onCameraMove={handleCameraMove}
          showNavControls={false}
          searchHighlight={searchHighlight}
        />
        <div
          onPointerEnter={clearHover}
          className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/92 dark:bg-[#111827]/92 backdrop-blur-md px-2.5 py-1.5 shadow-sm max-w-[calc(100%-24px)]"
        >
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap pr-1 hidden xl:inline">
            {t.splitLeftTitle}
          </span>
          <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-md overflow-x-auto">
            <button
              type="button"
              onClick={() => onChangeSplitLeft('TEMP_SURF_DEV_MEAN')}
              className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                splitLeftMetric === 'TEMP_SURF_DEV_MEAN'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.layers.TEMP_SURF_DEV_MEAN.shortLabel}
            </button>
            <button
              type="button"
              onClick={() => onChangeSplitLeft('IMPERMEABLE_PCT')}
              className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                splitLeftMetric === 'IMPERMEABLE_PCT'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.layers.IMPERMEABLE_PCT.shortLabel}
            </button>
            <button
              type="button"
              onClick={() => onChangeSplitLeft('CANOPEE_DEFICIT_PCT')}
              className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                splitLeftMetric === 'CANOPEE_DEFICIT_PCT'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.layers.CANOPEE_DEFICIT_PCT.shortLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Right Split Pane: Housing Fragility */}
      <div className="relative w-full h-full min-h-0">
        <SingleMapPane
          paneId="split-right"
          geojson={geojson}
          activeLayer={splitRightMetric}
          weights={weights}
          theme={theme}
          lang={lang}
          t={t}
          scaleMax={scaleMax}
          selectedDauid={selectedDauid}
          hoveredDauid={hoveredDauid}
          onHoverDa={handleHover}
          onClearHover={clearHover}
          onSelectDa={onSelectDa}
          flyTarget={flyTarget}
          initialCamera={initialCamera}
          externalCamera={syncedCamera}
          onCameraMove={handleCameraMove}
          showNavControls
          searchHighlight={searchHighlight}
        />
        <div
          onPointerEnter={clearHover}
          className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/92 dark:bg-[#111827]/92 backdrop-blur-md px-2.5 py-1.5 shadow-sm max-w-[calc(100%-24px)]"
        >
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap pr-1 hidden xl:inline">
            {t.splitRightTitle}
          </span>
          <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-md">
            <button
              type="button"
              onClick={() => onChangeSplitRight('MAJOR_REPAIRS_PCT')}
              className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                splitRightMetric === 'MAJOR_REPAIRS_PCT'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.layers.MAJOR_REPAIRS_PCT.shortLabel}
            </button>
            <button
              type="button"
              onClick={() => onChangeSplitRight('PRE_1960_HOUSING_PCT')}
              className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                splitRightMetric === 'PRE_1960_HOUSING_PCT'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.layers.PRE_1960_HOUSING_PCT.shortLabel}
            </button>
          </div>
        </div>
      </div>
      {renderTooltip()}
    </div>
  );
}
