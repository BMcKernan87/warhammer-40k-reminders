import {necronGearBearers} from './necron-wargear';
import type {NecronFormation} from './necron-retinues';
import type {ArmyFormation} from './core-stratagems-11th';
import type {UnitProfile2026} from './datasheets-2026';
import {IMPORTED_DATASHEETS_2026} from './datasheets-2026.generated';
import type {RosterInstance} from './roster-instances';

const cards = new Map(IMPORTED_DATASHEETS_2026.filter(sheet => sheet.faction === 'Necrons').map(sheet => [sheet.unit, sheet]));

export function printedNecronInvulnerableSave(unit: string): number | undefined {
  const card = cards.get(unit);
  if (card?.profile) return card.profile.invulnerableSave;
  const profiles = Object.values(card?.modelProfiles ?? {});
  const save = profiles[0]?.invulnerableSave;
  return profiles.every(profile => profile.invulnerableSave === save) ? save : undefined;
}

interface ModelSet {
  count: number;
  name: string;
  profile: UnitProfile2026;
  character: boolean;
  bodyguard: boolean;
}

function modelSets(squad: RosterInstance, bodyguard: boolean): ModelSet[] {
  const card = cards.get(squad.unit);
  if (!card) return [];
  const count = squad.models ?? card.sizes[0];
  if (count <= 0) return [];
  if (card.modelProfiles) {
    // The current mixed card is Szarekh and his two Menhirs. A partial model
    // count by itself cannot tell us which model survived.
    if (count !== card.sizes[0]) return [];
    return (card.composition ?? []).map(role => {
      const name = role.model.toUpperCase();
      const profile = card.modelProfiles![name] ?? card.modelProfiles![name.replace(/S$/, '')];
      if (!profile) throw Error('No defensive profile for ' + role.model);
      return {count: role.min, name: role.model, profile,
        character: !!card.modelKeywords?.[role.model]?.includes('CHARACTER'), bodyguard};
    });
  }
  if (!card.profile) return [];
  const set = {count, name: squad.id, profile: card.profile, character: !!card.keywords?.includes('CHARACTER'), bodyguard};
  if (squad.unit === 'Lychguard' && squad.equipment === 'Hyperphase sword and dispersion shield') {
    return [{...set, profile: {...set.profile, invulnerableSave: 4}}];
  }
  const vanes = squad.unit === 'Tomb Blades' ? Math.min(count, squad.wargear?.Shieldvanes ?? 0) : 0;
  if (!vanes) return [set];
  return [
    {...set, count: vanes, name: squad.id + ' with Shieldvanes', profile: {...set.profile, save: '3+'}},
    {...set, count: count - vanes, name: squad.id + ' without Shieldvanes'},
  ].filter(models => models.count > 0);
}

// Core 05.03, 05.04 and 19.02. The phase sheet starts with the actual roster.
// It describes casualty-dependent choices without storing wounds or casualties.
type AllocationFormation = ArmyFormation & Partial<Pick<NecronFormation, 'originalBody' | 'leading'>>;

export function necronSaveAllocation(formation: AllocationFormation): string | undefined {
  const live = formation.members.filter(s => (s.models ?? 1) > 0);
  const original = formation.originalBody?.id ?? formation.id;
  const leaders = (formation.leading ?? live.filter(s => s.attachedTo === original))
    .filter(s => live.some(m => m.id === s.id && m.unit === s.unit));
  const orikan = leaders.some(s => s.unit === 'Orikan the Diviner');
  const models = live.flatMap(s => modelSets(s, leaders.length > 0 && (s.id === original || s.retinueTo === original)));
  const groups = new Map<string, {character: boolean; stats: string; names: string[]}>();
  for (const set of [...models].sort((a, b) => Number(a.character) - Number(b.character))) {
    const {wounds, save, invulnerableSave} = set.profile;
    const inv = orikan ? Math.min(4, invulnerableSave ?? 4) : invulnerableSave;
    const stats = 'W ' + wounds + ', Sv ' + save + (inv ? ', InSv ' + inv + '+' : '');
    const members = set.character ? set.count : 1;
    for (let i = 0; i < members; i++) {
      const key = set.character ? set.name + ' ' + i : stats;
      const group = groups.get(key) ?? {character: set.character, stats, names: []};
      const title = set.character || set.count === 1 ? set.name : set.count + ' × ' + set.name;
      group.names.push(title);
      groups.set(key, group);
    }
  }
  if (groups.size < 2) return;
  const toughness = (sets: ModelSet[]) => Math.max(...sets.map(set => set.profile.toughness));
  const guards = models.filter(set => set.bodyguard);
  const start = guards.length ? 'Starting Bodyguard Toughness is ' + toughness(guards) + '. Use the highest T among the Bodyguard models still present, including joined retinues. ' : '';
  const characters = models.filter(set => set.character && !set.bodyguard);
  const afterBodyguard = leaders.length && characters.length > 1
    ? 'When only these Leader and Support models remain, use their highest surviving Toughness (T '+toughness(characters)+' with both present). ' : '';
  const vanes = live.filter(s => s.unit === 'Tomb Blades').map(s => necronGearBearers(s, 'Shieldvanes')).join('');
  const labels = [...groups.values()].map(g => g.names.join(' + ') + (g.character ? ' (Character)' : '') + ' — ' + g.stats);
  return start + afterBodyguard + 'The starting save groups are ' + labels.join(' / ') + '.' + vanes + ' ' +
    (orikan ? 'Master Chronomancer grants these models a 4+ invulnerable save while Orikan leads, including after the original Bodyguard is lost. If an attack destroys Orikan, finish that attacking unit’s attacks with the benefit. ' : '') +
    'Use the groups still present and apply any active changes to W, Sv or InSv before allocating. Wounded non-Character groups go first, then other non-Character groups, then wounded Characters before unwounded Characters. Resolve saves lowest first, choosing a wounded model in the current group if possible.';
}
