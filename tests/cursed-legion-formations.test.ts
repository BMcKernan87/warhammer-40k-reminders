import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {individualArmy,setInstanceAttachment,setInstanceEquipment} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {setRetinue} from '../src/necron-retinues';

const army=(...names:string[])=>individualArmy({...names.reduce((a,n)=>addSelectionUnit(a,n),newSelection('Necrons')),detachments2026:['Cursed Legion']});
const cold=(a:ReturnType<typeof army>,suffix:string)=>generate11thReminders(a).find(r=>r.id==='11e-necron-cursed-cold-fervour'+suffix);
const id=(name:string)=>name+'#1';

describe('Cursed Legion weapons and Charge reactions',()=>{
 it('separates the innate weapon bonus of an enhanced Leader from its Bodyguard, Support and retinue',()=>{
  let a=army('Overlord','Immortals','Technomancer','Cryptothralls','C’tan Shard of the Nightbringer','Monolith');
  a=setInstanceAttachment(selectUpgrade2026(a,id('Overlord'),'Destroyer Ankh'),id('Overlord'),id('Immortals'));
  a=setRetinue(setInstanceAttachment(a,id('Technomancer'),id('Immortals')),id('Cryptothralls'),id('Immortals'));
  const rule=cold(a,'-shooting')!;
  expect(rule).toMatchObject({turn:'own',window:'Shooting',units:[id('Immortals')]});
  expect(rule.summary).toContain('Always add 2 to the Strength of ranged weapons equipped by Overlord#1.');
  const conditional=rule.summary.split('Then add 2')[1];
  for(const member of ['Immortals','Technomancer','Cryptothralls'])expect(conditional).toContain(id(member));
  expect(conditional).not.toMatch(/Overlord#1|Nightbringer#1|Monolith#1/);
  const melee=setInstanceEquipment(a,id('Overlord'),'Voidscythe');
  expect(cold(melee,'-shooting')!.summary).not.toContain('Always add');
  expect(cold(melee,'')!.summary).toContain('melee weapons equipped by Overlord#1.');
  expect(cold(selectUpgrade2026(a,id('Overlord'),null),'-shooting')).toBeUndefined();
 });

 it('handles a Destroyer Cryptek and its retinue through the real upgrade and attachment selectors',()=>{
  let a=army('Plasmancer','Skorpekh Destroyers','Canoptek Tomb Crawlers');
  a=setInstanceAttachment(selectUpgrade2026(a,id('Plasmancer'),'Murdermind'),id('Plasmancer'),id('Skorpekh Destroyers'));
  a=setRetinue(a,id('Canoptek Tomb Crawlers'),id('Skorpekh Destroyers'));
  const shot=cold(a,'-shooting')!;
  expect(shot.units).toEqual([id('Skorpekh Destroyers')]);
  expect(shot.summary).toContain('ranged weapons equipped by Plasmancer#1.');
  expect(shot.summary).toContain('weapons equipped by Canoptek Tomb Crawlers#1 until turn end');
  expect(shot.summary).not.toContain('equipped by Skorpekh Destroyers#1');
  const fight=cold(a,'')!;
  expect(fight.summary.split('When the first')[0]).toContain('Skorpekh Destroyers#1');
  expect(fight.summary.split('When the first')[0]).toContain('Plasmancer#1');
 });

 it('shows Counterfire Strength only to selected models with a real return-fire permission',()=>{
  const a=army('Hexmark Destroyer','Immortals','Monolith');
  expect(cold(a,'-return')).toMatchObject({window:'Shooting',turn:'opponent',units:[id('Hexmark Destroyer')]});
  expect(cold(a,'-movement')).toMatchObject({window:'Movement',turn:'opponent'});
  expect(cold(a,'-movement')!.units).not.toContain(id('Monolith'));
  expect(cold(army('Skorpekh Destroyers','Immortals'),'-return')).toBeUndefined();
  const both={...a,detachments2026:['Cursed Legion','Hand of the Dynasty']};
  expect(cold(both,'-return')!.units).toEqual([id('Hexmark Destroyer'),id('Immortals')]);
  expect(cold(both,'-return')!.summary).toContain('Nanosaturation uses snap shooting against the attacker');
 });

 it('identifies a later advance-and-charge use without offering a second expenditure on the printed sheet',()=>{
  const rows=generate11thReminders(army('Skorpekh Destroyers','Immortals')).filter(r=>r.title.includes('Driven to Butchery'));
  expect(rows.map(r=>[r.window,r.turn,r.units])).toEqual([['Shooting','own',[id('Skorpekh Destroyers')]],['Charge','own',[id('Skorpekh Destroyers')]]]);
  expect(rows[0].summary).toContain('even if this unit has no ranged weapon');
  expect(rows[1].summary).toContain('no further CP');
  expect(rows[1].summary).toContain('cannot use the Stratagem on a second unit');
  expect(generate11thReminders(army('Skorpekh Destroyers')).some(r=>r.title.includes('Spreading Madness'))).toBe(false);
 });

 it('reuses the opponent charge card and restricts flight, rerolls and the Lord’s mortal wounds by recipient',()=>{
  const a=setInstanceAttachment(army('Skorpekh Lord','Skorpekh Destroyers','Triarch Praetorians','Night Scythe','The Silent King','Triarch Stalker'),id('Skorpekh Lord'),id('Skorpekh Destroyers'));
  const rows=generate11thReminders(a);
  const enemy=rows.filter(r=>r.window==='Charge'&&r.turn==='opponent');
  for(const ability of ['skorpekh-lord','charge-reroll']){
   const r=enemy.filter(r=>r.id.includes(ability)&&r.id.endsWith('-heroic-intervention'));
   expect(r).toHaveLength(1);
   expect(r[0].summary).toContain('Heroic Intervention or Unnatural Aggression');
  }
  for(const name of ['Take to the skies','Phaeron of the Blades (Aura)']){
   const rule=enemy.find(r=>r.title.includes(name))!;
   expect(rule.summary).toContain('Triarch Praetorians#1');
   const alternate=rule.summary.match(/(?:For |applies to Unnatural Aggression for )([^.]*)/g)??[];
   expect(alternate.join(' ')).not.toMatch(/Triarch Stalker|Silent King|Night Scythe/);
  }
  const activation=enemy.find(r=>r.title==='Unnatural Aggression · 2CP')!;
  expect([...activation.units!].sort()).toEqual([id('Skorpekh Destroyers'),id('Triarch Praetorians')].sort());
  expect(activation.timing).toBe('end');
  expect(activation.summary).toContain('every model gains Fights First');
  const fight=rows.find(r=>r.id==='11e-necron-cursed-reactive-charge-fight')!;
  expect(fight).toMatchObject({window:'Fight',turn:'opponent',units:activation.units});
  expect(fight.title).not.toContain('CP');
  expect(fight.summary).toContain('A failed charge gives no benefit');
  const without=generate11thReminders({...a,detachments2026:['Awakened Dynasty']});
  expect(without.some(r=>r.summary.includes('Unnatural Aggression'))).toBe(false);
  expect(new Set(rows.map(r=>r.id)).size).toBe(rows.length);
 });
});
