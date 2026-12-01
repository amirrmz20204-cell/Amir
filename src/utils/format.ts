import { PronType } from '../engine/syllabifier';

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toFaNum(input: number | string): string {
  const s = typeof input === 'number' ? input.toLocaleString('en-US') : String(input);
  return s.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function encodePronSpec(pronSpec: Record<string, PronType>): string {
  const entries = Object.entries(pronSpec).filter(([, v]) => Boolean(v));
  if (entries.length === 0) return '';
  return entries.map(([k, v]) => `${k}:${v}`).join(';');
}

export function decodePronSpec(raw: string | null): Record<string, PronType> {
  const res: Record<string, PronType> = {};
  if (!raw) return res;
  const allowed = new Set<PronType>(['izafe', 'short', 'yshort', 'ishba', 'glottal']);
  raw.split(';').forEach((pair) => {
    const [k, v] = pair.split(':');
    if (k && v && allowed.has(v as PronType)) {
      res[k] = v as PronType;
    }
  });
  return res;
}

export function encodeCoupletShareParam(part1: string, part2: string): string {
  try {
    const payload = JSON.stringify([part1, part2]);
    return btoa(unescape(encodeURIComponent(payload)));
  } catch {
    return '';
  }
}

export function decodeCoupletShareParam(raw: string | null): { part1: string; part2: string } | null {
  if (!raw) return null;
  try {
    const decoded = decodeURIComponent(escape(atob(raw)));
    const parsed = JSON.parse(decoded);
    if (Array.isArray(parsed) && typeof parsed[0] === 'string') {
      return { part1: parsed[0], part2: typeof parsed[1] === 'string' ? parsed[1] : '' };
    }
  } catch {
    return null;
  }
  return null;
}

export async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  } catch {
    return false;
  }
}
