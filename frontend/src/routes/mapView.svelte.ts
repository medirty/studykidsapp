// Data bersama tiga halaman peta (daftar pulau, isi pulau, mini game). UI hanya membaca state ini.
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { loadSkillIcons } from '../components/ui/skillIcons';
import { loadGradeIndex, loadUnit } from '../engine/content';
import { buildMap, type MapIsland } from '../engine/map';
import type { Unit } from '../engine/types';
import { api } from '../services/api';
import type { Grade, SubjectId } from '../services/types';
import { entitlement } from '../stores/entitlement.svelte';

export const mapSubjects: string[] = [
  'math',
  'english',
  'science',
  'gp',
  'wellbeing',
  'art',
  'music',
  'computing',
];

export type MapViewState = 'loading' | 'subjectLocked' | 'soon' | 'ready';

export class MapView {
  state = $state<MapViewState>('loading');
  islands = $state<MapIsland[]>([]);
  seenGames = $state<string[]>([]);
  icons = $state<Record<string, IconDefinition>>({});

  async load(s: SubjectId, grade: Grade, profileId: string): Promise<void> {
    this.state = 'loading';
    const [pub] = await Promise.all([api.getPublicSettings(), entitlement.load()]);
    const full = entitlement.isFull;
    if (!full && !pub.demo.subjects.includes(s)) return void (this.state = 'subjectLocked');
    const index = await loadGradeIndex(s, grade);
    if (!index) return void (this.state = 'soon');
    const units: Record<string, Unit | null> = {};
    const limit = full ? index.units.length : entitlement.unitLimit;
    await Promise.all(
      index.units.slice(0, limit).map(async (u) => (units[u.id] = await loadUnit(u.id))),
    );
    this.icons = await loadSkillIcons(s);
    const mastery = await api.listMastery(profileId);
    this.seenGames = (await api.getSetting('seenGames')) ?? [];
    this.islands = buildMap(index, units, mastery, { unitLimit: entitlement.unitLimit, full });
    this.state = 'ready';
  }

  /** Penanda "Baru!" hilang begitu anak membuka mini game. */
  async markSeen(key: string): Promise<void> {
    if (this.seenGames.includes(key)) return;
    const next = [...this.seenGames, key]; // array biasa: proxy $state tidak bisa dikloning IndexedDB
    this.seenGames = next;
    await api.setSetting('seenGames', next);
  }
}
