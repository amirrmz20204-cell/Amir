import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  Layers,
  BookOpen,
  BarChart3,
  Send,
  HeartHandshake,
  ExternalLink,
  ArrowLeft,
  Zap,
  Feather,
} from 'lucide-react';
import { PageRoute } from '../components/Navbar';
import { HOME_EXAMPLES, NEWS_ITEMS, SITE_KPI, VERSE_OF_DAY } from '../data/siteContent';
import { toFaNum } from '../utils/format';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onScanCouplet: (part1: string, part2: string) => void;
  onSearchRhyme: (word: string) => void;
  onOpenNews: (newsId: string) => void;
  sessionScanCount: number;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onScanCouplet,
  onSearchRhyme,
  onOpenNews,
  sessionScanCount,
}) => {
  const [part1, setPart1] = useState('');
  const [part2, setPart2] = useState('');
  const [rhymeWord, setRhymeWord] = useState('');

  const handleSubmitCouplet = (e: React.FormEvent) => {
    e.preventDefault();
    const p1 = part1.trim() || HOME_EXAMPLES[0].part1;
    const p2 = part1.trim() ? part2.trim() : HOME_EXAMPLES[0].part2;
    onScanCouplet(p1, p2);
  };

  const handleSubmitRhyme = (e: React.FormEvent) => {
    e.preventDefault();
    const w = rhymeWord.trim() || 'یار';
    onSearchRhyme(w);
  };

  const latestNews = NEWS_ITEMS.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-sky-200/70 bg-gradient-to-bl from-sky-50/90 via-white to-cyan-50/70 px-5 py-7 shadow-xs sm:px-8 sm:py-9 dark:border-sky-900/50 dark:from-slate-900 dark:via-slate-950 dark:to-sky-950/30">
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-lg border border-sky-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-[#0a77a8] dark:border-sky-800/70 dark:bg-slate-900/80 dark:text-sky-300">
            <Feather className="h-3.5 w-3.5" />
            <span>نسخهٔ ۲ پیشرفته · تحلیل آنی و بدون محدودیت</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            وزن عروضی هر بیت شعری را به‌راحتی بیابید
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            بیت را بدون نیاز به اعراب‌گذاری و به تفکیک مصراع وارد کنید؛ نام وزن، تقطیع هجایی مصور، ردیف و قافیه، اختیارات شاعری و پخش صوتی ضرب‌آهنگ را ببینید.
          </p>
        </div>

        {/* Main Dual-Tool Grid */}
        <div className="relative z-10 mt-7 grid gap-5 lg:grid-cols-12">
          {/* Quick Couplet Scansion Card */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/95">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#0a77a8] dark:text-sky-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">وزن عروضی بیت</h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">تشخیص ۳۱ بحر و وزن فارسی</span>
            </div>

            <form onSubmit={handleSubmitCouplet} className="space-y-3">
              <div>
                <label htmlFor="h-part1" className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                  مصراع اول
                </label>
                <input
                  id="h-part1"
                  type="text"
                  value={part1}
                  onChange={(e) => setPart1(e.target.value)}
                  placeholder="دارم از زلف سیاهش گله چندان که مپرس"
                  className="font-poetry w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-center text-base text-slate-900 outline-hidden transition focus:border-[#0a77a8] focus:bg-white focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:focus:border-sky-400"
                />
              </div>

              <div>
                <label htmlFor="h-part2" className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                  مصراع دوم (اختیاری)
                </label>
                <input
                  id="h-part2"
                  type="text"
                  value={part2}
                  onChange={(e) => setPart2(e.target.value)}
                  placeholder="که چنان زو شده‌ام بی سر و سامان که مپرس"
                  className="font-poetry w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-center text-base text-slate-900 outline-hidden transition focus:border-[#0a77a8] focus:bg-white focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:focus:border-sky-400"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.99]"
              >
                <Zap className="h-4 w-4" />
                <span>یافتن وزن و تقطیع هجایی</span>
              </button>
            </form>

            {/* Poet Example Chips */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">نمونهٔ آماده:</span>
              {HOME_EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    setPart1(ex.part1);
                    setPart2(ex.part2);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-[#0a77a8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Rhyme Finder + Full Poem Card */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-[#0a77a8] dark:text-sky-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">قافیه‌یاب</h2>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">با مثال گنجور</span>
              </div>

              <form onSubmit={handleSubmitRhyme} className="flex gap-2">
                <input
                  type="text"
                  value={rhymeWord}
                  onChange={(e) => setRhymeWord(e.target.value)}
                  placeholder="کلمه را بنویسید (مثلاً یار)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-center text-sm text-slate-900 outline-hidden transition focus:border-[#0a77a8] focus:bg-white dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[#0a77a8] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#08618a]"
                >
                  هم‌قافیه‌ها
                </button>
              </form>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <span>پیشنهاد:</span>
                {['بهار', 'جان', 'آب', 'ماه', 'مست', 'خیال'].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => onSearchRhyme(w)}
                    className="rounded border border-slate-200 px-1.5 py-0.5 hover:border-sky-300 hover:text-[#0a77a8] dark:border-slate-700"
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('poem')}
              className="group flex flex-1 flex-col justify-between rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/90 to-white p-5 text-right shadow-sm transition hover:border-sky-400 hover:shadow-md dark:border-sky-900/60 dark:from-sky-950/40 dark:to-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                    <Layers className="h-4 w-4 text-[#0a77a8] dark:text-sky-400" />
                    تحلیل کل شعر (نامحدود)
                  </span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                    بدون سقف ابیات
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  یک غزل، قصیده یا مثنوی کامل را یک‌جا بچسبانید؛ وزن غالب با رأی‌گیری مشخص شده و بیت‌های ناهماهنگ با تقطیع دقیق علامت‌گذاری می‌شوند.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0a77a8] group-hover:gap-2 transition-all dark:text-sky-400">
                <span>ورود به تحلیلگر کل شعر</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Verse of the Day & KPIs */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Verse of the Day */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <span className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              بیت امروز
            </span>
            <a
              href={VERSE_OF_DAY.ganjoorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0a77a8] hover:underline dark:text-sky-400"
            >
              <span>{VERSE_OF_DAY.poet} · {VERSE_OF_DAY.source}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="font-poetry my-4 grid gap-3 text-center text-lg font-medium text-slate-900 sm:grid-cols-2 sm:text-xl dark:text-slate-100">
            <div className="rounded-xl bg-slate-50/70 px-3 py-3 dark:bg-slate-950/60">{VERSE_OF_DAY.part1}</div>
            <div className="rounded-xl bg-slate-50/70 px-3 py-3 dark:bg-slate-950/60">{VERSE_OF_DAY.part2}</div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onScanCouplet(VERSE_OF_DAY.part1, VERSE_OF_DAY.part2)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-700"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>وزن این بیت را بیاب</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('meter')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <span>مرور فهرست ۳۱ وزن</span>
            </button>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          <div className="rounded-2xl border border-sky-200/80 bg-sky-50/60 p-4 text-center dark:border-sky-900/60 dark:bg-sky-950/30">
            <div className="tabular-nums text-2xl font-extrabold text-[#0a77a8] sm:text-3xl dark:text-sky-400">
              {toFaNum(SITE_KPI.totalBeats + sessionScanCount)}
            </div>
            <div className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              بیت وزن‌یابی‌شده
            </div>
          </div>

          <div className="rounded-2xl border border-sky-200/80 bg-sky-50/60 p-4 text-center dark:border-sky-900/60 dark:bg-sky-950/30">
            <div className="tabular-nums text-2xl font-extrabold text-[#0a77a8] sm:text-3xl dark:text-sky-400">
              {toFaNum(SITE_KPI.totalRhymes)}
            </div>
            <div className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              جست‌وجوی قافیه
            </div>
          </div>

          <div className="col-span-2 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900/90">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">محبوب‌ترین وزن ۳۰ روز اخیر</div>
              <div className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
                {SITE_KPI.topMeterName}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('stats')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50/80 px-3 py-1.5 text-xs font-bold text-[#0a77a8] transition hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>آمار کامل</span>
            </button>
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">آخرین اخبار و تازه‌ها</h2>
          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="text-xs font-bold text-[#0a77a8] hover:underline dark:text-sky-400"
          >
            مشاهدهٔ همهٔ اخبار ←
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {latestNews.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenNews(item.id)}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 text-right shadow-2xs transition hover:border-sky-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-sky-700"
            >
              <div>
                <div className="mb-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{toFaNum(item.day)} {item.monthYear}</span>
                  {item.isNew && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                      جدید
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold leading-snug text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.summary}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0a77a8] dark:text-sky-400">
                مطالعه خبر <ArrowLeft className="h-3 w-3" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Telegram Bot & Donate CTA Strip */}
      <section className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-sky-200/70 bg-gradient-to-l from-sky-50 via-white to-emerald-50/60 px-6 py-5 sm:flex-row dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/20">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">ربات تلگرام عروض</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            بیت، غزل یا کلمهٔ مورد نظر را برای ربات بفرستید و وزن و قافیه را همان‌جا در تلگرام دریافت کنید.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <a
            href="https://t.me/prosodyBot"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a77a8] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#08618a]"
          >
            <Send className="h-3.5 w-3.5" />
            <span>باز کردن ربات</span>
          </a>
          <button
            type="button"
            onClick={() => onNavigate('donate')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600/40 bg-white px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-700 dark:bg-slate-900 dark:text-emerald-300"
          >
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>حمایت مالی</span>
          </button>
        </div>
      </section>
    </div>
  );
};
