import {describe,it,expect} from 'vitest';
import {newSelection,addSelectionUnit} from '../src/catalog';
import {individualArmy,setInstanceEquipment,setInstanceAttachment,setInstanceWargear,setInstanceModelCount} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {generate11thReminders} from '../src/reminders-11th';
const cues=(unit:string)=>generate11thReminders({...addSelectionUnit(newSelection('Necrons'),unit),detachments2026:['Starshatter Arsenal']}).filter(r=>r.id.startsWith('11e-necron-starshatter-')&&!r.id.includes('onslaught'));
describe('Starshatter stratagems',()=>{
 it('shows eight phase cues for eligible vehicles',()=>expect(cues('Doomsday Ark')).toHaveLength(8));
 it('excludes vehicle-only effects for infantry',()=>expect(cues('Immortals')).toHaveLength(4));
 it.each(['Monolith','C’tan Shard of the Nightbringer'])('excludes %s from all six stratagems',unit=>expect(cues(unit)).toHaveLength(0));
 it('places reactive reposition in Shooting and servitude at end of Fight',()=>{
  expect(cues('Immortals').find(r=>r.id.endsWith('reactive'))?.window).toBe('Shooting');
  expect(cues('Immortals').find(r=>r.id.endsWith('servitude'))?.timing).toBe('end');
 });
});

// Starshatter Arsenal, December 2 2026; Core 02.02, 10.05 and 23.01.
// https://wahapedia.ru/wh40k11ed/factions/necrons/#Starshatter-Arsenal
// https://wahapedia.ru/wh40k11ed/the-rules/core-rules/#ASSAULT-SHOOTING
const starshatter=(...units:string[])=>individualArmy({...units.reduce((a,u)=>addSelectionUnit(a,u),newSelection('Necrons')),detachments2026:['Starshatter Arsenal']});
const advanceChoices=(army:ReturnType<typeof starshatter>)=>generate11thReminders(army).filter(r=>r.window==='Movement'&&r.summary.includes('Relentless Onslaught grants Assault'));
describe('Starshatter movement and actual weapon bearers',()=>{
 it('combines Heavy and granted Assault in one decision for the assembled unit',()=>{
  let army=starshatter('Lokhust Heavy Destroyers','Lokhust Lord','Immortals');
  army=setInstanceAttachment(army,'Lokhust Lord#1','Lokhust Heavy Destroyers#1');
  army=setInstanceEquipment(army,'Lokhust Lord#1','Lord’s blade');
  const rows=advanceChoices(army);
  expect(rows).toMatchObject([{turn:'own',timing:'during',units:['Lokhust Heavy Destroyers#1']}]);
  expect(rows[0].summary).toContain('Assault to every ranged weapon on Lokhust Heavy Destroyers#1.');
  expect(rows[0].summary).toMatch(/Assault weapons only.*cannot then start an action.*Heavy weapons/);
  expect(rows[0].summary).not.toContain('Lokhust Lord#1');
  const rearmed=setInstanceEquipment(army,'Lokhust Lord#1','Staff of light');
  expect(advanceChoices(rearmed)[0].summary).toContain('Lokhust Lord#1');
  expect(advanceChoices({...rearmed,detachments2026:[]})).toEqual([]);
 });
 it('requires an equipped gun on an actual eligible model',()=>{
  const army=starshatter('Canoptek Spyders','Necron Warriors','Monolith','C’tan Shard of the Nightbringer');
  expect(advanceChoices(army)).toEqual([]);
  const armed=setInstanceWargear(army,'Canoptek Spyders#1','Pair of particle beamers',1);
  expect(advanceChoices(armed).map(row=>row.units)).toEqual([['Canoptek Spyders#1']]);
 });
 it('keeps setup-only models out of movement stratagems while retaining their defensive and shooting rules',()=>{
  const army=setInstanceModelCount(starshatter('The Silent King','Convergence Of Dominion','Doom Scythe','Night Scythe','Tomb Blades','C’tan Shard of the Nightbringer'),'Convergence Of Dominion#1',3);
  const rows=generate11thReminders(army);
  const get=(id:string)=>rows.find(row=>row.id==='11e-necron-starshatter-'+id)!;
  const fixed=['Doom Scythe#1',...Array.from({length:3},(_,i)=>'Convergence Of Dominion#1 · Starstele '+(i+1))];
  for(const id of ['chronoshift','tunnel','reactive']){
   expect(get(id).units).toEqual(expect.arrayContaining(['Night Scythe#1','Tomb Blades#1','The Silent King#1']));
   for(const squad of fixed)expect(get(id).units).not.toContain(squad);
  }
  for(const id of ['unyielding-shoot','merciless-shoot','servitude'])expect(get(id).units).toEqual(expect.arrayContaining(fixed));
  const march=rows.find(row=>row.title.endsWith(' · Relentless March (Aura)'))!;
  expect(march.units).toEqual(expect.arrayContaining(['The Silent King#1','C’tan Shard of the Nightbringer#1']));
  for(const squad of fixed)expect(march.units).not.toContain(squad);
 });
 it('keeps Fall Back and defensive selections distinct even when their keywords match',()=>{
  const army=starshatter('Overlord','Chronomancer','Convergence Of Dominion','Doom Scythe','Night Scythe','Monolith');
  const a=selectUpgrade2026(army,'Overlord#1','Demanding Leader');
  const b=selectUpgrade2026(a,'Chronomancer#1','Chrono-impedance Fields');
  const rows=generate11thReminders(b);
  for(const row of rows.filter(r=>r.title.endsWith(' · Demanding Leader')))expect(row.units).toEqual(['Night Scythe#1']);
  const shield=rows.filter(r=>r.title.endsWith(' · Chrono-impedance Fields'));
  expect(shield.map(r=>[r.window,r.turn])).toEqual([['Command','own'],['Movement','either'],['Shooting','either'],['Fight','either']]);
  for(const row of shield)expect(row.units?.slice().sort()).toEqual(['Convergence Of Dominion#1','Doom Scythe#1','Night Scythe#1']);
 });
});
