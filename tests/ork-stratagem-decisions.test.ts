// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection,addSelectionUnit} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';

function army(detachment:string,...units:string[]){
 return individualArmy({...units.reduce((a,u)=>addSelectionUnit(a,u),newSelection('Orks')),battleSize2026:'Strike Force',detachments2026:[detachment]});
}
const sheet=(a:ReturnType<typeof army>)=>generate11thReminders(a);
it('uses each equipped Rapid Fire value in ordinary shooting and each charged vehicle’s actual Cleave',()=>{
 const id='Boyz#1';
 let a=army('War Horde','Warboss','Boyz','Battlewagon','Deff Dread','Dakkajet');
 a=setKnightGear(a,id,'Boy 1 · Firearm','Big Shoota');
 a=setKnightGear(a,id,'Boy 2 · Firearm','Burna');
 const own=sheet(a).find(r=>r.window==='Shooting'&&r.title===id+' · Ranged weapon profiles')!.summary;
 const weapon=(title:string)=>own.split(/(?<=\.) (?=\d+ × )/).find(s=>s.includes(' × '+title+' — '));
 expect(weapon('Big Shoota')).toContain('With Close-range Dakka (1CP), Rapid Fire 3 within 18″');
 expect(weapon('Burna')).toContain('With Close-range Dakka (1CP), Rapid Fire 1 within 6″');
 expect(sheet(a).find(r=>r.window==='Movement'&&r.title===id+' · Ranged weapon profiles')?.summary).not.toContain('Close-range Dakka');
 const response=sheet({...army('Wreckas','Warboss','Flash Gitz'),detachments2026:['War Horde','Wreckas']}).find(r=>r.title==='Flash Gitz#1 · Gun-Crazy Show-offs · weapon profiles')!;
 expect(response.summary).toContain('that enemy alone');
 expect(response.summary).not.toContain('Close-range Dakka');
 const melee=sheet(a).find(r=>r.title==='Battlewagon#1 · Melee weapon profiles')!.summary;
 expect(melee).toContain('Mow ’Em Down (1CP) gives Cleave 2');
 for(const u of ['Deff Dread','Dakkajet']){
  expect(sheet(a).find(r=>r.title===u+'#1 · Melee weapon profiles')?.summary??'').not.toContain('Mow ’Em Down');
  expect(sheet(a).filter(r=>r.title.startsWith("Mow 'em Down")).flatMap(r=>r.units)).not.toContain(u+'#1');
 }
});
it('adds Unbridled Carnage only to the charging Boyz formation including its Warboss',()=>{
 const boss='Warboss#1';
 const a=setInstanceAttachment(army('Green Tide','Warboss','Boyz','Nobz'),boss,'Boyz#1');
 const melee=(who:string)=>sheet(a).find(r=>r.title===who+' · Melee weapon profiles')!.summary;
 expect(melee(boss)).toContain('Unbridled Carnage (1CP) gives this weapon A 10 including Might Is Right');
 expect(melee('Boyz#1')).toContain('Unbridled Carnage (1CP)');
 expect(melee('Nobz#1')).not.toContain('Unbridled Carnage');
 expect(sheet(setInstanceAttachment(a,boss,null)).find(r=>r.title===boss+' · Melee weapon profiles')?.summary).not.toContain('Unbridled Carnage');
});
it('names valid recipient formations and preserves each battlefield trigger',()=>{
 const a=setInstanceAttachment(army('Runt Swarm','Gretchin','Gretchin','Warboss','Boyz','Battlewagon'),'Warboss#1','Boyz#1');
 const grot=sheet(a).find(r=>r.title.startsWith('Grot Shields'))!;
 expect(grot.units).toEqual(['Gretchin#1','Gretchin#2']);
 expect(grot.summary).toContain('Eligible formations on this roster: Boyz#1.');
 expect(grot.summary).toContain('Torrent automatically hits without a Hit roll');
 const food=sheet(army('Kult of Speed','Rukkatrukk Squigbuggies','Boyz','Warbikers')).find(r=>r.title.startsWith('Delicious Eating Squigs'))!;
 expect(food.units).toEqual(['Rukkatrukk Squigbuggies#1']);
 expect(food.summary).toContain('within 3″');
 expect(food.summary).toContain('Eligible formations on this roster: Boyz#1.');
 const green=setInstanceModelCount(army('Green Tide','Boyz','Deff Dread'),'Boyz#1',20);
 const mob=sheet(green).find(r=>r.title.startsWith('Mob Mentality'))!;
 expect(mob.units).toEqual(['Boyz#1']);
 expect(mob.summary).toContain('Boyz#1, Deff Dread#1');
 expect(sheet(setInstanceModelCount(green,'Boyz#1',10)).some(r=>r.title.startsWith('Mob Mentality'))).toBe(false);
});
it('carries the selected Walker’s Dread Power to subsequent saves, assault shooting and charge decisions',()=>{
 const a=army('Dread Mob','Deff Dread','Boyz');
 const relevant=sheet(a).filter(r=>r.summary.includes('used Dread Power'));
 expect(new Set(relevant.map(r=>r.window))).toEqual(new Set(['Movement','Shooting','Charge','Fight']));
 expect(relevant.every(r=>r.summary.includes('next turn starts: Deff Dread#1.'))).toBe(true);
 expect(sheet({...a,detachments2026:[]}).some(r=>r.summary.includes('Dread Power'))).toBe(false);
 expect(sheet(army('Dread Mob','Boyz')).some(r=>r.summary.includes('Dread Power'))).toBe(false);
});
