import React from 'react';
import { PageRoute } from './Navbar';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50/70 py-10 dark:border-slate-800 dark:bg-slate-950/70">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/aistudio/arooz-logo-small.14764_12305400.png"
                alt="وبگاه عروض"
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg bg-white p-0.5 ring-1 ring-slate-200 dark:ring-slate-700"
              />
              <strong className="text-base font-bold text-slate-900 dark:text-white">وبگاه عروض</strong>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              وزن عروضی، تقطیع هجایی، تشخیص اختیارات شاعری و قافیه‌یابی شعر فارسی؛ سریع، نامحدود و رایگان برای همهٔ دوستداران شعر و پژوهشگران ادب فارسی.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 md:col-span-7 sm:grid-cols-3">
            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ابزارهای تحلیل
              </h4>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <button type="button" onClick={() => onNavigate('arooz')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    وزن‌یاب بیت
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('poem')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    تحلیل کل شعر
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('ghafiye')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    قافیه‌یاب
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('meter')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    فهرست ۳۱ وزن
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                دانش و پژوهش
              </h4>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <button type="button" onClick={() => onNavigate('stats')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    آمار وبگاه
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('news')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    اخبار و تازه‌ها
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('articles')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    مقاله‌ها
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('reports')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    گزارش‌ها و داده‌ها
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ارتباط و حمایت
              </h4>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    دربارهٔ سامانه
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    ارتباط با ما
                  </button>
                </li>
                <li>
                  <a
                    href="https://t.me/prosodyBot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0a77a8] dark:hover:text-sky-400"
                  >
                    ربات تلگرام
                  </a>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('donate')} className="hover:text-[#0a77a8] dark:hover:text-sky-400">
                    حمایت مالی
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-5 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-500">
          <span>وبگاه عروض — نسخهٔ ۲ پیشرفته (بدون محدودیت پردازش)</span>
          <span dir="ltr">Copyright 2011 - 2026 prosody.ir (Mojiri)</span>
        </div>
      </div>
    </footer>
  );
};
