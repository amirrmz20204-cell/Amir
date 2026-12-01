import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { RhythmPlayer } from '../engine/audioAndExport';
import { toFaNum } from '../utils/format';

interface RhythmNotationProps {
  pattern: string;
  feet: number[];
  footNames?: string[];
  activeIndex?: number | null;
  onActiveIndexChange?: (idx: number | null) => void;
  compact?: boolean;
}

export const RhythmNotation: React.FC<RhythmNotationProps> = ({
  pattern,
  feet,
  footNames,
  activeIndex: externalActiveIdx,
  onActiveIndexChange,
  compact = false,
}) => {
  const playerRef = useRef<RhythmPlayer | null>(null);
  const [internalPlaying, setInternalPlaying] = useState(false);
  const [internalActive, setInternalActive] = useState<number | null>(null);
  const [tempo, setTempo] = useState(1);

  const activeIdx = externalActiveIdx !== undefined ? externalActiveIdx : internalActive;

  useEffect(() => {
    playerRef.current = new RhythmPlayer();
    return () => {
      playerRef.current?.stop();
    };
  }, []);

  // Stop playback if pattern changes
  useEffect(() => {
    playerRef.current?.stop();
    setInternalPlaying(false);
    setInternalActive(null);
    onActiveIndexChange?.(null);
  }, [pattern]);

  const togglePlay = () => {
    if (!playerRef.current) return;
    if (internalPlaying) {
      playerRef.current.stop();
      setInternalPlaying(false);
      setInternalActive(null);
      onActiveIndexChange?.(null);
    } else {
      setInternalPlaying(true);
      playerRef.current.play(pattern, feet, tempo, (idx) => {
        setInternalActive(idx);
        onActiveIndexChange?.(idx);
        if (idx === null) {
          setInternalPlaying(false);
        }
      });
    }
  };

  // Build SVG musical rhythm score matching rhythm_play.bfe3f.js (left-to-right musical score)
  const WL = compact ? 30 : 38;
  const WS = compact ? 16 : 20;
  const PAD = 16;
  const H = compact ? 54 : 68;
  const STAFF_Y = compact ? 32 : 40;
  const n = pattern.length;

  const xs: number[] = [];
  let cx = PAD;
  for (let i = 0; i < n; i++) {
    const w = pattern[i] === '-' ? WL : WS;
    xs.push(cx + w / 2);
    cx += w;
    if (i < n - 1 && feet[i] !== feet[i + 1]) cx += 12;
  }
  const totalW = Math.max(180, cx + PAD);

  const barLines: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    if (feet[i] !== feet[i + 1]) {
      barLines.push((xs[i] + xs[i + 1]) / 2);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={togglePlay}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              internalPlaying
                ? 'bg-amber-500 text-white hover:bg-amber-600'
                : 'bg-[#0a77a8] text-white hover:bg-[#08618a]'
            }`}
          >
            {internalPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>توقف پخش</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>شنیدن آهنگ وزن</span>
              </>
            )}
          </button>

          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <Volume2 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            <span>سرعت: {toFaNum(tempo.toFixed(1))}×</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0.6}
            max={1.5}
            step={0.1}
            value={tempo}
            onChange={(e) => setTempo(parseFloat(e.target.value))}
            aria-label="تنظیم سرعت پخش ریتم"
            className="h-1.5 w-24 cursor-pointer accent-[#0a77a8]"
          />
        </div>
      </div>

      {/* Interactive SVG Rhythm Staff (LTR musical notation) */}
      <div className="syl-scroll mt-2.5 overflow-x-auto" dir="ltr">
        <svg
          width={totalW}
          height={H}
          viewBox={`0 0 ${totalW} ${H}`}
          className="mx-auto block select-none"
          aria-label="نمودار ریتم عروضی"
        >
          {/* Baseline */}
          <line
            x1={PAD - 6}
            y1={STAFF_Y}
            x2={totalW - PAD + 6}
            y2={STAFF_Y}
            stroke="currentColor"
            className="text-slate-300 dark:text-slate-700"
            strokeWidth={1.5}
          />

          {/* Foot divider barlines */}
          {barLines.map((bx, idx) => (
            <line
              key={idx}
              x1={bx}
              y1={STAFF_Y - 18}
              x2={bx}
              y2={STAFF_Y + 14}
              stroke="currentColor"
              className="text-slate-300 dark:text-slate-700"
              strokeDasharray="3 3"
              strokeWidth={1.2}
            />
          ))}

          {/* Notes */}
          {Array.from(pattern).map((sym, i) => {
            const x = xs[i];
            const isLong = sym === '-';
            const isFootHead = i === 0 || feet[i] !== feet[i - 1];
            const isActive = activeIdx === i;

            return (
              <g key={i}>
                {/* Stem */}
                <line
                  x1={x + (isLong ? 5.5 : 4.5)}
                  y1={STAFF_Y}
                  x2={x + (isLong ? 5.5 : 4.5)}
                  y2={STAFF_Y - (isLong ? 22 : 18)}
                  stroke={isActive ? '#0284c7' : isFootHead ? '#0a77a8' : '#64748b'}
                  strokeWidth={isActive ? 2.4 : 1.6}
                />
                {/* Short note flag */}
                {!isLong && (
                  <path
                    d={`M ${x + 4.5} ${STAFF_Y - 18} Q ${x + 12} ${STAFF_Y - 12} ${x + 9} ${STAFF_Y - 6}`}
                    fill="none"
                    stroke={isActive ? '#0284c7' : '#64748b'}
                    strokeWidth={1.6}
                  />
                )}
                {/* Note head */}
                <ellipse
                  cx={x}
                  cy={STAFF_Y}
                  rx={isLong ? 6 : 4.8}
                  ry={isLong ? 4.2 : 3.4}
                  transform={`rotate(-18 ${x} ${STAFF_Y})`}
                  fill={isActive ? '#0284c7' : isLong ? '#0a77a8' : '#ffffff'}
                  stroke={isActive ? '#0284c7' : isFootHead ? '#0a77a8' : '#64748b'}
                  strokeWidth={isLong ? 1.8 : 2}
                />
                {/* Active highlight glow ring */}
                {isActive && (
                  <circle
                    cx={x}
                    cy={STAFF_Y}
                    r={11}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth={2}
                    opacity={0.75}
                  />
                )}
                {/* Syllable symbol below */}
                <text
                  x={x}
                  y={STAFF_Y + 17}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isActive ? '700' : '500'}
                  fill={isActive ? '#0284c7' : '#64748b'}
                >
                  {isLong ? '—' : '∪'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {footNames && footNames.length > 0 && (
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          {footNames.map((fn, idx) => (
            <span key={idx} className="inline-flex items-center gap-1 font-medium">
              {idx > 0 && <span className="text-slate-300 dark:text-slate-700">·</span>}
              <span>{fn}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
