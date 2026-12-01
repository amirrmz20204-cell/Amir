import { CoupletScansionResult } from './scansion';

/**
 * WebAudio prosody rhythm synthesizer matching prosody.ir's triangle-wave player
 * with adjustable tempo, foot accentuation, and live syllable index callbacks.
 */
export class RhythmPlayer {
  private ctx: AudioContext | null = null;
  private timers: number[] = [];
  private playing = false;

  private static SCALE = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
  private static BASE_UNIT = 0.2;
  private static LEAD = 0.25;

  public isPlaying(): boolean {
    return this.playing;
  }

  public stop(): void {
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers = [];
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // ignore audio context close errors
      }
      this.ctx = null;
    }
    this.playing = false;
  }

  public play(
    pattern: string,
    feet: number[],
    tempoMultiplier = 1,
    onStep?: (syllableIdx: number | null) => void
  ): void {
    this.stop();
    if (!pattern) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;
    this.playing = true;

    const unit = RhythmPlayer.BASE_UNIT / Math.max(0.5, Math.min(2, tempoMultiplier));
    const scale = RhythmPlayer.SCALE;
    const n = pattern.length;

    const notes: { freq: number; gain: number; dur: number; t: number; idx: number }[] = [];
    let t = ctx.currentTime + RhythmPlayer.LEAD;
    let firstDelayMs = RhythmPlayer.LEAD * 1000;

    for (let i = 0; i < n; i++) {
      const units = pattern[i] === '-' ? 2 : 1;
      const isFootHead = i === 0 || (feet[i] !== undefined && feet[i] !== feet[i - 1]);
      const pitchIdx = Math.round((i / Math.max(1, n - 1)) * (scale.length - 1));
      const freq = scale[pitchIdx] || scale[0];
      const dur = unit * units * 0.86;
      const gain = isFootHead ? 0.45 : 0.26;

      notes.push({ freq, gain, dur, t, idx: i });

      const stepMs = (t - ctx.currentTime) * 1000;
      const timerId = window.setTimeout(() => {
        if (this.playing) onStep?.(i);
      }, Math.max(0, stepMs));
      this.timers.push(timerId);

      t += unit * units;
      firstDelayMs = (t - ctx.currentTime) * 1000;
    }

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.freq, note.t);

      g.gain.setValueAtTime(0.001, note.t);
      g.gain.linearRampToValueAtTime(note.gain, note.t + 0.015);
      g.gain.setValueAtTime(note.gain, note.t + Math.max(0.02, note.dur - 0.03));
      g.gain.exponentialRampToValueAtTime(0.001, note.t + note.dur);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(note.t);
      osc.stop(note.t + note.dur + 0.02);
    }

    const endTimer = window.setTimeout(() => {
      this.stop();
      onStep?.(null);
    }, Math.max(200, firstDelayMs + 120));
    this.timers.push(endTimer);
  }
}

/**
 * Generates a crisp 1200x630 shareable PNG card from any scansion result.
 */
export async function generateShareCardBlob(
  result: CoupletScansionResult,
  isDark = false
): Promise<Blob | null> {
  const W = 1200;
  const H = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading timeout
    }
  }

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  if (isDark) {
    grad.addColorStop(0, '#0b1622');
    grad.addColorStop(0.5, '#0f2234');
    grad.addColorStop(1, '#122b3e');
  } else {
    grad.addColorStop(0, '#f0f8fc');
    grad.addColorStop(0.55, '#e0f2fa');
    grad.addColorStop(1, '#cbe9f7');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative border frame
  ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(10, 119, 168, 0.2)';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Header brand
  ctx.fillStyle = isDark ? '#7dd3fc' : '#0a77a8';
  ctx.font = 'bold 26px Vazirmatn, Tahoma, sans-serif';
  ctx.fillText('وبگاه عروض — تحلیل وزن و قافیه شعر فارسی', W / 2, 82);

  // Divider
  ctx.strokeStyle = isDark ? 'rgba(125, 211, 252, 0.2)' : 'rgba(10, 119, 168, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(220, 118);
  ctx.lineTo(W - 220, 118);
  ctx.stroke();

  // Couplet lines
  ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
  ctx.font = 'bold 34px Amiri, Vazirmatn, Tahoma, sans-serif';
  ctx.fillText(result.part1, W / 2, 200);
  if (result.part2) {
    ctx.fillText(result.part2, W / 2, 268);
  }

  // Meter badge card area
  ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.78)';
  ctx.fillRect(140, 328, W - 280, 165);
  ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(10, 119, 168, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(140, 328, W - 280, 165);

  ctx.fillStyle = isDark ? '#38bdf8' : '#0a77a8';
  ctx.font = 'bold 34px Vazirmatn, Tahoma, sans-serif';
  ctx.fillText(result.meter.name, W / 2, 378);

  ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
  ctx.font = '25px Vazirmatn, Tahoma, sans-serif';
  ctx.fillText(`(${result.meter.arkan})`, W / 2, 424);

  const fitText = `احتمال صحت وزن: ${Math.round(result.fitness)}٪${
    result.radifGhafiye ? `  ·  قافیه: ${result.radifGhafiye.ghafiye1} / ${result.radifGhafiye.ghafiye2}` : ''
  }`;
  ctx.fillStyle = isDark ? '#34d399' : '#047857';
  ctx.font = 'bold 22px Vazirmatn, Tahoma, sans-serif';
  ctx.fillText(fitText, W / 2, 468);

  // Footer
  ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
  ctx.font = '19px Vazirmatn, Tahoma, sans-serif';
  ctx.fillText('prosody.ir  ·  تحلیل عروضی و قافیه‌یاب هوشمند شعر فارسی', W / 2, 558);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
