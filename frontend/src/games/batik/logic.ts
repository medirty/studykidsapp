// Pure rules of Pola Batik (PRD FR-6): a round is a fixed number of patterns; score is shared with Balon Angka.
import { sequenceOf } from '../../engine/generators/art/pattern';

export const ROUNDS = 8;

export const motifsOf = (core: Record<string, string | number | boolean>): number[] =>
  sequenceOf(String(core.period), Number(core.shown));
