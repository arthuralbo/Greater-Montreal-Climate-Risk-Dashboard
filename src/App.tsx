import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardStateProvider } from './context/DashboardStateContext';
import { useClimateData } from './hooks/useClimateData';
import { TRANSLATIONS } from './i18n/translations';
import { MapPage } from './pages/MapPage';
import { MethodologyPage } from './pages/MethodologyPage';
import type { Language, ThemeMode } from './types/climate';

function getInitialLanguage(): Language {
  try {
    const stored = localStorage.getItem('cma462_lang');
    if (stored === 'en' || stored === 'fr') return stored;
    if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('fr')) {
      return 'fr';
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

function getInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem('cma462_theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const data = useClimateData();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('cma462_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('cma462_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const t = TRANSLATIONS[lang];

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <DashboardStateProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <MapPage
                data={data}
                lang={lang}
                onToggleLang={setLang}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                t={t}
              />
            }
          />
          <Route
            path="/methodology"
            element={
              <MethodologyPage
                lang={lang}
                onToggleLang={setLang}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                t={t}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </DashboardStateProvider>
  );
}
