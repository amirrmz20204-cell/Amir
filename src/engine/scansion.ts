import { METERS, MeterDef } from './meters';
import {
  AnalyzedWord,
  PronType,
  WordSyllableVariant,
  normalizePersian,
  stripDiacritics,
  tokenizeHemistich,
} from './syllabifier';

export type LicenseId =
  | 'final_long'
  | 'taskin'
  | 'free_start'
  | 'short_vowel_end'
  | 'qalb'
  | 'ishba'
  | 'liaison'
  | 'tashdid_relax';

export interface LicenseInfo {
  id: LicenseId;
  title: string;
  shortDesc: string;
  rule: string;
}

export const ALL_LICENSES: LicenseInfo[] = [
  {
    id: 'final_long',
    title: 'کوتاه و بلند در پایان مصراع',
    shortDesc: 'آخرین هجای هر مصراع همواره بلند به شمار می‌آید، حتی اگر در نوشتار کوتاه به نظر برسد.',
    rule: 'هجای پایانی مصراع ≡ بلند (—)',
  },
  {
    id: 'free_start',
    title: 'آغاز آزاد (تبدیل فاعلاتن / فعلاتن)',
    shortDesc: 'در اوزانی مانند رمل مخبون، خفیف و مجتث، رکن آغازین می‌تواند با هجای بلند شروع شود.',
    rule: 'فعلاتن (∪∪——) ← فاعلاتن (—∪——)',
  },
  {
    id: 'taskin',
    title: 'تسکین (ادغام دو هجای کوتاه)',
    shortDesc: 'دو هجای کوتاه پیاپی می‌تواند جای خود را به یک هجای بلند بدهد (یا برعکس در هزج و رمل).',
    rule: '∪∪ ↔ —',
  },
  {
    id: 'short_vowel_end',
    title: 'کوتاه‌خوانی مصوت بلند پایانی',
    shortDesc: 'واژهٔ مختوم به مصوت‌های «ا، و، ی» یا «هـ» پیش از مصوت یا در ضرورت وزن کوتاه خوانده می‌شود.',
    rule: 'مصوت بلند پایانی (—) ← کوتاه (∪)',
  },
  {
    id: 'qalb',
    title: 'قلب (جابه‌جایی هجای کوتاه و بلند)',
    shortDesc: 'جابه‌جایی دو هجای پیاپی کوتاه و بلند در برخی رکن‌ها برای حفظ پیوستگی موسیقایی.',
    rule: '∪— ↔ —∪',
  },
  {
    id: 'ishba',
    title: 'اشباع (کشیده‌خوانی هجای کوتاه)',
    shortDesc: 'کشیدن مصوت کوتاه پایانی (مانند کسرهٔ اضافه یا «و» عطف) تا به اندازهٔ یک هجای بلند شود.',
    rule: '∪ ← —',
  },
  {
    id: 'liaison',
    title: 'حذف همزه و پیوند هجای کشیده',
    shortDesc: 'هنگام برخورد واژهٔ همخوان‌پایان یا هجای کشیده با واژهٔ آغازشونده با الف/مصوت، همزه در پیوند می‌افتد.',
    rule: '—∪ + ا... ← — + ...',
  },
  {
    id: 'tashdid_relax',
    title: 'تخفیف یا تشدید صامت',
    shortDesc: 'تشدید کردن یک صامت میانی یا کاستن از تشدید واژهٔ عربی برای هم‌خوانی با وزن.',
    rule: 'تشدید ↔ تخفیف',
  },
];

export interface DetectedLicense extends LicenseInfo {
  examples: string[];
  count: number;
}

export interface SyllableCell {
  wordIndex: number;
  wordText: string;
  phonetic: string;
  actual: 'U' | '-';
  expected: 'U' | '-';
  footIndex: number;
  status: 'ok' | 'license' | 'wrong';
  licenseId?: LicenseId;
}

export interface HemistichScansion {
  text: string;
  words: AnalyzedWord[];
  cells: SyllableCell[];
  actualPattern: string;
  mismatchCount: number;
  licenseCount: number;
  cost: number;
  detectedLicenses: Map<LicenseId, Set<string>>;
}

export interface AlternativeMeter {
  meter: MeterDef;
  fitness: number;
}

export interface RadifGhafiyeResult {
  radif: string;
  ghafiye1: string;
  ghafiye2: string;
  rhymeLetter: string;
  hasExactRhyme: boolean;
}

export interface CoupletScansionResult {
  part1: string;
  part2: string;
  meter: MeterDef;
  fitness: number; // 0 to 100
  hemistich1: HemistichScansion;
  hemistich2: HemistichScansion | null;
  licenses: DetectedLicense[];
  radifGhafiye: RadifGhafiyeResult | null;
  alternatives: AlternativeMeter[];
  pronSpec: Record<string, PronType>;
  status: 'ok' | 'license' | 'wrong';
}

interface AlignmentResult {
  cost: number;
  cells: SyllableCell[];
  actualPattern: string;
  mismatchCount: number;
  licenseCount: number;
  detectedLicenses: Map<LicenseId, Set<string>>;
}

const LICENSE_MAP = Object.fromEntries(ALL_LICENSES.map((l) => [l.id, l])) as Record<LicenseId, LicenseInfo>;

/**
 * Aligns one variant sequence of a word or full hemistich against a meter pattern
 * using dynamic programming over (syllableIndex, patternIndex).
 */
function alignSyllablesToMeter(
  syls: { wordIndex: number; wordText: string; phonetic: string; actual: 'U' | '-'; tag?: string; isWordEnd: boolean; isHemistichEnd: boolean }[],
  meter: MeterDef
): AlignmentResult {
  const N = syls.length;
  const pat = meter.pattern;
  const M = pat.length;
  const feet = meter.feet;

  const INF = 1e9;
  // dp[i][j] = min cost aligning first i syllables to first j pattern positions
  const dp: number[][] = Array.from({ length: N + 1 }, () => new Array(M + 1).fill(INF));
  const back: ({ prevI: number; prevJ: number; kind: 'match' | 'final_long' | 'free_start' | 'taskin_merge' | 'taskin_split' | 'qalb' | 'short_end' | 'ishba' | 'wrong' | 'ins' | 'del' } | null)[][] =
    Array.from({ length: N + 1 }, () => new Array(M + 1).fill(null));

  dp[0][0] = 0;

  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= M; j++) {
      const cur = dp[i][j];
      if (cur >= INF) continue;

      // 1. Delete extra actual syllable (advance i, stay j)
      if (i < N) {
        const cDel = cur + 1.45;
        if (cDel < dp[i + 1][j]) {
          dp[i + 1][j] = cDel;
          back[i + 1][j] = { prevI: i, prevJ: j, kind: 'del' };
        }
      }

      // 2. Skip pattern position (stay i, advance j)
      if (j < M) {
        const cIns = cur + 1.45;
        if (cIns < dp[i][j + 1]) {
          dp[i][j + 1] = cIns;
          back[i][j + 1] = { prevI: i, prevJ: j, kind: 'ins' };
        }
      }

      if (i < N && j < M) {
        const s = syls[i];
        const exp = pat[j] as 'U' | '-';

        // Exact match
        if (s.actual === exp) {
          let tagBonus = 0;
          if (s.tag === 'short_end') tagBonus = 0.25;
          else if (s.tag === 'ishba') tagBonus = 0.25;
          else if (s.tag === 'liaison') tagBonus = 0.22;

          const cMatch = cur + tagBonus;
          if (cMatch < dp[i + 1][j + 1]) {
            dp[i + 1][j + 1] = cMatch;
            back[i + 1][j + 1] = { prevI: i, prevJ: j, kind: 'match' };
          }
        } else {
          // Mismatch substitutions: check poetic licenses first
          const isFinalPos = i === N - 1 && j === M - 1;
          if (isFinalPos) {
            const cFin = cur + 0.12;
            if (cFin < dp[i + 1][j + 1]) {
              dp[i + 1][j + 1] = cFin;
              back[i + 1][j + 1] = { prevI: i, prevJ: j, kind: 'final_long' };
            }
          } else if (i === 0 && j === 0 && meter.allowFreeStart && s.actual === '-' && exp === 'U') {
            const cFree = cur + 0.16;
            if (cFree < dp[i + 1][j + 1]) {
              dp[i + 1][j + 1] = cFree;
              back[i + 1][j + 1] = { prevI: i, prevJ: j, kind: 'free_start' };
            }
          } else if (s.actual === '-' && exp === 'U' && s.isWordEnd && /[اوی ه]$/.test(s.wordText)) {
            const cShort = cur + 0.36;
            if (cShort < dp[i + 1][j + 1]) {
              dp[i + 1][j + 1] = cShort;
              back[i + 1][j + 1] = { prevI: i, prevJ: j, kind: 'short_end' };
            }
          } else if (s.actual === 'U' && exp === '-' && s.isWordEnd) {
            const cIshba = cur + 0.48;
            if (cIshba < dp[i + 1][j + 1]) {
              dp[i + 1][j + 1] = cIshba;
              back[i + 1][j + 1] = { prevI: i, prevJ: j, kind: 'ishba' };
            }
          } else {
            const cWrong = cur + 1.25;
            if (cWrong < dp[i + 1][j + 1]) {
              dp[i + 1][j + 1] = cWrong;
              back[i + 1][j + 1] = { prevI: i, prevJ: j, kind: 'wrong' };
            }
          }
        }

        // Taskin merge: two pattern 'UU' matched by one actual '-'
        if (j + 1 < M && pat[j] === 'U' && pat[j + 1] === 'U' && s.actual === '-') {
          const cTaskin = cur + 0.38;
          if (cTaskin < dp[i + 1][j + 2]) {
            dp[i + 1][j + 2] = cTaskin;
            back[i + 1][j + 2] = { prevI: i, prevJ: j, kind: 'taskin_merge' };
          }
        }

        // Taskin split: one pattern '-' matched by two actual 'UU'
        if (i + 1 < N && exp === '-' && syls[i].actual === 'U' && syls[i + 1].actual === 'U') {
          const cSplit = cur + 0.42;
          if (cSplit < dp[i + 2][j + 1]) {
            dp[i + 2][j + 1] = cSplit;
            back[i + 2][j + 1] = { prevI: i, prevJ: j, kind: 'taskin_split' };
          }
        }

        // Qalb: 2-to-2 swap (U- <-> -U)
        if (
          i + 1 < N &&
          j + 1 < M &&
          ((syls[i].actual === 'U' && syls[i + 1].actual === '-' && pat[j] === '-' && pat[j + 1] === 'U') ||
            (syls[i].actual === '-' && syls[i + 1].actual === 'U' && pat[j] === 'U' && pat[j + 1] === '-'))
        ) {
          const cQalb = cur + 0.52;
          if (cQalb < dp[i + 2][j + 2]) {
            dp[i + 2][j + 2] = cQalb;
            back[i + 2][j + 2] = { prevI: i, prevJ: j, kind: 'qalb' };
          }
        }
      }
    }
  }

  // Reconstruct path
  const steps: NonNullable<typeof back[0][0]>[] = [];
  let ci = N;
  let cj = M;
  while (ci > 0 || cj > 0) {
    const b = back[ci][cj];
    if (!b) break;
    steps.push(b);
    ci = b.prevI;
    cj = b.prevJ;
  }
  steps.reverse();

  const cells: SyllableCell[] = [];
  const detectedLicenses = new Map<LicenseId, Set<string>>();
  const addLic = (id: LicenseId, word: string) => {
    if (!detectedLicenses.has(id)) detectedLicenses.set(id, new Set());
    detectedLicenses.get(id)!.add(word);
  };

  let mismatchCount = 0;
  let licenseCount = 0;

  for (const st of steps) {
    const i = st.prevI;
    const j = st.prevJ;

    if (st.kind === 'match') {
      const s = syls[i];
      let status: 'ok' | 'license' = 'ok';
      let licId: LicenseId | undefined;
      if (s.tag === 'short_end') {
        status = 'license';
        licId = 'short_vowel_end';
        addLic('short_vowel_end', s.wordText);
        licenseCount++;
      } else if (s.tag === 'ishba') {
        status = 'license';
        licId = 'ishba';
        addLic('ishba', s.wordText);
        licenseCount++;
      } else if (s.tag === 'liaison') {
        status = 'license';
        licId = 'liaison';
        addLic('liaison', s.wordText);
        licenseCount++;
      }
      cells.push({
        wordIndex: s.wordIndex,
        wordText: s.wordText,
        phonetic: s.phonetic,
        actual: s.actual,
        expected: pat[j] as 'U' | '-',
        footIndex: feet[j] ?? feet[feet.length - 1] ?? 0,
        status,
        licenseId: licId,
      });
    } else if (
      st.kind === 'final_long' ||
      st.kind === 'free_start' ||
      st.kind === 'short_end' ||
      st.kind === 'ishba'
    ) {
      const s = syls[i];
      const licMap: Record<string, LicenseId> = {
        final_long: 'final_long',
        free_start: 'free_start',
        short_end: 'short_vowel_end',
        ishba: 'ishba',
      };
      const licId = licMap[st.kind];
      addLic(licId, s.wordText);
      licenseCount++;
      cells.push({
        wordIndex: s.wordIndex,
        wordText: s.wordText,
        phonetic: s.phonetic,
        actual: s.actual,
        expected: pat[j] as 'U' | '-',
        footIndex: feet[j] ?? 0,
        status: 'license',
        licenseId: licId,
      });
    } else if (st.kind === 'taskin_merge') {
      const s = syls[i];
      addLic('taskin', s.wordText);
      licenseCount++;
      cells.push({
        wordIndex: s.wordIndex,
        wordText: s.wordText,
        phonetic: s.phonetic,
        actual: s.actual,
        expected: '-',
        footIndex: feet[j] ?? 0,
        status: 'license',
        licenseId: 'taskin',
      });
    } else if (st.kind === 'taskin_split') {
      addLic('taskin', syls[i].wordText);
      licenseCount++;
      cells.push(
        {
          wordIndex: syls[i].wordIndex,
          wordText: syls[i].wordText,
          phonetic: syls[i].phonetic,
          actual: syls[i].actual,
          expected: '-',
          footIndex: feet[j] ?? 0,
          status: 'license',
          licenseId: 'taskin',
        },
        {
          wordIndex: syls[i + 1].wordIndex,
          wordText: syls[i + 1].wordText,
          phonetic: syls[i + 1].phonetic,
          actual: syls[i + 1].actual,
          expected: '-',
          footIndex: feet[j] ?? 0,
          status: 'license',
          licenseId: 'taskin',
        }
      );
    } else if (st.kind === 'qalb') {
      addLic('qalb', syls[i].wordText);
      licenseCount++;
      cells.push(
        {
          wordIndex: syls[i].wordIndex,
          wordText: syls[i].wordText,
          phonetic: syls[i].phonetic,
          actual: syls[i].actual,
          expected: pat[j] as 'U' | '-',
          footIndex: feet[j] ?? 0,
          status: 'license',
          licenseId: 'qalb',
        },
        {
          wordIndex: syls[i + 1].wordIndex,
          wordText: syls[i + 1].wordText,
          phonetic: syls[i + 1].phonetic,
          actual: syls[i + 1].actual,
          expected: pat[j + 1] as 'U' | '-',
          footIndex: feet[j + 1] ?? feet[j] ?? 0,
          status: 'license',
          licenseId: 'qalb',
        }
      );
    } else if (st.kind === 'wrong') {
      const s = syls[i];
      mismatchCount++;
      cells.push({
        wordIndex: s.wordIndex,
        wordText: s.wordText,
        phonetic: s.phonetic,
        actual: s.actual,
        expected: pat[j] as 'U' | '-',
        footIndex: feet[j] ?? 0,
        status: 'wrong',
      });
    } else if (st.kind === 'del') {
      const s = syls[i];
      mismatchCount++;
      cells.push({
        wordIndex: s.wordIndex,
        wordText: s.wordText,
        phonetic: s.phonetic,
        actual: s.actual,
        expected: 'U',
        footIndex: feet[Math.min(j, feet.length - 1)] ?? 0,
        status: 'wrong',
      });
    } else if (st.kind === 'ins') {
      mismatchCount++;
    }
  }

  return {
    cost: dp[N][M],
    cells,
    actualPattern: syls.map((s) => s.actual).join(''),
    mismatchCount,
    licenseCount,
    detectedLicenses,
  };
}

/**
 * Picks optimal word-pronunciation combination (bounded beam search) for a hemistich & meter.
 */
function scanHemistichForMeter(words: AnalyzedWord[], meter: MeterDef, text: string): HemistichScansion {
  if (words.length === 0) {
    return {
      text,
      words: [],
      cells: [],
      actualPattern: '',
      mismatchCount: 0,
      licenseCount: 0,
      cost: 0,
      detectedLicenses: new Map(),
    };
  }

  interface Beam {
    chosen: WordSyllableVariant[];
    len: number;
    varCost: number;
    sig: string;
  }

  let beams: Beam[] = [{ chosen: [], len: 0, varCost: 0, sig: '' }];
  const targetLen = meter.pattern.length;

  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    const word = words[wIdx];
    const nextMap = new Map<string, Beam>();
    for (const b of beams) {
      for (const v of word.variants) {
        const nextSig = b.sig + v.weights.join('');
        const nextVarCost = b.varCost + v.cost;
        const prev = nextMap.get(nextSig);
        if (!prev || nextVarCost < prev.varCost) {
          nextMap.set(nextSig, {
            chosen: [...b.chosen, v],
            len: b.len + v.weights.length,
            varCost: nextVarCost,
            sig: nextSig,
          });
        }
      }
    }
    const nextBeams = Array.from(nextMap.values());
    // Keep top 10 unique beams closest to expected remaining pattern ratio
    const expectedProgress = ((wIdx + 1) / words.length) * targetLen;
    nextBeams.sort((a, b) => {
      const da = Math.abs(a.len - expectedProgress) * 0.45 + a.varCost;
      const db = Math.abs(b.len - expectedProgress) * 0.45 + b.varCost;
      return da - db;
    });
    beams = nextBeams.slice(0, 10);
  }

  // Evaluate top 4 length-closest unique beams with full DP alignment
  beams.sort(
    (a, b) => Math.abs(a.len - targetLen) * 0.6 + a.varCost - (Math.abs(b.len - targetLen) * 0.6 + b.varCost)
  );
  const candidates = beams.slice(0, 4);

  let bestAlign: AlignmentResult | null = null;
  let bestVarCost = 0;

  for (const cand of candidates) {
    const flat: {
      wordIndex: number;
      wordText: string;
      phonetic: string;
      actual: 'U' | '-';
      tag?: string;
      isWordEnd: boolean;
      isHemistichEnd: boolean;
    }[] = [];

    cand.chosen.forEach((variant, wIdx) => {
      const w = words[wIdx];
      variant.weights.forEach((wt, sIdx) => {
        flat.push({
          wordIndex: w.wordIndex,
          wordText: w.raw,
          phonetic: variant.phonetics[sIdx] || w.raw,
          actual: wt,
          tag: sIdx === variant.weights.length - 1 ? variant.tag : undefined,
          isWordEnd: sIdx === variant.weights.length - 1,
          isHemistichEnd: wIdx === cand.chosen.length - 1 && sIdx === variant.weights.length - 1,
        });
      });
    });

    const align = alignSyllablesToMeter(flat, meter);
    const totalCost = align.cost + cand.varCost * 0.35;

    if (!bestAlign || totalCost < bestAlign.cost + bestVarCost * 0.35) {
      bestAlign = align;
      bestVarCost = cand.varCost;
    }
  }

  const finalAlign = bestAlign!;
  return {
    text,
    words,
    cells: finalAlign.cells,
    actualPattern: finalAlign.actualPattern,
    mismatchCount: finalAlign.mismatchCount,
    licenseCount: finalAlign.licenseCount,
    cost: finalAlign.cost + bestVarCost * 0.35,
    detectedLicenses: finalAlign.detectedLicenses,
  };
}

/**
 * Extracts Radif (identical trailing words/suffixes) and Ghafiye (rhyming word before radif).
 */
export function detectRadifAndGhafiye(part1: string, part2: string): RadifGhafiyeResult | null {
  const n1 = normalizePersian(part1);
  const n2 = normalizePersian(part2);
  if (!n1 || !n2) return null;

  const w1 = n1.split(' ').map(stripDiacritics).filter(Boolean);
  const w2 = n2.split(' ').map(stripDiacritics).filter(Boolean);
  if (w1.length === 0 || w2.length === 0) return null;

  // Find longest common trailing word sequence (radif)
  let radifCount = 0;
  while (
    radifCount < w1.length - 1 &&
    radifCount < w2.length - 1 &&
    w1[w1.length - 1 - radifCount] === w2[w2.length - 1 - radifCount]
  ) {
    radifCount++;
  }

  const radif = radifCount > 0 ? w1.slice(w1.length - radifCount).join(' ') : '';
  const g1 = w1[w1.length - 1 - radifCount] || '';
  const g2 = w2[w2.length - 1 - radifCount] || '';

  if (!g1 || !g2) return null;

  // Determine common trailing rhyme characters (حرف روی + ردف)
  let commonTail = '';
  const minL = Math.min(g1.length, g2.length);
  for (let k = 1; k <= minL; k++) {
    if (g1[g1.length - k] === g2[g2.length - k]) {
      commonTail = g1[g1.length - k] + commonTail;
    } else {
      break;
    }
  }

  const hasExactRhyme = commonTail.length >= 1 && g1 !== g2;
  const rhymeLetter = commonTail.length > 0 ? commonTail : g1.slice(-1);

  return {
    radif: radif || 'ندارد',
    ghafiye1: g1,
    ghafiye2: g2,
    rhymeLetter,
    hasExactRhyme,
  };
}

/**
 * Main single-couplet (or single-hemistich) scansion function across all 31 meters.
 */
export function scanCouplet(
  rawPart1: string,
  rawPart2: string = '',
  pronSpec: Record<string, PronType> = {}
): CoupletScansionResult {
  const part1 = rawPart1.trim();
  const part2 = rawPart2.trim();

  const words1 = tokenizeHemistich(part1, 0, pronSpec);
  const words2 = part2 ? tokenizeHemistich(part2, 1, pronSpec) : [];

  const scored: {
    meter: MeterDef;
    h1: HemistichScansion;
    h2: HemistichScansion | null;
    score: number;
    fitness: number;
  }[] = [];

  for (const meter of METERS) {
    const h1 = scanHemistichForMeter(words1, meter, part1);
    const h2 = part2 ? scanHemistichForMeter(words2, meter, part2) : null;

    const totalCost = h2 ? h1.cost + h2.cost : h1.cost * 1.85;
    const totalExpected = h2 ? meter.pattern.length * 2 : meter.pattern.length;
    const totalMismatches = h1.mismatchCount + (h2 ? h2.mismatchCount : 0);

    // Combine cost, mismatch ratio, and meter frequency prior
    const normalizedErr = totalCost / Math.max(8, totalExpected);
    const rawFitness = Math.max(5, Math.min(99.9, 100 - normalizedErr * 68 - totalMismatches * 4.5));
    const weightedScore = rawFitness + meter.prior * 5.5;

    scored.push({
      meter,
      h1,
      h2,
      score: weightedScore,
      fitness: Math.round(rawFitness * 10) / 10,
    });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];

  // Merge detected licenses across both hemistichs
  const mergedLicenses = new Map<LicenseId, Set<string>>();
  for (const [id, set] of top.h1.detectedLicenses.entries()) {
    mergedLicenses.set(id, new Set(set));
  }
  if (top.h2) {
    for (const [id, set] of top.h2.detectedLicenses.entries()) {
      if (!mergedLicenses.has(id)) mergedLicenses.set(id, new Set());
      for (const ex of set) mergedLicenses.get(id)!.add(ex);
    }
  }

  const licenses: DetectedLicense[] = Array.from(mergedLicenses.entries()).map(([id, exSet]) => ({
    ...LICENSE_MAP[id],
    examples: Array.from(exSet),
    count: exSet.size,
  }));

  const totalMismatches = top.h1.mismatchCount + (top.h2 ? top.h2.mismatchCount : 0);
  const status: 'ok' | 'license' | 'wrong' =
    totalMismatches > 0 ? 'wrong' : licenses.length > 0 ? 'license' : 'ok';

  return {
    part1,
    part2,
    meter: top.meter,
    fitness: top.fitness,
    hemistich1: top.h1,
    hemistich2: top.h2,
    licenses,
    radifGhafiye: part2 ? detectRadifAndGhafiye(part1, part2) : null,
    alternatives: scored.slice(1, 5).map((s) => ({
      meter: s.meter,
      fitness: s.fitness,
    })),
    pronSpec,
    status,
  };
}

function buildResultForMeter(
  part1: string,
  part2: string,
  target: MeterDef,
  pronSpec: Record<string, PronType>,
  alternatives: { meter: MeterDef; fitness: number }[],
  radifGhafiye: RadifGhafiyeResult | null
): CoupletScansionResult {
  const words1 = tokenizeHemistich(part1, 0, pronSpec);
  const words2 = part2 ? tokenizeHemistich(part2, 1, pronSpec) : [];

  const h1 = scanHemistichForMeter(words1, target, part1);
  const h2 = part2 ? scanHemistichForMeter(words2, target, part2) : null;

  const totalCost = h2 ? h1.cost + h2.cost : h1.cost * 1.85;
  const totalExpected = h2 ? target.pattern.length * 2 : target.pattern.length;
  const totalMismatches = h1.mismatchCount + (h2 ? h2.mismatchCount : 0);
  const rawFitness = Math.max(
    5,
    Math.min(99.9, 100 - (totalCost / Math.max(8, totalExpected)) * 68 - totalMismatches * 4.5)
  );

  const mergedLicenses = new Map<LicenseId, Set<string>>();
  for (const [id, set] of h1.detectedLicenses.entries()) mergedLicenses.set(id, new Set(set));
  if (h2) {
    for (const [id, set] of h2.detectedLicenses.entries()) {
      if (!mergedLicenses.has(id)) mergedLicenses.set(id, new Set());
      for (const ex of set) mergedLicenses.get(id)!.add(ex);
    }
  }

  const licenses: DetectedLicense[] = Array.from(mergedLicenses.entries()).map(([id, exSet]) => ({
    ...LICENSE_MAP[id],
    examples: Array.from(exSet),
    count: exSet.size,
  }));

  const status: 'ok' | 'license' | 'wrong' =
    totalMismatches > 0 ? 'wrong' : licenses.length > 0 ? 'license' : 'ok';

  return {
    part1,
    part2,
    meter: target,
    fitness: Math.round(rawFitness * 10) / 10,
    hemistich1: h1,
    hemistich2: h2,
    licenses,
    radifGhafiye,
    alternatives,
    pronSpec,
    status,
  };
}

/**
 * Re-scan a specific meter explicitly (e.g., when user clicks an alternative meter or inspects a meter).
 */
export function scanCoupletWithMeter(
  rawPart1: string,
  rawPart2: string,
  meterId: number,
  pronSpec: Record<string, PronType> = {}
): CoupletScansionResult {
  const base = scanCouplet(rawPart1, rawPart2, pronSpec);
  const target = METERS.find((m) => m.id === meterId);
  if (!target || target.id === base.meter.id) return base;

  return buildResultForMeter(
    base.part1,
    base.part2,
    target,
    pronSpec,
    [{ meter: base.meter, fitness: base.fitness }, ...base.alternatives.filter((a) => a.meter.id !== target.id)].slice(0, 4),
    base.radifGhafiye
  );
}

export interface PoemBaytAnalysis {
  index: number;
  part1: string;
  part2: string;
  matchedToDominant: 'exact' | 'license' | 'mismatch';
  baytMeter: MeterDef;
  baytFitness: number;
  dominantFitness: number;
  dominantResult: CoupletScansionResult;
}

export interface FullPoemAnalysis {
  dominantMeter: MeterDef;
  dominantShare: number;
  totalBayts: number;
  okCount: number;
  licenseCount: number;
  mismatchCount: number;
  items: PoemBaytAnalysis[];
}

/**
 * Unlimited Full Poem Analyzer (supports arbitrary number of lines, no 20/300 bayt caps).
 * Automatically pairs lines or splits Tab / multi-space / slash separated couplets.
 */
export function analyzeFullPoem(rawText: string): FullPoemAnalysis | null {
  const rawLines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (rawLines.length === 0) return null;

  const pairs: { part1: string; part2: string }[] = [];
  let pendingFirst: string | null = null;

  for (const line of rawLines) {
    // Check if line contains tab, slash separator, or 3+ spaces dividing two hemistichs
    const splitMatch = line.split(/\t+|\s{3,}|\s+\/\s+|\s+؛\s+/);
    if (splitMatch.length >= 2 && splitMatch[0].trim() && splitMatch[1].trim()) {
      if (pendingFirst) {
        pairs.push({ part1: pendingFirst, part2: '' });
        pendingFirst = null;
      }
      pairs.push({ part1: splitMatch[0].trim(), part2: splitMatch.slice(1).join(' ').trim() });
    } else {
      if (pendingFirst === null) {
        pendingFirst = line;
      } else {
        pairs.push({ part1: pendingFirst, part2: line });
        pendingFirst = null;
      }
    }
  }
  if (pendingFirst !== null) {
    pairs.push({ part1: pendingFirst, part2: '' });
  }

  // First pass: scan each unique bayt once to gather weighted meter votes
  const scanCache = new Map<string, CoupletScansionResult>();
  const initialScans = pairs.map((p) => {
    const key = `${p.part1}\n${p.part2}`;
    let res = scanCache.get(key);
    if (!res) {
      res = scanCouplet(p.part1, p.part2);
      scanCache.set(key, res);
    }
    return res;
  });

  const voteMap = new Map<number, number>();

  for (const sc of initialScans) {
    const w = sc.fitness / 100;
    voteMap.set(sc.meter.id, (voteMap.get(sc.meter.id) || 0) + w);
    for (const alt of sc.alternatives.slice(0, 2)) {
      if (alt.fitness >= sc.fitness - 8) {
        voteMap.set(alt.meter.id, (voteMap.get(alt.meter.id) || 0) + (alt.fitness / 100) * 0.45);
      }
    }
  }

  let dominantId = initialScans[0].meter.id;
  let bestVote = -1;
  for (const [mId, vote] of voteMap.entries()) {
    if (vote > bestVote) {
      bestVote = vote;
      dominantId = mId;
    }
  }

  const dominantMeter = METERS.find((m) => m.id === dominantId) || initialScans[0].meter;

  // Second pass: evaluate every bayt directly against dominantMeter without re-running all 31 meters
  let okCount = 0;
  let licenseCount = 0;
  let mismatchCount = 0;
  const domCache = new Map<string, CoupletScansionResult>();

  const items: PoemBaytAnalysis[] = initialScans.map((sc, idx) => {
    let domRes: CoupletScansionResult;
    if (sc.meter.id === dominantMeter.id) {
      domRes = sc;
    } else {
      const key = `${sc.part1}\n${sc.part2}`;
      const cached = domCache.get(key);
      if (cached) {
        domRes = cached;
      } else {
        domRes = buildResultForMeter(
          sc.part1,
          sc.part2,
          dominantMeter,
          {},
          [{ meter: sc.meter, fitness: sc.fitness }, ...sc.alternatives.filter((a) => a.meter.id !== dominantMeter.id)].slice(0, 4),
          sc.radifGhafiye
        );
        domCache.set(key, domRes);
      }
    }

    const domMismatches =
      domRes.hemistich1.mismatchCount + (domRes.hemistich2 ? domRes.hemistich2.mismatchCount : 0);

    let matchedToDominant: 'exact' | 'license' | 'mismatch';
    if (domMismatches === 0 && domRes.licenses.length === 0) {
      matchedToDominant = 'exact';
      okCount++;
    } else if (domMismatches <= 1 && domRes.fitness >= 76) {
      matchedToDominant = 'license';
      licenseCount++;
    } else {
      matchedToDominant = 'mismatch';
      mismatchCount++;
    }

    return {
      index: idx + 1,
      part1: sc.part1,
      part2: sc.part2,
      matchedToDominant,
      baytMeter: sc.meter,
      baytFitness: sc.fitness,
      dominantFitness: domRes.fitness,
      dominantResult: domRes,
    };
  });

  const alignedTotal = okCount + licenseCount;
  const dominantShare = Math.round((alignedTotal / Math.max(1, items.length)) * 100);

  return {
    dominantMeter,
    dominantShare,
    totalBayts: items.length,
    okCount,
    licenseCount,
    mismatchCount,
    items,
  };
}
