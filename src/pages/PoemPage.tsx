import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Layers,
  ChevronDown,
  ExternalLink,
  Copy,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { analyzeFullPoem, FullPoemAnalysis } from '../engine/scansion';
import { FULL_POEM_PRESETS } from '../data/siteContent';
import { SyllableGrid } from '../components/SyllableGrid';
import { copyTextSafe, toFaNum } from '../utils/format';

interface PoemPageProps {
  onOpenInArooz: (part1: string, part2: string) => void;
  onInspectMeter: (meterId: number) => void;
}

type StatusFilter = 'all' | 'exact' | 'license' | 'mismatch';

export const PoemPage: React.FC<PoemPageProps> = ({ onOpenInArooz, onInspectMeter }) => {
  const [rawText, setRawText] = useState(FULL_POEM_PRESETS[0].text);
  const [analyzedText, setAnalyzedText] = useState(FULL_POEM_PRESETS[0].text);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [expandedBayt, setExpandedBayt] = useState<number | null>(1);
  const [visibleLimit, setVisibleLimit] = useState(120);
  const [copiedReport, setCopiedReport] = useState(false);

  const analysis: FullPoemAnalysis | null = useMemo(() => {
    if (!analyzedText.trim()) return null;
    return analyzeFullPoem(analyzedText);
  }, [analyzedText]);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    setAnalyzedText(rawText);
    setStatusFilter('all');
    setExpandedBayt(null);
    setVisibleLimit(120);
  };

  const filteredItems = useMemo(() => {
    if (!analysis) return [];
    if (statusFilter === 'all') return analysis.items;
    return analysis.items.filter((it) => it.matchedToDominant === statusFilter);
  }, [analysis, statusFilter]);

  const visibleItems = useMemo(() => filteredItems.slice(0, visibleLimit), [filteredItems, visibleLimit]);

  const handleCopySummary = async () => {
    if (!analysis) return;
    const lines = [
      `تحلیل کل شعر — وبگاه عروض`,
      `وزن غالب: ${analysis.dominantMeter.name} (${analysis.dominantMeter.arkan})`,
      `تعداد کل ابیات: ${analysis.totalBayts} | هم‌وزن: ${analysis.okCount} | دارای اختیار: ${analysis.licenseCount} | ناهم‌وزن: ${analysis.mismatchCount}`,
      '',
      ...analysis.items.map(
        (b) =>
          `${b.index}. ${b.part1}${b.part2 ? ` / ${b.part2}` : ''} -> ${
            b.matchedToDominant === 'exact'
              ? 'هم‌وزن'
              : b.matchedToDominant === 'license'
              ? 'دارای اختیار'
              : `ناهم‌وزن (وزن نزدیک: ${b.baytMeter.name})`
          }`
      ),
    ].join('\n');
    const ok = await copyTextSafe(lines);
    if (ok) {
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 2500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Input */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
              <Layers className="h-5 w-5 text-[#0a77a8] dark:text-sky-400" />
              تحلیل کل شعر (بدون محدودیت ابیات)
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              هر تعداد بیت را پشت سر هم (هر مصراع در یک سطر) یا مصراع‌ها با فاصلهٔ طولانی / Tab در یک سطر بچسبانید. سامانه وزن غالب را یافته و بیت‌های ناهماهنگ را مشخص می‌کند.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FULL_POEM_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setRawText(preset.text);
                  setAnalyzedText(preset.text);
                  setStatusFilter('all');
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-[#0a77a8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {preset.poet}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-3">
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={8}
            placeholder="متن کامل شعر خود را بدون محدودیت اینجا بچسبانید..."
            className="font-poetry w-full rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-base leading-loose text-slate-900 outline-hidden transition focus:border-[#0a77a8] focus:bg-white focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              تعداد سطرهای غیرخالی فعلی: <strong className="tabular-nums">{toFaNum(rawText.split(/\r?\n/).filter((l) => l.trim()).length)}</strong>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRawText('')}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
                پاک کردن
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <Sparkles className="h-4 w-4" />
                تحلیل کل شعر
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Results Dashboard */}
      {analysis && (
        <div className="space-y-5">
          {/* Dominant Meter Summary */}
          <section className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/80 via-white to-cyan-50/40 p-5 shadow-sm dark:border-sky-900/60 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/25">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  وزن غالب تشخیص‌داده‌شده با رأی‌گیری ({toFaNum(analysis.dominantShare)}٪ هم‌خوانی)
                </div>
                <button
                  type="button"
                  onClick={() => onInspectMeter(analysis.dominantMeter.id)}
                  className="mt-1 inline-flex items-center gap-1.5 text-xl font-extrabold text-[#0a77a8] hover:underline dark:text-sky-400"
                >
                  <span>{analysis.dominantMeter.name}</span>
                  <ExternalLink className="h-4 w-4 opacity-70" />
                </button>
                <div className="mt-1 text-sm font-bold text-slate-700 dark:text-slate-300">
                  {analysis.dominantMeter.arkan}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Copy className="h-3.5 w-3.5 text-[#0a77a8] dark:text-sky-400" />
                  <span>{copiedReport ? 'گزارش کپی شد!' : 'کپی گزارش متنی'}</span>
                </button>
              </div>
            </div>

            {/* Filter & Summary Stat Cards */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`rounded-xl border p-3 text-center transition ${
                  statusFilter === 'all'
                    ? 'border-[#0a77a8] bg-white ring-2 ring-sky-200 dark:border-sky-500 dark:bg-slate-950 dark:ring-sky-900'
                    : 'border-slate-200 bg-white/80 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60'
                }`}
              >
                <div className="tabular-nums text-xl font-extrabold text-slate-900 dark:text-white">
                  {toFaNum(analysis.totalBayts)}
                </div>
                <div className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">کل ابیات</div>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter('exact')}
                className={`rounded-xl border p-3 text-center transition ${
                  statusFilter === 'exact'
                    ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-200 dark:bg-emerald-950/50 dark:ring-emerald-900'
                    : 'border-emerald-200/80 bg-emerald-50/40 hover:bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                }`}
              >
                <div className="tabular-nums text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                  {toFaNum(analysis.okCount)}
                </div>
                <div className="mt-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">هم‌وزن</div>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter('license')}
                className={`rounded-xl border p-3 text-center transition ${
                  statusFilter === 'license'
                    ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-200 dark:bg-amber-950/50 dark:ring-amber-900'
                    : 'border-amber-200/80 bg-amber-50/40 hover:bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/20'
                }`}
              >
                <div className="tabular-nums text-xl font-extrabold text-amber-700 dark:text-amber-400">
                  {toFaNum(analysis.licenseCount)}
                </div>
                <div className="mt-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">دارای اختیار</div>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter('mismatch')}
                className={`rounded-xl border p-3 text-center transition ${
                  statusFilter === 'mismatch'
                    ? 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-200 dark:bg-rose-950/50 dark:ring-rose-900'
                    : 'border-rose-200/80 bg-rose-50/40 hover:bg-rose-50 dark:border-rose-900/50 dark:bg-rose-950/20'
                }`}
              >
                <div className="tabular-nums text-xl font-extrabold text-rose-700 dark:text-rose-400">
                  {toFaNum(analysis.mismatchCount)}
                </div>
                <div className="mt-0.5 text-xs font-medium text-rose-700 dark:text-rose-400">ناهم‌وزن</div>
              </button>
            </div>
          </section>

          {/* Couplet List */}
          <section className="space-y-3">
            {visibleItems.map((bayt) => {
              const isExpanded = expandedBayt === bayt.index;
              const badge =
                bayt.matchedToDominant === 'exact'
                  ? {
                      icon: <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />,
                      text: 'هم‌وزن',
                      cls: 'border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/35 dark:text-emerald-300',
                    }
                  : bayt.matchedToDominant === 'license'
                  ? {
                      icon: <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />,
                      text: 'دارای اختیار',
                      cls: 'border-amber-200 bg-amber-50/70 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/35 dark:text-amber-300',
                    }
                  : {
                      icon: <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />,
                      text: 'ناهم‌وزن',
                      cls: 'border-rose-200 bg-rose-50/70 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/35 dark:text-rose-300',
                    };

              return (
                <div
                  key={bayt.index}
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition dark:border-slate-800 dark:bg-slate-900/95"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedBayt(isExpanded ? null : bayt.index)}
                    className="flex w-full flex-col justify-between gap-3 p-4 text-right transition hover:bg-slate-50/70 sm:flex-row sm:items-center dark:hover:bg-slate-800/40"
                  >
                    <div className="flex flex-1 items-start gap-3">
                      <span className="tabular-nums mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {toFaNum(bayt.index)}
                      </span>
                      <div className="font-poetry grid flex-1 gap-1.5 text-base font-medium text-slate-900 sm:grid-cols-2 sm:gap-4 dark:text-slate-100">
                        <span>{bayt.part1}</span>
                        {bayt.part2 && <span className="text-slate-700 dark:text-slate-300">{bayt.part2}</span>}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                      {bayt.matchedToDominant === 'mismatch' && (
                        <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                          نزدیک به {bayt.baytMeter.name}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${badge.cls}`}
                      >
                        {badge.icon}
                        <span>{badge.text}</span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-slate-600 dark:text-slate-400">
                          تطبیق با وزن غالب ({analysis.dominantMeter.name}):{' '}
                          <strong className="tabular-nums text-slate-900 dark:text-white">
                            {toFaNum(bayt.dominantFitness)}٪
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenInArooz(bayt.part1, bayt.part2)}
                          className="inline-flex items-center gap-1 font-bold text-[#0a77a8] hover:underline dark:text-sky-400"
                        >
                          <span>باز کردن در وزن‌یاب کامل</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="space-y-4">
                        <SyllableGrid
                          hemistich={bayt.dominantResult.hemistich1}
                          partIndex={0}
                          meter={analysis.dominantMeter}
                          interactive={false}
                        />
                        {bayt.dominantResult.hemistich2 && (
                          <SyllableGrid
                            hemistich={bayt.dominantResult.hemistich2}
                            partIndex={1}
                            meter={analysis.dominantMeter}
                            interactive={false}
                          />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredItems.length > visibleLimit && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((v) => v + 120)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  نمایش ۱۲۰ بیت بعدی ({toFaNum(filteredItems.length - visibleLimit)} بیت باقیمانده)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleLimit(filteredItems.length)}
                  className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-bold text-[#0a77a8] transition hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-300"
                >
                  نمایش همه ({toFaNum(filteredItems.length)} بیت)
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
