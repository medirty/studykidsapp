// @vitest-environment jsdom
import { render } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { settings } from '../../stores/settings.svelte';
import QuestionPrompt from './QuestionPrompt.svelte';

const spoken: { onboundary: (e: object) => void; onend: () => void }[] = [];

function mockSynth() {
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      lang = '';
      onboundary: unknown = null;
      onend: unknown = null;
      onerror: unknown = null;
      constructor(public text: string) {}
    },
  );
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      getVoices: () => [],
      cancel: vi.fn(),
      speak: (u: never) => spoken.push(u),
    },
  });
}

afterEach(() => {
  spoken.length = 0;
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window, 'speechSynthesis');
  settings.prefs.autoRead = false;
});

describe('QuestionPrompt auto-baca', () => {
  it('autoRead: membacakan dan menyorot kata yang sedang dibaca (<mark>)', async () => {
    mockSynth();
    settings.prefs.autoRead = true;
    const { container, findByText } = render(QuestionPrompt, {
      prompt: { id: 'ada tiga apel', en: 'three apples' },
    });
    expect(spoken).toHaveLength(1);
    spoken[0]!.onboundary({ name: 'word', charIndex: 4, charLength: 4 });
    expect((await findByText('tiga')).tagName).toBe('MARK');
    expect(container.querySelector('h1')!.textContent).toBe('ada tiga apel');
    spoken[0]!.onend();
    await vi.waitFor(() => expect(container.querySelector('mark')).toBeNull());
  });
  it('autoRead mati: tidak membaca sendiri', () => {
    mockSynth();
    render(QuestionPrompt, { prompt: { id: 'halo', en: 'hi' } });
    expect(spoken).toHaveLength(0);
  });
});
