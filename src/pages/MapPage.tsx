import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/TopBar';
import { MapViewport, type FlyTarget } from '../components/MapViewport';
import { LayersDrawer } from '../components/LayersDrawer';
import { SummaryPill } from '../components/SummaryPill';
import { DynamicLegend } from '../components/DynamicLegend';
import { DaInspectorDrawer } from '../components/DaInspectorDrawer';
import {
  WelcomeModal,
  hasSeenWelcomeModal,
  markWelcomeModalSeen,
} from '../components/WelcomeModal';
import { useDashboardState } from '../context/DashboardStateContext';
import type { ClimateDataState } from '../hooks/useClimateData';
import type {
  BoundingBox,
  DAFeature,
  Language,
  SearchResultItem,
  ThemeMode,
} from '../types/climate';
import type { Translations } from '../i18n/translations';
import { getFeatureBounds, getFeatureCenter } from '../utils/scoring';
import { fetchOsmBoundaryGeometry } from '../utils/geocoding';

interface MapPageProps {
  data: ClimateDataState;
  lang: Language;
  onToggleLang: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  t: Translations;
}

export function MapPage({
  data,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  t,
}: MapPageProps) {
  const {
    activeLayer,
    setActiveLayer,
    weights,
    setWeights,
    splitView,
    setSplitView,
    splitLeftMetric,
    setSplitLeftMetric,
    splitRightMetric,
    setSplitRightMetric,
    layersOpen,
    setLayersOpen,
    weightsAccordionOpen,
    setWeightsAccordionOpen,
    rankTab,
    setRankTab,
    summaryOpen,
    setSummaryOpen,
    selectedDauid,
    setSelectedDauid,
    inspectorChartMode,
    setInspectorChartMode,
    searchQuery,
    setSearchQuery,
    searchBounds,
    setSearchBounds,
    searchAreaLabel,
    setSearchAreaLabel,
    searchHighlight,
    setSearchHighlight,
    savedCamera,
    setSavedCamera,
  } = useDashboardState();

  // Ephemeral per-mount viewport bounds & fly target trigger
  const [viewportBounds, setViewportBounds] = useState<BoundingBox | null>(null);
  const [flyTarget, setFlyTarget] = useState<FlyTarget | null>(null);
  const [isWelcomeOpen, setIsWelcomeOpen] = useState<boolean>(() => !hasSeenWelcomeModal());
  const clearMapHoverRef = useRef<(() => void) | null>(null);
  const boundaryAbortRef = useRef<AbortController | null>(null);
  const navigate = useNavigate();

  const clearHover = useCallback(() => {
    clearMapHoverRef.current?.();
  }, []);

  const handleDismissWelcome = useCallback(() => {
    markWelcomeModalSeen();
    setIsWelcomeOpen(false);
  }, []);

  const handleOpenWelcome = useCallback(() => {
    clearHover();
    setIsWelcomeOpen(true);
  }, [clearHover]);

  const handleOpenMethodologyFromWelcome = useCallback(() => {
    markWelcomeModalSeen();
    setIsWelcomeOpen(false);
    navigate('/methodology');
  }, [navigate]);

  const selectedDa = useMemo(
    () =>
      selectedDauid
        ? data.geojson.features.find((f) => f.properties.dauid === selectedDauid) ?? null
        : null,
    [data.geojson.features, selectedDauid]
  );

  const handleSelectDa = useCallback(
    (feature: DAFeature) => {
      setSelectedDauid(feature.properties.dauid);
    },
    [setSelectedDauid]
  );

  const handleSelectSearchResult = useCallback(
    (item: SearchResultItem) => {
      boundaryAbortRef.current?.abort();
      boundaryAbortRef.current = null;

      const isArea = Boolean(
        item.geometry || (item.hasRealExtent && item.osmKind !== 'house' && item.osmType !== 'N')
      );
      const highlightId = `${item.id}-${Date.now()}`;

      setFlyTarget((prev) => ({
        center: [item.lon, item.lat],
        bounds: isArea ? item.bbox : undefined,
        zoom: item.dauid ? 14.2 : isArea ? 13.0 : 15.2,
        seq: (prev?.seq ?? 0) + 1,
      }));

      setSearchHighlight({
        id: highlightId,
        label: item.label,
        lat: item.lat,
        lon: item.lon,
        kind: isArea ? 'area' : 'point',
        bbox: isArea ? item.bbox : undefined,
        geometry: item.geometry,
      });

      // Upgrade area/street results from bbox to their exact OSM GeoJSON boundary when available
      if (!item.geometry && item.osmType && item.osmType !== 'N' && item.osmId) {
        const controller = new AbortController();
        boundaryAbortRef.current = controller;
        fetchOsmBoundaryGeometry(item.osmType, item.osmId, controller.signal).then((geom) => {
          if (!geom || controller.signal.aborted) return;
          setSearchHighlight((prev) =>
            prev && prev.id === highlightId
              ? { ...prev, kind: 'area', geometry: geom }
              : prev
          );
        });
      }

      if (item.dauid) {
        const matched = data.geojson.features.find((f) => f.properties.dauid === item.dauid);
        if (matched) {
          setSelectedDauid(matched.properties.dauid);
          setSearchBounds(null);
          setSearchAreaLabel(null);
          return;
        }
      }

      if (item.bbox) {
        setSearchBounds(item.bbox);
        setSearchAreaLabel(item.label);
      } else {
        setSearchBounds({
          west: item.lon - 0.012,
          south: item.lat - 0.009,
          east: item.lon + 0.012,
          north: item.lat + 0.009,
        });
        setSearchAreaLabel(item.label);
      }
    },
    [
      data.geojson.features,
      setSelectedDauid,
      setSearchBounds,
      setSearchAreaLabel,
      setSearchHighlight,
    ]
  );

  const handleClearSearch = useCallback(() => {
    boundaryAbortRef.current?.abort();
    boundaryAbortRef.current = null;
    setSearchQuery('');
    setSearchBounds(null);
    setSearchAreaLabel(null);
    setSearchHighlight(null);
  }, [setSearchQuery, setSearchBounds, setSearchAreaLabel, setSearchHighlight]);

  const handleSelectRankedDa = useCallback(
    (feature: DAFeature) => {
      setSelectedDauid(feature.properties.dauid);
      const center = getFeatureCenter(feature);
      const bounds = getFeatureBounds(feature);
      setFlyTarget((prev) => ({
        center,
        bounds,
        zoom: 14.2,
        seq: (prev?.seq ?? 0) + 1,
      }));
    },
    [setSelectedDauid]
  );

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-50 dark:bg-[#0B0F17]">
      <TopBar
        mode="map"
        lang={lang}
        onToggleLang={onToggleLang}
        theme={theme}
        onToggleTheme={onToggleTheme}
        t={t}
        features={data.geojson.features}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        activeSearchLabel={searchAreaLabel}
        onSelectSearchResult={handleSelectSearchResult}
        onClearSearch={handleClearSearch}
        onOpenWelcome={handleOpenWelcome}
        onPointerEnter={clearHover}
      />

      <main className="flex-1 min-h-0 relative overflow-hidden">
        <MapViewport
          geojson={data.geojson}
          activeLayer={activeLayer}
          weights={weights}
          theme={theme}
          lang={lang}
          t={t}
          scaleMax={data.scoreScale}
          selectedDauid={selectedDauid}
          onSelectDa={handleSelectDa}
          flyTarget={flyTarget}
          initialCamera={savedCamera}
          onSaveCamera={setSavedCamera}
          onViewportBoundsChange={setViewportBounds}
          splitView={splitView}
          splitLeftMetric={splitLeftMetric}
          splitRightMetric={splitRightMetric}
          onChangeSplitLeft={setSplitLeftMetric}
          onChangeSplitRight={setSplitRightMetric}
          searchHighlight={searchHighlight}
          clearHoverRef={clearMapHoverRef}
        />

        <LayersDrawer
          open={layersOpen}
          onToggleOpen={() => setLayersOpen((prev) => !prev)}
          activeLayer={activeLayer}
          onSelectLayer={setActiveLayer}
          splitView={splitView}
          onToggleSplitView={() => {
            const next = !splitView;
            setSplitView(next);
            if (next) {
              setLayersOpen(false);
            }
          }}
          weights={weights}
          onChangeWeights={setWeights}
          weightsOpen={weightsAccordionOpen}
          onToggleWeightsOpen={() => setWeightsAccordionOpen((prev) => !prev)}
          rankTab={rankTab}
          onChangeRankTab={setRankTab}
          features={data.geojson.features}
          viewportBounds={viewportBounds}
          searchBounds={searchBounds}
          searchAreaLabel={searchAreaLabel}
          onClearSearchArea={handleClearSearch}
          onSelectRankedDa={handleSelectRankedDa}
          selectedDauid={selectedDauid}
          lang={lang}
          t={t}
          scaleMax={data.scoreScale}
          onPointerEnter={clearHover}
        />

        <SummaryPill
          open={summaryOpen}
          onToggle={() => setSummaryOpen((prev) => !prev)}
          summary={data.summary}
          lang={lang}
          t={t}
          scaleMax={data.scoreScale}
          onPointerEnter={clearHover}
        />

        <DynamicLegend
          activeLayer={activeLayer}
          splitView={splitView}
          splitLeftMetric={splitLeftMetric}
          splitRightMetric={splitRightMetric}
          weights={weights}
          theme={theme}
          lang={lang}
          t={t}
          scaleMax={data.scoreScale}
          onPointerEnter={clearHover}
        />

        <DaInspectorDrawer
          feature={selectedDa}
          onClose={() => setSelectedDauid(null)}
          summary={data.summary}
          weights={weights}
          theme={theme}
          lang={lang}
          t={t}
          scaleMax={data.scoreScale}
          chartMode={inspectorChartMode}
          onChangeChartMode={setInspectorChartMode}
          onPointerEnter={clearHover}
        />
      </main>

      <WelcomeModal
        open={isWelcomeOpen}
        onDismiss={handleDismissWelcome}
        onOpenMethodology={handleOpenMethodologyFromWelcome}
        onClearHover={clearHover}
        t={t}
      />
    </div>
  );
}
