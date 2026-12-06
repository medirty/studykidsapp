// All toys of all subjects/grades (D-021 a): only the loader objects are eager; every component stays lazy.
import type { ToyRegistry } from '../../engine/types';

const parts = import.meta.glob<ToyRegistry>('./*/g*/index.ts', { eager: true, import: 'default' });

export const toys: ToyRegistry = Object.assign({}, ...Object.values(parts));
