import {describe,expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {expandRoster,individualArmy} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {knightDetachmentReminders} from '../src/imperial-knight-detachments';
import {rosterCost2026} from '../src/datasheets-2026';
const destrier='Knight Destrier',pal='Knight Paladin',dog='Armiger Helverin';
const army=(det:string,units:Record<string,number>,warlord=pal)=>individualArmy({...newSelection('Imperial Knights'),units,detachments2026:[det],warlordId:warlord+'#1'});
describe('equipped Imperial Knight enhancements',()=>{
 it('combines each separate printed attack modifier and retains it only for the purchased copy',()=>{
  const first=army('Freeblade Company',{[destrier]:2},destrier),id=destrier+'#2';
  const pair=setKnightGear(setKnightGear(first,id,'Bombard arm','Thundershock spear'),id,'Gatling arm','Bellatus reaper chainsword');
  const paid=selectUpgrade2026(pair,id,'Bringer of Justice');
  const list=generate11thReminders(paid),melee=(copy:number)=>list.find(r=>r.title===destrier+'#'+copy+' · Melee weapon profiles')?.summary;
  expect(rosterCost2026(paid).total-rosterCost2026(pair).total).toBe(30);
  expect(melee(2)).toMatch(/Bellatus reaper chainsword – sweep.*?A 14 \(Thundercharge \+ Bringer of Justice, printed 10 \+ 2 \+ 2\)/);
  expect(melee(2)).toMatch(/Titanic feet.*?A 8 \(Thundercharge \+ Bringer of Justice, printed 4 \+ 2 \+ 2\), WS 4\+/);
  expect(melee(1)).toContain('Titanic feet — A 4, WS 4+');
  const gun=setKnightGear(paid,id,'Gatling arm','Chastiser gatling cannon');
  const remaining=generate11thReminders(gun).find(r=>r.title===id+' · Melee weapon profiles')?.summary;
  expect(remaining).toContain('Bringer of Justice, printed 4 + 2');
  expect(remaining).not.toContain('Thundercharge');
  expect(generate11thReminders(selectUpgrade2026(pair,id,'Hunter’s Eye')).find(r=>r.title===id+' · Ranged weapon profiles')?.summary).toContain('Ignores Cover');
 });
 it('carries only the selected Knight’s Stealth through the next Movement boundary, even after the original bearer is lost',()=>{
  const a=selectUpgrade2026(army('Valourstrike Lance',{[pal]:1,[dog]:1}),pal+'#1','Bearer of the Evanescent Ion');
  const later=knightDetachmentReminders(a,expandRoster(a).filter(s=>s.unit===dog));
  const ion=later.filter(r=>r.title.includes('Evanescent Ion · selected Knight'));
  expect(ion.map(r=>[r.window,r.turn])).toEqual([['Movement','opponent'],['Shooting','either'],['Fight','either']]);
  expect(ion.every(r=>r.units?.join()===dog+'#1'&&r.summary.includes('until the start of your next Movement phase'))).toBe(true);
  expect(later.some(r=>r.title===pal+'#1 · Bearer of the Evanescent Ion')).toBe(false);
 });
 it('uses eligible enemy Fight and Charge reactions for Martial Tuition and Herald of Triumph',()=>{
  const a=selectUpgrade2026(army('Spearhead-at-arms',{[pal]:1,[dog]:1,'Armiger Warglaive':1}),pal+'#1','Martial Tuition');
  const tuition=generate11thReminders(a).filter(r=>r.title.includes('Martial Tuition'));
  expect(tuition).toHaveLength(1);
  expect(tuition[0]).toMatchObject({window:'Fight',turn:'opponent',summary:expect.stringMatching(/0CP.*after an enemy resolves its attacks.*must fight next/),units:[dog+'#1','Armiger Warglaive#1']});
  const b=selectUpgrade2026(army('Questoris Companions',{[pal]:1}),pal+'#1','Herald of Triumph');
  expect(generate11thReminders(b).find(r=>r.title.includes('Herald of Triumph'))).toMatchObject({window:'Charge',turn:'either',summary:expect.stringContaining('completed Heroic Intervention charge')});
 });
 it('limits random Attack rerolls to the actual equipped weapons and defensive-line OC to eligible Armigers',()=>{
  const a=selectUpgrade2026(army('Dominus Foebreakers',{'Knight Castellan':1},'Knight Castellan'),'Knight Castellan#1','Archeotech Autoloaders');
  const rolls=generate11thReminders(a).filter(r=>r.title.includes('Archeotech Autoloaders'));
  expect(rolls).toHaveLength(1);
  expect(rolls[0]).toMatchObject({window:'Shooting',summary:expect.stringMatching(/random Attacks include.*Volcano lance/i)});
  const b=selectUpgrade2026(army('Gate Warden Lance',{[pal]:1,[dog]:1}),pal+'#1','Acquisitor-at-Arms');
  const oc=generate11thReminders(b).filter(r=>r.title.includes('Acquisitor-at-Arms'));
  expect(oc).toHaveLength(5);
  expect(oc.every(r=>r.units?.join()===dog+'#1'&&r.timing==='end'&&r.summary.includes('printed OC is 10'))).toBe(true);
 });
});
