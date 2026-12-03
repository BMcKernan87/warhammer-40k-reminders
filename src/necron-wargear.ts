import {IMPORTED_DATASHEETS_2026} from './datasheets-2026.generated';
import type {RosterInstance} from './roster-instances';

export interface GearSlot {
  choices: readonly string[];
  capacity: 'one' | 'models' | 'per-three';
}
export interface NecronLoadout {
  fixed: string;
  primary?: readonly string[];
  mixed?: boolean;
  slots?: readonly GearSlot[];
  wounds: number;
}

const one = (...choices: string[]): GearSlot => ({choices, capacity: 'one'});
const perModel = (...choices: string[]): GearSlot => ({choices, capacity: 'models'});
const plasmacytes: GearSlot = {choices: ['Plasmacyte'], capacity: 'per-three'};

// Fixed equipment stays on the models alongside their primary selection and optional slots.
// The first primary is the datasheet default. Optional equipment starts at zero.
export const NECRON_LOADOUTS: Readonly<Record<string, NecronLoadout>> = {
  'Illuminor Szeras': {wounds: 9, fixed: 'Eldritch lance and impaling legs'},
  'Imotekh the Stormlord': {wounds: 6, fixed: 'Gauntlet of Fire and Staff of the Destroyer'},
  'Nekrosor Ammentar': {wounds: 9, fixed: 'Enmitic disintegrators, Unmaker Gauntlet, blade tail and whip coils, nullstone field generator'},
  'Orikan the Diviner': {wounds: 4, fixed: 'Staff of Tomorrow'},
  'Trazyn the Infinite': {wounds: 6, fixed: 'Empathic Obliterator'},
  'C’tan Shard of the Deceiver': {wounds: 16, fixed: 'Cosmic insanity and golden fists'},
  'C’tan Shard of the Nightbringer': {wounds: 16, fixed: 'Gaze of death and scythe of the Nightbringer'},
  'C’tan Shard of the Void Dragon': {wounds: 16, fixed: 'Spear of the Void Dragon, voltaic storm and canoptek tail blades'},
  'The Silent King': {wounds: 16, fixed: 'Szarekh carries the Sceptre of Eternal Glory, Staff of Stars and Weapons of the Final Triarch. Both Menhirs have an annihilator beam and armoured bulk.'},
  Chronomancer: {wounds: 4, fixed: 'Aeonstave'},
  Geomancer: {wounds: 4, fixed: 'Tremorglaive'},
  'Hexmark Destroyer': {wounds: 5, fixed: 'Enmitic disintegrator pistols and close combat weapon'},
  Overlord: {wounds: 6, fixed: '', primary: ['Tachyon arrow and Overlord’s blade', 'Staff of light', 'Voidscythe']},
  'Overlord with translocation shroud': {wounds: 6, fixed: 'Overlord’s blade and resurrection orb'},
  Plasmancer: {wounds: 4, fixed: 'Plasmic lance'},
  Psychomancer: {wounds: 4, fixed: 'Abyssal lance'},
  'Royal Warden': {wounds: 4, fixed: 'Relic gauss blaster and close combat weapon'},
  'Skorpekh Lord': {wounds: 7, fixed: 'Enmitic annihilator, flensing claw and hyperphase harvester'},
  Technomancer: {wounds: 4, fixed: 'Staff of light'},
  'Transcendent C’tan': {wounds: 16, fixed: 'Seismic assault and crackling tendrils'},
  'Lokhust Lord': {wounds: 6, fixed: '', primary: ['Staff of light', 'Lord’s blade'], slots: [one('Nanoscarab amulet', 'Resurrection orb')]},
  'Catacomb Command Barge': {wounds: 9, fixed: '', primary: ['Gauss cannon', 'Tesla cannon'], slots: [one('Overlord’s blade'), one('Resurrection orb')]},
  Immortals: {wounds: 1, fixed: 'Close combat weapon', primary: ['Gauss blaster', 'Tesla carbine']},
  'Necron Warriors': {wounds: 1, fixed: 'Close combat weapon', primary: ['Gauss flayer', 'Gauss reaper'], mixed: true},
  'Ghost Ark': {wounds: 14, fixed: 'Two gauss flayer arrays and armoured bulk'},
  'Doom Scythe': {wounds: 12, fixed: 'Heavy death ray, twin tesla destructor and armoured bulk'},
  'Canoptek Macrocytes': {wounds: 1, fixed: 'Claws', primary: ['Gauss scalpel', 'Tesla caster'], slots: [one('Atomiser beam and nanoscarab projector'), one('Accelerator mandible')]},
  'Canoptek Tomb Crawlers': {wounds: 3, fixed: 'Claws', primary: ['Two twin gauss reapers', 'One twin gauss reaper and one transdimensional isolator']},
  'Canoptek Wraiths': {wounds: 4, fixed: '', primary: ['Vicious claws', 'Whip coils'], mixed: true, slots: [perModel('Particle caster', 'Transdimensional beamer')]},
  Cryptothralls: {wounds: 3, fixed: 'Scouring eye and scythed limbs'},
  Deathmarks: {wounds: 1, fixed: 'Close combat weapon', primary: ['Synaptic disintegrator']},
  'Flayed Ones': {wounds: 1, fixed: 'Flayer claws'},
  Lychguard: {wounds: 2, fixed: '', primary: ['Warscythe', 'Hyperphase sword and dispersion shield']},
  'Ophydian Destroyers': {wounds: 3, fixed: '', primary: ['Ophydian hyperphase weapons'], slots: [plasmacytes]},
  'Skorpekh Destroyers': {wounds: 3, fixed: '', primary: ['Skorpekh hyperphase weapons'], slots: [plasmacytes]},
  'Triarch Praetorians': {wounds: 2, fixed: '', primary: ['Rod of covenant', 'Voidblade and particle caster']},
  'Lokhust Destroyers': {wounds: 3, fixed: 'Close combat weapon', primary: ['Gauss cannon']},
  'Lokhust Heavy Destroyers': {wounds: 4, fixed: 'Close combat weapon', primary: ['Gauss destructor', 'Enmitic exterminator'], mixed: true},
  'Tomb Blades': {wounds: 2, fixed: 'Close combat weapon', primary: ['Twin gauss blaster', 'Twin tesla carbine', 'Particle beamer'], mixed: true, slots: [perModel('Shieldvanes'), perModel('Nebuloscope', 'Shadowloom')]},
  'Canoptek Scarab Swarms': {wounds: 4, fixed: 'Feeder mandibles'},
  Monolith: {wounds: 22, fixed: 'Particle whip and portal of exile', primary: ['Four gauss flux arcs', 'Four death rays']},
  Obelisk: {wounds: 24, fixed: 'Four tesla spheres and armoured bulk'},
  'Tesseract Vault': {wounds: 24, fixed: 'Four tesla spheres and armoured bulk'},
  'Seraptek Heavy Construct': {wounds: 24, fixed: 'Titanic forelimbs', primary: ['Two singularity generators', 'Two synaptic obliterators and two transdimensional projectors']},
  'Night Scythe': {wounds: 12, fixed: 'Twin tesla destructor and armoured bulk'},
  'Annihilation Barge': {wounds: 9, fixed: 'Twin tesla destructor and armoured bulk', primary: ['Gauss cannon', 'Tesla cannon']},
  'Canoptek Spyders': {wounds: 6, fixed: 'Automaton claws', slots: [perModel('Pair of particle beamers'), perModel('Fabricator claw array'), perModel('Gloom prism')]},
  'Doomsday Ark': {wounds: 14, fixed: 'Two gauss flayer arrays and armoured bulk', primary: ['Doomsday cannon']},
  'Canoptek Doomstalker': {wounds: 12, fixed: 'Doomsday blaster, twin gauss flayer and Doomstalker limbs'},
  'Canoptek Reanimator': {wounds: 6, fixed: 'Two atomiser beams and Reanimator’s claws'},
  'Triarch Stalker': {wounds: 12, fixed: 'Stalker’s forelimbs', primary: ['Heat ray', 'Particle shredder', 'Heavy gauss cannon array']},
  'Convergence Of Dominion': {wounds: 7, fixed: 'Transdimensional abductor'},
};

// Ranged profiles on the matched-play Necron datasheets. Count a formation as
// able to make ranged attacks if any surviving member has one (core 04.01.01).
const meleeOnly = new Set(['Orikan the Diviner', 'Trazyn the Infinite', 'Overlord with translocation shroud',
  'Flayed Ones', 'Lychguard', 'Ophydian Destroyers', 'Skorpekh Destroyers', 'Canoptek Scarab Swarms']);
export function hasNecronRangedWeapon(squad: RosterInstance): boolean {
  if ((squad.models??1)<=0 || !Object.prototype.hasOwnProperty.call(NECRON_LOADOUTS, squad.unit) || meleeOnly.has(squad.unit)) return false;
  if (squad.unit === 'Overlord') return squad.equipment !== 'Voidscythe';
  if (squad.unit === 'Lokhust Lord') return squad.equipment !== 'Lord’s blade';
  if (squad.unit === 'Canoptek Spyders') return (squad.wargear?.['Pair of particle beamers'] ?? 0) > 0;
  if (squad.unit === 'Canoptek Wraiths') {
    return (squad.wargear?.['Particle caster'] ?? 0) + (squad.wargear?.['Transdimensional beamer'] ?? 0) > 0;
  }
  return true;
}

export function necronSource(unit: string): string {
  const name = ['Imotekh the Stormlord', 'Orikan the Diviner', 'Trazyn the Infinite'].includes(unit)
    ? unit.replace(' the ', ' The ') : unit;
  return 'https://wahapedia.ru/wh40k11ed/factions/necrons/' + name.replaceAll('’', '-').replaceAll(' ', '-');
}

export function slotLimit(slot: GearSlot, models: number): number {
  if (slot.capacity === 'one') return 1;
  return slot.capacity === 'per-three' ? Math.floor(models / 3) : models;
}

export function availableGearCount(slot: GearSlot, squad: RosterInstance, choice: string, models: number): number {
  return slotLimit(slot, models) - slot.choices.reduce((used, item) =>
    used + (item === choice ? 0 : squad.wargear?.[item] ?? 0), 0);
}

export function validOptionalGear(squad: RosterInstance, models: number): boolean {
  if (squad.wargear === undefined) return true;
  if (!squad.wargear || typeof squad.wargear !== 'object' || Array.isArray(squad.wargear)) return false;
  const slots = NECRON_LOADOUTS[squad.unit]?.slots ?? [];
  return Object.entries(squad.wargear).every(([choice, count]) => {
    const slot = slots.find(s => s.choices.includes(choice));
    return !!slot && Number.isInteger(count) && count >= 0 && count <= availableGearCount(slot, squad, choice, models);
  });
}

/** Identify declared equipment bearers without assigning stored aggregate counts to arbitrary models. */
export function necronGearBearers(squad: RosterInstance, item: string): string {
  const models = squad.modelLoadouts?.flatMap((row, index) => row.gear.includes(item) ? [index + 1] : []);
  if (!models?.length) return '';
  const bearer = models.length === 1 ? 'model ' + models[0] + ' carries' : 'models ' + models.join(', ') + ' carry';
  return ' ' + squad.id + ' ' + bearer + ' ' + item + '.';
}

export function carriesOrb(squad: RosterInstance): boolean {
  return squad.unit === 'Overlord with translocation shroud' || !!squad.resurrectionOrb || !!squad.wargear?.['Resurrection orb'];
}

// The earlier editor saved this datasheet option under its old display name.
export function currentEquipmentName(unit: string, choice: string): string {
  if(unit==='Skorpekh Destroyers'&&choice==='Hyperphase weapons')return 'Skorpekh hyperphase weapons';
  return unit === 'Triarch Stalker' && choice === 'Twin heavy gauss cannon' ? 'Heavy gauss cannon array' : choice;
}

// A unit has the keywords of all its constituent models. A model-specific effect must
// still check the bearer (e.g. CHARACTER belongs to Szarekh, not his Menhirs).
function unitsByKeyword():Readonly<Record<string,ReadonlySet<string>>> {
 const index:Record<string,Set<string>>={};
 for(const sheet of IMPORTED_DATASHEETS_2026){
  const keywords=[...(sheet.keywords??[]),...Object.values(sheet.modelKeywords??{}).flat()];
  for(const keyword of keywords)(index[keyword]??=new Set()).add(sheet.unit);
 }
 return index;
}
export const necronKeywords=unitsByKeyword();

export function isPhalanxGuard(squad:RosterInstance):boolean {
 return necronKeywords.LYCHGUARD.has(squad.unit)||necronKeywords.TRIARCH.has(squad.unit);
}
export function qualifiesForWorthyFoes(squad:RosterInstance):boolean {
 return necronKeywords.NOBLE.has(squad.unit)||isPhalanxGuard(squad);
}

const mobileDatasheets=new Set(IMPORTED_DATASHEETS_2026.filter(sheet=>{
 const models=sheet.profile?[sheet.profile]:Object.values(sheet.modelProfiles??{});
 return models.some(model=>/^\d/.test(model.move));
}).map(sheet=>sheet.unit));

// A surviving model with one printed wound cannot regain lost wounds. Attached
// Characters and retinues retain their own wound profiles for a model-targeted repair.
const repairableDatasheets=new Set(IMPORTED_DATASHEETS_2026.filter(sheet=>{
 const models=sheet.profile?[sheet.profile]:Object.values(sheet.modelProfiles??{});
 return models.some(model=>model.wounds>1);
}).map(sheet=>sheet.unit));
export function hasRepairableNecronModel(unit:string):boolean{return repairableDatasheets.has(unit);}

// Core 02.02 and 23.01: a dash Move allows setup, but cannot be modified or used to move.
export function hasNumericNecronMove(unit:string):boolean{return mobileDatasheets.has(unit);}
