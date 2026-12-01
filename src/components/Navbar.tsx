import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Menu,
  Moon,
  Sun,
  Send,
  X,
  BookOpen,
  BarChart3,
  Newspaper,
  FileText,
  Database,
  Info,
  Mail,
  HeartHandshake,
} from 'lucide-react';

export type PageRoute =
  | 'home'
  | 'arooz'
  | 'poem'
  | 'ghafiye'
  | 'meter'
  | 'stats'
  | 'news'
  | 'articles'
  | 'reports'
  | 'data'
  | 'about'
  | 'contact'
  | 'donate';

interface NavbarProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  isDark: boolean;
  onToggleDark: () => void;
}

const MORE_ITEMS: { route: PageRoute; label: string; icon: React.ReactNode }[] = [
  { route: 'stats', label: 'آمار وبگاه', icon: <BarChart3 className="h-4 w-4 text-sky-600 dark:text-sky-400" /> },
  { route: 'news', label: 'اخبار و تازه‌ها', icon: <Newspaper className="h-4 w-4 text-sky-600 dark:text-sky-400" /> },
  { route: 'articles', label: 'مقاله‌ها', icon: <FileText className="h-4 w-4 text-slate-500" /> },
  { route: 'reports', label: 'گزارش‌ها', icon: <BookOpen className="h-4 w-4 text-slate-500" /> },
  { route: 'data', label: 'داده‌ها و پیکره‌ها', icon: <Database className="h-4 w-4 text-slate-500" /> },
  { route: 'about', label: 'دربارهٔ عروض', icon: <Info className="h-4 w-4 text-slate-500" /> },
  { route: 'contact', label: 'ارتباط با ما', icon: <Mail className="h-4 w-4 text-slate-500" /> },
  { route: 'donate', label: 'حمایت مالی', icon: <HeartHandshake className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> },
];

export const Navbar: React.FC<NavbarProps> = ({ activeRoute, onNavigate, isDark, onToggleDark }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGo = (r: PageRoute) => {
    setMobileOpen(false);
    setMoreOpen(false);
    onNavigate(r);
  };

  const isMoreActive = MORE_ITEMS.some((i) => i.route === activeRoute);

  const primaryLinks: { route: PageRoute; label: string; isNew?: boolean }[] = [
    { route: 'arooz', label: 'وزن‌یاب' },
    { route: 'poem', label: 'تحلیل کل شعر', isNew: true },
    { route: 'ghafiye', label: 'قافیه‌یاب' },
    { route: 'meter', label: 'فهرست وزن‌ها' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-950/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleGo('home')}
          className="flex items-center gap-2.5 text-right transition opacity-95 hover:opacity-100"
        >
          <img
            src="/assets/aistudio/arooz-logo-small.14764_12305400.png"
            alt="وبگاه عروض"
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg object-contain bg-white p-0.5 shadow-xs ring-1 ring-slate-200 dark:ring-slate-700"
          />
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              وبگاه عروض
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">
              تحلیل وزن و قافیه شعر فارسی
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {primaryLinks.map((item) => {
            const active = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleGo(item.route)}
                className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-sky-50 text-[#0a77a8] dark:bg-sky-950/60 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {item.isNew && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                    نامحدود
                  </span>
                )}
              </button>
            );
          })}

          {/* More Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((p) => !p)}
              className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isMoreActive || moreOpen
                  ? 'bg-sky-50 text-[#0a77a8] dark:bg-sky-950/60 dark:text-sky-300'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
              }`}
            >
              <span>بیشتر</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
            </button>

            {moreOpen && (
              <div className="absolute left-0 top-full mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl ring-1 ring-slate-900/5 dark:border-slate-800 dark:bg-slate-900">
                {MORE_ITEMS.map((sub) => {
                  const active = activeRoute === sub.route;
                  return (
                    <button
                      key={sub.route}
                      type="button"
                      onClick={() => handleGo(sub.route)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-right text-sm transition ${
                        active
                          ? 'bg-sky-50 font-semibold text-[#0a77a8] dark:bg-sky-950/60 dark:text-sky-300'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {sub.icon}
                      <span>{sub.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <a
            href="https://t.me/prosodyBot"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-1.5 text-xs font-semibold text-[#0a77a8] transition hover:bg-sky-100 sm:inline-flex dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-900/60"
          >
            <Send className="h-3.5 w-3.5" />
            <span>ربات تلگرام</span>
          </a>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'حالت روشن' : 'حالت تاریک'}
            title={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="منوی اصلی"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 md:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="grid grid-cols-2 gap-1.5">
            {primaryLinks.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleGo(item.route)}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                  activeRoute === item.route
                    ? 'bg-sky-50 text-[#0a77a8] dark:bg-sky-950/60 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}
            {MORE_ITEMS.map((sub) => (
              <button
                key={sub.route}
                type="button"
                onClick={() => handleGo(sub.route)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  activeRoute === sub.route
                    ? 'bg-sky-50 text-[#0a77a8] dark:bg-sky-950/60 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'
                }`}
              >
                {sub.icon}
                <span className="truncate">{sub.label}</span>
              </button>
            ))}
          </div>
          <a
            href="https://t.me/prosodyBot"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#0a77a8] px-3 py-2 text-sm font-medium text-white"
          >
            <Send className="h-4 w-4" />
            <span>باز کردن ربات تلگرام عروض</span>
          </a>
        </div>
      )}
    </header>
  );
};
