import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Search, Sparkles, X, Music } from 'lucide-react';
import { BAHR_ORDER, METERS, METER_BY_ID, MeterDef } from '../engine/meters';
import { RhythmNotation } from '../components/RhythmNotation';
import { toFaNum } from '../utils/format';

interface MetersPageProps {
  selectedMeterId?: number | null;
  onSelectMeterId: (id: number | null) => void;
  onScanExample: (part1: string, part2: string) => void;
}

export const MetersPage: React.FC<MetersPageProps> = ({
  selectedMeterId = null,
  onSelectMeterId,
  onScanExample,
}) => {
  const [search, setSearch] = useState('');
  const [bahrFilter, setBahrFilter] = useState<string>('همه');
  const [activeNoteIdx, setActiveNoteIdx] = useState<number | null>(null);

  const selectedMeter: MeterDef | null = selectedMeterId ? METER_BY_ID[selectedMeterId] || null : null;

  useEffect(() => {
    setActiveNoteIdx(null);
  }, [selectedMeterId]);

  const filteredByBahr = useMemo(() => {
    const q = search.trim();
    const groups: { bahr: string; items: MeterDef[] }[] = [];

    for (const b of BAHR_ORDER) {
      if (bahrFilter !== 'همه' && b !== bahrFilter) continue;
      const items = METERS.filter(
        (m) =>
          m.bahr === b &&
          (!q ||
            m.name.includes(q) ||
            m.arkan.includes(q) ||
            m.bahr.includes(q) ||
            String(m.id).includes(q))
      );
      if (items.length > 0) {
        groups.push({ bahr: b, items });
      }
    }
    return groups;
  }, [search, bahrFilter]);

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
              <BookOpen className="h-5 w-5 text-[#0a77a8] dark:text-sky-400" />
              فهرست جامع ۳۱ وزن عروضی شعر فارسی
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              دسته‌بندی‌شده در ۱۱ بحر اصلی به همراه افاعیل، الگوی هجایی، پخش شنیداری و نمونه‌شعر کلاسیک
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جست‌وجوی نام وزن یا افاعیل..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-9 pl-3 text-sm text-slate-900 outline-hidden focus:border-[#0a77a8] focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        {/* Bahr Filter Bar */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {['همه', ...BAHR_ORDER].map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBahrFilter(b)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                bahrFilter === b
                  ? 'border-[#0a77a8] bg-sky-50 text-[#0a77a8] dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {b === 'همه' ? 'همهٔ بحرها (۳۱)' : `بحر ${b}`}
            </button>
          ))}
        </div>
      </section>

      {/* Meter Groups */}
      <div className="space-y-6">
        {filteredByBahr.map((grp) => (
          <section
            key={grp.bahr}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90"
          >
            <div className="mb-3.5 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
              <h2 className="text-base font-extrabold text-[#0a77a8] dark:text-sky-400">
                بحر {grp.bahr}
              </h2>
              <span className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
                {toFaNum(grp.items.length)} وزن
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {grp.items.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMeterId(m.id)}
                  className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 text-right transition hover:border-sky-300 hover:bg-sky-50/40 hover:shadow-xs dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-sky-700"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white">{m.name}</span>
                      <span className="tabular-nums text-[11px] font-semibold text-slate-400">
                        #{toFaNum(m.id)}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#0a77a8] dark:text-sky-400">
                      {m.arkan}
                    </div>
                    <div className="mt-2 font-mono text-xs tracking-wider text-slate-600 dark:text-slate-400" dir="ltr">
                      {Array.from(m.pattern)
                        .map((c) => (c === '-' ? '—' : '∪'))
                        .join(' ')}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span className="truncate">{m.example.poet}: {m.example.part1}</span>
                    <span className="shrink-0 font-bold text-[#0a77a8] dark:text-sky-400">جزئیات و پخش ♫</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Meter Detail Modal */}
      {selectedMeter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => onSelectMeterId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  بحر {selectedMeter.bahr} · شناسهٔ {toFaNum(selectedMeter.id)}
                </div>
                <h2 className="mt-1 text-xl font-extrabold text-[#0a77a8] dark:text-sky-400">
                  {selectedMeter.name}
                </h2>
                <div className="mt-1 text-base font-bold text-slate-800 dark:text-slate-200">
                  {selectedMeter.arkan}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectMeterId(null)}
                aria-label="بستن"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {selectedMeter.description}
              </p>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400">
                  <Music className="h-3.5 w-3.5 text-[#0a77a8] dark:text-sky-400" />
                  <span>پخش شنیداری و نت ریتم وزن</span>
                </div>
                <RhythmNotation
                  pattern={selectedMeter.pattern}
                  feet={selectedMeter.feet}
                  footNames={selectedMeter.footNames}
                  activeIndex={activeNoteIdx}
                  onActiveIndexChange={setActiveNoteIdx}
                />
              </div>

              {/* Example Couplet */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>نمونه‌شعر</span>
                  <span>{selectedMeter.example.poet}{selectedMeter.example.source ? ` · ${selectedMeter.example.source}` : ''}</span>
                </div>
                <div className="font-poetry space-y-1.5 text-center text-lg font-medium text-slate-900 dark:text-slate-100">
                  <div>{selectedMeter.example.part1}</div>
                  <div>{selectedMeter.example.part2}</div>
                </div>
                <div className="mt-3 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectMeterId(null);
                      onScanExample(selectedMeter.example.part1, selectedMeter.example.part2);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>تقطیع این بیت در وزن‌یاب</span>
                  </button>
                </div>
              </div>

              {/* Related Meters */}
              {selectedMeter.relatedIds.length > 0 && (
                <div>
                  <div className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                    وزن‌های هم‌خانواده و نزدیک:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedMeter.relatedIds.map((rid) => {
                      const rm = METER_BY_ID[rid];
                      if (!rm) return null;
                      return (
                        <button
                          key={rid}
                          type="button"
                          onClick={() => onSelectMeterId(rid)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-[#0a77a8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                        >
                          {rm.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
