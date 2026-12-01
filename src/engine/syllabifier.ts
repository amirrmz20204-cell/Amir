/**
 * Persian Grapheme-to-Syllable Engine
 * Converts Persian poetry words (unvocalized or partially vocalized) into
 * candidate syllable weight sequences ('U', '-', '-U') with phonetic labels,
 * supporting explicit user pronunciation overrides (izafe, short, yshort, ishba, glottal).
 */

export type PronType = '' | 'izafe' | 'short' | 'yshort' | 'ishba' | 'glottal';

export interface WordSyllableVariant {
  /** Syllable weight characters, e.g., ['-','U','-'] */
  weights: ('U' | '-')[];
  /** Display syllable chunks for each syllable */
  phonetics: string[];
  /** Penalty cost relative to default pronunciation (0 = primary) */
  cost: number;
  /** Optional implied license key */
  tag?: string;
}

export interface AnalyzedWord {
  raw: string;
  clean: string;
  wordIndex: number;
  /** Which interactive pronunciation overrides make linguistic sense for this word */
  availableTypes: Exclude<PronType, ''>[];
  /** Currently active override if user clicked it */
  activeType: PronType;
  /** Candidate syllable variants for scansion matching */
  variants: WordSyllableVariant[];
}

const ARABIC_DIACRITICS = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const SHADDA = '\u0651';
const ZWNJ = '\u200c';

export function normalizePersian(input: string): string {
  return input
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/أ|إ/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ۀ/g, 'هٔ')
    .replace(/[\u0640]/g, '') // tatweel
    .replace(/[،؛:.!؟?«»()\[\]{}«»"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripDiacritics(w: string): string {
  return w.replace(ARABIC_DIACRITICS, '').replace(/[\u200d\u200e\u200f]/g, '');
}

/**
 * Curated high-frequency Persian poetic lexicon for exact syllable patterns
 * when orthography alone is ambiguous (short vowels omitted in Persian script).
 * Values are strings of 'U' (short) and '-' (long) or comma-separated variants.
 */
const POETIC_LEXICON: Record<string, string[]> = {
  // Particles, pronouns, prepositions, copulas
  'من': ['-', 'U'],
  'تو': ['-', 'U'],
  'او': ['-', 'U'],
  'ما': ['-', 'U'],
  'شما': ['U-'],
  'ایشان': ['--'],
  'آن': ['-'],
  'این': ['-'],
  'که': ['U', '-'],
  'چه': ['U', '-'],
  'نه': ['U', '-'],
  'به': ['U', '-'],
  'با': ['-', 'U'],
  'از': ['-'],
  'ز': ['U'],
  'در': ['-'],
  'بر': ['-'],
  'تا': ['-', 'U'],
  'یا': ['-', 'U'],
  'و': ['U', '-'],
  'هم': ['-'],
  'هر': ['-'],
  'چون': ['-', '-U'],
  'چو': ['U', '-'],
  'گر': ['-'],
  'اگر': ['U-'],
  'مگر': ['U-'],
  'ولی': ['U-', 'UU'],
  'اما': ['--', '-U'],
  'زیرا': ['--'],
  'کجا': ['U-'],
  'چرا': ['U-'],
  'چند': ['-U', '-'],
  'چندان': ['--'],
  'چنان': ['U-'],
  'چنین': ['U-'],
  'همچو': ['-U'],
  'همچون': ['--'],
  'است': ['-', '-U'],
  'هست': ['-U', '-'],
  'نیست': ['-U', '-'],
  'بود': ['-', '-U'],
  'شد': ['-'],
  'شود': ['U-'],
  'شده': ['U-'],
  'شده‌ام': ['UU-'],
  'شدیم': ['U-'],
  'استم': ['--'],
  'دارم': ['--'],
  'داری': ['--'],
  'دارد': ['--'],
  'زلف': ['-U', '-'],
  'سیاهش': ['U--'],
  'سیاه': ['U-', 'U-U'],
  'گله': ['U-'],
  'مپرس': ['U-'],
  'سر': ['-'],
  'بی': ['-', 'U'],
  'سامان': ['--'],
  'زو': ['-', 'U'],
  'بنی': ['U-'],
  'آدم': ['--'],
  'اعضای': ['---'],
  'یکدیگرند': ['-UU-'],
  'یکدیگر': ['-U-'],
  'آفرینش': ['-U-U', '--UU'],
  'گوهرند': ['-U-'],
  'گوهر': ['--'],
  'بشنو': ['--'],
  'نی': ['-'],
  'شکایت': ['U-U'],
  'می‌کند': ['-U-'],
  'می‌کنم': ['-U-'],
  'می‌رود': ['-U-'],
  'می‌گردد': ['---'],
  'جدایی‌ها': ['U---'],
  'جدایی': ['U--'],
  'حکایت': ['U-U'],
  'ای': ['-'],
  'منور': ['U--'],
  'دیدهٔ': ['-U'],
  'دیده': ['-U'],
  'دیده‌ی': ['-U-'],
  'مردم': ['--'],
  'نور': ['-U', '-'],
  'روی': ['-U', '-'],
  'عالمی': ['-U-'],
  'آشفته': ['--U'],
  'باد': ['-U', '-'],
  'صبا': ['U-'],
  'بوی': ['-U', '-'],
  'ساربان': ['-U-'],
  'مگویید': ['U--'],
  'اسرار': ['--'],
  'عشق': ['-U', '-'],
  'مستی': ['--'],
  'بگذار': ['--'],
  'بمیرد': ['U--'],
  'عین': ['-U', '-'],
  'خودپرستی': ['-U--'],
  'قیامت': ['U-U'],
  'جانا': ['--'],
  'عاشقان': ['-U-'],
  'نمودی': ['U--'],
  'جان': ['-'],
  'فدای': ['U-'],
  'رویت': ['-U'],
  'بنما': ['UU-'],
  'عذار': ['U-'],
  'ما را': ['--'],
  'می‌بارد': ['---'],
  'چشمت': ['--'],
  'گوهری': ['-U-'],
  'هم‌رنگ': ['--'],
  'ناوک': ['--'],
  'بارد': ['--'],
  'مژگان': ['--'],
  'جنگ': ['-U', '-'],
  'نام': ['-'],
  'نیکویت': ['-U-'],
  'حقست': ['U-'],
  'حق': ['-'],
  'رضای': ['U-'],
  'جانمی': ['-U-'],
  'لشکر': ['--'],
  'عشقت': ['--'],
  'دمید': ['U-'],
  'خود': ['-'],
  'شدی': ['U-'],
  'سرهنگ': ['--'],
  'شاهم': ['--'],
  'کنار': ['U-'],
  'خرابات': ['U--'],
  'ساکنم': ['-U-'],
  'دیدم': ['--'],
  'مدعی': ['-U-'],
  'طبل': ['-U', '-'],
  'خالی': ['--'],
  'تراست': ['U-'],
  'پُر': ['-'],
  'پر': ['-'],
  'باشد': ['--'],
  'سکوتش': ['U--'],
  'غالباً': ['-U-'],
  'غالب‌تر': ['---'],
  'خواستم': ['--'],
  'چشم': ['-U', '-'],
  'بشوم': ['UU-'],
  'خواست': ['-U', '-'],
  'غم': ['-'],
  'بخورم': ['UU-'],
  'حسرت': ['--'],
  'کم': ['-'],
  'خدا': ['U-'],
  'بنده': ['-U'],
  'بخشایش': ['---'],
  'وجودش': ['U--'],
  'آسایش': ['---'],
  'زلفت': ['--'],
  'هزار': ['U-'],
  'دل': ['-'],
  'یکی': ['U-'],
  'تار': ['-'],
  'مو': ['-'],
  'ببست': ['U-'],
  'راه': ['-U', '-'],
  'چاره‌گر': ['-U-'],
  'چارسو': ['-U-'],
  'شب': ['-'],
  'تاریک': ['--'],
  'بیم': ['-'],
  'موج': ['-'],
  'گردابی': ['---'],
  'هایل': ['--'],
  'دانند': ['--'],
  'حال': ['-'],
  'سبکباران': ['U---'],
  'ساحل‌ها': ['---'],
  'الا': ['U-'],
  'ایها': ['--'],
  'الساقی': ['---'],
  'ادر': ['U-'],
  'کاسا': ['--'],
  'ناولها': ['-U-'],
  'آسان': ['--'],
  'نمود': ['U-'],
  'اول': ['--'],
  'افتاد': ['--'],
  'مشکل‌ها': ['---'],
  'توانا': ['U--'],
  'دانا': ['--'],
  'دانش': ['--'],
  'پیر': ['-'],
  'برنا': ['--'],
  'بهار': ['U-'],
  'جان‌ها': ['--'],
  'شاخ': ['-'],
  'تر': ['-'],
  'رقص': ['-U', '-'],
  'آ': ['-'],
  'یوسف': ['--'],
  'اندرآمد': ['-U--'],
  'مصر': ['-U', '-'],
  'شکر': ['U-', '--'],
  'سحرخیز': ['U--'],
  'آهسته': ['--U'],
  'ران': ['-'],
  'کارام': ['--'],
  'جانم': ['--'],
  'وآن': ['-'],
  'داشتم': ['--'],
  'دلستانم': ['-U--'],
  'فکرت': ['--'],
  'آموخت': ['--'],
  'چراغ': ['U-'],
  'برافروخت': ['U--'],
  'دوش': ['-'],
  'خورده‌ای': ['-U-'],
  'دلا': ['U-'],
  'راست': ['-U', '-'],
  'بگو': ['U-'],
  'نهان': ['U-'],
  'مکن': ['U-'],
  'خمشان': ['UU-'],
  'بی‌گنه': ['-U-'],
  'آسمان': ['-U-'],
  'وقت': ['-U', '-'],
  'غنیمت': ['U-U'],
  'دان': ['-'],
  'قدر': ['-U', '-'],
  'بتوانی': ['UU--'],
  'حاصل': ['--'],
  'حیات': ['U-'],
  'دم': ['-'],
  'دانی': ['--'],
  'خیز': ['-'],
  'شمر': ['U-'],
  'زندگی': ['-U-'],
  'همه': ['U-'],
  'عمر': ['-U', '-'],
  'بندگی': ['-U-'],
  'قافلهٔ': ['-UU'],
  'عجب': ['U-'],
  'می‌گذرد': ['-UU-'],
  'دریاب': ['--'],
  'دمی': ['U-'],
  'طرب': ['U-'],
  'کاش': ['-'],
  'ای‌کاش': ['--'],
  'تاریخ': ['--'],
  'شاهان': ['--'],
  'عقب': ['U-'],
  'راندیم': ['--'],
  'پیدایش': ['---'],
  'دین‌های': ['---'],
  'اجباری': ['---'],
  'پیش': ['-'],
  'پس': ['-'],
  'رفتیم': ['--'],
  'ریل‌های': ['---'],
  'فقر': ['-U', '-'],
  'بدبختی': ['---'],
  'جای': ['-U', '-'],
  'آفتاب': ['-U-'],
  'امروز': ['--'],
  'فردا': ['--'],
  'دیگر': ['--'],
  'کدام': ['U-'],
  'سلام': ['U-'],
  'بهارم': ['U--'],
  'نگارم': ['U--'],
  'سرو': ['-U', '-'],
  'روان': ['U-'],
  'گل': ['-'],
  'بلبل': ['--'],
  'باغ': ['-'],
  'چمن': ['U-'],
  'خیال': ['U-'],
  'وصال': ['U-'],
  'هجران': ['--'],
  'مهر': ['-U', '-'],
  'ماه': ['-'],
  'خورشید': ['--'],
  'ستاره': ['U-U'],
  'دریا': ['--'],
  'صحرا': ['--'],
  'کوه': ['-'],
  'آه': ['-'],
};

const SILENT_WAW_PREFIXES = ['خوا', 'خوی', 'خو'];
const LONG_VOWELS = new Set(['ا', 'آ', 'و', 'ی']);
const CONSONANT_ONLY = /^[بپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]$/;

function hasFinalLongVowel(clean: string): boolean {
  if (!clean) return false;
  const last = clean[clean.length - 1];
  return last === 'ا' || last === 'و' || last === 'ی' || last === 'آ' || last === 'ه';
}

function hasYShortCandidate(clean: string): boolean {
  return /[او]ی/.test(clean) || /ی[اآو]/.test(clean) || /یی/.test(clean) || clean.includes('یا');
}

function canHaveGlottal(clean: string): boolean {
  return clean.startsWith('ا') || clean.startsWith('آ');
}

function canHaveIzafe(clean: string): boolean {
  // Almost any noun/adj can take izafe -e / -ye
  return clean.length >= 2 && !['که', 'چه', 'به', 'از', 'در', 'با', 'تا', 'و', 'یا', 'را'].includes(clean);
}

/**
 * Heuristic Persian syllabifier when a word (or sub-part) is not fully covered by lexicon.
 * Splits Persian orthography into plausible syllable counts & weights.
 */
function heuristicWeights(rawWord: string): string[] {
  const hasShadda = rawWord.includes(SHADDA);
  const w = stripDiacritics(rawWord).replace(/\u200c/g, '');
  if (!w) return [];

  // Normalize silent waw in خواب/خواست/خویش/خود/خورد
  let norm = w;
  for (const pref of SILENT_WAW_PREFIXES) {
    if (norm.startsWith(pref) && norm.length > 2) {
      if (norm.startsWith('خوا')) norm = 'خا' + norm.slice(3);
      else if (norm.startsWith('خوی')) norm = 'خی' + norm.slice(3);
      else if (norm.startsWith('خور') || norm.startsWith('خود') || norm.startsWith('خوش')) {
        norm = 'خ' + norm.slice(2);
      }
      break;
    }
  }

  // Handle common prefixes like می / نمی‌ / همی
  if (rawWord.startsWith('می' + ZWNJ) || (norm.startsWith('می') && norm.length > 4)) {
    const rest = heuristicWeights(rawWord.replace(/^می\u200c?/, ''));
    if (rest.length > 0) {
      return rest.map((r) => '-' + r);
    }
  }
  if (rawWord.startsWith('نمی' + ZWNJ) || (norm.startsWith('نمی') && norm.length > 5)) {
    const rest = heuristicWeights(rawWord.replace(/^نمی\u200c?/, ''));
    if (rest.length > 0) {
      return rest.map((r) => 'U-' + r);
    }
  }

  const len = norm.length;
  if (len === 1) {
    return ['U', '-'];
  }

  // Build syllable patterns via consonant/vowel segmentation
  const chars = Array.from(norm);
  const results = new Set<string>();

  // Helper recursive parser over characters
  // At start of syllable: onset consonant (or glottal ا/آ).
  // After onset: either short vowel (0 chars if internal, or ه at end) or long vowel (ا/و/ی).
  // Then coda: 0 consonants (open), 1 consonant (closed long -), or 2 consonants / long+consonant (overlong -U).
  function walk(idx: number, acc: string, depth: number) {
    if (depth > 8 || results.size > 6) return;
    if (idx >= chars.length) {
      if (acc) results.add(acc);
      return;
    }

    const c0 = chars[idx];
    const c1 = chars[idx + 1];
    const c2 = chars[idx + 2];

    // Special case: word-initial آ -> long '-' (if followed by C) or '-U' (if followed by CC at end)
    if (idx === 0 && c0 === 'آ') {
      if (idx + 1 === chars.length) {
        results.add('-');
        return;
      }
      if (c1 && !LONG_VOWELS.has(c1)) {
        if (idx + 2 === chars.length) {
          results.add('-'); // آن, آب, آر
          return;
        }
        // e.g., آمد، آسمان، آرام
        walk(idx + 1, acc + '-', depth + 1);
      }
      return;
    }

    // Normal syllable must consume at least 1 char (onset)
    const remaining = chars.length - idx;

    // 1. Remaining 1 char: e.g., trailing consonant attached? Usually handled by previous coda,
    // except standalone short vowel or trailing هـ
    if (remaining === 1) {
      if (c0 === 'ه' || c0 === 'ا' || c0 === 'و' || c0 === 'ی') {
        results.add(acc + 'U');
        results.add(acc + '-');
      } else {
        // lone consonant at end -> makes previous syllable overlong (-U) or is short
        if (acc.endsWith('-')) results.add(acc + 'U');
        else results.add(acc + '-');
      }
      return;
    }

    // 2. Next char c1 is a long vowel (ا, و, ی)
    if (c1 && (c1 === 'ا' || c1 === 'و' || c1 === 'ی')) {
      // Open CVV -> '-' (or 'U' if final short-read)
      if (idx + 2 === chars.length) {
        results.add(acc + '-');
        if (c1 === 'و' || c1 === 'ی') results.add(acc + 'U');
        return;
      }
      // Check if c2 is followed by vowel -> c2 starts next syllable
      const c3 = chars[idx + 3];
      if (c2 && c3 && LONG_VOWELS.has(c3)) {
        walk(idx + 2, acc + '-', depth + 1);
      } else if (c2 && !LONG_VOWELS.has(c2)) {
        // Long vowel + consonant coda: if at end of word, overlong (-U) unless 'ن' which is always overlong except sometimes short
        if (idx + 3 === chars.length) {
          results.add(acc + '-U');
          if (c2 === 'ن') results.add(acc + '-'); // نون ساکن خفیف در مواردی مثل جان/آن
        } else {
          // Mid-word: either CVV + C starts next (walk idx+2, '-') or overlong CVVC (walk idx+3, '-U')
          walk(idx + 2, acc + '-', depth + 1);
          if (c3 && !LONG_VOWELS.has(c3)) {
            walk(idx + 3, acc + '-U', depth + 1);
          }
        }
      } else {
        walk(idx + 2, acc + '-', depth + 1);
      }
      return;
    }

    // 3. c1 is not a long vowel
    // Could be short CV (if c1 starts next syllable) or closed CVC (-)
    if (remaining === 2) {
      if (c1 === 'ه') {
        // های بیان حرکت (مثل نه، که، شده، گله) -> U or -
        results.add(acc + 'U');
        results.add(acc + '-');
      } else {
        // Two consonants (e.g. دل، سر، من، بر) -> '-'
        results.add(acc + '-');
        // Or CV+C? If short word like 'در', '-'
      }
      return;
    }

    // remaining >= 3, and c1 is consonant (or ه)
    // Option A: open short CV (c0 + short vowel), so next syllable starts at c1
    if (c1 !== 'ه' || c2 === 'ا' || c2 === 'و' || c2 === 'ی') {
      walk(idx + 1, acc + 'U', depth + 1);
    }

    // Option B: closed CVC (c0 + short vowel + c1) -> '-', next starts at c2
    if (c2 && !LONG_VOWELS.has(c2)) {
      if (remaining === 3) {
        // CVCC at end (مثل دست، مست، چرخ، زلف) -> '-U' or '-'
        results.add(acc + '-U');
        results.add(acc + '-');
      } else {
        walk(idx + 2, acc + '-', depth + 1);
      }
    } else if (c2 && LONG_VOWELS.has(c2)) {
      // c1 could close syllable if c2 starts with glottal? Usually c1 starts next syllable
      if (hasShadda) {
        walk(idx + 1, acc + '-', depth + 1);
      }
    }
  }

  walk(0, '', 0);

  // Filter unrealistic long sequences (a Persian word of N chars rarely has > N syllables or < ceil(N/4))
  const minSyl = Math.max(1, Math.floor(len / 4));
  const maxSyl = Math.max(2, len);
  const filtered = Array.from(results).filter((p) => p.length >= minSyl && p.length <= maxSyl);
  return filtered.length > 0 ? filtered.slice(0, 6) : ['-'.repeat(Math.max(1, Math.round(len / 2.4)))];
}

function buildPhoneticChunks(cleanWord: string, weights: ('U' | '-')[]): string[] {
  if (weights.length <= 1) return [cleanWord];
  // Distribute word characters proportionally across syllables for clean visual alignment
  const chars = Array.from(cleanWord);
  const totalUnits = weights.reduce((acc, w) => acc + (w === '-' ? 2 : 1), 0);
  const chunks: string[] = [];
  let cursor = 0;

  weights.forEach((w, idx) => {
    if (idx === weights.length - 1) {
      chunks.push(chars.slice(cursor).join('') || '·');
      return;
    }
    const share = Math.max(1, Math.round(((w === '-' ? 2 : 1) / totalUnits) * chars.length));
    const end = Math.min(chars.length - (weights.length - 1 - idx), cursor + share);
    chunks.push(chars.slice(cursor, Math.max(cursor + 1, end)).join(''));
    cursor = Math.max(cursor + 1, end);
  });

  return chunks;
}

function patternStringToVariant(
  clean: string,
  pat: string,
  cost: number,
  tag?: string
): WordSyllableVariant {
  const weights = Array.from(pat).filter((c): c is 'U' | '-' => c === 'U' || c === '-');
  return {
    weights,
    phonetics: buildPhoneticChunks(clean, weights),
    cost,
    tag,
  };
}

/**
 * Analyze a single hemistich into word tokens with candidate pronunciations
 * and apply any explicit user overrides (`pronMap`, keyed by word index).
 */
export function tokenizeHemistich(
  text: string,
  partIndex: 0 | 1,
  pronSpec: Record<string, PronType> = {}
): AnalyzedWord[] {
  const norm = normalizePersian(text);
  if (!norm) return [];

  // Split words by whitespace while keeping ZWNJ-joined compounds intact
  const rawTokens = norm.split(' ').filter(Boolean);

  // Merge common isolated 'و' (waw-e atf) or keep as separate selectable word
  return rawTokens.map((raw, wordIndex) => {
    const clean = stripDiacritics(raw);
    const key = `${partIndex}.${wordIndex}`;
    const activeType: PronType = pronSpec[key] || '';

    // Determine available pronunciation toggles
    const availableTypes: Exclude<PronType, ''>[] = [];
    if (canHaveIzafe(clean)) availableTypes.push('izafe');
    if (hasFinalLongVowel(clean)) availableTypes.push('short');
    if (hasYShortCandidate(clean)) availableTypes.push('yshort');
    if (!hasFinalLongVowel(clean) && clean.length >= 2) availableTypes.push('ishba');
    if (canHaveGlottal(clean)) availableTypes.push('glottal');

    // Handle ZWNJ compounds (e.g. نمی‌دانم, دست‌کم, خانه‌اش)
    let basePatterns: string[] = [];
    if (POETIC_LEXICON[clean]) {
      basePatterns = [...POETIC_LEXICON[clean]];
    } else if (POETIC_LEXICON[clean.replace(/\u200c/g, '')]) {
      basePatterns = [...POETIC_LEXICON[clean.replace(/\u200c/g, '')]];
    } else if (clean.includes(ZWNJ)) {
      const subParts = clean.split(ZWNJ).filter(Boolean);
      const subVariants = subParts.map((sp) => POETIC_LEXICON[sp] || heuristicWeights(sp));
      let combined = [''];
      for (const sv of subVariants) {
        const next: string[] = [];
        for (const prefix of combined) {
          for (const item of sv.slice(0, 2)) {
            next.push(prefix + item);
          }
        }
        combined = next.slice(0, 6);
      }
      basePatterns = combined;
    } else {
      basePatterns = heuristicWeights(raw);
    }

    // Apply explicit user pronunciation override if selected
    if (activeType) {
      const primary = basePatterns[0] || '-';
      let forced = primary;
      if (activeType === 'izafe') {
        if (clean.endsWith('ه') || clean.endsWith('ا') || clean.endsWith('و') || clean.endsWith('ی')) {
          forced = primary + 'U';
        } else {
          // consonant + -e: last syllable splits or appends short U
          forced = primary.endsWith('-U') ? primary.slice(0, -1) + 'U' : primary + 'U';
        }
      } else if (activeType === 'short') {
        forced = primary.endsWith('-') ? primary.slice(0, -1) + 'U' : primary;
      } else if (activeType === 'yshort') {
        forced = primary.replace(/-/, 'U');
      } else if (activeType === 'ishba') {
        forced = primary.endsWith('U') ? primary.slice(0, -1) + '-' : primary + '-';
      } else if (activeType === 'glottal') {
        forced = primary.startsWith('U') ? '-' + primary.slice(1) : primary;
      }
      return {
        raw,
        clean,
        wordIndex,
        availableTypes,
        activeType,
        variants: [patternStringToVariant(clean, forced, 0, activeType)],
      };
    }

    // Otherwise generate natural + subtle alternate variants (including implicit izafe!)
    const variantList: WordSyllableVariant[] = [];
    const seen = new Set<string>();

    const pushPat = (pat: string, cost: number, tag?: string) => {
      if (!pat || seen.has(pat)) return;
      seen.add(pat);
      variantList.push(patternStringToVariant(clean, pat, cost, tag));
    };

    basePatterns.forEach((pat, idx) => {
      pushPat(pat, idx * 0.2);

      // Implicit izafe variant (extremely common in unvocalized Persian poetry!)
      if (canHaveIzafe(clean) && idx === 0) {
        if (clean.endsWith('ه') || clean.endsWith('ا') || clean.endsWith('و') || clean.endsWith('ی')) {
          pushPat(pat + 'U', 0.25, 'izafe');
        } else {
          pushPat(pat + 'U', 0.35, 'izafe');
        }
      }

      // Final short-read license on words ending in vowel (و، ا، ی، ه)
      if (hasFinalLongVowel(clean) && pat.endsWith('-') && pat.length >= 1) {
        pushPat(pat.slice(0, -1) + 'U', 0.55, 'short_end');
      }
    });

    // Special liaison: if word ends in -U (overlong) and next word might start with vowel, allow '-'
    if (basePatterns[0]?.endsWith('-U') && !seen.has(basePatterns[0].slice(0, -1))) {
      pushPat(basePatterns[0].slice(0, -1), 0.4, 'liaison');
    }

    return {
      raw,
      clean,
      wordIndex,
      availableTypes,
      activeType,
      variants: variantList.slice(0, 8),
    };
  });
}
