// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { afterEach, expect, test } from 'vitest';
import type { ToyHost } from '../../../../engine/types';
import { fakeHost, words } from '../../host.fixture';
import CompositionLab from './CompositionLab.svelte';
import ColourTemperature from './ColourTemperature.svelte';
import ShadeTexture from './ShadeTexture.svelte';
import PosterDesign from './PosterDesign.svelte';
import PackageDesign from './PackageDesign.svelte';
import SignIcons from './SignIcons.svelte';
import info from './index';

afterEach(cleanup);

test.each<[keyof typeof info, Component<ToyHost>]>([
  ['composition-lab', CompositionLab],
  ['colour-temperature', ColourTemperature],
  ['shade-texture', ShadeTexture],
  ['poster-design', PosterDesign],
  ['package-design', PackageDesign],
  ['sign-icons', SignIcons],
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
