// Ikon UI = emoji (digambar font perangkat, seperti referensi StudyKids): tanpa aset, tanpa lisensi gambar.
// ️ memaksa bentuk emoji, bukan glif teks. Ikon topik skill ada di JSON konten (`Skill.icon`, emoji langsung).
export const iconEmoji = {
  lock: '\u{1F512}',
  speaker: '\u{1F50A}',
  star: '⭐',
  flame: '\u{1F525}',
  play: '▶️',
  check: '✅',
  cross: '❌',
  'arrow-left': '⬅️',
  'arrow-right': '➡️',
  home: '\u{1F3E0}',
  settings: '⚙️',
} as const;

export type IconName = keyof typeof iconEmoji;
