// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import type {GeneratedReminder} from '../src/generated-reminders';
import {generate11thReminders} from '../src/reminders-11th';
import type {RosterInstance} from '../src/roster-instances';

// Core 05.03-05.04 and 24.24/24.33 apply saves, Lone Operative and
// Stealth whenever their attack or targeting condition is met.
// https://assets.warhammer-community.com/eng_01-06_warhammer40k_new40k_core_rules-was6fbu1ix-hfewhmxyiy.pdf
// Normal incoming fire can occur in either Movement phase (for example,
// Hyperspace Hunters and Servo-sentry) and in the defender's Shooting phase
// through return-fire abilities.
// https://wahapedia.ru/wh40k11ed/factions/necrons/Deathmarks
// https://wahapedia.ru/wh40k11ed/factions/necrons/Hexmark-Destroyer
// The complete November 23, 2026 App export supplies the current Daemon card
// clauses and is linked on every generated reminder tested below.
// https://wahapedia.ru/wh40k11ed/factions/chaos-daemons/

const squad=(unit:string,id=unit):RosterInstance=>({unit,id});
function army(...instances:RosterInstance[]):ArmySelection{
 const units:Record<string,number>={};
 for(const row of instances)units[row.unit]=(units[row.unit]??0)+1;
 return {...newSelection('Chaos Daemons'),detachments2026:['Daemonic Incursion'],instances,units};
}
const named=(force:ArmySelection,title:string)=>generate11thReminders(force).filter(r=>r.title===title);
const stages=(rows:GeneratedReminder[])=>rows.map(r=>`${r.window}:${r.turn}:${r.timing}`).sort();
const ranged=['Movement:own:during','Shooting:opponent:during','Shooting:own:during','Movement:opponent:during'].sort();
const allAttacks=[...ranged,'Fight:either:during'].sort();
const bespokeRanged=['Movement:own:end','Shooting:opponent:during','Shooting:own:during','Movement:opponent:during'].sort();
const bespokeAttacks=[...bespokeRanged,'Fight:either:during'].sort();

describe('Chaos Daemon defenses during normal reaction attacks',()=>{
 it('keeps the Changeling personal and preserves its original save, Stealth and Lone Operative IDs',()=>{
  const changeling=squad('The Changeling','changeling'),other=squad('Pink Horrors','horrors');
  const force=army(changeling,other);
  for(const title of ['Stealth','Lone Operative']){
   const rows=named(force,changeling.id+' · '+title);
   expect(stages(rows)).toEqual(ranged);
   expect(rows.every(row=>row.units?.join()===changeling.id)).toBe(true);
   expect(rows.map(row=>row.id)).toEqual(expect.arrayContaining([
    `11e-daemon-card:${changeling.id}:${title}:Movement:own`,
    `11e-daemon-card:${changeling.id}:${title}:Shooting:opponent`,
   ]));
  }
  const saves=named(force,changeling.id+' · Invulnerable save');
  expect(stages(saves)).toEqual(allAttacks);
  expect(saves.every(row=>row.units?.join()===changeling.id&&row.summary.includes('4+ invulnerable save'))).toBe(true);
  expect(saves.map(row=>row.id)).toEqual(expect.arrayContaining([
   `11e-daemon-card:${changeling.id}:Invulnerable save:Movement:own`,
   `11e-daemon-card:${changeling.id}:Invulnerable save:Shooting:opponent`,
   `11e-daemon-card:${changeling.id}:Invulnerable save:Fight:either`,
  ]));
  expect(named(force,other.id+' · Stealth')).toEqual([]);
  const all=generate11thReminders(force);
  expect(new Set(all.map(row=>row.id)).size).toBe(all.length);
 });

 it('shows Be’lakor’s chosen protection in all ranged attack windows without extending it to Dreadblades',()=>{
  const belakor=squad('Be’lakor','belakor'),letters=squad('Bloodletters','letters'),knight=squad('Knight Desecrator','knight');
  const force=army(belakor,letters,knight),rows=named(force,belakor.id+' · Wreathed in Shadows (Aura, Psychic)');
  expect(stages(rows)).toEqual(ranged);
  expect(rows.every(row=>row.units?.includes(belakor.id)&&row.units?.includes(letters.id))).toBe(true);
  expect(rows.every(row=>!row.units?.includes(knight.id))).toBe(true);
  expect(rows.every(row=>row.summary.includes('if the attacking model is within 18″'))).toBe(true);
  expect(stages(named(force,belakor.id+' · Stealth'))).toEqual(ranged);
  expect(stages(named(force,belakor.id+' · Invulnerable save'))).toEqual(allAttacks);
 });

 it('keeps the foot Prince conditions and the Gnarlmaw aura on their eligible Daemon formations',()=>{
  const prince=squad('Daemon Prince of Chaos','prince'),bearers=squad('Plaguebearers','bearers');
  const tree=squad('Feculent Gnarlmaw','tree'),outsider=squad('Knight Desecrator','knight');
  const force=army(prince,bearers,tree,outsider);
  for(const title of ['Daemonic Lord','Prince of Darkness (Aura)']){
   const rows=named(force,prince.id+' · '+title);
   expect(stages(rows)).toEqual(ranged);
   expect(rows.every(row=>row.units?.includes(prince.id))).toBe(true);
   expect(rows.every(row=>!row.units?.includes(outsider.id))).toBe(true);
  }
  const flies=named(force,tree.id+' · Shroud of Flies (Aura)');
  expect(stages(flies)).toEqual(bespokeRanged);
  expect(flies.every(row=>row.units?.includes(bearers.id)&&!row.units?.includes(outsider.id))).toBe(true);
 });

 it('keeps leading-only and personal defensive abilities separate across every incoming attack window',()=>{
  const body=squad('Plaguebearers','body'),epidemius={...squad('Epidemius','leader'),attachedTo:body.id};
  const changeling=squad('The Changeling','changeling');
  const force=army(body,epidemius,changeling);
  const blessing=named(force,epidemius.id+' · Blessed by the Plague God');
  expect(stages(blessing)).toEqual(bespokeAttacks);
  expect(blessing.every(row=>row.units?.join()===body.id&&row.summary.includes('4+ invulnerable save'))).toBe(true);
  const horror=named(force,changeling.id+' · Formless Horror');
  expect(stages(horror)).toEqual(bespokeAttacks);
  expect(horror.every(row=>row.units?.join()===changeling.id&&row.summary.includes('cannot target this model'))).toBe(true);
 });
});
