import { useEffect, useState } from 'react';
import { Navbar, PageRoute } from './components/Navbar';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { AroozPage } from './pages/AroozPage';
import { PoemPage } from './pages/PoemPage';
import { GhafiyePage } from './pages/GhafiyePage';
import { MetersPage } from './pages/MetersPage';
import { StatsPage } from './pages/StatsPage';
import {
  AboutPage,
  ArticlesPage,
  ContactPage,
  DataPage,
  DonatePage,
  NewsPage,
  ReportsPage,
} from './pages/KnowledgePages';
import { HOME_EXAMPLES } from './data/siteContent';
import { PronType } from './engine/syllabifier';
import { decodeCoupletShareParam, decodePronSpec } from './utils/format';

const VALID_ROUTES = new Set<PageRoute>([
  'home',
  'arooz',
  'poem',
  'ghafiye',
  'meter',
  'stats',
  'news',
  'articles',
  'reports',
  'data',
  'about',
  'contact',
  'donate',
]);

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [aroozInit, setAroozInit] = useState<{
    part1: string;
    part2: string;
    pronSpec: Record<string, PronType>;
  }>({
    part1: HOME_EXAMPLES[0].part1,
    part2: HOME_EXAMPLES[0].part2,
    pronSpec: {},
  });
  const [rhymeSeed, setRhymeSeed] = useState<string>('یار');
  const [selectedMeterId, setSelectedMeterId] = useState<number | null>(null);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [sessionScanCount, setSessionScanCount] = useState<number>(0);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('prosody_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('prosody_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Parse hash navigation & shared couplet permalinks (?c=...&pron=...)
  useEffect(() => {
    const applyHash = () => {
      const rawHash = window.location.hash.replace(/^#/, '');
      if (!rawHash) return;
      const [pathPart, queryPart] = rawHash.split('?');
      const params = new URLSearchParams(queryPart || '');

      if (VALID_ROUTES.has(pathPart as PageRoute)) {
        setRoute(pathPart as PageRoute);
      }

      if (pathPart === 'arooz') {
        const cParam = params.get('c');
        const pronParam = params.get('pron');
        const decoded = decodeCoupletShareParam(cParam);
        if (decoded) {
          setAroozInit({
            part1: decoded.part1,
            part2: decoded.part2,
            pronSpec: decodePronSpec(pronParam),
          });
        }
      } else if (pathPart === 'meter') {
        const id = Number(params.get('id'));
        if (!Number.isNaN(id) && id >= 1001) setSelectedMeterId(id);
      } else if (pathPart === 'ghafiye') {
        const w = params.get('w');
        if (w) setRhymeSeed(w);
      }
    };

    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const navigate = (next: PageRoute) => {
    setRoute(next);
    if (next !== 'meter') setSelectedMeterId(null);
    if (next !== 'news') setSelectedNewsId(null);
    window.location.hash = next === 'home' ? '' : next;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScanCouplet = (part1: string, part2: string) => {
    setAroozInit({ part1, part2, pronSpec: {} });
    setSessionScanCount((c) => c + 1);
    setRoute('arooz');
    window.location.hash = 'arooz';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchRhyme = (word: string) => {
    setRhymeSeed(word);
    setRoute('ghafiye');
    window.location.hash = `ghafiye?w=${encodeURIComponent(word)}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectMeter = (meterId: number) => {
    setSelectedMeterId(meterId);
    setRoute('meter');
    window.location.hash = `meter?id=${meterId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenNews = (newsId: string) => {
    setSelectedNewsId(newsId);
    setRoute('news');
    window.location.hash = 'news';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#f6f9fb] text-slate-900 antialiased transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        activeRoute={route}
        onNavigate={navigate}
        isDark={isDark}
        onToggleDark={() => setIsDark((p) => !p)}
      />

      <main className="mx-auto min-h-[calc(100vh-14rem)] max-w-6xl px-4 py-7 sm:px-6 sm:py-9">
        <ErrorBoundary onReset={() => navigate('home')}>
          {route === 'home' && (
            <HomePage
              onNavigate={navigate}
              onScanCouplet={handleScanCouplet}
              onSearchRhyme={handleSearchRhyme}
              onOpenNews={handleOpenNews}
              sessionScanCount={sessionScanCount}
            />
          )}

          {route === 'arooz' && (
            <AroozPage
              initialPart1={aroozInit.part1}
              initialPart2={aroozInit.part2}
              initialPronSpec={aroozInit.pronSpec}
              isDark={isDark}
              onInspectMeter={handleInspectMeter}
              onScanCompleted={() => setSessionScanCount((c) => c + 1)}
            />
          )}

          {route === 'poem' && (
            <PoemPage
              onOpenInArooz={handleScanCouplet}
              onInspectMeter={handleInspectMeter}
            />
          )}

          {route === 'ghafiye' && (
            <GhafiyePage
              initialWord={rhymeSeed}
              onScanCouplet={handleScanCouplet}
            />
          )}

          {route === 'meter' && (
            <MetersPage
              selectedMeterId={selectedMeterId}
              onSelectMeterId={setSelectedMeterId}
              onScanExample={handleScanCouplet}
            />
          )}

          {route === 'stats' && (
            <StatsPage
              sessionScanCount={sessionScanCount}
              onInspectMeter={handleInspectMeter}
              onScanCouplet={handleScanCouplet}
            />
          )}

          {route === 'news' && (
            <NewsPage
              selectedNewsId={selectedNewsId}
              onSelectNewsId={setSelectedNewsId}
              onNavigate={navigate}
            />
          )}

          {route === 'articles' && <ArticlesPage />}
          {route === 'reports' && <ReportsPage />}
          {route === 'data' && <DataPage />}
          {route === 'about' && <AboutPage onNavigate={navigate} />}
          {route === 'contact' && <ContactPage />}
          {route === 'donate' && <DonatePage />}
        </ErrorBoundary>
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
