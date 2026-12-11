import {describe,expect,it} from 'vitest';
import official from '../data/tyranid-december-2026-overrides.json';
import {newSelection,type ArmySelection} from '../src/catalog';
import {individualArmy,type RosterInstance} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';
import {TYRANID_CARDS,TYRANID_PACK,TYRANID_PACK_LEGAL_FROM,TYRANID_PACK_VERSION} from '../src/tyranid-current-rules';
import {TYRANID_STRATAGEMS,TYRANID_UPGRADES,eligibleTyranidUpgrades} from '../src/tyranid-detachment-data';
import {TYRANID_SHEETS} from '../src/tyranid-data.generated';
import {migrateSavedArmy} from '../src/migrate-saved-army';
import {tyranidFactionReminders} from '../src/tyranid-synapse';
import {tyranidLoadout} from '../src/tyranid-loadouts';

const id=(unit:string)=>unit+'#1';
function army(units:string[],detachments=['Crusher Stampede']):ArmySelection{
 return individualArmy({...newSelection('Tyranids'),units:Object.fromEntries(units.map(unit=>[unit,1])),detachments2026:detachments,warlordId:id(units[0])});
}
const reminders=(a:ArmySelection)=>generate11thReminders(a);
function armCarnifex(a:ArmySelection):ArmySelection{
 const field=tyranidLoadout('Carnifexes')!.slots.find(slot=>slot.choices.some(choice=>choice.items.includes('Heavy venom cannon')))!;
 const choice=field.choices.find(option=>option.items.includes('Heavy venom cannon'))!;
 return {...a,instances:a.instances!.map(s=>s.unit==='Carnifexes'?{...s,knightGear:{[field.name]:choice.name}}:s)};
}

describe('Tyranids Faction Pack v1.4 (9 December 2026)',()=>{
 it('pins the current official source and every revised weapon profile',()=>{
  expect(TYRANID_PACK).toBe(official.source);expect(TYRANID_PACK_VERSION).toBe('1.4');expect(TYRANID_PACK_LEGAL_FROM).toBe('2026-12-09');
  expect(Object.values(official.weapons).reduce((sum,profiles)=>sum+Object.keys(profiles).length,0)).toBe(16);
  for(const [unit,profiles] of Object.entries(official.weapons)){
   expect(TYRANID_CARDS[unit].weaponSource).toBe(TYRANID_PACK);
   for(const [name,override] of Object.entries(profiles))expect(TYRANID_CARDS[unit].weapons.find(w=>w.name===name),unit+' · '+name).toMatchObject(override);
  }
 });

 it('prints revised profiles through the normal equipped phase sheet with official provenance',()=>{
  const a=army(['Old One Eye','Genestealers','Exocrine']);
  const rows=reminders(a);
  const old=rows.find(r=>r.title===id('Old One Eye')+' · Melee weapon profiles')!;
  expect(old.summary).toMatch(/strike.*WS 2\+.*sweep.*WS 2\+.*D 2/i);expect(old.source).toBe(TYRANID_PACK);
  const genes=rows.find(r=>r.title===id('Genestealers')+' · Melee weapon profiles')!;
  expect(genes.summary).toContain('S6');expect(genes.source).toBe(TYRANID_PACK);
  const exocrine=rows.find(r=>r.title===id('Exocrine')+' · Ranged weapon profiles')!;
  expect(exocrine.summary).toContain('S10');expect(exocrine.source).toBe(TYRANID_PACK);
 });

 it('replaces old command discounts with one self-targeted Tactical Leader use',()=>{
  const a=army(['Hive Tyrant','Winged Hive Tyrant','The Swarmlord','Termagants']);
  const rows=reminders(a),leaders=rows.filter(r=>r.title==='Tactical Leader');
  expect(leaders).toHaveLength(15);
  for(const unit of ['Hive Tyrant','Winged Hive Tyrant','The Swarmlord']){
   const own=leaders.filter(r=>r.units?.includes(id(unit)));
   expect(own).toHaveLength(5);expect(own.every(r=>r.summary.match(/Core Stratagem.*targets this .*formation.*cost by 1/i)&&r.source===TYRANID_PACK)).toBe(true);
  }
  expect(rows.some(r=>['Will of the Hive Mind','Hive Commander'].includes(r.title))).toBe(false);
 });

 it('grants Strategic Commander CP only for a surviving eligible Warlord',()=>{
  const a=army(['Hive Tyrant','Tervigon','Termagants']);
  expect(reminders(a).find(r=>r.title==='Strategic Commander')).toMatchObject({window:'Start of battle round',turn:'either',timing:'start',units:[id('Hive Tyrant')],source:TYRANID_PACK});
  expect(reminders({...a,warlordId:id('Termagants')}).some(r=>r.title==='Strategic Commander')).toBe(false);
  expect(tyranidFactionReminders(a,a.instances!.filter(s=>s.unit!=='Hive Tyrant')).some(r=>r.title==='Strategic Commander')).toBe(false);
 });

 it('uses Enhanced Senses, Subdermal Cysts and both Mobile declaration windows',()=>{
  const a={...armCarnifex(army(['Carnifexes','Hive Tyrant'])),upgrades2026:{[id('Carnifexes')]:'Enhanced Senses'}};
  expect(eligibleTyranidUpgrades(a,'Carnifexes',id('Carnifexes')).map(u=>u.name)).toContain('Enhanced Senses');
  expect(eligibleTyranidUpgrades(a,'Hive Tyrant',id('Hive Tyrant')).map(u=>u.name)).not.toContain('Enhanced Senses');
  const rows=reminders(a);
  expect(rows.find(r=>r.title===id('Carnifexes')+' · Enhanced Senses')).toMatchObject({window:'Shooting',source:TYRANID_PACK});
  const cysts=rows.filter(r=>r.title==='Subdermal Cysts · 2CP');
  expect(cysts.map(r=>[r.window,r.turn])).toEqual([['Shooting','opponent'],['Fight','either']]);
  expect(cysts.every(r=>r.summary.includes('subtract 1 from Damage')&&r.summary.includes('finished its attacks'))).toBe(true);
  expect(TYRANID_STRATAGEMS.find(s=>s.id==='000008422007')).toMatchObject({name:'SUBDERMAL CYSTS',cp:2});
  expect(rows.filter(r=>r.title==='Untrammelled Ferocity · 1CP').map(r=>r.window)).toEqual(['Movement','Charge']);
  expect(rows.filter(r=>r.title==='Untrammelled Ferocity · 1CP').every(r=>r.summary.includes('MOBILE'))).toBe(true);
 });

 it('preserves the army while removing the withdrawn saved Null Nodules choice',()=>{
  const saved={...army(['Hive Tyrant','Termagants']),upgrades2026:{[id('Hive Tyrant')]:'Null Nodules'},instances:army(['Hive Tyrant','Termagants']).instances};
  const migrated=migrateSavedArmy(saved) as ArmySelection;
  expect(migrated.units).toEqual(saved.units);expect(migrated.instances).toEqual(saved.instances);expect(migrated.upgrades2026).toEqual({});
  expect(TYRANID_UPGRADES.some(u=>u.name==='Null Nodules')).toBe(false);
 });

 it('retains the current December points for the three increased units',()=>{
  const sheet=(unit:string)=>TYRANID_SHEETS.find(s=>s.unit===unit)!;
  expect(sheet('Old One Eye').pointsBySize[1]).toBe(130);
  for(const unit of ['Norn Assimilator','Norn Emissary']){
   expect(sheet(unit).pointsBySize[1]).toBe(250);expect(sheet(unit).laterCopyPointsBySize?.[2][1]).toBe(270);
  }
 });
});
