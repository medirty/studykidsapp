// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SpeakButton from '../components/ui/SpeakButton.svelte';
import { pickVoice, recognitionSupported, speak, stopSpeaking } from './speech';

const voice = (lang: string) => ({ lang, name: lang }) as SpeechSynthesisVoice;
const spoken: SpeechSynthesisUtterance[] = [];

function mockSynth(voices: SpeechSynthesisVoice[]) {
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      lang = '';
      voice: unknown = null;
      onboundary: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public text: string) {}
    },
  );
  const synth = {
    speaking: false,
    getVoices: () => voices,
    cancel: vi.fn(() => (synth.speaking = false)),
    speak: (u: SpeechSynthesisUtterance) => {
      spoken.push(u);
      synth.speaking = true;
    },
  };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synth });
  return synth;
}

beforeEach(() => {
  spoken.length = 0;
  vi.spyOn(globalThis, 'fetch');
});
afterEach(() => {
  stopSpeaking(); // antrian modul tidak bocor antar tes
  expect(fetch).not.toHaveBeenCalled(); // tanpa request jaringan (FR-8)
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window, 'speechSynthesis');
});

describe('pickVoice', () => {
  it('id → id-ID; en → en-US dulu, lalu en-GB', () => {
    const all = [voice('en-GB'), voice('id-ID'), voice('en-US')];
    expect(pickVoice(all, 'id')?.lang).toBe('id-ID');
    expect(pickVoice(all, 'en')?.lang).toBe('en-US');
    expect(pickVoice([voice('en_GB')], 'en')?.lang).toBe('en_GB');
    expect(pickVoice([voice('fr-FR')], 'id')).toBeUndefined();
  });
});

describe('speak', () => {
  it('memakai suara yang cocok', () => {
    mockSynth([voice('id-ID')]);
    expect(speak('halo', 'id')).toBe('ok');
    expect(spoken[0]?.lang).toBe('id-ID');
  });
  it('suara bahasa tak ada → fallback, tetap bicara dengan suara default', () => {
    mockSynth([voice('en-US')]);
    expect(speak('halo', 'id')).toBe('fallback');
    expect(spoken[0]?.lang).toBe('id-ID');
  });
  it('daftar suara belum dimuat → ok', () => {
    mockSynth([]);
    expect(speak('halo', 'id')).toBe('ok');
  });
  it('API tidak ada → unsupported tanpa error', () => {
    expect(speak('halo', 'id')).toBe('unsupported');
    expect(recognitionSupported()).toBe(false);
  });
});

describe('speak onword (sorot kata)', () => {
  const run = (text: string, ev: object) => {
    spoken.length = 0;
    const calls: [number, number][] = [];
    mockSynth([voice('id-ID')]);
    speak(text, 'id', (a, b) => calls.push([a, b]));
    const u = spoken[0] as unknown as { onboundary: (e: object) => void; onend: () => void };
    u.onboundary(ev);
    return { calls, u };
  };
  it('boundary word → rentang; charLength dipakai bila ada', () => {
    expect(run('ada tiga apel', { name: 'word', charIndex: 4, charLength: 4 }).calls).toEqual([
      [4, 8],
    ]);
  });
  it('tanpa charLength → sampai spasi berikutnya (atau akhir teks)', () => {
    expect(run('ada tiga apel', { name: 'word', charIndex: 4 }).calls).toEqual([[4, 8]]);
    expect(run('ada tiga apel', { name: 'word', charIndex: 9 }).calls).toEqual([[9, 13]]);
  });
  it('boundary selain word diabaikan; onend menghapus sorot', () => {
    const { calls, u } = run('ada', { name: 'sentence', charIndex: 0 });
    expect(calls).toEqual([]);
    u.onend();
    expect(calls).toEqual([[-1, -1]]);
  });
  it('tanpa onword tidak memasang handler', () => {
    mockSynth([]);
    speak('halo', 'id');
    expect((spoken[0] as unknown as { onboundary: unknown }).onboundary).toBeNull();
  });
});

describe('antrian & prioritas (CR-018)', () => {
  const texts = () => spoken.map((u) => u.text);
  // Perangkat selesai membaca utterance terakhir.
  const finish = (synth: ReturnType<typeof mockSynth>) => {
    synth.speaking = false;
    (spoken.at(-1) as unknown as { onend: () => void }).onend();
  };

  it('nama benda tidak memotong instruksi atau hasil, dan dibuang (tidak basi)', () => {
    const synth = mockSynth([]);
    speak('Ketuk apel.', 'id');
    speak('apel', 'id', undefined, 'name');
    speak('Tiga apel.', 'id', undefined, 'result');
    speak('jeruk', 'id', undefined, 'name');
    expect(texts()).toEqual(['Ketuk apel.']);
    finish(synth); // hasil yang menunggu dibaca sesudah instruksi
    expect(texts()).toEqual(['Ketuk apel.', 'Tiga apel.']);
    speak('jeruk', 'id', undefined, 'name');
    expect(texts()).toHaveLength(2);
  });

  it('ketukan beruntun tidak memotong kalimat hasil; kalimat terbaru menyusul', () => {
    const synth = mockSynth([]);
    speak('Satu.', 'id', undefined, 'result');
    speak('Dua.', 'id', undefined, 'result');
    speak('Tiga.', 'id', undefined, 'result');
    expect(texts()).toEqual(['Satu.']);
    expect(synth.cancel).toHaveBeenCalledTimes(1); // hanya saat mulai, tidak memotong
    finish(synth);
    finish(synth);
    expect(texts()).toEqual(['Satu.', 'Tiga.']);
  });

  it('prioritas lebih tinggi menggantikan yang lebih rendah', () => {
    const synth = mockSynth([]);
    speak('apel', 'id', undefined, 'name');
    speak('jeruk', 'id', undefined, 'name'); // nama memotong nama: tanggap
    speak('Dua apel.', 'id', undefined, 'result');
    speak('Ketuk apel.', 'id');
    expect(texts()).toEqual(['apel', 'jeruk', 'Dua apel.', 'Ketuk apel.']);
    expect(synth.cancel).toHaveBeenCalledTimes(4);
  });

  it('end milik utterance yang sudah dipotong tidak memutar antrian', () => {
    const synth = mockSynth([]);
    speak('Satu.', 'id', undefined, 'result');
    const cut = spoken[0] as unknown as { onend: () => void };
    speak('Ketuk.', 'id');
    speak('Dua.', 'id', undefined, 'result');
    cut.onend(); // Chrome mengirim end/error untuk yang dibatalkan
    expect(texts()).toEqual(['Satu.', 'Ketuk.']);
    finish(synth);
    expect(texts()).toEqual(['Satu.', 'Ketuk.', 'Dua.']);
  });

  it('perangkat tak mengirim end: kanal tidak terkunci (speaking = false)', () => {
    const synth = mockSynth([]);
    speak('Ketuk apel.', 'id');
    synth.speaking = false;
    speak('apel', 'id', undefined, 'name');
    expect(texts()).toEqual(['Ketuk apel.', 'apel']);
  });

  it('stopSpeaking mengosongkan antrian', () => {
    const synth = mockSynth([]);
    speak('Ketuk.', 'id');
    speak('Satu.', 'id', undefined, 'result');
    stopSpeaking();
    speak('Dua.', 'id', undefined, 'result');
    finish(synth);
    expect(texts()).toEqual(['Ketuk.', 'Dua.']);
  });
});

describe('SpeakButton', () => {
  it('tersembunyi bila API tidak ada', () => {
    render(SpeakButton, { text: 'halo' });
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('klik membacakan; fallback menampilkan pesan ramah', async () => {
    mockSynth([voice('en-US')]);
    render(SpeakButton, { text: 'halo' });
    await fireEvent.click(screen.getByRole('button', { name: 'Dengarkan' }));
    expect(spoken).toHaveLength(1);
    expect(screen.getByRole('status').textContent).toContain('Kiko');
  });
  it('suara dari tombol ini dihentikan saat tombol hilang dari layar', async () => {
    mockSynth([voice('en-US')]);
    const { unmount } = render(SpeakButton, { text: 'halo' });
    await fireEvent.click(screen.getByRole('button', { name: 'Dengarkan' }));
    unmount();
    expect(window.speechSynthesis.cancel).toHaveBeenCalledTimes(2); // klik + unmount
  });
  it('tombol yang hilang tidak memotong suara lain (mis. kalimat hasil terakhir)', async () => {
    mockSynth([voice('en-US')]);
    const { unmount } = render(SpeakButton, { text: 'halo' });
    await fireEvent.click(screen.getByRole('button', { name: 'Dengarkan' }));
    speak('Lima apel.', 'id'); // auto-baca lain mengambil alih
    const before = vi.mocked(window.speechSynthesis.cancel).mock.calls.length;
    unmount();
    expect(window.speechSynthesis.cancel).toHaveBeenCalledTimes(before);
  });
});
