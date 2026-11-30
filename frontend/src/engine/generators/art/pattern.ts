// `art.pattern`: "continue the batik pattern" (FR-6 Pola Batik). The prompt carries the motifs as glyphs,
// so the normal session screen can show the question too; the game styles them from `core`.
import type { Generator, Level, LocalizedText, Rng } from '../../types';

export interface PatternParams {
  maxPeriod: number; // 2–4, longest repeating unit (level 1 = 2, level 2 = 3, level 3 = 4, capped here)
}

export const MOTIFS = [
  { glyph: '●', id: 'Lingkaran', en: 'Circle' },
  { glyph: '◆', id: 'Belah ketupat', en: 'Diamond' },
  { glyph: '▲', id: 'Segitiga', en: 'Triangle' },
  { glyph: '■', id: 'Persegi', en: 'Square' },
  { glyph: '★', id: 'Bintang', en: 'Star' },
  { glyph: '♥', id: 'Hati', en: 'Heart' },
] as const;

const PROMPT: LocalizedText = { id: 'Lanjutkan pola batiknya!', en: 'Continue the batik pattern!' };

/** `period` = "0,1,2" (motif indexes), `shown` = how many motifs are visible. */
export const sequenceOf = (period: string, shown: number): number[] => {
  const p = period.split(',').map(Number);
  return Array.from({ length: shown }, (_, i) => p[i % p.length]!);
};

const nextOf = (period: string, shown: number): number => sequenceOf(period, shown + 1)[shown]!;

function periodLength({ maxPeriod }: PatternParams, level: Level): number {
  if (!Number.isInteger(maxPeriod) || maxPeriod < 2 || maxPeriod > 4)
    throw new Error('art.pattern: maxPeriod 2–4');
  return Math.min(level + 1, maxPeriod);
}

const name = (m: (typeof MOTIFS)[number]): LocalizedText => ({
  id: `${m.glyph} ${m.id}`,
  en: `${m.glyph} ${m.en}`,
});

export const pattern: Generator<PatternParams> = {
  type: 'art.pattern',
  formats: ['mcq'],
  generate(rng: Rng, params, level) {
    const len = periodLength(params, level);
    const period = rng.shuffle(MOTIFS.map((_, i) => i)).slice(0, len);
    const shown = 2 * len + rng.int(0, len);
    const key = period.join(',');
    const answer = nextOf(key, shown);
    const rest = rng.shuffle(MOTIFS.map((_, i) => i).filter((i) => i !== answer));
    // Wrong choices prefer motifs of the pattern itself (plausible slips), then any other.
    const wrong = [
      ...rest.filter((i) => period.includes(i)),
      ...rest.filter((i) => !period.includes(i)),
    ];
    const choices = rng
      .shuffle([answer, ...wrong.slice(0, 2)])
      .map((i) => ({ id: String(i), text: name(MOTIFS[i]!) }));
    const glyphs = sequenceOf(key, shown)
      .map((i) => MOTIFS[i]!.glyph)
      .join(' ');
    const prompt = { id: `${PROMPT.id} ${glyphs} ?`, en: `${PROMPT.en} ${glyphs} ?` };
    return {
      format: 'mcq',
      level,
      prompt,
      core: { period: key, shown },
      choices,
      answer: String(answer),
    };
  },
  validate(q, given) {
    return given === String(nextOf(String(q.core.period), Number(q.core.shown)));
  },
};
