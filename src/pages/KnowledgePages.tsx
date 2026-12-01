import React, { useEffect, useState } from 'react';
import {
  Newspaper,
  FileText,
  BookOpen,
  Database,
  Info,
  Mail,
  HeartHandshake,
  Search,
  Copy,
  Check,
  Send,
  ArrowLeft,
  X,
  User,
  MessageSquare,
} from 'lucide-react';
import {
  ARTICLES_DATA,
  ArticleDoc,
  ContactComment,
  DATA_DOCS,
  DataDoc,
  INITIAL_COMMENTS,
  NEWS_ITEMS,
  NewsItem,
  REPORTS_DATA,
  ReportDoc,
} from '../data/siteContent';
import { PageRoute } from '../components/Navbar';
import { copyTextSafe, toFaNum } from '../utils/format';

// 1. NEWS PAGE
export const NewsPage: React.FC<{
  selectedNewsId?: string | null;
  onSelectNewsId: (id: string | null) => void;
  onNavigate: (route: PageRoute) => void;
}> = ({ selectedNewsId, onSelectNewsId, onNavigate }) => {
  const [page, setPage] = useState(1);
  const perPage = 6;
  const totalPages = Math.ceil(NEWS_ITEMS.length / perPage);
  const slice = NEWS_ITEMS.slice((page - 1) * perPage, page * perPage);
  const activeItem: NewsItem | null = selectedNewsId
    ? NEWS_ITEMS.find((n) => n.id === selectedNewsId) || null
    : null;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
          <Newspaper className="h-5 w-5 text-[#0a77a8] dark:text-sky-400" />
          اخبار و به‌روزرسانی‌های وبگاه عروض
        </h1>

        <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
          {slice.map((n) => (
            <article key={n.id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-start">
              <div className="flex shrink-0 flex-row items-center gap-2 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-2 text-center sm:w-28 sm:flex-col sm:gap-0.5 dark:border-sky-900/60 dark:bg-sky-950/35">
                <span className="tabular-nums text-2xl font-extrabold text-[#0a77a8] dark:text-sky-400">
                  {toFaNum(n.day)}
                </span>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{n.monthYear}</span>
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectNewsId(n.id)}
                    className="text-right text-base font-extrabold text-slate-900 hover:text-[#0a77a8] dark:text-white dark:hover:text-sky-400"
                  >
                    {n.title}
                  </button>
                  {n.isNew && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                      جدید
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {n.summary}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectNewsId(n.id)}
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#0a77a8] hover:underline dark:text-sky-400"
                >
                  مطالعهٔ کامل خبر <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`tabular-nums h-9 w-9 rounded-lg border text-sm font-bold transition ${
                  page === p
                    ? 'border-[#0a77a8] bg-[#0a77a8] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                }`}
              >
                {toFaNum(p)}
              </button>
            ))}
          </div>
        )}
      </div>

      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => onSelectNewsId(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {toFaNum(activeItem.day)} {activeItem.monthYear}
                </div>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                  {activeItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectNewsId(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 dark:border-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-loose text-slate-700 dark:text-slate-300">
              {activeItem.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {(activeItem.actionRoute || activeItem.externalUrl) && (
              <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
                {activeItem.externalUrl ? (
                  <a
                    href={activeItem.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0a77a8] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {activeItem.actionLabel}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectNewsId(null);
                      onNavigate(activeItem.actionRoute as PageRoute);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0a77a8] px-4 py-2 text-xs font-bold text-white"
                  >
                    {activeItem.actionLabel}
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// 2. ARTICLES PAGE
export const ArticlesPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ArticleDoc | null>(null);

  const filtered = ARTICLES_DATA.filter(
    (a) => !query.trim() || a.title.includes(query.trim()) || a.description.includes(query.trim())
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
              <FileText className="h-5 w-5 text-[#0a77a8] dark:text-sky-400" />
              مقاله‌ها و مستندات پژوهشی
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              مجموعهٔ ۱۷ مقاله و مطالعهٔ زیرساختی پردازش زبان فارسی، عروض و پیکره‌شناسی
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجو در مقالات..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-9 pl-3 text-sm outline-hidden focus:border-[#0a77a8] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-right text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-3 pl-3 font-semibold">ردیف</th>
                <th className="py-3 pl-3 font-semibold">عنوان مقاله</th>
                <th className="hidden py-3 pl-3 font-semibold md:table-cell">توضیحات</th>
                <th className="py-3 pl-3 font-semibold">اندازه</th>
                <th className="py-3 font-semibold">تاریخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((art) => (
                <tr
                  key={art.id}
                  onClick={() => setSelected(art)}
                  className="cursor-pointer transition hover:bg-sky-50/50 dark:hover:bg-slate-800/40"
                >
                  <td className="tabular-nums py-3.5 pl-3 font-bold text-slate-500">{toFaNum(art.id)}</td>
                  <td className="py-3.5 pl-3 font-bold text-[#0a77a8] dark:text-sky-400">{art.title}</td>
                  <td className="hidden max-w-md py-3.5 pl-3 text-xs leading-relaxed text-slate-600 md:table-cell dark:text-slate-400">
                    {art.description}
                  </td>
                  <td className="py-3.5 pl-3 text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                    {art.type} · {art.size}
                  </td>
                  <td className="tabular-nums py-3.5 text-xs whitespace-nowrap text-slate-500" dir="ltr">
                    {art.updated}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <div className="text-xs text-slate-500">{selected.type} · {selected.size} · {selected.updated}</div>
                <h2 className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">{selected.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 dark:border-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{selected.description}</p>
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="mb-2 text-xs font-bold text-[#0a77a8] dark:text-sky-400">محورهای کلیدی سند:</div>
              <ul className="list-disc space-y-1.5 pr-4 text-xs text-slate-700 dark:text-slate-300">
                {selected.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 3. REPORTS PAGE
export const ReportsPage: React.FC = () => {
  const [selected, setSelected] = useState<ReportDoc | null>(null);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
          <BookOpen className="h-5 w-5 text-[#0a77a8] dark:text-sky-400" />
          گزارش‌های فنی و پژوهشی وبگاه عروض
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          مقالات ارائه‌شده در کنفرانس‌های علمی و مستندات معماری قافیه‌یاب و وزن‌یاب
        </p>

        <div className="mt-5 space-y-3">
          {REPORTS_DATA.map((rep) => (
            <button
              key={rep.id}
              type="button"
              onClick={() => setSelected(rep)}
              className="flex w-full flex-col justify-between gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 text-right transition hover:border-sky-300 hover:bg-sky-50/40 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div>
                <div className="text-base font-bold text-[#0a77a8] dark:text-sky-400">
                  {toFaNum(rep.id)}. {rep.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {rep.description}
                </p>
              </div>
              <div className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                {rep.type} · {rep.size} · <span className="tabular-nums" dir="ltr">{rep.updated}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <div className="text-xs text-slate-500">{selected.type} · {selected.size} · {selected.updated}</div>
                <h2 className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">{selected.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 dark:border-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">{selected.description}</p>
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="mb-2 text-xs font-bold text-[#0a77a8] dark:text-sky-400">چکیدهٔ دستاوردها:</div>
              <ul className="list-disc space-y-1.5 pr-4 text-xs text-slate-700 dark:text-slate-300">
                {selected.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 4. DATA PAGE
export const DataPage: React.FC = () => {
  const [selected, setSelected] = useState<DataDoc | null>(null);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
          <Database className="h-5 w-5 text-[#0a77a8] dark:text-sky-400" />
          داده‌ها و پیکره‌های پژوهشی
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          مجموعه‌داده‌های برچسب‌خوردهٔ اوزان عروضی، لغت‌نامه‌های تلفظ و دواوین اشعار فارسی برای پژوهش و استفادهٔ آزاد
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-right text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-3 pl-3">ردیف</th>
                <th className="py-3 pl-3">عنوان مجموعه</th>
                <th className="hidden py-3 pl-3 md:table-cell">توضیحات</th>
                <th className="py-3 pl-3">قالب و حجم</th>
                <th className="py-3">ویرایش</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {DATA_DOCS.map((d) => (
                <tr
                  key={d.id}
                  onClick={() => setSelected(d)}
                  className="cursor-pointer transition hover:bg-sky-50/50 dark:hover:bg-slate-800/40"
                >
                  <td className="tabular-nums py-3.5 pl-3 font-bold text-slate-500">{toFaNum(d.id)}</td>
                  <td className="py-3.5 pl-3 font-bold text-[#0a77a8] dark:text-sky-400">{d.title}</td>
                  <td className="hidden max-w-md py-3.5 pl-3 text-xs leading-relaxed text-slate-600 md:table-cell dark:text-slate-400">
                    {d.description}
                  </td>
                  <td className="py-3.5 pl-3 text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                    {d.type} · {d.size}
                  </td>
                  <td className="tabular-nums py-3.5 text-xs whitespace-nowrap text-slate-500" dir="ltr">
                    {d.updated}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <div className="text-xs text-slate-500">{selected.type} · {selected.size}</div>
                <h2 className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">{selected.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 dark:border-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{selected.description}</p>
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="mb-2 text-xs font-bold text-[#0a77a8] dark:text-sky-400">نمونهٔ محتوای مجموعه:</div>
              <div className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {selected.samplePreview.map((s, i) => (
                  <div key={i} className="rounded bg-white px-2.5 py-1.5 dark:bg-slate-900">
                    {s}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 5. ABOUT PAGE
export const AboutPage: React.FC<{ onNavigate: (r: PageRoute) => void }> = ({ onNavigate }) => {
  const features = [
    {
      title: 'تقطیع تصویری و ارکان',
      desc: 'کلمه‌های شعر بالای هجاهایشان و داخل جعبهٔ هر رکن عروضی نمایش داده می‌شوند؛ هجاهای ناهماهنگ با رنگ سرخ و اختیارات شاعری با کهربایی مشخص می‌شوند.',
    },
    {
      title: 'هشت اختیار شاعری',
      desc: 'هشت اختیار رایج (تسکین، قلب، آغاز آزاد، کوتاه و بلند پایان مصراع، اشباع، کوتاه‌خوانی مصوت و پیوند همزه) بررسی و با مثال‌های دقیق از بیت شما توضیح داده می‌شوند.',
    },
    {
      title: 'وزن‌های نزدیک و تلفظ دلخواه',
      desc: 'در صورت نزدیک بودن وزن‌های دیگر، نام آن‌ها پیشنهاد می‌شود و می‌توانید تلفظ هر واژه (کسرهٔ اضافه، اشباع، کوتاه‌خوانی) را خودتان تغییر دهید.',
    },
    {
      title: 'تحلیل کل شعر (بدون سقف ابیات)',
      desc: 'کل غزل، قصیده یا مثنوی را یک‌جا بچسبانید؛ وزن غالب با رأی‌گیری هوشمند مشخص شده و بیت‌های ناهماهنگ با تقطیع دقیق علامت‌گذاری می‌شوند.',
    },
    {
      title: 'لینک دائمی و تصویر قابل اشتراک',
      desc: 'هر تحلیل دارای لینک دائمی و دکمهٔ خروجی تصویر (۱۲۰۰×۶۳۰) با کیفیت بالا برای اشتراک در شبکه‌های اجتماعی است.',
    },
    {
      title: 'قافیه‌یاب و پخش صوتی ضرب‌آهنگ',
      desc: 'هم‌قافیه‌های هر واژه با شواهد شاعران و همچنین پخش شنیداری ریتم عروضی همراه با نت موسیقی در دسترس شماست.',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
            <Info className="h-5 w-5 text-[#0a77a8] dark:text-sky-400" />
            دربارهٔ وبگاه عروض
          </h1>
          <span className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-[#0a77a8] dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
            نسخهٔ ۲ پیشرفته
          </span>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-loose text-slate-700 dark:text-slate-300">
          <p>
            وزن، نظم و تناسب خاصی است در اصوات شعر (= هجاها). وزن شعر فارسی مبتنی بر توالی‌های خاصی از هجاهای کوتاه و بلند در یک مصراع و تکرار عین آن در مصراع‌های دیگر است (سیروس شمیسا، آشنایی با عروض و قافیه).
          </p>
          <p>
            این وبگاه با دریافت یک بیت یا یک شعر کامل فارسی بدون نیاز به حرکت‌گذاری، وزن عروضی را شناسایی کرده، شعر را به هجاهای کوتاه و بلند تقطیع می‌کند و اختیارات شاعری به کار رفته را نمایش می‌دهد. استفاده از تمام امکانات وبگاه رایگان است.
          </p>
        </div>

        <h2 className="mt-7 mb-3 text-base font-extrabold text-slate-900 dark:text-white">امکانات نسخهٔ ۲</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {features.map((f, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <h3 className="text-sm font-bold text-[#0a77a8] dark:text-sky-400">{f.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-7 mb-3 text-base font-extrabold text-slate-900 dark:text-white">روش کار و دقت سامانه</h2>
        <div className="space-y-3 text-sm leading-loose text-slate-700 dark:text-slate-300">
          <p>
            سامانه بیت را بدون نیاز به اعراب‌گذاری می‌گیرد، هر واژه را با لغت‌نامهٔ تلفظ و قواعد آواشناختی (شامل حدود ۶۳ هزار مدخل واژگانی تکمیل‌شده از Kaamel-Dict و پیکرهٔ P3R) به الگوی هجایی تبدیل می‌کند و آن را با ۳۱ وزن پرکاربرد شعر فارسی می‌سنجد.
          </p>
          <p>
            در سنجش روی ۶۴,۱۸۲ بیت نمونه از پیکرهٔ P3R، دقت تشخیص در میان ۳۱ وزن حدود ۷۵٫۷٪ و با در نظر گرفتن فراوانی واقعی اوزان حدود ۸۲٪ برآورد شده است. عدد «احتمال صحت» کنار هر نتیجه، میزان انطباق هجایی آن بیت با الگوی افاعیل وزن است.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 rounded-xl border border-sky-200/70 bg-sky-50/60 p-4 text-xs text-slate-700 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-slate-300">
          <span>سپاس از پدیدآورندگان پیکرهٔ P3R (CC BY 4.0)، فرهنگ Kaamel-Dict (GPL) و گنجینهٔ باز گنجور.</span>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="font-bold text-[#0a77a8] hover:underline dark:text-sky-400"
          >
            ثبت دیدگاه و پیشنهاد در صفحهٔ ارتباط با ما ←
          </button>
        </div>
      </section>
    </div>
  );
};

// 6. CONTACT PAGE
const COMMENTS_STORAGE_KEY = 'prosody_comments_v2';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  const [comments, setComments] = useState<ContactComment[]>(() => {
    try {
      const saved = localStorage.getItem(COMMENTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore localStorage failure
    }
    return INITIAL_COMMENTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments));
    } catch {
      // ignore
    }
  }, [comments]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    const newComment: ContactComment = {
      id: `user-${Date.now()}`,
      author: name.trim(),
      date: 'امروز',
      message: message.trim(),
    };
    setComments((prev) => [newComment, ...prev]);
    setName('');
    setEmail('');
    setMessage('');
    setSentNotice(true);
    window.setTimeout(() => setSentNotice(false), 3500);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
          <Mail className="h-5 w-5 text-[#0a77a8] dark:text-sky-400" />
          ارتباط با ما
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          پیشنهاد، گزارش خطا یا دیدگاه خود را برای مدیر وبگاه عروض بفرستید.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">نام</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="نام شما..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm outline-hidden focus:border-[#0a77a8] focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">ایمیل</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                dir="ltr"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left text-sm outline-hidden focus:border-[#0a77a8] focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">پیام</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="پیام یا پیشنهاد خود را بنویسید..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm outline-hidden focus:border-[#0a77a8] focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {sentNotice ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <Check className="h-4 w-4" />
                پیام شما با موفقیت ثبت و در فهرست زیر نمایش داده شد.
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0a77a8] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#08618a]"
            >
              <Send className="h-4 w-4" />
              ارسال پیام
            </button>
          </div>
        </form>
      </section>

      {/* User Comments */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <h2 className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 text-base font-extrabold text-slate-900 dark:border-slate-800 dark:text-white">
          <MessageSquare className="h-4 w-4 text-[#0a77a8] dark:text-sky-400" />
          پیام‌های کاربران
        </h2>

        <div className="space-y-4">
          {comments.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                  <User className="h-3.5 w-3.5 text-slate-500" />
                  {c.author}
                </span>
                <span className="text-slate-500 dark:text-slate-400">تاریخ: {c.date}</span>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {c.message}
              </p>

              {c.adminReply && (
                <div className="mt-3 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 text-xs leading-relaxed text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/35 dark:text-emerald-200">
                  <div className="mb-1 font-bold text-emerald-700 dark:text-emerald-400">پاسخ ادمین:</div>
                  <div>{c.adminReply}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

// 7. DONATE PAGE
const BTC_ADDRESS = '14HEyjLTQLkHXjfhPQHXWikEpMcqVqascz';

export const DonatePage: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextSafe(BTC_ADDRESS);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 text-center shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
          <HeartHandshake className="h-6 w-6" />
        </div>

        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">حمایت مالی از وبگاه عروض</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          استفاده از تمام امکانات این وبگاه کاملاً رایگان است؛ اگر مایل بودید می‌توانید با حمایت مالی ما را در نگهداری سرورها و توسعهٔ ابزارهای ادب فارسی یاری کنید.
        </p>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">ارسال مستقیم به آدرس بیت‌کوین</h2>
          <img
            src="/assets/aistudio/BTC.14764_da0d7846.png"
            alt="کد QR کیف پول بیت‌کوین وبگاه عروض"
            className="mx-auto my-4 h-48 w-48 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700"
          />

          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">آدرس کیف پول BTC</div>
          <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <code className="truncate font-mono text-xs font-semibold text-slate-800 dark:text-slate-200" dir="ltr">
              {BTC_ADDRESS}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0a77a8] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#08618a]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'کپی شد' : 'کپی'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
