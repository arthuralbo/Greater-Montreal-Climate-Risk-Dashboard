import { useCallback, useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { MapViewport, type FlyTarget } from '../components/MapViewport';
import { LayersDrawer } from '../components/LayersDrawer';
import { SummaryPill } from '../components/SummaryPill';
import { DynamicLegend } from '../components/DynamicLegend';
import { DaInspectorDrawer } from '../components/DaInspectorDrawer';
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
    savedCamera,
    setSavedCamera,
  } = useDashboardState();

  // Ephemeral per-mount viewport bounds & fly target trigger
  const [viewportBounds, setViewportBounds] = useState<BoundingBox | null>(null);
  const [flyTarget, setFlyTarget] = useState<FlyTarget | null>(null);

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
      setFlyTarget((prev) => ({
        center: [item.lon, item.lat],
        bounds: item.bbox,
        zoom: item.dauid ? 14.2 : 13.0,
        seq: (prev?.seq ?? 0) + 1,
      }));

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
      }
    },
    [data.geojson.features, setSelectedDauid, setSearchBounds, setSearchAreaLabel]
  );

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchBounds(null);
    setSearchAreaLabel(null);
  }, [setSearchQuery, setSearchBounds, setSearchAreaLabel]);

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
        />

        <SummaryPill
          open={summaryOpen}
          onToggle={() => setSummaryOpen((prev) => !prev)}
          summary={data.summary}
          lang={lang}
          t={t}
          scaleMax={data.scoreScale}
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
        />
      </main>
    </div>
  );
}
