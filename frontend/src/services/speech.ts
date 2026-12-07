import type { Locale } from '../i18n';

export type SpeakResult = 'ok' | 'fallback' | 'unsupported';

export const speechSupported = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window;

export const recognitionSupported = (): boolean =>
  typeof window !== 'undefined' &&
  ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

const LANG_PREFIX: Record<Locale, string> = { id: 'id', en: 'en' };

// en: utamakan en-US lalu en-GB (PRD FR-8). Mengembalikan undefined jika tak ada yang cocok.
export function pickVoice(
  voices: SpeechSynthesisVoice[],
  locale: Locale,
): SpeechSynthesisVoice | undefined {
  const prefix = LANG_PREFIX[locale];
  const norm = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-');
  const matches = voices.filter((v) => norm(v).split('-')[0] === prefix);
  return (
    matches.find((v) => norm(v) === 'en-us') ??
    matches.find((v) => norm(v) === 'en-gb') ??
    matches[0]
  );
}

/** Satu kanal suara, prioritas instruksi > hasil > nama benda (PRD FR-8, CR-018). */
export type SpeechKind = 'instruction' | 'result' | 'name';
const RANK: Record<SpeechKind, number> = { instruction: 3, result: 2, name: 1 };

interface Item {
  kind: SpeechKind;
  utterance: SpeechSynthesisUtterance;
}
let current: Item | null = null;
let waiting: Item | null = null; // hanya kalimat hasil yang menunggu; terbaru menang

export function stopSpeaking(): void {
  current = waiting = null;
  if (speechSupported()) window.speechSynthesis.cancel();
}

/** Item yang sedang dibaca (untuk cek "suara ini milikku?"), atau null. */
export const currentSpeech = (): object | null => current;

/** Kata yang sedang dibaca: [mulai, akhir) dalam teks; (-1, -1) = tidak ada. */
export type OnWord = (start: number, end: number) => void;

// Hanya untuk sorot kata: tanpa event boundary di perangkat, onword tak pernah dipanggil.
function trackWords(u: SpeechSynthesisUtterance, text: string, onword: OnWord): void {
  u.onboundary = (e) => {
    if (e.name !== 'word') return;
    const next = text.indexOf(' ', e.charIndex);
    onword(e.charIndex, e.charLength ? e.charIndex + e.charLength : next < 0 ? text.length : next);
  };
}

function play(item: Item): void {
  current = item;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(item.utterance);
}

// Browser mengirim end/error juga untuk utterance yang dibatalkan: abaikan bila bukan item aktif.
function finished(item: Item): void {
  if (current !== item) return;
  current = null;
  const next = waiting;
  waiting = null;
  if (next) play(next);
}

function enqueue(item: Item): void {
  // Cek `speaking` juga: perangkat yang tak mengirim end tidak boleh mengunci kanal.
  const busy = current && window.speechSynthesis.speaking ? RANK[current.kind] : 0;
  const rank = RANK[item.kind];
  if (rank > busy || (rank === busy && item.kind !== 'result')) play(item);
  else if (item.kind === 'result') waiting = item; // tidak memotong; dibaca sesudahnya
  // nama benda saat instruksi/hasil dibaca: dibuang (tidak memotong, tidak basi)
}

export function speak(
  text: string,
  locale: Locale,
  onword?: OnWord,
  kind: SpeechKind = 'instruction',
): SpeakResult {
  if (!speechSupported()) return 'unsupported';
  const voices = window.speechSynthesis.getVoices();
  const voice = pickVoice(voices, locale);
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice?.lang ?? (locale === 'id' ? 'id-ID' : 'en-US');
  if (voice) utterance.voice = voice;
  if (onword) trackWords(utterance, text, onword);
  const item: Item = { kind, utterance };
  utterance.onend = utterance.onerror = () => {
    onword?.(-1, -1);
    finished(item);
  };
  enqueue(item);
  // Daftar suara kosong = belum dimuat (umum di Chrome), bukan bukti suara tak ada.
  return voices.length > 0 && !voice ? 'fallback' : 'ok';
}
