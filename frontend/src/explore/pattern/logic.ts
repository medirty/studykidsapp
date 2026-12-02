// Pure logic of the "pattern" tool (ADR D-017 b): continue the batik pattern, no UI, no services.
import { MOTIFS, sequenceOf } from '../../engine/generators/art/pattern';
import type { LocalizedText, Rng } from '../../engine/types';

export type StepKind = 'unit' | 'next';
export interface DemoStep {
  kind: StepKind;
  filled: number | null; // motif in the empty slot, null = still empty
}

/** Same shape as `art.pattern`'s core: `period` = "0,1,2" motif indexes, `shown` = visible motifs. */
export function pickPattern(rng: Rng, maxPeriod: number): { period: string; shown: number } {
  const len = rng.int(2, maxPeriod);
  const period = rng.shuffle(MOTIFS.map((_, i) => i)).slice(0, len);
  return { period: period.join(','), shown: 2 * len + rng.int(0, len) };
}

export const answerOf = (period: string, shown: number): number =>
  sequenceOf(period, shown + 1)[shown]!;

export function slotState(period: string, shown: number, placed: number | null) {
  if (placed === null) return 'empty';
  return placed === answerOf(period, shown) ? 'right' : 'wrong';
}

export const sentenceOf = (motif: number): LocalizedText => ({
  id: `${MOTIFS[motif]!.glyph} ${MOTIFS[motif]!.id}`,
  en: `${MOTIFS[motif]!.glyph} ${MOTIFS[motif]!.en}`,
});

export const demoSteps = (period: string, shown: number): DemoStep[] => [
  { kind: 'unit', filled: null },
  { kind: 'next', filled: answerOf(period, shown) },
];
