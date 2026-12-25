import type { Language, LayerId, MetricKey } from '../types/climate';

export interface Translations {
  appTitle: string;
  appShortTitle: string;
  searchPlaceholder: string;
  searchNoResults: string;
  searchClear: string;
  methodologyLink: string;
  backToMap: string;
  themeLight: string;
  themeDark: string;
  layersButton: string;
  layersDrawerTitle: string;
  close: string;
  compositeIndices: string;
  envVariables: string;
  socioVariables: string;
  splitViewTitle: string;
  splitViewDesc: string;
  splitViewOn: string;
  splitViewOff: string;
  splitLeftTitle: string;
  splitRightTitle: string;
  rankerTitle: string;
  rankerTopBest: string;
  rankerTopWorst: string;
  rankerScopeSearch: string;
  rankerScopeViewport: string;
  rankerEmpty: string;
  rankerClearArea: string;
  weightsAccordionTitle: string;
  weightsCustomActive: string;
  weightsPillar1Label: string;
  weightsPillar2Label: string;
  weightsReset: string;
  weightsHint: string;
  summaryPillTitle: string;
  summaryCmaHeader: string;
  summaryPillarsSection: string;
  summaryVariablesSection: string;
  summaryValidCount: string;
  summaryNanCount: string;
  legendTitle: string;
  legendLow: string;
  legendHigh: string;
  legendNanLabel: string;
  legendBivariateEnvAxis: string;
  legendBivariateSocioAxis: string;
  legendCustomWeightsNote: string;
  heatScaleNote: string;
  heatMissingNote: string;
  inspectorTitle: string;
  inspectorDaLabel: string;
  inspectorRegionLabel: string;
  inspectorPopulation: string;
  inspectorLandArea: string;
  inspectorVulnerability: string;
  inspectorPillar1: string;
  inspectorPillar2: string;
  inspectorRiskCategory: string;
  inspectorCustomBadge: string;
  inspectorChartTitle: string;
  inspectorChartBar: string;
  inspectorChartRadar: string;
  inspectorChartDaSeries: string;
  inspectorChartMedianSeries: string;
  inspectorNanTitle: string;
  inspectorNanBody: string;
  inspectorValidMetricsTitle: string;
  inspectorAllMetricsTitle: string;
  inspectorExportCsv: string;
  inspectorNoData: string;
  tooltipDaPrefix: string;
  tooltipPopPrefix: string;
  tooltipClickInspect: string;
  mockBannerNote: string;
  layers: Record<LayerId, { label: string; shortLabel: string; description: string }>;
  riskCategories: Record<string, string>;
  welcome: {
    infoButtonLabel: string;
    title: string;
    subtitleBadge: string;
    whyLabel: string;
    whyBody: string;
    whatLabel: string;
    whatBody: string;
    howLabel: string;
    howBody: string;
    primaryCta: string;
    secondaryCta: string;
  };
  methodology: {
    kicker: string;
    title: string;
    subtitle: string;
    tocTitle: string;
    sections: {
      framework: {
        index: string;
        title: string;
        p1: string;
        p2: string;
        pillar1Title: string;
        pillar1Body: string;
        pillar2Title: string;
        pillar2Body: string;
        quote: string;
      };
      indicators: {
        index: string;
        title: string;
        intro: string;
        colCode: string;
        colName: string;
        colPillar: string;
        colSource: string;
        heatNoteTitle: string;
        heatNoteBody: string;
        heatSourceLinkLabel: string;
        heatSourceLicense: string;
      };
      scaling: {
        index: string;
        title: string;
        p1: string;
        formulaMinMaxTitle: string;
        formulaCompositeTitle: string;
        p2: string;
      };
      nanIntegrity: {
        index: string;
        title: string;
        p1: string;
        statTotal: string;
        statValid: string;
        statNan: string;
        p2: string;
        p3: string;
      };
      etl: {
        index: string;
        title: string;
        p1: string;
        steps: Array<{ title: string; detail: string }>;
        codeCaption: string;
      };
    };
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appTitle: 'Greater Montreal Climate Risk Dashboard',
    appShortTitle: 'Montreal Climate Risk',
    searchPlaceholder: 'Search address, borough, city, or DAUID…',
    searchNoResults: 'No matching locations in Greater Montreal',
    searchClear: 'Clear search',
    methodologyLink: 'Methodology',
    backToMap: 'Back to Map',
    themeLight: 'Light mode',
    themeDark: 'Dark mode',
    layersButton: 'Layers & Filters',
    layersDrawerTitle: 'Map Layers & Analysis',
    close: 'Close',
    compositeIndices: 'Composite Indices',
    envVariables: 'Pillar 1 · Environmental Exposure',
    socioVariables: 'Pillar 2 · Socioeconomic & Housing',
    splitViewTitle: 'Side-by-Side Split View',
    splitViewDesc: 'Synchronized comparison of Environmental Exposure vs. Housing Fragility',
    splitViewOn: 'Active',
    splitViewOff: 'Off',
    splitLeftTitle: 'Environmental Exposure',
    splitRightTitle: 'Housing Fragility',
    rankerTitle: 'Best / Worst DA Ranker',
    rankerTopBest: 'Top 10 Lowest Risk',
    rankerTopWorst: 'Top 10 Highest Risk',
    rankerScopeSearch: 'Within searched area',
    rankerScopeViewport: 'Within current map viewport',
    rankerEmpty: 'No scored DAs inside the current extent (NaN zones excluded).',
    rankerClearArea: 'Use full viewport',
    weightsAccordionTitle: 'Customize Index Weights',
    weightsCustomActive: 'Custom',
    weightsPillar1Label: 'Pillar 1 · Environmental Exposure',
    weightsPillar2Label: 'Pillar 2 · Socioeconomic Vulnerability',
    weightsReset: 'Reset to 50/50 Baseline',
    weightsHint: 'Recalculates the Climate Vulnerability Index client-side across all valid Dissemination Areas.',
    summaryPillTitle: 'Greater Montreal Medians',
    summaryCmaHeader: 'Greater Montreal Reference Medians',
    summaryPillarsSection: 'Composite Index & Pillars',
    summaryVariablesSection: 'Individual Indicators (9)',
    summaryValidCount: 'Scored DAs',
    summaryNanCount: 'Suppressed / Unpopulated (NaN)',
    legendTitle: 'Legend',
    legendLow: 'Low',
    legendHigh: 'High',
    legendNanLabel: 'Insufficient Data / Unpopulated (NaN)',
    legendBivariateEnvAxis: 'Environmental Exposure →',
    legendBivariateSocioAxis: 'Socioeconomic Vulnerability →',
    legendCustomWeightsNote: 'Weighted model',
    heatScaleNote: '1–3 = Urban Cool Islands · 8–9 = Urban Heat Islands (relative to Montréal population centre)',
    heatMissingNote: 'Outside INSPQ 2021 population centre + 2 km buffer extent',
    inspectorTitle: 'Dissemination Area Profile',
    inspectorDaLabel: 'DAUID',
    inspectorRegionLabel: 'Greater Montreal',
    inspectorPopulation: 'Population',
    inspectorLandArea: 'Land Area',
    inspectorVulnerability: 'Climate Vulnerability Index',
    inspectorPillar1: 'Env. Exposure (P1)',
    inspectorPillar2: 'Socio. Vulnerability (P2)',
    inspectorRiskCategory: 'Risk Classification',
    inspectorCustomBadge: 'Custom Weights',
    inspectorChartTitle: 'Comparison vs. Greater Montreal Median (0–100 Normalized Scale)',
    inspectorChartBar: 'Bar',
    inspectorChartRadar: 'Radar',
    inspectorChartDaSeries: 'Selected DA',
    inspectorChartMedianSeries: 'Greater Montreal Median',
    inspectorNanTitle: 'Composite Score Preserved as NaN',
    inspectorNanBody:
      'This Dissemination Area is among the 218 suppressed or unpopulated zones in Greater Montreal (typically parks, industrial corridors, or areas with population < 40 where Statistics Canada suppresses socioeconomic profiles for confidentiality). Rather than zero-filling missing indicators—which would artificially lower vulnerability—the composite index is kept as NaN while available physical/environmental metrics remain visible below.',
    inspectorValidMetricsTitle: 'Available Raw Environmental Metrics',
    inspectorAllMetricsTitle: 'Indicator Breakdown vs. Greater Montreal Median',
    inspectorExportCsv: 'Export DA Summary (CSV)',
    inspectorNoData: 'Insufficient Data (NaN)',
    tooltipDaPrefix: 'DA',
    tooltipPopPrefix: 'Pop.',
    tooltipClickInspect: 'Click polygon to inspect',
    mockBannerNote: 'Preview sample dataset (12 Montreal DAs) — place full GeoJSON at /data/cma462_das.geojson',
    layers: {
      CLIMATE_VULNERABILITY_INDEX: {
        label: 'Climate Vulnerability Index',
        shortLabel: 'Vulnerability Index',
        description: 'Combined Pillar 1 & Pillar 2 risk score (0–100); higher values indicate elevated compound risk.',
      },
      PILLAR1_ENV_EXPOSURE: {
        label: 'Pillar 1: Environmental Exposure',
        shortLabel: 'Env. Exposure (P1)',
        description: 'Normalized composite of relative heat island class (1–9), impermeable surface cover, and canopy deficit.',
      },
      PILLAR2_SOCIO_VULNERABILITY: {
        label: 'Pillar 2: Socioeconomic Vulnerability',
        shortLabel: 'Socio. Vulnerability (P2)',
        description: 'Normalized composite of 6 census demographic, tenure, income, and aging-housing indicators.',
      },
      BIVARIATE_MATRIX: {
        label: '3×3 Bivariate Risk Matrix',
        shortLabel: 'Bivariate Matrix (3×3)',
        description: 'Cross-classifies Environmental Exposure tertiles against Socioeconomic Vulnerability tertiles.',
      },
      TEMP_SURF_DEV_MEAN: {
        label: 'Relative Heat Island Class (1–9)',
        shortLabel: 'Heat Index (1–9)',
        description: 'INSPQ/CERFO 2020–2022 classified relative heat/cool island index (1–9, DA mean).',
      },
      IMPERMEABLE_PCT: {
        label: 'Impermeable Surface (%)',
        shortLabel: 'Impermeable Surface',
        description: 'Share of DA land area covered by asphalt, rooftops, and non-porous artificial surfaces.',
      },
      CANOPEE_DEFICIT_PCT: {
        label: 'Canopy Deficit (%)',
        shortLabel: 'Canopy Deficit',
        description: 'Share of land area lacking vegetative tree canopy shade cover (100% − canopy %).',
      },
      SENIORS_PCT: {
        label: 'Seniors 65+ (%)',
        shortLabel: 'Seniors (65+)',
        description: 'Proportion of residents aged 65 and older, heightened physiological heat sensitivity.',
      },
      LIVING_ALONE_PCT: {
        label: 'Living Alone (%)',
        shortLabel: 'Living Alone',
        description: 'Share of single-person households, indicator of social isolation during extreme heat.',
      },
      RENTER_PCT: {
        label: 'Renter Households (%)',
        shortLabel: 'Renters',
        description: 'Proportion of tenant-occupied dwellings with limited agency for structural cooling retrofits.',
      },
      MAJOR_REPAIRS_PCT: {
        label: 'Major Repairs (%)',
        shortLabel: 'Major Repairs',
        description: 'Share of housing units requiring major structural, plumbing, or envelope repairs.',
      },
      PRE_1960_HOUSING_PCT: {
        label: 'Pre-1960 Houses (%)',
        shortLabel: 'Pre-1960 Houses',
        description: 'Share of dwellings built prior to 1960, typically older masonry/wood stock lacking modern insulation.',
      },
      LOW_INCOME_PCT: {
        label: 'Low-Income Prevalence (%)',
        shortLabel: 'Low Income (LIM-AT)',
        description: 'Prevalence of low income based on the Low-Income Measure After Tax (LIM-AT).',
      },
    },
    riskCategories: {
      'Moderate / Low Risk': 'Moderate / Low Risk',
      'Physical Hotspot (High Heat/Runoff, Lower Social Deprivation)':
        'Physical Hotspot (High Heat/Runoff, Lower Social Deprivation)',
      'Unpopulated / No Socio Data': 'Unpopulated / No Socio Data',
      'Priority 1: Acute Compound Risk (High Hazard + High Vulnerability)':
        'Priority 1: Acute Compound Risk (High Hazard + High Vulnerability)',
      'Social Priority (High Deprivation, Moderate Physical Exposure)':
        'Social Priority (High Deprivation, Moderate Physical Exposure)',
    },
    welcome: {
      infoButtonLabel: 'About this app',
      title: 'Greater Montréal Climate Risk Dashboard',
      subtitleBadge: 'Montréal CMA (462) · 6,574 Dissemination Areas',
      whyLabel: 'Why',
      whyBody:
        "Urban heat and vulnerability don't hit every neighbourhood equally—pinpoint where climate exposure and social need overlap.",
      whatLabel: 'What',
      whatBody:
        'A normalized 0–100 composite scorecard combining environmental variables and StatCan socio-demographic indicators.',
      howLabel: 'How',
      howBody:
        'Click any neighbourhood or look up any address to inspect its metrics, switch layers or compare side-by-side, and adjust index weights in the Layers drawer.',
      primaryCta: 'Explore the Map',
      secondaryCta: 'Methodology & Data',
    },
    methodology: {
      kicker: 'Technical Documentation · CMA 462',
      title: 'Methodology & Analytical Framework',
      subtitle:
        'A transparent, two-pillar spatial methodology quantifying urban heat exposure, housing fragility, and socioeconomic vulnerability across all 6,574 Dissemination Areas of the Greater Montreal Census Metropolitan Area.',
      tocTitle: 'Contents',
      sections: {
        framework: {
          index: '01',
          title: 'Two-Pillar IPCC Climate Risk Framework',
          p1: 'Following the Intergovernmental Panel on Climate Change (IPCC AR5/AR6) conceptualization of urban climate risk, local vulnerability emerges from the intersection of physical environmental hazard/exposure and underlying socioeconomic sensitivity and adaptive capacity.',
          p2: 'Rather than collapsing physical geography and social vulnerability into an opaque black box, the Greater Montreal Dashboard separates them into two equally weighted pillars (50% Environmental Exposure / 50% Socioeconomic Vulnerability at baseline). Analysts and urban planners can also explore sensitivity to alternative weightings interactively in the map Weight Sandbox.',
          pillar1Title: 'Pillar 1 — Environmental Exposure (50%)',
          pillar1Body:
            'Captures micro-scale urban heat island intensity and built-surface load through three remote-sensing indicators: the INSPQ/CERFO 1–9 relative heat island index, impervious surface coverage, and tree canopy deficit.',
          pillar2Title: 'Pillar 2 — Socioeconomic & Housing Vulnerability (50%)',
          pillar2Body:
            'Captures population sensitivity and dwelling fragility from the 2021 Canadian Census: seniors aged 65+, single-person households, renter tenure, dwellings needing major repairs, pre-1960 construction era, and after-tax low-income prevalence.',
          quote:
            'Two neighborhoods experiencing identical heat island intensity face profoundly different human risks when one pairs dense pre-1960 rental housing with high rates of isolated seniors.',
        },
        indicators: {
          index: '02',
          title: 'Indicator Inventory & Data Sources',
          intro:
            'All nine core indicators are spatially harmonized to Statistics Canada 2021 Dissemination Area (DA) polygons covering Census Metropolitan Area 462 (Greater Montreal).',
          colCode: 'Field Key',
          colName: 'Indicator',
          colPillar: 'Pillar',
          colSource: 'Primary Source',
          heatNoteTitle: 'Relative Heat Island Class (TEMP_SURF_DEV_MEAN)',
          heatNoteBody:
            'Uses the INSPQ/CERFO 2020–2022 Classified Heat/Cool Islands (ICFU) 1–9 relative index (aggregated by DA mean in EPSG:32198; normalized via Min-Max scaling). The 25 missing DAs fall outside the 2021 population centre + 2 km buffer extent.',
          heatSourceLinkLabel: 'Full methodology & dataset (Données Québec)',
          heatSourceLicense: 'CC-BY 4.0',
        },
        scaling: {
          index: '03',
          title: 'Min-Max Normalization & Composite Scoring',
          p1: 'Because raw indicators operate on incompatible statistical scales (a 1–9 relative heat index vs. percentage shares), every variable is standardized to a common [0, 100] scale using Min-Max normalization across all valid CMA 462 Dissemination Areas prior to aggregation.',
          formulaMinMaxTitle: 'Min-Max Variable Scaling',
          formulaCompositeTitle: 'Weighted Climate Vulnerability Index (50/50 Baseline)',
          p2: 'Each pillar is the arithmetic mean of its scaled constituent variables. At the 50/50 baseline, w₁ = 0.50 and w₂ = 0.50. Tertile cutoffs (33.3rd and 66.7th percentiles) on Pillar 1 and Pillar 2 independently power the 3×3 Bivariate Risk Matrix.',
        },
        nanIntegrity: {
          index: '04',
          title: 'Statistical Integrity: Preserving NaN Zones in Gray',
          p1: 'A frequent pitfall in municipal risk dashboards is replacing missing census values with zeros before computing composite indices. Zero-filling creates severe analytical distortion: an unpopulated railyard, industrial port, or Mount Royal Park would receive a 0% socioeconomic vulnerability score, falsely flagging it as a high-resiliency residential neighborhood.',
          statTotal: 'Total DAs in CMA 462',
          statValid: 'Fully Scored Residential DAs',
          statNan: 'Suppressed / Unpopulated (Preserved as NaN)',
          p2: 'In CMA 462, exactly 218 of 6,574 Dissemination Areas have suppressed or null socioeconomic profiles—either because they are unpopulated land uses (parks, airports, ports, industrial estates) or because their resident count falls below Statistics Canada’s confidentiality threshold (population < 40).',
          p3: 'In this scorecard, composite scores for those 218 zones are explicitly preserved as NaN and rendered in neutral gray across all map layers and legends. They are excluded from Best/Worst DA rankings, while any valid physical remote-sensing measurements (such as heat index or impermeability) remain inspectable upon clicking the polygon.',
        },
        etl: {
          index: '05',
          title: 'Python & GeoPandas ETL Pipeline',
          p1: 'The spatial dataset powering the interactive map is compiled offline via a reproducible Python/GeoPandas pipeline that harmonizes Statistics Canada boundary files, census tables, INSPQ/CERFO ICFU heat-island classes, and CMM land-cover rasters into a single web-optimized WGS84 GeoJSON and summary JSON.',
          steps: [
            {
              title: '1. Boundary & CRS Alignment',
              detail:
                'Load 2021 Statistics Canada DA shapefile filtered to CMAUID == "462", compute area in km² (NAD83 / MTM Zone 8, EPSG:32188), and verify topological validity.',
            },
            {
              title: '2. Zonal Raster Statistics',
              detail:
                'Aggregate the INSPQ/CERFO 2020–2022 ICFU 1–9 relative heat/cool island index by DA mean in EPSG:32198 (preserving 25 DAs outside the 2021 population centre + 2 km buffer as NaN), alongside CMM impermeable surface fraction and canopy deficit via rasterstats.',
            },
            {
              title: '3. Census Profile Join & NaN Masking',
              detail:
                'Join 2021 Census Dissemination Area demographic, income, and housing profiles on DAUID; preserve Statistics Canada suppression codes ("x", "..", "...") strictly as numpy.nan.',
            },
            {
              title: '4. Min-Max Scaling, Tertiles & Export',
              detail:
                'Apply Min-Max normalization ignoring NaNs, compute Pillars 1 & 2, derive 3×3 tertile labels, reproject geometries to EPSG:4326 with Douglas-Peucker simplification, and export cma462_das.geojson + cma462_summary.json.',
            },
          ],
          codeCaption: 'Representative GeoPandas aggregation & NaN-safe composite calculation',
        },
      },
    },
  },
  fr: {
    appTitle: 'Tableau de bord des risques climatiques du Grand Montréal',
    appShortTitle: 'Risques climatiques Montréal',
    searchPlaceholder: 'Rechercher adresse, arrondissement, ville ou AD (DAUID)…',
    searchNoResults: 'Aucun lieu correspondant dans le Grand Montréal',
    searchClear: 'Effacer la recherche',
    methodologyLink: 'Méthodologie',
    backToMap: 'Retour à la carte',
    themeLight: 'Mode clair',
    themeDark: 'Mode sombre',
    layersButton: 'Couches et filtres',
    layersDrawerTitle: 'Couches cartographiques et analyse',
    close: 'Fermer',
    compositeIndices: 'Indices composites',
    envVariables: 'Pilier 1 · Exposition environnementale',
    socioVariables: 'Pilier 2 · Vulnérabilité socioéconomique et logement',
    splitViewTitle: 'Vue scindée côte à côte',
    splitViewDesc: 'Comparaison synchronisée : Exposition environnementale vs Fragilité du logement',
    splitViewOn: 'Active',
    splitViewOff: 'Désactivée',
    splitLeftTitle: 'Exposition environnementale',
    splitRightTitle: 'Fragilité du logement',
    rankerTitle: 'Classement des AD (Meilleures / Pires)',
    rankerTopBest: 'Top 10 moindre risque',
    rankerTopWorst: 'Top 10 plus vulnérables',
    rankerScopeSearch: 'Dans la zone recherchée',
    rankerScopeViewport: 'Dans la vue actuelle de la carte',
    rankerEmpty: 'Aucune AD notée dans cette emprise (zones NaN exclues).',
    rankerClearArea: 'Utiliser toute la vue',
    weightsAccordionTitle: 'Personnaliser les poids de l’indice',
    weightsCustomActive: 'Personnalisé',
    weightsPillar1Label: 'Pilier 1 · Exposition environnementale',
    weightsPillar2Label: 'Pilier 2 · Vulnérabilité socioéconomique',
    weightsReset: 'Réinitialiser au modèle 50/50',
    weightsHint: 'Recalcule l’indice de vulnérabilité climatique côté client pour toutes les aires de diffusion valides.',
    summaryPillTitle: 'Médianes Grand Montréal',
    summaryCmaHeader: 'Médianes de référence du Grand Montréal',
    summaryPillarsSection: 'Indice composite et piliers',
    summaryVariablesSection: 'Indicateurs individuels (9)',
    summaryValidCount: 'AD évaluées',
    summaryNanCount: 'Supprimées / Non peuplées (NaN)',
    legendTitle: 'Légende',
    legendLow: 'Faible',
    legendHigh: 'Élevé',
    legendNanLabel: 'Données insuffisantes / Non peuplé (NaN)',
    legendBivariateEnvAxis: 'Exposition environnementale →',
    legendBivariateSocioAxis: 'Vulnérabilité socioéconomique →',
    legendCustomWeightsNote: 'Pondération personnalisée',
    heatScaleNote: '1–3 = Îlots de fraîcheur urbains · 8–9 = Îlots de chaleur urbains (relatif au centre de population de Montréal)',
    heatMissingNote: 'Hors de la zone CTRPOP 2021 + tampon de 2 km (INSPQ)',
    inspectorTitle: 'Profil de l’aire de diffusion',
    inspectorDaLabel: 'IDUAD (DAUID)',
    inspectorRegionLabel: 'Grand Montréal',
    inspectorPopulation: 'Population',
    inspectorLandArea: 'Superficie',
    inspectorVulnerability: 'Indice de vulnérabilité climatique',
    inspectorPillar1: 'Exposition env. (P1)',
    inspectorPillar2: 'Vulnérabilité socio. (P2)',
    inspectorRiskCategory: 'Catégorie de risque',
    inspectorCustomBadge: 'Poids personnalisés',
    inspectorChartTitle: 'Comparaison à la médiane du Grand Montréal (échelle normalisée 0–100)',
    inspectorChartBar: 'Barres',
    inspectorChartRadar: 'Radar',
    inspectorChartDaSeries: 'AD sélectionnée',
    inspectorChartMedianSeries: 'Médiane Grand Montréal',
    inspectorNanTitle: 'Score composite conservé comme NaN',
    inspectorNanBody:
      'Cette aire de diffusion fait partie des 218 zones supprimées ou non peuplées du Grand Montréal (parcs, zones industrielles ou secteurs de moins de 40 habitants dont les données socioéconomiques sont supprimées par Statistique Canada pour confidentialité). Plutôt que de remplacer les valeurs manquantes par zéro — ce qui réduirait artificiellement la vulnérabilité — l’indice composite est conservé comme NaN tandis que les mesures environnementales disponibles restent visibles ci-dessous.',
    inspectorValidMetricsTitle: 'Mesures environnementales brutes disponibles',
    inspectorAllMetricsTitle: 'Détail des indicateurs vs médiane du Grand Montréal',
    inspectorExportCsv: 'Exporter le profil AD (CSV)',
    inspectorNoData: 'Données insuffisantes (NaN)',
    tooltipDaPrefix: 'AD',
    tooltipPopPrefix: 'Pop.',
    tooltipClickInspect: 'Cliquer sur le polygone pour inspecter',
    mockBannerNote: 'Jeu d’aperçu (12 AD montréalaises) — placez le GeoJSON complet dans /data/cma462_das.geojson',
    layers: {
      CLIMATE_VULNERABILITY_INDEX: {
        label: 'Indice de vulnérabilité climatique',
        shortLabel: 'Indice de vulnérabilité',
        description: 'Score combiné des piliers 1 et 2 (0–100) ; une valeur élevée indique un risque composé accru.',
      },
      PILLAR1_ENV_EXPOSURE: {
        label: 'Pilier 1 : Exposition environnementale',
        shortLabel: 'Exposition env. (P1)',
        description: 'Composite normalisé de l’indice relatif d’îlot de chaleur (1–9), de l’imperméabilité et du déficit de canopée.',
      },
      PILLAR2_SOCIO_VULNERABILITY: {
        label: 'Pilier 2 : Vulnérabilité socioéconomique',
        shortLabel: 'Vulnérabilité socio. (P2)',
        description: 'Composite normalisé de 6 indicateurs du recensement (démographie, logement, revenu).',
      },
      BIVARIATE_MATRIX: {
        label: 'Matrice de risque bivariée 3×3',
        shortLabel: 'Matrice bivariée (3×3)',
        description: 'Croise les tertiles d’exposition environnementale et de vulnérabilité socioéconomique.',
      },
      TEMP_SURF_DEV_MEAN: {
        label: "Indice relatif d'îlot de chaleur (1–9)",
        shortLabel: 'Indice chaleur (1–9)',
        description: 'Indice classifié relatif d’îlots de chaleur/fraîcheur urbains 2020–2022 (ICFU 1–9, INSPQ/CERFO).',
      },
      IMPERMEABLE_PCT: {
        label: 'Surfaces imperméables (%)',
        shortLabel: 'Surfaces imperméables',
        description: 'Part du territoire couverte par l’asphalte, les toitures et les surfaces minéralisées.',
      },
      CANOPEE_DEFICIT_PCT: {
        label: 'Déficit de canopée (%)',
        shortLabel: 'Déficit de canopée',
        description: 'Part du territoire dépourvue de couvert arborescent (100 % − indice de canopée).',
      },
      SENIORS_PCT: {
        label: 'Aînés 65 ans et + (%)',
        shortLabel: 'Aînés (65+)',
        description: 'Proportion de résidents âgés de 65 ans et plus, plus sensibles aux vagues de chaleur.',
      },
      LIVING_ALONE_PCT: {
        label: 'Personnes vivant seules (%)',
        shortLabel: 'Personnes seules',
        description: 'Part des ménages d’une personne, indicateur d’isolement social lors d’épisodes extrêmes.',
      },
      RENTER_PCT: {
        label: 'Ménages locataires (%)',
        shortLabel: 'Locataires',
        description: 'Proportion de logements loués offrant moins de latitude pour adapter le bâtiment.',
      },
      MAJOR_REPAIRS_PCT: {
        label: 'Réparations majeures (%)',
        shortLabel: 'Réparations majeures',
        description: 'Part des logements nécessitant des travaux structurels ou d’enveloppe majeurs.',
      },
      PRE_1960_HOUSING_PCT: {
        label: 'Logements pré-1960 (%)',
        shortLabel: 'Logements pré-1960',
        description: 'Part du parc résidentiel datant d’avant 1960, souvent moins bien isolé contre la chaleur.',
      },
      LOW_INCOME_PCT: {
        label: 'Faible revenu (%)',
        shortLabel: 'Faible revenu (MFR-ApI)',
        description: 'Prévalence de faible revenu selon la Mesure de faible revenu après impôt (MFR-ApI).',
      },
    },
    riskCategories: {
      'Moderate / Low Risk': 'Risque modéré / faible',
      'Physical Hotspot (High Heat/Runoff, Lower Social Deprivation)':
        'Point chaud physique (chaleur/ruissellement élevés, défavorisation sociale plus faible)',
      'Unpopulated / No Socio Data': 'Non peuplé / Données socio-démographiques manquantes',
      'Priority 1: Acute Compound Risk (High Hazard + High Vulnerability)':
        'Priorité 1 : Risque cumulatif aigu (aléa élevé + vulnérabilité élevée)',
      'Social Priority (High Deprivation, Moderate Physical Exposure)':
        'Priorité sociale (défavorisation élevée, exposition physique modérée)',
    },
    welcome: {
      infoButtonLabel: 'À propos de cette application',
      title: 'Indice de risque climatique du Grand Montréal',
      subtitleBadge: 'RMR de Montréal (462) · 6 574 aires de diffusion',
      whyLabel: 'Le pourquoi',
      whyBody:
        "La chaleur urbaine et la vulnérabilité ne touchent pas tous les quartiers également : repérez où l'exposition climatique et les besoins sociaux se croisent.",
      whatLabel: "Ce que c'est",
      whatBody:
        'Un score composite normalisé (0–100) combinant les données environnementales et les indicateurs sociodémographiques de StatCan.',
      howLabel: "Comment l'explorer",
      howBody:
        'Cliquez sur un quartier ou recherchez une adresse pour consulter ses indicateurs, changez de couche ou comparez côte à côte, et ajustez les pondérations dans le tiroir Couches.',
      primaryCta: 'Explorer la carte',
      secondaryCta: 'Méthodologie et données',
    },
    methodology: {
      kicker: 'Documentation technique · RMR 462',
      title: 'Méthodologie et cadre analytique',
      subtitle:
        'Une méthodologie spatiale transparente à deux piliers quantifiant l’exposition thermique urbaine, la fragilité du parc immobilier et la vulnérabilité socioéconomique dans les 6 574 aires de diffusion de la région métropolitaine de recensement de Montréal.',
      tocTitle: 'Sommaire',
      sections: {
        framework: {
          index: '01',
          title: 'Cadre de risque climatique du GIEC à deux piliers',
          p1: 'Conformément au cadre du Groupe d’experts intergouvernemental sur l’évolution du climat (GIEC AR5/AR6), le risque climatique urbain résulte de la rencontre entre l’exposition physique aux aléas et la vulnérabilité socioéconomique sous-jacente.',
          p2: 'Plutôt que d’agréger géographie physique et fragilité sociale dans une boîte noire opaque, ce tableau de bord les dissocie en deux piliers de poids égal (50 % Exposition environnementale / 50 % Vulnérabilité socioéconomique). Les utilisateurs peuvent tester d’autres pondérations en temps réel dans l’outil de pondération de la carte.',
          pillar1Title: 'Pilier 1 — Exposition environnementale (50 %)',
          pillar1Body:
            'Mesure l’intensité locale des îlots de chaleur urbains et l’exposition biophysique via trois indicateurs satellitaires : indice relatif d’îlot de chaleur 1–9 (ICFU, INSPQ/CERFO), taux d’imperméabilité et déficit de canopée.',
          pillar2Title: 'Pilier 2 — Vulnérabilité socioéconomique et logement (50 %)',
          pillar2Body:
            'Mesure la sensibilité démographique et l’état du bâti à partir du Recensement canadien de 2021 : aînés de 65 ans+, personnes vivant seules, locataires, logements nécessitant des réparations majeures, constructions pré-1960 et faible revenu après impôt.',
          quote:
            'Deux quartiers soumis à une intensité d’îlot de chaleur identique font face à des risques humains profondément différents lorsque l’un combine des logements locatifs pré-1960 et une forte proportion d’aînés isolés.',
        },
        indicators: {
          index: '02',
          title: 'Inventaire des indicateurs et sources de données',
          intro:
            'Les neuf indicateurs fondamentaux sont harmonisés spatialement à l’échelle des aires de diffusion (AD) de Statistique Canada 2021 pour la RMR 462 (Grand Montréal).',
          colCode: 'Clé du champ',
          colName: 'Indicateur',
          colPillar: 'Pilier',
          colSource: 'Source principale',
          heatNoteTitle: "Indice relatif d'îlot de chaleur (TEMP_SURF_DEV_MEAN)",
          heatNoteBody:
            "Utilise l'indice relatif 1–9 des îlots de chaleur/fraîcheur urbains (ICFU 2020–2022, INSPQ/CERFO), agrégé par moyenne à l'AD en EPSG:32198 et normalisé (Min-Max). Les 25 AD manquantes se situent hors du centre de population 2021 + tampon de 2 km.",
          heatSourceLinkLabel: 'Méthodologie complète et données (Données Québec)',
          heatSourceLicense: 'CC-BY 4.0',
        },
        scaling: {
          index: '03',
          title: 'Normalisation Min-Max et calcul composite',
          p1: 'Comme les variables brutes s’expriment sur des échelles hétérogènes (indice relatif 1–9 vs pourcentages), chaque indicateur est ramené sur une échelle commune [0, 100] par normalisation Min-Max sur l’ensemble des AD valides de la RMR 462 avant agrégation.',
          formulaMinMaxTitle: 'Normalisation Min-Max des variables',
          formulaCompositeTitle: 'Indice de vulnérabilité climatique pondéré (référence 50/50)',
          p2: 'Chaque pilier correspond à la moyenne arithmétique de ses variables normalisées. Par défaut, w₁ = 0,50 et w₂ = 0,50. Les seuils de tertiles (33,3e et 66,7e centiles) de chaque pilier alimentent indépendamment la matrice bivariée 3×3.',
        },
        nanIntegrity: {
          index: '04',
          title: 'Intégrité statistique : préservation en gris des zones NaN',
          p1: 'Une erreur fréquente des tableaux de bord urbains consiste à remplacer les données censitaires manquantes par zéro. Cette pratique fausse gravement l’analyse : une gare de triage, un port industriel ou le parc du Mont-Royal obtiendraient une vulnérabilité socioéconomique de 0 %, apparaissant à tort comme des quartiers résidentiels très résilients.',
          statTotal: 'Total des AD (RMR 462)',
          statValid: 'AD résidentielles notées',
          statNan: 'Supprimées / Non peuplées (NaN)',
          p2: 'Dans la RMR 462, exactement 218 des 6 574 aires de diffusion présentent un profil socioéconomique nul ou supprimé — soit parce qu’il s’agit de zones non résidentielles (parcs, aéroports, ports, zones industrielles), soit parce que leur population est inférieure au seuil de confidentialité de Statistique Canada (< 40 habitants).',
          p3: 'Dans cette application, les indices composites de ces 218 zones sont rigoureusement conservés comme NaN et affichés en gris neutre dans toutes les couches et légendes. Elles sont exclues des classements Meilleures/Pires AD, mais leurs mesures environnementales valides restent consultables au clic.',
        },
        etl: {
          index: '05',
          title: 'Pipeline ETL Python et GeoPandas',
          p1: 'Le jeu de données spatiales qui alimente la carte est produit hors ligne par un pipeline reproductible en Python/GeoPandas qui fusionne les limites de Statistique Canada, les profils du recensement, l’indice ICFU (INSPQ/CERFO) et les rasters d’occupation du sol de la CMM en un fichier GeoJSON WGS84 optimisé et un fichier JSON de médianes.',
          steps: [
            {
              title: '1. Alignement des géométries et projection',
              detail:
                'Chargement du fichier de formes AD 2021 de Statistique Canada filtré sur RMR == « 462 », calcul des superficies en km² (NAD83 / MTM zone 8, EPSG:32188) et validation topologique.',
            },
            {
              title: '2. Statistiques zonales raster',
              detail:
                'Agrégation par moyenne à l’AD en EPSG:32198 de l’indice relatif 1–9 des îlots de chaleur/fraîcheur urbains (ICFU 2020–2022, INSPQ/CERFO — les 25 AD hors CTRPOP 2021 + tampon de 2 km demeurant NaN), ainsi que de l’imperméabilité et du déficit de canopée (CMM) via rasterstats.',
            },
            {
              title: '3. Jointure du recensement et masquage NaN',
              detail:
                'Jointure des profils démographiques, de logement et de revenu 2021 sur DAUID ; conversion stricte des codes de suppression (« x », « .. », « ... ») en numpy.nan.',
            },
            {
              title: '4. Normalisation, tertiles et exportation',
              detail:
                'Normalisation Min-Max en ignorant les NaN, calcul des piliers 1 et 2, assignation des tertiles 3×3, reprojection en EPSG:4326 avec simplification Douglas-Peucker et export de cma462_das.geojson + cma462_summary.json.',
            },
          ],
          codeCaption: 'Extrait représentatif de l’agrégation GeoPandas et du calcul composite préservant les NaN',
        },
      },
    },
  },
};

export const riskCategories: Record<string, { en: string; fr: string }> = {
  'Moderate / Low Risk': {
    en: 'Moderate / Low Risk',
    fr: 'Risque modéré / faible',
  },
  'Physical Hotspot (High Heat/Runoff, Lower Social Deprivation)': {
    en: 'Physical Hotspot (High Heat/Runoff, Lower Social Deprivation)',
    fr: 'Point chaud physique (chaleur/ruissellement élevés, défavorisation sociale plus faible)',
  },
  'Unpopulated / No Socio Data': {
    en: 'Unpopulated / No Socio Data',
    fr: 'Non peuplé / Données socio-démographiques manquantes',
  },
  'Priority 1: Acute Compound Risk (High Hazard + High Vulnerability)': {
    en: 'Priority 1: Acute Compound Risk (High Hazard + High Vulnerability)',
    fr: 'Priorité 1 : Risque cumulatif aigu (aléa élevé + vulnérabilité élevée)',
  },
  'Social Priority (High Deprivation, Moderate Physical Exposure)': {
    en: 'Social Priority (High Deprivation, Moderate Physical Exposure)',
    fr: 'Priorité sociale (défavorisation élevée, exposition physique modérée)',
  },
};

export function translateRiskCategory(
  rawValue: string | null | undefined,
  lang: 'en' | 'fr'
): string {
  if (rawValue === null || rawValue === undefined) {
    return riskCategories['Unpopulated / No Socio Data'][lang];
  }
  const trimmed = rawValue.trim();
  if (!trimmed || trimmed.toLowerCase() === 'nan') {
    return riskCategories['Unpopulated / No Socio Data'][lang];
  }
  const entry = riskCategories[trimmed];
  if (entry) {
    return entry[lang];
  }
  return rawValue;
}

export const ICFU_DONNEES_QUEBEC_URL =
  'https://www.donneesquebec.ca/recherche/dataset/ilots-de-chaleur-fraicheur-urbains-et-ecarts-de-temperature-relatifs-2020-2022';

export interface IndicatorMetaRow {
  key: MetricKey;
  pillar: 1 | 2;
  sourceEn: string;
  sourceFr: string;
}

export const INDICATOR_TABLE_META: IndicatorMetaRow[] = [
  {
    key: 'TEMP_SURF_DEV_MEAN',
    pillar: 1,
    sourceEn: 'INSPQ / CERFO — 2020–2022 Classified Heat/Cool Islands (ICFU 1–9, CC-BY 4.0)',
    sourceFr: 'INSPQ / CERFO — Îlots de chaleur/fraîcheur urbains 2020–2022 (ICFU 1–9, CC-BY 4.0)',
  },
  {
    key: 'IMPERMEABLE_PCT',
    pillar: 1,
    sourceEn: 'CMM High-Resolution Land Cover / Urban Imperviousness',
    sourceFr: 'CMM Occupation du sol haute résolution / Imperméabilité',
  },
  {
    key: 'CANOPEE_DEFICIT_PCT',
    pillar: 1,
    sourceEn: 'CMM Metropolitan Canopy Index (100% − Canopy)',
    sourceFr: 'CMM Indice de canopée métropolitain (100 % − Canopée)',
  },
  {
    key: 'SENIORS_PCT',
    pillar: 2,
    sourceEn: 'Statistics Canada — 2021 Census of Population (DA)',
    sourceFr: 'Statistique Canada — Recensement de la population 2021 (AD)',
  },
  {
    key: 'LIVING_ALONE_PCT',
    pillar: 2,
    sourceEn: 'Statistics Canada — 2021 Census Household Composition',
    sourceFr: 'Statistique Canada — Composition des ménages 2021',
  },
  {
    key: 'RENTER_PCT',
    pillar: 2,
    sourceEn: 'Statistics Canada — 2021 Census Dwelling Tenure',
    sourceFr: 'Statistique Canada — Mode d’occupation des logements 2021',
  },
  {
    key: 'MAJOR_REPAIRS_PCT',
    pillar: 2,
    sourceEn: 'Statistics Canada — 2021 Census Dwelling Condition',
    sourceFr: 'Statistique Canada — État du logement 2021',
  },
  {
    key: 'PRE_1960_HOUSING_PCT',
    pillar: 2,
    sourceEn: 'Statistics Canada — 2021 Census Period of Construction',
    sourceFr: 'Statistique Canada — Période de construction 2021',
  },
  {
    key: 'LOW_INCOME_PCT',
    pillar: 2,
    sourceEn: 'Statistics Canada — 2021 Census LIM-AT Prevalence',
    sourceFr: 'Statistique Canada — Prévalence MFR-ApI 2021',
  },
];
