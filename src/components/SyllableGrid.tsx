import React, { useState, useRef, useEffect } from 'react';
import { Check, AlertTriangle, XCircle, SlidersHorizontal } from 'lucide-react';
import { MeterDef } from '../engine/meters';
import { HemistichScansion, SyllableCell } from '../engine/scansion';
import { PronType } from '../engine/syllabifier';

interface SyllableGridProps {
  hemistich: HemistichScansion;
  partIndex: 0 | 1;
  meter: MeterDef;
  activeSyllableIdx?: number | null;
  onChangePron?: (partIndex: 0 | 1, wordIndex: number, pron: PronType) => void;
  interactive?: boolean;
}

const PRON_LABELS: Record<Exclude<PronType, ''>, { title: string; hint: string }> = {
  izafe: { title: 'با کسرهٔ اضافه (ـِ)', hint: 'افزودن یک هجای کوتاه به پایان واژه' },
  short: { title: 'کوتاه‌خوانی مصوت پایانی', hint: 'خوانش کوتاه «ا / و / ی / ه» در پایان واژه' },
  yshort: { title: 'یا/واو با هجای کوتاه', hint: 'تقلیل هجای نخست به کوتاه' },
  ishba: { title: 'اشباع (کشیده‌خوانی)', hint: 'کشیدن هجای کوتاه پایانی به اندازهٔ بلند' },
  glottal: { title: 'تلفظ با همزهٔ آغازین', hint: 'آغاز با همزه برای پر شدن رکن' },
};

export const SyllableGrid: React.FC<SyllableGridProps> = ({
  hemistich,
  partIndex,
  meter,
  activeSyllableIdx = null,
  onChangePron,
  interactive = true,
}) => {
  const [openWordIdx, setOpenWordIdx] = useState<number | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpenWordIdx(null);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  // Group cells by footIndex so each رکن renders in its own clean foot box
  const footGroups: { footIndex: number; footName: string; items: { cell: SyllableCell; globalIdx: number }[] }[] = [];
  const numFeet = meter.footNames.length;
  for (let f = 0; f < numFeet; f++) {
    footGroups.push({
      footIndex: f,
      footName: meter.footNames[f],
      items: [],
    });
  }

  hemistich.cells.forEach((cell, idx) => {
    const f = Math.min(numFeet - 1, Math.max(0, cell.footIndex));
    footGroups[f].items.push({ cell, globalIdx: idx });
  });

  // Track where each word first appears so we display the word badge above its syllables cleanly
  const seenWordsInGrid = new Set<number>();

  return (
    <div className="space-y-2.5">
      {/* Clickable Word Strip (for pronunciation tuning) */}
      {interactive && hemistich.words.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5" ref={popoverRef}>
          <span className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            <SlidersHorizontal className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            تنظیم تلفظ واژه:
          </span>
          {hemistich.words.map((w) => {
            const isOverridden = Boolean(w.activeType);
            const isOpen = openWordIdx === w.wordIndex;
            return (
              <div key={w.wordIndex} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenWordIdx(isOpen ? null : w.wordIndex)}
                  className={`rounded-lg border px-2.5 py-1 text-sm font-medium transition ${
                    isOverridden
                      ? 'border-sky-400 bg-sky-50 text-[#0a77a8] ring-2 ring-sky-200 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-900'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-sky-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-600'
                  }`}
                >
                  {w.raw}
                  {isOverridden && (
                    <span className="mr-1 text-[10px] font-bold text-sky-600 dark:text-sky-400">
                      ({PRON_LABELS[w.activeType as Exclude<PronType, ''>]?.title.split(' ')[0]})
                    </span>
                  )}
                </button>

                {isOpen && (
                  <div className="absolute right-0 top-full z-30 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    <div className="mb-1.5 border-b border-slate-100 pb-1.5 text-xs font-bold text-slate-700 dark:border-slate-800 dark:text-slate-300">
                      تلفظ عروضی «{w.raw}»
                    </div>
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          onChangePron?.(partIndex, w.wordIndex, '');
                          setOpenWordIdx(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-right text-xs transition ${
                          w.activeType === ''
                            ? 'bg-sky-50 font-semibold text-[#0a77a8] dark:bg-sky-950/70 dark:text-sky-300'
                            : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span>تلفظ خودکار هوشمند</span>
                        {w.activeType === '' && <Check className="h-3.5 w-3.5" />}
                      </button>

                      {w.availableTypes.map((pt) => {
                        const info = PRON_LABELS[pt];
                        const active = w.activeType === pt;
                        return (
                          <button
                            key={pt}
                            type="button"
                            onClick={() => {
                              onChangePron?.(partIndex, w.wordIndex, pt);
                              setOpenWordIdx(null);
                            }}
                            className={`block w-full rounded-lg px-2.5 py-1.5 text-right transition ${
                              active
                                ? 'bg-sky-50 text-[#0a77a8] dark:bg-sky-950/70 dark:text-sky-300'
                                : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs font-medium">
                              <span>{info.title}</span>
                              {active && <Check className="h-3.5 w-3.5" />}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {info.hint}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Visual Foot-by-Foot Syllable Scansion Boxes */}
      <div className="syl-scroll flex flex-wrap gap-2.5 overflow-x-auto pb-1">
        {footGroups.map((fg) => (
          <div
            key={fg.footIndex}
            className="flex flex-col rounded-xl border border-slate-200/90 bg-white px-2.5 py-2 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90"
          >
            <div className="mb-1.5 border-b border-slate-100 pb-1 text-center text-xs font-bold text-[#0a77a8] dark:border-slate-800 dark:text-sky-400">
              {fg.footName}
            </div>

            <div className="flex items-stretch gap-1">
              {fg.items.length === 0 ? (
                <span className="px-3 py-2 text-xs text-slate-400">—</span>
              ) : (
                fg.items.map(({ cell, globalIdx }) => {
                  const isFirstOfWord = !seenWordsInGrid.has(cell.wordIndex);
                  if (isFirstOfWord) seenWordsInGrid.add(cell.wordIndex);
                  const isActiveAudio = activeSyllableIdx === globalIdx;

                  const toneClasses =
                    cell.status === 'ok'
                      ? 'border-emerald-200/80 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/35 dark:text-emerald-200'
                      : cell.status === 'license'
                      ? 'border-amber-300/90 bg-amber-50/85 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/45 dark:text-amber-200'
                      : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200';

                  return (
                    <div
                      key={`${globalIdx}-${cell.phonetic}`}
                      className={`flex min-w-[40px] flex-col items-center rounded-lg border px-1.5 py-1 transition ${toneClasses} ${
                        isActiveAudio ? 'scale-105 ring-2 ring-sky-500 shadow-sm' : ''
                      }`}
                    >
                      {/* Word / phonetic chunk */}
                      <span className="max-w-[78px] truncate text-xs font-semibold">
                        {cell.phonetic}
                      </span>

                      {/* Prosody symbol */}
                      <span
                        className="mt-0.5 font-mono text-sm font-bold leading-none"
                        title={cell.actual === '-' ? 'هجای بلند' : 'هجای کوتاه'}
                      >
                        {cell.actual === '-' ? '—' : '∪'}
                      </span>

                      {/* Status icon */}
                      <span className="mt-1 flex items-center gap-0.5 text-[10px] opacity-85">
                        {cell.status === 'ok' && <Check className="h-2.5 w-2.5 text-emerald-600 dark:text-emerald-400" />}
                        {cell.status === 'license' && (
                          <AlertTriangle className="h-2.5 w-2.5 text-amber-600 dark:text-amber-400" />
                        )}
                        {cell.status === 'wrong' && <XCircle className="h-2.5 w-2.5 text-rose-600 dark:text-rose-400" />}
                        <span>{cell.actual === '-' ? 'بلند' : 'کوتاه'}</span>
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
