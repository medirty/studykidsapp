// Child report (FR-9): pure. Only skills with ≥ 10 answers count; decay applies at read time.
import type { SkillMastery } from '../services/types';
import { effectiveMastery, hasEnoughData } from './mastery';

export interface ReportSkill {
  skillId: string;
  mastery: number; // 0–100, with decay
}
export interface Report {
  enough: boolean;
  progress: number; // most answers on one skill, for "x / 10" while not enough
  strengths: ReportSkill[];
  practice: ReportSkill[];
}

const TOP = 3;

export function buildReport(rows: readonly SkillMastery[], now: Date): Report {
  const progress = Math.max(0, ...rows.map((r) => r.attempts));
  const ranked = rows
    .filter((r) => hasEnoughData(r.attempts))
    .map((r) => ({
      skillId: r.skillId,
      mastery: effectiveMastery(r.mastery, r.lastPracticedAt, now),
    }))
    .sort((a, b) => b.mastery - a.mastery || a.skillId.localeCompare(b.skillId));
  // Few skills: split in half so a child always gets one "practise" idea (no overlap).
  const strengths = ranked.slice(0, Math.min(TOP, Math.ceil(ranked.length / 2)));
  const practice = ranked.slice(strengths.length).slice(-TOP).reverse();
  return { enough: ranked.length > 0, progress, strengths, practice };
}
