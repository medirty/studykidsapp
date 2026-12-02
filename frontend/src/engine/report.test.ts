import { describe, expect, it } from 'vitest';
import type { SkillMastery } from '../services/types';
import { buildReport } from './report';

const NOW = new Date('2026-12-02T00:00:00Z');
const row = (skillId: string, mastery: number, attempts: number): SkillMastery => ({
  profileId: 'p',
  skillId,
  mastery,
  attempts,
  stars: 1,
  lastPracticedAt: NOW.toISOString(),
});

describe('buildReport', () => {
  it('kurang dari 10 soal: tanpa kesimpulan, progres = soal terbanyak di satu skill', () => {
    const r = buildReport([row('a', 90, 4), row('b', 10, 6)], NOW);
    expect(r).toEqual({ enough: false, progress: 6, strengths: [], practice: [] });
  });

  it('skill < 10 soal tidak masuk daftar', () => {
    const r = buildReport([row('a', 90, 10), row('b', 10, 9)], NOW);
    expect(r.strengths.map((s) => s.skillId)).toEqual(['a']);
    expect(r.practice).toEqual([]);
  });

  it('3 tertinggi menurun, 3 terendah menaik, tanpa tumpang tindih', () => {
    const rows = [90, 80, 70, 60, 50, 40, 30].map((m, i) => row(`s${i}`, m, 10));
    const r = buildReport(rows, NOW);
    expect(r.strengths.map((s) => s.mastery)).toEqual([90, 80, 70]);
    expect(r.practice.map((s) => s.mastery)).toEqual([30, 40, 50]);
  });

  it('skill sedikit: dibagi dua, tanpa tumpang tindih', () => {
    const r = buildReport([row('a', 90, 10), row('b', 50, 10), row('c', 20, 12)], NOW);
    expect(r.strengths.map((s) => s.skillId)).toEqual(['a', 'b']);
    expect(r.practice.map((s) => s.skillId)).toEqual(['c']);
  });

  it('memakai mastery efektif (decay): lama tak dilatih turun', () => {
    const old = { ...row('a', 80, 10), lastPracticedAt: '2026-09-01T00:00:00Z' };
    expect(buildReport([old], NOW).strengths[0]!.mastery).toBeLessThan(80);
  });
});
