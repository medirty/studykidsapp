// Pure rules of Balon Angka (PRD FR-6): round length, score, display helpers.
export const DURATION_S = 90;
export const POINTS = 10;

export const scoreOf = (correct: number): number => correct * POINTS;

export function formatTime(seconds: number): string {
  const s = Math.max(0, seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export const balloonTone = (index: number): 'b1' | 'b2' | 'b3' =>
  (['b1', 'b2', 'b3'] as const)[index % 3]!;
