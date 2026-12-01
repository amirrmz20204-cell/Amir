import React, { useState } from 'react';
import { BarChart3, Sparkles, TrendingUp, Eye } from 'lucide-react';
import {
  SITE_KPI,
  TOP_METERS_30D,
  TOP_METERS_ALL,
  TOP_SHARED_COUPLETS,
} from '../data/siteContent';
import { toFaNum } from '../utils/format';

interface StatsPageProps {
  sessionScanCount: number;
  onInspectMeter: (meterId: number) => void;
  onScanCouplet: (part1: string, part2: string) => void;
}

export const StatsPage: React.FC<StatsPageProps> = ({
  sessionScanCount,
  onInspectMeter,
  onScanCouplet,
}) => {
  const [tab, setTab] = useState<'30d' | 'all'>('30d');
  const activeBars = tab === '30d' ? TOP_METERS_30D : TOP_METERS_ALL;

  return (
    <div className="space-y-6">
      {/* Header + Top KPIs */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
              <BarChart3 className="h-5 w-5 text-[#0a77a8] dark:text-sky-400" />
              آمار وبگاه عروض
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              آمار کلی ابیات وزن‌یابی‌شده، جست‌وجوهای قافیه، پرکاربردترین اوزان و پربازدیدترین تحلیل‌های اشتراکی
            </p>
          </div>
          <span className="tabular-nums text-xs text-slate-400" dir="ltr">
            Updated: {SITE_KPI.lastUpdated}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-sky-200/80 bg-sky-50/70 p-4 text-center dark:border-sky-900/60 dark:bg-sky-950/30">
            <div className="tabular-nums text-2xl font-extrabold text-[#0a77a8] sm:text-3xl dark:text-sky-400">
              {toFaNum(SITE_KPI.totalBeats + sessionScanCount)}
            </div>
            <div className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              بیت وزن‌یابی‌شده
            </div>
          </div>

          <div className="rounded-xl border border-sky-200/80 bg-sky-50/70 p-4 text-center dark:border-sky-900/60 dark:bg-sky-950/30">
            <div className="tabular-nums text-2xl font-extrabold text-[#0a77a8] sm:text-3xl dark:text-sky-400">
              {toFaNum(SITE_KPI.totalRhymes)}
            </div>
            <div className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              جست‌وجوی قافیه
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <div className="tabular-nums text-2xl font-extrabold text-emerald-700 sm:text-3xl dark:text-emerald-400">
              +{toFaNum(sessionScanCount)}
            </div>
            <div className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              تحلیل‌های این نشست شما
            </div>
          </div>
        </div>
      </section>

      {/* Top Meters Chart */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <TrendingUp className="h-4 w-4 text-[#0a77a8] dark:text-sky-400" />
            پرکاربردترین وزن‌ها
          </h2>

          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setTab('30d')}
              className={`rounded-lg px-3 py-1.5 transition ${
                tab === '30d'
                  ? 'bg-white text-[#0a77a8] shadow-2xs dark:bg-slate-800 dark:text-sky-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              ۳۰ روز اخیر
            </button>
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`rounded-lg px-3 py-1.5 transition ${
                tab === 'all'
                  ? 'bg-white text-[#0a77a8] shadow-2xs dark:bg-slate-800 dark:text-sky-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              کل دوره
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {activeBars.map((row, i) => (
            <button
              key={row.meterId}
              type="button"
              onClick={() => onInspectMeter(row.meterId)}
              className="group block w-full text-right"
            >
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-bold text-slate-800 group-hover:text-[#0a77a8] dark:text-slate-200 dark:group-hover:text-sky-400">
                  {toFaNum(i + 1)}. {row.name}{' '}
                  <span className="font-normal text-slate-500 dark:text-slate-400">({row.arkan})</span>
                </span>
                <span className="tabular-nums font-extrabold text-[#0a77a8] dark:text-sky-400">
                  {toFaNum(row.count)}
                </span>
              </div>
              <div className="h-5 w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-lg bg-gradient-to-l from-[#0a77a8] to-sky-400 transition-all duration-500 group-hover:brightness-110"
                  style={{ width: `${row.percent}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Top Shared Analyses */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <h2 className="mb-4 border-b border-slate-100 pb-3 text-base font-extrabold text-slate-900 dark:border-slate-800 dark:text-white">
          پربازدیدترین تحلیل‌های اشتراکی
        </h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {TOP_SHARED_COUPLETS.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
            >
              <button
                type="button"
                onClick={() => onScanCouplet(item.part1, item.part2)}
                className="font-poetry text-right text-sm font-medium text-slate-800 transition hover:text-[#0a77a8] sm:text-base dark:text-slate-200 dark:hover:text-sky-400"
              >
                {item.part1} / {item.part2}
              </button>
              <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                <span className="tabular-nums inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-bold text-[#0a77a8] dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                  <Eye className="h-3.5 w-3.5" />
                  {toFaNum(item.views)}
                </span>
                <button
                  type="button"
                  onClick={() => onScanCouplet(item.part1, item.part2)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Sparkles className="h-3 w-3" />
                  تقطیع
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
