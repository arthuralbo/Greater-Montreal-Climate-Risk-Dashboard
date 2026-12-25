import { useMemo } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Columns2,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Trophy,
  X,
} from 'lucide-react';
import type {
  BoundingBox,
  DAFeature,
  Language,
  LayerId,
  WeightConfig,
} from '../types/climate';
import { translateRiskCategory, type Translations } from '../i18n/translations';
import {
  COMPOSITE_LAYERS,
  RAW_ENV_METRICS,
  RAW_SOCIO_METRICS,
  computeEffectiveScores,
  featureIntersectsBounds,
  formatMetricValue,
} from '../utils/scoring';

interface LayersDrawerProps {
  open: boolean;
  onToggleOpen: () => void;
  activeLayer: LayerId;
  onSelectLayer: (layer: LayerId) => void;
  splitView: boolean;
  onToggleSplitView: () => void;
  weights: WeightConfig;
  onChangeWeights: (weights: WeightConfig) => void;
  weightsOpen: boolean;
  onToggleWeightsOpen: () => void;
  rankTab: 'best' | 'worst';
  onChangeRankTab: (tab: 'best' | 'worst') => void;
  features: DAFeature[];
  viewportBounds: BoundingBox | null;
  searchBounds: BoundingBox | null;
  searchAreaLabel: string | null;
  onClearSearchArea: () => void;
  onSelectRankedDa: (feature: DAFeature) => void;
  selectedDauid: string | null;
  lang: Language;
  t: Translations;
  scaleMax: 1 | 100;
  onPointerEnter?: () => void;
}

export function LayersDrawer({
  open,
  onToggleOpen,
  activeLayer,
  onSelectLayer,
  splitView,
  onToggleSplitView,
  weights,
  onChangeWeights,
  weightsOpen,
  onToggleWeightsOpen,
  rankTab,
  onChangeRankTab,
  features,
  viewportBounds,
  searchBounds,
  searchAreaLabel,
  onClearSearchArea,
  onSelectRankedDa,
  selectedDauid,
  lang,
  t,
  scaleMax,
  onPointerEnter,
}: LayersDrawerProps) {
  const isCustomWeights = weights.pillar1 !== 50 || weights.pillar2 !== 50;

  const rankedItems = useMemo(() => {
    const scopeBounds = searchBounds ?? viewportBounds;
    const candidates: Array<{ feature: DAFeature; vulnerability: number }> = [];

    for (const f of features) {
      const scores = computeEffectiveScores(f.properties, weights, scaleMax);
      if (scores.vulnerability === null) continue;
      if (scopeBounds && !featureIntersectsBounds(f, scopeBounds)) continue;
      candidates.push({
        feature: f,
        vulnerability: scores.vulnerability,
      });
    }

    candidates.sort((a, b) =>
      rankTab === 'best' ? a.vulnerability - b.vulnerability : b.vulnerability - a.vulnerability
    );

    return candidates.slice(0, 10);
  }, [features, weights, scaleMax, searchBounds, viewportBounds, rankTab]);

  const handlePillar1Slider = (val: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(val)));
    onChangeWeights({ pillar1: clamped, pillar2: 100 - clamped });
  };

  // Collapsed state: circular icon button during Split View, floating pill otherwise
  if (!open) {
    if (splitView) {
      return (
        <div onPointerEnter={onPointerEnter} className="absolute top-3.5 left-3.5 z-20">
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={t.layersDrawerTitle}
            title={t.layersDrawerTitle}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/90 dark:border-slate-700 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md text-slate-900 dark:text-slate-100 shadow-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </button>
        </div>
      );
    }

    return (
      <div onPointerEnter={onPointerEnter} className="absolute top-3.5 left-3.5 z-20">
        <button
          type="button"
          onClick={onToggleOpen}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md px-4 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 shadow-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Layers className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>{t.layersButton}</span>
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="font-normal text-slate-600 dark:text-slate-300 max-w-[160px] truncate">
            {t.layers[activeLayer].shortLabel}
          </span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label={t.layersDrawerTitle}
      onPointerEnter={onPointerEnter}
      className="absolute top-3.5 left-3.5 bottom-16 z-20 w-[332px] max-w-[calc(100vw-28px)] flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white/97 dark:bg-[#111827]/97 backdrop-blur-md shadow-xl overflow-hidden"
    >
      {/* Drawer Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.layersDrawerTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label={t.close}
          className="p-1 rounded-md text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Drawer Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* Side-by-Side Split View Toggle */}
        <section className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Columns2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{t.splitViewTitle}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {t.splitViewDesc}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={splitView}
              onClick={onToggleSplitView}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer mt-0.5 ${
                splitView ? 'bg-teal-600 dark:bg-teal-500' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                  splitView ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Layer Selector */}
        <section className={splitView ? 'opacity-50 pointer-events-none' : ''}>
          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            {t.compositeIndices}
          </h3>
          <div className="space-y-1">
            {COMPOSITE_LAYERS.map((layerKey) => {
              const selected = activeLayer === layerKey;
              return (
                <button
                  key={layerKey}
                  type="button"
                  onClick={() => onSelectLayer(layerKey)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    selected
                      ? 'bg-teal-600/10 dark:bg-teal-400/15 text-teal-900 dark:text-teal-200 font-semibold ring-1 ring-teal-600/30 dark:ring-teal-400/30'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="truncate">{t.layers[layerKey].label}</span>
                  {selected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-4 mb-2">
            {t.envVariables}
          </h3>
          <div className="space-y-1">
            {RAW_ENV_METRICS.map((layerKey) => {
              const selected = activeLayer === layerKey;
              return (
                <button
                  key={layerKey}
                  type="button"
                  onClick={() => onSelectLayer(layerKey)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    selected
                      ? 'bg-teal-600/10 dark:bg-teal-400/15 text-teal-900 dark:text-teal-200 font-semibold ring-1 ring-teal-600/30 dark:ring-teal-400/30'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="truncate">{t.layers[layerKey].label}</span>
                </button>
              );
            })}
          </div>

          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-4 mb-2">
            {t.socioVariables}
          </h3>
          <div className="space-y-1">
            {RAW_SOCIO_METRICS.map((layerKey) => {
              const selected = activeLayer === layerKey;
              return (
                <button
                  key={layerKey}
                  type="button"
                  onClick={() => onSelectLayer(layerKey)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    selected
                      ? 'bg-teal-600/10 dark:bg-teal-400/15 text-teal-900 dark:text-teal-200 font-semibold ring-1 ring-teal-600/30 dark:ring-teal-400/30'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="truncate">{t.layers[layerKey].label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Nested Hidden Weight Sandbox Accordion (closed by default) */}
        <section className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onToggleWeightsOpen}
            aria-expanded={weightsOpen}
            className="w-full flex items-center justify-between gap-2 text-left py-1 cursor-pointer group"
          >
            <div className="flex items-center gap-2 min-w-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 shrink-0" />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                {t.weightsAccordionTitle}
              </span>
              {isCustomWeights && (
                <span className="text-[11px] font-mono text-teal-700 dark:text-teal-400">
                  ({weights.pillar1}/{weights.pillar2})
                </span>
              )}
            </div>
            {weightsOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>

          {weightsOpen && (
            <div className="mt-3 space-y-3 pt-2">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.weightsHint}
              </p>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300 truncate pr-2">
                    {t.weightsPillar1Label}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                    {weights.pillar1}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={weights.pillar1}
                  onChange={(e) => handlePillar1Slider(Number(e.target.value))}
                  aria-label={t.weightsPillar1Label}
                  className="w-full weight-slider bg-slate-200 dark:bg-slate-700"
                />
                <div className="flex items-center justify-between text-xs pt-0.5">
                  <span className="text-slate-700 dark:text-slate-300 truncate pr-2">
                    {t.weightsPillar2Label}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                    {weights.pillar2}%
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={!isCustomWeights}
                onClick={() => onChangeWeights({ pillar1: 50, pillar2: 50 })}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t.weightsReset}</span>
              </button>
            </div>
          )}
        </section>

        {/* Best / Worst DA Ranker */}
        <section className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {t.rankerTitle}
              </h3>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-2.5">
            <span className="truncate">
              {searchBounds && searchAreaLabel
                ? `${t.rankerScopeSearch}: ${searchAreaLabel}`
                : t.rankerScopeViewport}
            </span>
            {searchBounds && (
              <button
                type="button"
                onClick={onClearSearchArea}
                className="text-teal-700 dark:text-teal-400 hover:underline ml-2 shrink-0 cursor-pointer"
              >
                {t.rankerClearArea}
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 mb-2.5">
            <button
              type="button"
              onClick={() => onChangeRankTab('best')}
              className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer truncate ${
                rankTab === 'best'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.rankerTopBest}
            </button>
            <button
              type="button"
              onClick={() => onChangeRankTab('worst')}
              className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer truncate ${
                rankTab === 'worst'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.rankerTopWorst}
            </button>
          </div>

          {rankedItems.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
              {t.rankerEmpty}
            </p>
          ) : (
            <ol className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {rankedItems.map((item, idx) => {
                const dauid = item.feature.properties.dauid;
                const isSelected = dauid === selectedDauid;
                return (
                  <li key={dauid}>
                    <button
                      type="button"
                      onClick={() => onSelectRankedDa(item.feature)}
                      className={`w-full text-left py-2 px-2 rounded-md transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-teal-600/10 dark:bg-teal-400/15'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 w-4 tabular-nums shrink-0">
                          {idx + 1}.
                        </span>
                        <div className="min-w-0">
                          <div className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                            {dauid}
                          </div>
                          {item.feature.properties._label && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[165px]">
                              {item.feature.properties._label}
                            </div>
                          )}
                          <div
                            className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[175px]"
                            title={translateRiskCategory(item.feature.properties.RISK_CATEGORY, lang)}
                          >
                            {translateRiskCategory(item.feature.properties.RISK_CATEGORY, lang)}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                          rankTab === 'best'
                            ? 'text-teal-700 dark:text-teal-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {formatMetricValue('CLIMATE_VULNERABILITY_INDEX', item.vulnerability, lang, scaleMax)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </aside>
  );
}
