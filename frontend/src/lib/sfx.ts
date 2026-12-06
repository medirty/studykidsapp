// Sintesis Web Audio sendiri (tanpa berkas audio, ADR D-017 e). Tanpa Web Audio → diam.
let ctx: AudioContext | null | undefined;

function audio(): AudioContext | null {
  if (ctx === undefined) {
    try {
      ctx = typeof AudioContext === 'function' ? new AudioContext() : null;
    } catch {
      ctx = null;
    }
  }
  if (ctx?.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(
  c: AudioContext,
  hz: number,
  at: number,
  dur: number,
  type: OscillatorType,
  peak: number,
) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = hz;
  const t0 = c.currentTime + at;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(peak, t0 + 0.02); // envelope: tanpa bunyi klik
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** Jawaban benar: dua nada sinus naik, ± 120 ms. */
export function chime(): void {
  const c = audio();
  if (!c) return;
  tone(c, 660, 0, 0.12, 'sine', 0.12);
  tone(c, 880, 0.1, 0.14, 'sine', 0.12);
}

/** Jawaban salah: satu nada segitiga turun lembut, ± 200 ms (lebih pelan). */
export function soft(): void {
  const c = audio();
  if (!c) return;
  tone(c, 330, 0, 0.2, 'triangle', 0.07);
}

/** Toy action (D-021 b): a very short soft tick, ± 40 ms. */
export function tick(): void {
  const c = audio();
  if (!c) return;
  tone(c, 520, 0, 0.04, 'sine', 0.08);
}
