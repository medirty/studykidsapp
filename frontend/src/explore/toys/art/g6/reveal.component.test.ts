// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import type { ToyHost } from '../../../../engine/types';
import { fakeHost, words } from '../../host.fixture';
import DesignForAll from './DesignForAll.svelte';
import InfoGraphics from './InfoGraphics.svelte';
import RecycleArt from './RecycleArt.svelte';
import ColourMeaning from './ColourMeaning.svelte';
import ArtHistory from './ArtHistory.svelte';
import ArtViewer from './ArtViewer.svelte';
import info from './index';

afterEach(cleanup);

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['design-for-all', DesignForAll],
  ['info-graphics', InfoGraphics],
  ['recycle-art', RecycleArt],
  ['colour-meaning', ColourMeaning],
  ['art-history', ArtHistory],
  ['art-viewer', ArtViewer],
])('%s: tiap benda memberi satu kalimat; semua dicoba = confetti sekali', async (id, Toy) => {
  const h = fakeHost(words(info[id].text));
  render(Toy, h);
  for (let i = 1; i <= 6; i++) {
    await fireEvent.click(screen.getByRole('button', { name: new RegExp(`^t${i}-id`) }));
    expect(h.onchange).toHaveBeenLastCalledWith({ id: `t${i}Say-id`, en: `t${i}Say-en` });
  }
  expect(h.celebrate).toHaveBeenCalledTimes(1);
  expect(h.sfx.chime).toHaveBeenCalledTimes(6);
});
