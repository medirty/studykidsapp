// Mini games (ADR D-014 h): `load` is the only import of a game, so each one is its own lazy chunk.
import type { GameInfo } from '../engine/types';
import type { SubjectId } from '../services/types';

export const games: GameInfo[] = [
  {
    id: 'balloon',
    subject: 'math',
    format: 'mcq',
    icon: '🎈',
    load: () => import('./balloon/Game.svelte'),
  },
  {
    id: 'batik',
    subject: 'art',
    format: 'mcq',
    generator: 'art.pattern',
    icon: '🪷',
    load: () => import('./batik/Game.svelte'),
  },
];

export const gameOf = (id: string): GameInfo | undefined => games.find((g) => g.id === id);
export const gameFor = (subject: SubjectId): GameInfo | undefined =>
  games.find((g) => g.subject === subject);
