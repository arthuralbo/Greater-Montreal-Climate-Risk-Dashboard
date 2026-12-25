import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Info, Loader2, MapPin, Moon, Search, Sun, X } from 'lucide-react';
import type { DAFeature, Language, SearchResultItem, ThemeMode } from '../types/climate';
import type { Translations } from '../i18n/translations';
import { searchGreaterMontreal } from '../utils/geocoding';

interface TopBarProps {
  mode: 'map' | 'methodology';
  lang: Language;
  onToggleLang: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  t: Translations;
  features?: DAFeature[];
  searchQuery?: string;
  onSearchQueryChange?: (q: string) => void;
  activeSearchLabel?: string | null;
  onSelectSearchResult?: (item: SearchResultItem) => void;
  onClearSearch?: () => void;
  onOpenWelcome?: () => void;
  onPointerEnter?: () => void;
}

export function TopBar({
  mode,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  t,
  features = [],
  searchQuery,
  onSearchQueryChange,
  activeSearchLabel,
  onSelectSearchResult,
  onClearSearch,
  onOpenWelcome,
  onPointerEnter,
}: TopBarProps) {
  const [internalQuery, setInternalQuery] = useState('');
  const query = searchQuery !== undefined ? searchQuery : internalQuery;
  const setQuery = (next: string) => {
    if (onSearchQueryChange) {
      onSearchQueryChange(next);
    } else {
      setInternalQuery(next);
    }
  };

  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(false);
  const userTypedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (mode !== 'map' || !userTypedRef.current) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const items = await searchGreaterMontreal(trimmed, features, controller.signal);
        if (!controller.signal.aborted) {
          setResults(items);
          setOpenDropdown(true);
          setSearching(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, features, mode]);

  const handleSelect = (item: SearchResultItem) => {
    userTypedRef.current = false;
    setQuery(item.label);
    setOpenDropdown(false);
    onSelectSearchResult?.(item);
  };

  const handleClear = () => {
    userTypedRef.current = false;
    setQuery('');
    setResults([]);
    setOpenDropdown(false);
    onClearSearch?.();
  };

  return (
    <header
      onPointerEnter={onPointerEnter}
      className="h-14 w-full shrink-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B0F17]/95 backdrop-blur-md px-4 lg:px-5 flex items-center justify-between gap-4"
    >
      {/* Brand / Title */}
      <Link
        to="/"
        className="flex items-center gap-2.5 min-w-0 shrink text-slate-900 dark:text-slate-100 hover:opacity-85 transition-opacity"
      >
        <span className="font-semibold tracking-tight text-sm lg:text-[15px] truncate hidden sm:inline">
          {t.appTitle}
        </span>
        <span className="font-semibold tracking-tight text-sm truncate sm:hidden">
          {t.appShortTitle}
        </span>
      </Link>

      {/* Center Search Input (Map view only) */}
      {mode === 'map' && (
        <div ref={containerRef} className="relative flex-1 max-w-md mx-2">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                userTypedRef.current = true;
                setQuery(e.target.value);
                if (e.target.value.trim().length >= 2) setOpenDropdown(true);
              }}
              onFocus={() => {
                if (results.length > 0) setOpenDropdown(true);
              }}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full h-9 pl-9 pr-8 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#111827] text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 dark:focus:border-teal-400 transition-colors"
            />
            {searching ? (
              <Loader2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 animate-spin absolute right-2.5" />
            ) : (query || activeSearchLabel) ? (
              <button
                type="button"
                onClick={handleClear}
                aria-label={t.searchClear}
                className="absolute right-2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>

          {openDropdown && query.trim().length >= 2 && (
            <div
              onPointerEnter={onPointerEnter}
              className="absolute left-0 right-0 top-11 z-40 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] shadow-lg overflow-hidden"
            >
              {results.length === 0 && !searching ? (
                <div className="px-3.5 py-3 text-xs text-slate-500 dark:text-slate-400">
                  {t.searchNoResults}
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                  {results.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item)}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors flex items-start gap-2.5 cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 mt-0.5 text-teal-600 dark:text-teal-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                            {item.label}
                          </div>
                          {item.sublabel && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {item.sublabel}
                            </div>
                          )}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* Right Controls: Methodology Link + EN/FR + Theme */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {mode === 'map' ? (
          <Link
            to="/methodology"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 hidden sm:inline" />
            <span>{t.methodologyLink}</span>
          </Link>
        ) : (
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-teal-700 dark:text-teal-400 hover:text-teal-900 dark:hover:text-teal-300 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.backToMap}</span>
          </Link>
        )}

        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" aria-hidden="true" />

        {/* EN / FR Segmented Toggle */}
        <div
          role="group"
          aria-label="Language"
          className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shrink-0"
        >
          <button
            type="button"
            onClick={() => onToggleLang('en')}
            className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              lang === 'en'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onToggleLang('fr')}
            className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              lang === 'fr'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            FR
          </button>
        </div>

        {/* Light / Dark Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? t.themeLight : t.themeDark}
          aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
          className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#111827] text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* About / Welcome Modal Reopen Button */}
        {onOpenWelcome && (
          <button
            type="button"
            onClick={() => {
              onPointerEnter?.();
              onOpenWelcome();
            }}
            title={t.welcome.infoButtonLabel}
            aria-label={t.welcome.infoButtonLabel}
            className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#111827] text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Info className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
}
