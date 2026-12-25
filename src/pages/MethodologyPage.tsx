import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import { WelcomeModal, markWelcomeModalSeen } from '../components/WelcomeModal';
import { useDashboardState } from '../context/DashboardStateContext';
import type { Language, ThemeMode } from '../types/climate';
import { ICFU_DONNEES_QUEBEC_URL, INDICATOR_TABLE_META, type Translations } from '../i18n/translations';
import { NAN_HEX_DARK, NAN_HEX_LIGHT } from '../utils/scoring';

interface MethodologyPageProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  t: Translations;
}

const ETL_PYTHON_SNIPPET = `import geopandas as gpd
import numpy as np
import pandas as pd
from rasterstats import zonal_stats

# 1. Load 2021 Statistics Canada DAs for Greater Montreal (CMA 462)
das = gpd.read_file("lda_000b21a_e.shp").query("CMAUID == '462'").to_crs(epsg=32188)
das["landarea"] = (das.geometry.area / 1e6).round(4)

# 2. Extract zonal environmental rasters (INSPQ/CERFO ICFU 1-9 in EPSG:32198, imperviousness, canopy deficit)
das_32198 = das.to_crs(epsg=32198)
das["TEMP_SURF_DEV_MEAN"]  = [s["mean"] for s in zonal_stats(das_32198, "icfu_2020_2022_class_1_9.tif", stats="mean")]
das["IMPERMEABLE_PCT"]     = [s["mean"] for s in zonal_stats(das, "cmm_impervious.tif", stats="mean")]
das["CANOPEE_DEFICIT_PCT"] = 100.0 - pd.Series([s["mean"] for s in zonal_stats(das, "cmm_canopy.tif", stats="mean")])

# 3. Join 2021 Census profile; preserve suppressed ("x", "..", "...") strictly as NaN
census = pd.read_csv("cma462_census2021_da.csv", na_values=["x", "..", "...", "F"])
gdf = das.merge(census, on="dauid", how="left")

# 4. Min-Max normalization ignoring NaNs (never zero-fill suppressed DAs)
def minmax_0_100(series: pd.Series) -> pd.Series:
    return 100.0 * (series - series.min(skipna=True)) / (series.max(skipna=True) - series.min(skipna=True))

env_cols   = ["TEMP_SURF_DEV_MEAN", "IMPERMEABLE_PCT", "CANOPEE_DEFICIT_PCT"]
socio_cols = ["SENIORS_PCT", "LIVING_ALONE_PCT", "RENTER_PCT",
              "MAJOR_REPAIRS_PCT", "PRE_1960_HOUSING_PCT", "LOW_INCOME_PCT"]

gdf["PILLAR1_ENV_EXPOSURE"]        = gdf[env_cols].apply(minmax_0_100).mean(axis=1, skipna=False)
gdf["PILLAR2_SOCIO_VULNERABILITY"] = gdf[socio_cols].apply(minmax_0_100).mean(axis=1, skipna=False)

# 5. Baseline 50/50 IPCC composite — NaN propagates cleanly for 218/6,574 zones
gdf["CLIMATE_VULNERABILITY_INDEX"] = 0.5 * gdf["PILLAR1_ENV_EXPOSURE"] + 0.5 * gdf["PILLAR2_SOCIO_VULNERABILITY"]

# 6. Export WGS84 GeoJSON + CMA 462 medians summary JSON
gdf.to_crs(epsg=4326).to_file("public/data/cma462_das.geojson", driver="GeoJSON")`;

export function MethodologyPage({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  t,
}: MethodologyPageProps) {
  const { methodologyScrollY, setMethodologyScrollY } = useDashboardState();
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(false);
  const navigate = useNavigate();
  const m = t.methodology;
  const s = m.sections;
  const nanSwatch = theme === 'dark' ? NAN_HEX_DARK : NAN_HEX_LIGHT;

  useEffect(() => {
    if (methodologyScrollY > 0) {
      window.scrollTo({ top: methodologyScrollY, behavior: 'instant' as ScrollBehavior });
    }

    const handleScroll = () => {
      setMethodologyScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      setMethodologyScrollY(window.scrollY);
      window.removeEventListener('scroll', handleScroll);
    };
    // Restore once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tocItems = [
    { id: 'framework', index: s.framework.index, title: s.framework.title },
    { id: 'indicators', index: s.indicators.index, title: s.indicators.title },
    { id: 'scaling', index: s.scaling.index, title: s.scaling.title },
    { id: 'nan-integrity', index: s.nanIntegrity.index, title: s.nanIntegrity.title },
    { id: 'etl', index: s.etl.index, title: s.etl.title },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
      <TopBar
        mode="methodology"
        lang={lang}
        onToggleLang={onToggleLang}
        theme={theme}
        onToggleTheme={onToggleTheme}
        t={t}
        onOpenWelcome={() => setIsWelcomeOpen(true)}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
        {/* Editorial Hero Header */}
        <header className="max-w-3xl pb-10 border-b border-slate-200 dark:border-slate-800">
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400 tracking-wide">
            {m.kicker}
          </p>
          <h1
            className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.15] tracking-tight text-slate-950 dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            {m.title}
          </h1>
          <p className="mt-4 text-base sm:text-[17px] leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
            {m.subtitle}
          </p>
        </header>

        {/* Two-Column Asymmetric Reading Layout */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-10 lg:gap-14 items-start">
          {/* Sticky Chapter Rail */}
          <nav
            aria-label={m.tocTitle}
            className="hidden lg:block sticky top-20 space-y-3 border-r border-slate-100 dark:border-slate-800/80 pr-6"
          >
            <div className="text-xs font-semibold text-slate-400 dark:text-slate-500">
              {m.tocTitle}
            </div>
            <ul className="space-y-2.5 text-xs">
              {tocItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="group flex items-baseline gap-2.5 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 group-hover:text-teal-600 dark:group-hover:text-teal-400">
                      {item.index}
                    </span>
                    <span className="leading-snug">{item.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Main Editorial Article */}
          <article className="space-y-14 max-w-2xl">
            {/* 01. Two-Pillar IPCC Framework */}
            <section id="framework" className="scroll-mt-20 space-y-5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {s.framework.index}.
                </span>
                <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-white">
                  {s.framework.title}
                </h2>
              </div>
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                {s.framework.p1}
              </p>
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                {s.framework.p2}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111827] p-5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {s.framework.pillar1Title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {s.framework.pillar1Body}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111827] p-5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {s.framework.pillar2Title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {s.framework.pillar2Body}
                  </p>
                </div>
              </div>

              <blockquote className="my-6 py-5 border-y border-slate-200 dark:border-slate-800 font-serif italic text-lg leading-relaxed text-slate-800 dark:text-slate-200">
                “{s.framework.quote}”
              </blockquote>
            </section>

            {/* 02. Indicator Inventory */}
            <section id="indicators" className="scroll-mt-20 space-y-5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {s.indicators.index}.
                </span>
                <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-white">
                  {s.indicators.title}
                </h2>
              </div>
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                {s.indicators.intro}
              </p>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111827] text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-3.5 font-semibold">{s.indicators.colCode}</th>
                      <th className="py-2.5 px-3.5 font-semibold">{s.indicators.colName}</th>
                      <th className="py-2.5 px-3.5 font-semibold">{s.indicators.colPillar}</th>
                      <th className="py-2.5 px-3.5 font-semibold">{s.indicators.colSource}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {INDICATOR_TABLE_META.map((row) => (
                      <tr key={row.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                        <td className="py-2.5 px-3.5 font-mono text-[11px] text-teal-800 dark:text-teal-300 whitespace-nowrap">
                          {row.key}
                        </td>
                        <td className="py-2.5 px-3.5 font-medium text-slate-900 dark:text-slate-100">
                          {t.layers[row.key].shortLabel}
                        </td>
                        <td className="py-2.5 px-3.5 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          P{row.pillar}
                        </td>
                        <td className="py-2.5 px-3.5 text-slate-600 dark:text-slate-300">
                          {lang === 'fr' ? row.sourceFr : row.sourceEn}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Concise INSPQ/CERFO ICFU 1-9 Note + Données Québec Source Link */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111827] px-4 py-3.5 space-y-2">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {s.indicators.heatNoteTitle}
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {s.indicators.heatNoteBody}
                </p>
                <div className="pt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <a
                    href={ICFU_DONNEES_QUEBEC_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-teal-700 dark:text-teal-400 hover:text-teal-900 dark:hover:text-teal-300 underline-offset-4 hover:underline transition-colors"
                  >
                    <span>{s.indicators.heatSourceLinkLabel}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {s.indicators.heatSourceLicense}
                  </span>
                </div>
              </div>
            </section>

            {/* 03. Min-Max Scaling & Composite Scoring */}
            <section id="scaling" className="scroll-mt-20 space-y-5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {s.scaling.index}.
                </span>
                <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-white">
                  {s.scaling.title}
                </h2>
              </div>
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                {s.scaling.p1}
              </p>

              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111827] px-4 py-3.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {s.scaling.formulaMinMaxTitle}
                  </div>
                  <div className="mt-1.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 overflow-x-auto">
                    x′ = 100 × (x − min(X)) / (max(X) − min(X))
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111827] px-4 py-3.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {s.scaling.formulaCompositeTitle}
                  </div>
                  <div className="mt-1.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 overflow-x-auto">
                    CLIMATE_VULNERABILITY_INDEX = w₁ · PILLAR1_ENV_EXPOSURE + w₂ · PILLAR2_SOCIO_VULNERABILITY
                  </div>
                </div>
              </div>

              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                {s.scaling.p2}
              </p>
            </section>

            {/* 04. NaN / Unpopulated Integrity */}
            <section id="nan-integrity" className="scroll-mt-20 space-y-5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {s.nanIntegrity.index}.
                </span>
                <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-white">
                  {s.nanIntegrity.title}
                </h2>
              </div>
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                {s.nanIntegrity.p1}
              </p>

              {/* Quantitative 3-Column Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111827] p-4">
                  <div className="text-2xl font-bold font-mono text-slate-950 dark:text-white tabular-nums">
                    6,574
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {s.nanIntegrity.statTotal}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111827] p-4">
                  <div className="text-2xl font-bold font-mono text-teal-700 dark:text-teal-400 tabular-nums">
                    6,356
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {s.nanIntegrity.statValid}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111827] p-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-4 w-4 rounded-xs border border-slate-300 dark:border-slate-600 shrink-0"
                      style={{ backgroundColor: nanSwatch }}
                    />
                    <span className="text-2xl font-bold font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                      218
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {s.nanIntegrity.statNan}
                  </div>
                </div>
              </div>

              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                {s.nanIntegrity.p2}
              </p>
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                {s.nanIntegrity.p3}
              </p>
            </section>

            {/* 05. Python / GeoPandas ETL Pipeline */}
            <section id="etl" className="scroll-mt-20 space-y-5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {s.etl.index}.
                </span>
                <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-white">
                  {s.etl.title}
                </h2>
              </div>
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                {s.etl.p1}
              </p>

              <ol className="divide-y divide-slate-100 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                {s.etl.steps.map((step) => (
                  <li key={step.title} className="py-4">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {step.detail}
                    </p>
                  </li>
                ))}
              </ol>

              <figure className="pt-2">
                <pre className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 p-4 overflow-x-auto text-[11.5px] leading-relaxed font-mono">
                  <code>{ETL_PYTHON_SNIPPET}</code>
                </pre>
                <figcaption className="mt-2 text-xs font-serif italic text-slate-500 dark:text-slate-400">
                  {s.etl.codeCaption}
                </figcaption>
              </figure>
            </section>

            {/* Footer Return CTA */}
            <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-teal-500 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-teal-400 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t.backToMap}</span>
              </Link>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                CMA 462 · RMR 462
              </span>
            </div>
          </article>
        </div>
      </main>

      <WelcomeModal
        open={isWelcomeOpen}
        onDismiss={() => {
          markWelcomeModalSeen();
          setIsWelcomeOpen(false);
        }}
        onExploreMap={() => {
          markWelcomeModalSeen();
          setIsWelcomeOpen(false);
          navigate('/');
        }}
        onOpenMethodology={() => {
          markWelcomeModalSeen();
          setIsWelcomeOpen(false);
        }}
        t={t}
      />
    </div>
  );
}
