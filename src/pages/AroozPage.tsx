import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Share2,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  ChevronDown,
  AlertTriangle,
  BookMarked,
  Music,
} from 'lucide-react';
import { METERS } from '../engine/meters';
import {
  ALL_LICENSES,
  CoupletScansionResult,
  scanCouplet,
  scanCoupletWithMeter,
} from '../engine/scansion';
import { PronType } from '../engine/syllabifier';
import { generateShareCardBlob } from '../engine/audioAndExport';
import { SyllableGrid } from '../components/SyllableGrid';
import { RhythmNotation } from '../components/RhythmNotation';
import { HOME_EXAMPLES } from '../data/siteContent';
import {
  copyTextSafe,
  encodeCoupletShareParam,
  encodePronSpec,
  toFaNum,
} from '../utils/format';

interface AroozPageProps {
  initialPart1: string;
  initialPart2: string;
  initialPronSpec?: Record<string, PronType>;
  isDark: boolean;
  onInspectMeter: (meterId: number) => void;
  onScanCompleted?: () => void;
}

export const AroozPage: React.FC<AroozPageProps> = ({
  initialPart1,
  initialPart2,
  initialPronSpec = {},
  isDark,
  onInspectMeter,
  onScanCompleted,
}) => {
  const [part1, setPart1] = useState(initialPart1);
  const [part2, setPart2] = useState(initialPart2);
  const [submittedP1, setSubmittedP1] = useState(initialPart1);
  const [submittedP2, setSubmittedP2] = useState(initialPart2);
  const [pronSpec, setPronSpec] = useState<Record<string, PronType>>(initialPronSpec);
  const [forcedMeterId, setForcedMeterId] = useState<number | null>(null);

  const [activeAudioPart, setActiveAudioPart] = useState<0 | 1>(0);
  const [activeAudioIdx, setActiveAudioIdx] = useState<number | null>(null);
  const [showUnusedLicenses, setShowUnusedLicenses] = useState(false);

  const [copyToast, setCopyToast] = useState<string | null>(null);
  const [exportingImg, setExportingImg] = useState(false);

  const [feedbackVote, setFeedbackVote] = useState<'up' | 'down' | null>(null);
  const [suggestedMeterId, setSuggestedMeterId] = useState<number>(1004);
  const [feedbackSaved, setFeedbackSaved] = useState(false);

  // Sync if navigated from Home / Stats / Examples
  useEffect(() => {
    setPart1(initialPart1);
    setPart2(initialPart2);
    setSubmittedP1(initialPart1);
    setSubmittedP2(initialPart2);
    setPronSpec(initialPronSpec);
    setForcedMeterId(null);
    setFeedbackVote(null);
    setFeedbackSaved(false);
  }, [initialPart1, initialPart2]);

  const result: CoupletScansionResult | null = useMemo(() => {
    if (!submittedP1.trim()) return null;
    if (forcedMeterId) {
      return scanCoupletWithMeter(submittedP1, submittedP2, forcedMeterId, pronSpec);
    }
    return scanCouplet(submittedP1, submittedP2, pronSpec);
  }, [submittedP1, submittedP2, pronSpec, forcedMeterId]);

  const handleAnalyzeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!part1.trim()) return;
    setSubmittedP1(part1.trim());
    setSubmittedP2(part2.trim());
    setPronSpec({});
    setForcedMeterId(null);
    setFeedbackVote(null);
    setFeedbackSaved(false);
    onScanCompleted?.();
  };

  const handlePronChange = (pIdx: 0 | 1, wIdx: number, pron: PronType) => {
    const key = `${pIdx}.${wIdx}`;
    setPronSpec((prev) => {
      const next = { ...prev };
      if (!pron) delete next[key];
      else next[key] = pron;
      return next;
    });
  };

  const handleCopyPermalink = async () => {
    if (!result) return;
    const cParam = encodeCoupletShareParam(result.part1, result.part2);
    const pronParam = encodePronSpec(pronSpec);
    const url = `${window.location.origin}${window.location.pathname}#arooz?c=${encodeURIComponent(cParam)}${
      pronParam ? `&pron=${encodeURIComponent(pronParam)}` : ''
    }`;
    const ok = await copyTextSafe(url);
    setCopyToast(ok ? 'لینک دائمی تحلیل کپی شد' : 'امکان کپی خودکار نبود');
    window.setTimeout(() => setCopyToast(null), 2600);
  };

  const handleDownloadCard = async () => {
    if (!result) return;
    setExportingImg(true);
    try {
      const blob = await generateShareCardBlob(result, isDark);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `prosody-${result.meter.id}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } finally {
      setExportingImg(false);
    }
  };

  const activeLicenseIds = new Set(result?.licenses.map((l) => l.id) || []);
  const unusedLicenses = ALL_LICENSES.filter((l) => !activeLicenseIds.has(l.id));

  return (
    <div className="space-y-6">
      {/* Header & Input Form */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">وزن‌یاب و تقطیع عروضی</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              بدون محدودیت طول متن · پشتیبانی کامل از تقطیع مصور، تلفظ انتخابی و پخش صوتی
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {HOME_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setPart1(ex.part1);
                  setPart2(ex.part2);
                  setSubmittedP1(ex.part1);
                  setSubmittedP2(ex.part2);
                  setPronSpec({});
                  setForcedMeterId(null);
                  onScanCompleted?.();
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-[#0a77a8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAnalyzeSubmit} className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <input
              type="text"
              value={part1}
              onChange={(e) => setPart1(e.target.value)}
              placeholder="مصراع اول را بنویسید..."
              aria-label="مصراع اول"
              required
              className="font-poetry w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-center text-base text-slate-900 outline-hidden transition focus:border-[#0a77a8] focus:bg-white focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
            />
          </div>
          <div className="md:col-span-5">
            <input
              type="text"
              value={part2}
              onChange={(e) => setPart2(e.target.value)}
              placeholder="مصراع دوم (یا خالی بگذارید)..."
              aria-label="مصراع دوم"
              className="font-poetry w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-center text-base text-slate-900 outline-hidden transition focus:border-[#0a77a8] focus:bg-white focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="flex h-full w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <Sparkles className="h-4 w-4" />
              <span>تحلیل وزن</span>
            </button>
          </div>
        </form>
      </section>

      {/* Scansion Result */}
      {result && (
        <div className="space-y-6">
          {/* Top Meter Result Card */}
          <section className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/80 via-white to-cyan-50/40 p-5 shadow-sm sm:p-6 dark:border-sky-900/60 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/25">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200/70 pb-5 md:flex-row md:items-center dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span>بحر {result.meter.bahr}</span>
                  <span>·</span>
                  <span>شناسهٔ وزن: {toFaNum(result.meter.id)}</span>
                  {forcedMeterId && (
                    <>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => setForcedMeterId(null)}
                        className="inline-flex items-center gap-1 text-sky-600 hover:underline dark:text-sky-400"
                      >
                        <RefreshCw className="h-3 w-3" />
                        بازگشت به تشخیص خودکار
                      </button>
                    </>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onInspectMeter(result.meter.id)}
                    className="inline-flex items-center gap-1.5 text-xl font-extrabold text-[#0a77a8] hover:underline sm:text-2xl dark:text-sky-400"
                  >
                    <span>{result.meter.name}</span>
                    <ExternalLink className="h-4 w-4 opacity-70" />
                  </button>
                </div>

                <div className="mt-1.5 text-base font-bold text-slate-700 dark:text-slate-300">
                  {result.meter.arkan}
                </div>
              </div>

              {/* Fitness & Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center shadow-2xs dark:border-slate-700 dark:bg-slate-950">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">احتمال صحت وزن</div>
                  <div
                    className={`tabular-nums text-xl font-extrabold ${
                      result.fitness >= 85
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : result.fitness >= 65
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {toFaNum(result.fitness)}٪
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyPermalink}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Share2 className="h-4 w-4 text-[#0a77a8] dark:text-sky-400" />
                  <span>لینک دائمی</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCard}
                  disabled={exportingImg}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a77a8] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[#08618a] disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>{exportingImg ? 'در حال ساخت تصویر...' : 'ذخیرهٔ تصویر کارت'}</span>
                </button>
              </div>
            </div>

            {copyToast && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                <Copy className="h-3.5 w-3.5" />
                <span>{copyToast}</span>
              </div>
            )}

            {/* Audio + Musical Rhythm Staff */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Music className="h-3.5 w-3.5 text-[#0a77a8] dark:text-sky-400" />
                  نت ریتم و پخش شنیداری وزن
                </span>
                {result.hemistich2 && (
                  <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-950">
                    <button
                      type="button"
                      onClick={() => setActiveAudioPart(0)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        activeAudioPart === 0
                          ? 'bg-sky-100 text-[#0a77a8] dark:bg-sky-900/60 dark:text-sky-300'
                          : 'text-slate-500'
                      }`}
                    >
                      مصراع اول
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveAudioPart(1)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        activeAudioPart === 1
                          ? 'bg-sky-100 text-[#0a77a8] dark:bg-sky-900/60 dark:text-sky-300'
                          : 'text-slate-500'
                      }`}
                    >
                      مصراع دوم
                    </button>
                  </div>
                )}
              </div>

              <RhythmNotation
                pattern={result.meter.pattern}
                feet={result.meter.feet}
                footNames={result.meter.footNames}
                activeIndex={activeAudioIdx}
                onActiveIndexChange={setActiveAudioIdx}
              />
            </div>
          </section>

          {/* Visual Syllable Grid for Hemistichs */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                تقطیع هجایی مصور (بر پایهٔ ارکان عروضی)
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                  هماهنگ با وزن
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-amber-500" />
                  اختیار شاعری
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-rose-500" />
                  ناهماهنگ
                </span>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0a77a8] dark:text-sky-400">مصراع اول</span>
                  <span className="font-poetry text-sm font-medium text-slate-700 dark:text-slate-300">
                    {result.part1}
                  </span>
                </div>
                <SyllableGrid
                  hemistich={result.hemistich1}
                  partIndex={0}
                  meter={result.meter}
                  activeSyllableIdx={activeAudioPart === 0 ? activeAudioIdx : null}
                  onChangePron={handlePronChange}
                />
              </div>

              {result.hemistich2 && (
                <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0a77a8] dark:text-sky-400">مصراع دوم</span>
                    <span className="font-poetry text-sm font-medium text-slate-700 dark:text-slate-300">
                      {result.part2}
                    </span>
                  </div>
                  <SyllableGrid
                    hemistich={result.hemistich2}
                    partIndex={1}
                    meter={result.meter}
                    activeSyllableIdx={activeAudioPart === 1 ? activeAudioIdx : null}
                    onChangePron={handlePronChange}
                  />
                </div>
              )}
            </div>
          </section>

          {/* Poetic Licenses + Radif & Ghafiye + Alternatives */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Poetic Licenses */}
            <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/95">
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  اختیارات شاعری تشخیص‌داده‌شده
                </h2>
                <span className="tabular-nums text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {toFaNum(result.licenses.length)} مورد فعال از ۸ اختیار
                </span>
              </div>

              {result.licenses.length === 0 ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/35 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>این بیت بدون نیاز به اختیارات شاعری ویژه و کاملاً منطبق بر افاعیل اصلی وزن سروده شده است.</span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {result.licenses.map((lic) => (
                    <div
                      key={lic.id}
                      className="rounded-xl border border-amber-200/90 bg-amber-50/60 p-3.5 dark:border-amber-800/60 dark:bg-amber-950/25"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{lic.title}</span>
                        <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                          {lic.rule}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {lic.shortDesc}
                      </p>
                      {lic.examples.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="text-slate-500 dark:text-slate-400">در واژه‌های:</span>
                          {lic.examples.map((ex, i) => (
                            <span
                              key={i}
                              className="rounded border border-amber-300/70 bg-white px-2 py-0.5 font-medium text-slate-800 dark:border-amber-700/70 dark:bg-slate-900 dark:text-slate-200"
                            >
                              {ex}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Unused licenses collapsible */}
              {unusedLicenses.length > 0 && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setShowUnusedLicenses((p) => !p)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${showUnusedLicenses ? 'rotate-180' : ''}`}
                    />
                    <span>مشاهدهٔ {toFaNum(unusedLicenses.length)} اختیار استفاده‌نشده</span>
                  </button>

                  {showUnusedLicenses && (
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {unusedLicenses.map((ul) => (
                        <div
                          key={ul.id}
                          className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/50"
                        >
                          <div className="font-semibold text-slate-700 dark:text-slate-300">{ul.title}</div>
                          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{ul.rule}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Right column: Radif/Ghafiye & Close Alternatives */}
            <div className="space-y-6 lg:col-span-5">
              {result.radifGhafiye && (
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/95">
                  <h2 className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5 text-base font-extrabold text-slate-900 dark:border-slate-800 dark:text-white">
                    <BookMarked className="h-4 w-4 text-[#0a77a8] dark:text-sky-400" />
                    ردیف و قافیه
                  </h2>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                      <div className="text-xs text-slate-500 dark:text-slate-400">ردیف</div>
                      <div className="mt-1 font-bold text-slate-900 dark:text-white">
                        {result.radifGhafiye.radif}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                      <div className="text-xs text-slate-500 dark:text-slate-400">بخش مشترک قافیه</div>
                      <div className="mt-1 font-bold text-[#0a77a8] dark:text-sky-400">
                        {result.radifGhafiye.hasExactRhyme ? `ـ${result.radifGhafiye.rhymeLetter}` : '—'}
                      </div>
                    </div>

                    <div className="col-span-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                      <div className="text-xs text-slate-500 dark:text-slate-400">واژگان قافیه در دو مصراع</div>
                      <div className="mt-1 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                        <span>{result.radifGhafiye.ghafiye1}</span>
                        <span className="text-slate-400">/</span>
                        <span>{result.radifGhafiye.ghafiye2}</span>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Close Alternative Meters */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/95">
                <h2 className="mb-3 border-b border-slate-100 pb-2.5 text-base font-extrabold text-slate-900 dark:border-slate-800 dark:text-white">
                  وزن‌های نزدیک و جایگزین
                </h2>
                <div className="space-y-2">
                  {result.alternatives.map((alt) => (
                    <button
                      key={alt.meter.id}
                      type="button"
                      onClick={() => setForcedMeterId(alt.meter.id)}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-right transition hover:border-sky-300 hover:bg-sky-50/70 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-sky-700"
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                          {alt.meter.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{alt.meter.arkan}</div>
                      </div>
                      <span className="tabular-nums text-xs font-bold text-[#0a77a8] dark:text-sky-400">
                        {toFaNum(alt.fitness)}٪
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Result Feedback */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/95">
                <div className="text-sm font-bold text-slate-900 dark:text-white">آیا وزن تشخیص‌داده‌شده درست بود؟</div>
                <div className="mt-3 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setFeedbackVote('up');
                      setFeedbackSaved(true);
                    }}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      feedbackVote === 'up'
                        ? 'border-emerald-500 bg-emerald-600 text-white'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>درست بود</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFeedbackVote('down');
                      setFeedbackSaved(false);
                    }}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      feedbackVote === 'down'
                        ? 'border-rose-500 bg-rose-600 text-white'
                        : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    <span>نادرست است</span>
                  </button>
                </div>

                {feedbackVote === 'down' && !feedbackSaved && (
                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <label className="block text-xs text-slate-600 dark:text-slate-400">
                      وزن درست از نظر شما چیست؟
                    </label>
                    <select
                      value={suggestedMeterId}
                      onChange={(e) => setSuggestedMeterId(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                    >
                      {METERS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.arkan})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedbackSaved(true);
                        setForcedMeterId(suggestedMeterId);
                      }}
                      className="w-full rounded-lg bg-[#0a77a8] py-2 text-xs font-bold text-white hover:bg-[#08618a]"
                    >
                      ثبت پیشنهاد و بازتحلیل با این وزن
                    </button>
                  </div>
                )}

                {feedbackSaved && (
                  <p className="mt-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    سپاس! بازخورد شما برای بهبود سامانه ثبت شد.
                  </p>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
