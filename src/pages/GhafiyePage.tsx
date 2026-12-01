import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Search, Sparkles, X } from 'lucide-react';
import { findRhymes, RhymeSearchResponse, RhymeWordResult } from '../engine/rhyme';
import { toFaNum } from '../utils/format';

interface GhafiyePageProps {
  initialWord?: string;
  onScanCouplet: (part1: string, part2: string) => void;
}

const POPULAR_RHYME_SEEDS = [
  'یار',
  'جان',
  'آب',
  'ماه',
  'روی',
  'مست',
  'درد',
  'حال',
  'پیر',
  'سلام',
  'گوهرند',
  'شیرین',
  'امید',
  'پرواز',
];

export const GhafiyePage: React.FC<GhafiyePageProps> = ({ initialWord = 'یار', onScanCouplet }) => {
  const [word, setWord] = useState(initialWord);
  const [queryWord, setQueryWord] = useState(initialWord);
  const [selectedRhyme, setSelectedRhyme] = useState<RhymeWordResult | null>(null);

  useEffect(() => {
    if (initialWord) {
      setWord(initialWord);
      setQueryWord(initialWord);
      setSelectedRhyme(null);
    }
  }, [initialWord]);

  const response: RhymeSearchResponse | null = useMemo(() => {
    if (!queryWord.trim()) return null;
    return findRhymes(queryWord);
  }, [queryWord]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim()) return;
    setQueryWord(word.trim());
    setSelectedRhyme(null);
  };

  return (
    <div className="space-y-6">
      {/* Search Card */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
            قافیه‌یاب هوشمند شعر فارسی
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm dark:text-slate-400">
            واژهٔ مورد نظر را بنویسید تا واژگان هم‌قافیه بر پایهٔ «حرف روی» و «ردف» به همراه ابیات شاعران و پیوند به گنجور نمایش داده شوند.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={word}
                onChange={(e) => setWord(e.target.value)}
                placeholder="واژه‌ای بنویسید (مثلاً یار، بهار، جان، امید...)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-center text-base font-medium text-slate-900 outline-hidden transition focus:border-[#0a77a8] focus:bg-white focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <Search className="h-4 w-4" />
              <span>یافتن قافیه</span>
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400">واژگان پرجست‌وجو:</span>
            {POPULAR_RHYME_SEEDS.map((seed) => (
              <button
                key={seed}
                type="button"
                onClick={() => {
                  setWord(seed);
                  setQueryWord(seed);
                  setSelectedRhyme(null);
                }}
                className={`rounded-lg border px-2.5 py-1 font-medium transition ${
                  queryWord === seed
                    ? 'border-[#0a77a8] bg-sky-50 text-[#0a77a8] dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {seed}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      {response && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/60 px-5 py-3.5 dark:border-sky-900/60 dark:bg-sky-950/30">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-extrabold text-slate-900 dark:text-white">
                نتایج برای «{response.query}»
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                ساختار قافیه: <strong>{response.radfType}</strong>
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                پایانه: <strong className="text-[#0a77a8] dark:text-sky-400">ـ{response.rhymeCore}</strong>
              </span>
            </div>
            <div className="tabular-nums text-xs font-bold text-[#0a77a8] dark:text-sky-400">
              {toFaNum(response.results.length)} هم‌قافیه یافت شد
            </div>
          </div>

          {response.results.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              برای این واژه هم‌قافیهٔ دقیقی یافت نشد. واژهٔ ساده‌تر یا ریشهٔ آن را امتحان کنید.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {response.results.map((item) => {
                const isSelected = selectedRhyme?.word === item.word;
                return (
                  <button
                    key={item.word}
                    type="button"
                    onClick={() => setSelectedRhyme(item)}
                    className={`flex items-center justify-between rounded-xl border p-3.5 text-right transition ${
                      isSelected
                        ? 'border-[#0a77a8] bg-sky-50/80 ring-2 ring-sky-200 dark:border-sky-500 dark:bg-sky-950/50 dark:ring-sky-900'
                        : 'border-slate-200/90 bg-white hover:border-sky-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-sky-700'
                    }`}
                  >
                    <div>
                      <div className="text-base font-bold text-slate-900 dark:text-white">{item.word}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {item.matchStrength === 'exact' ? 'هم‌قافیهٔ دقیق' : 'هم‌روی نزدیک'} · ـ{item.rhymeTail}
                      </div>
                    </div>
                    <span className="tabular-nums rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold text-[#0a77a8] dark:border-slate-700 dark:bg-slate-800 dark:text-sky-400">
                      {toFaNum(item.examples.length)} شاهد
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Couplet Examples Drawer / Modal */}
      {selectedRhyme && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedRhyme(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  شاهد مثال‌های قافیهٔ «{selectedRhyme.word}»
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  پایانهٔ ـ{selectedRhyme.rhymeTail} · برگرفته از گنجینهٔ ادب فارسی
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRhyme(null)}
                aria-label="بستن"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              {selectedRhyme.examples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="font-poetry space-y-1.5 text-center text-lg font-medium text-slate-900 dark:text-slate-100">
                    <div>{ex.part1}</div>
                    <div>{ex.part2}</div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 text-xs dark:border-slate-800">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                      <BookOpen className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                      {ex.poet} · {ex.source}
                    </span>
                    <div className="flex items-center gap-2">
                      <a
                        href={ex.ganjoorUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      >
                        <span>مشاهده در گنجور</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onScanCouplet(ex.part1, ex.part2)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0a77a8] px-3 py-1 font-bold text-white hover:bg-[#08618a]"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>تحلیل وزن بیت</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
