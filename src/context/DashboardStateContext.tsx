import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type {
  BoundingBox,
  LayerId,
  SearchHighlight,
  SplitEnvMetric,
  SplitHousingMetric,
  WeightConfig,
} from '../types/climate';

export interface SavedCamera {
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;
}

export const DEFAULT_MONTREAL_CAMERA: SavedCamera = {
  center: [-73.585, 45.502],
  zoom: 10.3,
  bearing: 0,
  pitch: 0,
};

export interface DashboardStateContextValue {
  // Map layer & analysis state
  activeLayer: LayerId;
  setActiveLayer: (layer: LayerId) => void;
  weights: WeightConfig;
  setWeights: (weights: WeightConfig) => void;

  // Split View state
  splitView: boolean;
  setSplitView: (v: boolean | ((prev: boolean) => boolean)) => void;
  splitLeftMetric: SplitEnvMetric;
  setSplitLeftMetric: (m: SplitEnvMetric) => void;
  splitRightMetric: SplitHousingMetric;
  setSplitRightMetric: (m: SplitHousingMetric) => void;

  // Panel open/closed & inner UI states
  layersOpen: boolean;
  setLayersOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
  weightsAccordionOpen: boolean;
  setWeightsAccordionOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
  rankTab: 'best' | 'worst';
  setRankTab: (tab: 'best' | 'worst') => void;
  summaryOpen: boolean;
  setSummaryOpen: (v: boolean | ((prev: boolean) => boolean)) => void;

  // Selected DA & Inspector state
  selectedDauid: string | null;
  setSelectedDauid: (dauid: string | null) => void;
  inspectorChartMode: 'bar' | 'radar';
  setInspectorChartMode: (mode: 'bar' | 'radar') => void;

  // Search & viewport state
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchBounds: BoundingBox | null;
  setSearchBounds: (b: BoundingBox | null) => void;
  searchAreaLabel: string | null;
  setSearchAreaLabel: (label: string | null) => void;
  searchHighlight: SearchHighlight | null;
  setSearchHighlight: (
    h: SearchHighlight | null | ((prev: SearchHighlight | null) => SearchHighlight | null)
  ) => void;
  savedCamera: SavedCamera;
  setSavedCamera: (cam: SavedCamera) => void;

  // Methodology page scroll position
  methodologyScrollY: number;
  setMethodologyScrollY: (y: number) => void;
}

const DashboardStateContext = createContext<DashboardStateContextValue | null>(null);

export function DashboardStateProvider({ children }: { children: ReactNode }) {
  const [activeLayer, setActiveLayer] = useState<LayerId>('CLIMATE_VULNERABILITY_INDEX');
  const [weights, setWeights] = useState<WeightConfig>({ pillar1: 50, pillar2: 50 });

  const [splitView, setSplitView] = useState(false);
  const [splitLeftMetric, setSplitLeftMetric] = useState<SplitEnvMetric>('TEMP_SURF_DEV_MEAN');
  const [splitRightMetric, setSplitRightMetric] = useState<SplitHousingMetric>('MAJOR_REPAIRS_PCT');

  // All map panels start collapsed by default on initial visit
  const [layersOpen, setLayersOpen] = useState(false);
  const [weightsAccordionOpen, setWeightsAccordionOpen] = useState(false);
  const [rankTab, setRankTab] = useState<'best' | 'worst'>('best');
  const [summaryOpen, setSummaryOpen] = useState(false);

  const [selectedDauid, setSelectedDauid] = useState<string | null>(null);
  const [inspectorChartMode, setInspectorChartMode] = useState<'bar' | 'radar'>('bar');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchBounds, setSearchBounds] = useState<BoundingBox | null>(null);
  const [searchAreaLabel, setSearchAreaLabel] = useState<string | null>(null);
  const [searchHighlight, setSearchHighlight] = useState<SearchHighlight | null>(null);
  const [savedCamera, setSavedCamera] = useState<SavedCamera>(DEFAULT_MONTREAL_CAMERA);

  const [methodologyScrollY, setMethodologyScrollY] = useState(0);

  const value = useMemo<DashboardStateContextValue>(
    () => ({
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
      methodologyScrollY,
      setMethodologyScrollY,
    }),
    [
      activeLayer,
      weights,
      splitView,
      splitLeftMetric,
      splitRightMetric,
      layersOpen,
      weightsAccordionOpen,
      rankTab,
      summaryOpen,
      selectedDauid,
      inspectorChartMode,
      searchQuery,
      searchBounds,
      searchAreaLabel,
      searchHighlight,
      savedCamera,
      methodologyScrollY,
    ]
  );

  return (
    <DashboardStateContext.Provider value={value}>
      {children}
    </DashboardStateContext.Provider>
  );
}

export function useDashboardState(): DashboardStateContextValue {
  const ctx = useContext(DashboardStateContext);
  if (!ctx) {
    throw new Error('useDashboardState must be used within a DashboardStateProvider');
  }
  return ctx;
}
