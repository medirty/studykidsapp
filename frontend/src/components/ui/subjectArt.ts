import type { SubjectId } from '../../services/types';

// Ikon mapel = emoji (digambar font perangkat), sama seperti referensi StudyKids. Tanpa aset gambar.
const emoji: Record<SubjectId, string> = {
  math: '🔢',
  english: '🔤',
  science: '🔬',
  gp: '🌏',
  wellbeing: '💛',
  art: '🎨',
  music: '🎵',
  computing: '🤖',
};

export const subjectEmoji = (id: SubjectId): string => emoji[id];
