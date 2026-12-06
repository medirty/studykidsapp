import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';

// Registri ikon topik skill per mapel, lazy (D-020 e): hanya mapel yang dibuka yang dimuat.
const loaders = import.meta.glob<Record<string, IconDefinition>>('../../content/*/icons.ts', {
  import: 'default',
});

export async function loadSkillIcons(subject: string): Promise<Record<string, IconDefinition>> {
  const load = loaders[`../../content/${subject}/icons.ts`];
  return load ? await load() : {};
}
