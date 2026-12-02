import {describe,expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {individualArmy} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';
import {generate11thReminders} from '../src/reminders-11th';
import {rosterCost2026} from '../src/datasheets-2026';
import {rosterFindings} from '../src/roster-findings';
const knight='Knight Destrier',id=knight+'#2';
const army=(units:Record<string,number>,warlord:string)=>individualArmy({...newSelection('Imperial Knights'),units,detachments2026:['Questor Forgepact'],warlordId:warlord+'#1'});
describe('equipped Imperial Knight profiles in the phase sheet',()=>{
 it('applies Thundercharge to every equipped melee mode and the feet only on the copy bearing both arms',()=>{
  const a=army({[knight]:2},knight);
  const sword=setKnightGear(a,id,'Gatling arm','Bellatus reaper chainsword');
  const pair=setKnightGear(sword,id,'Bombard arm','Thundershock spear');
  expect(rosterFindings(pair).filter(f=>f.severity==='error')).toEqual([]);
  expect(rosterCost2026(a).total).toBe(rosterCost2026(pair).total);
  const rows=generate11thReminders(pair);
  const melee=(n:number)=>rows.find(r=>r.title===knight+'#'+n+' · Melee weapon profiles');
  expect(melee(2)).toMatchObject({window:'Fight',turn:'either'});
  const text=melee(2)?.summary;
  for(const [name,before,after] of [['Bellatus reaper chainsword – strike',5,7],['Bellatus reaper chainsword – sweep',10,12],['Thundershock spear – strike',4,6],['Thundershock spear – sweep',8,10],['Titanic feet',4,6]] as const){
   expect(text).toMatch(new RegExp(name+'.*?A '+after+' \\(Thundercharge, printed '+before+' \\+ 2\\)'));
  }
  expect(melee(1)?.summary).toContain('Titanic feet — A 4, WS 4+');
  expect(rows.some(r=>r.window==='Movement'&&r.title.includes('Ranged weapon profiles'))).toBe(false);
  expect(generate11thReminders(sword).find(r=>r.title===id+' · Melee weapon profiles')?.summary).not.toContain('Thundercharge');
 });
 it('only presents the pilot’s printed melee and ranged weapons for a Canis Rex on foot, including legal snap shooting',()=>{
  const a=army({'Canis Rex':1,'Armiger Helverin':1},'Canis Rex');
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  const rows=generate11thReminders(a),profile=rows.filter(r=>r.title.includes('Sir Hekhtur')&&r.title.includes('weapon profiles'));
  expect(profile.map(r=>[r.window,r.turn])).toEqual(expect.arrayContaining([['Shooting','own'],['Movement','opponent'],['Fight','either']]));
  expect(profile).toHaveLength(3);
  expect(profile.every(r=>r.units?.join()==='Canis Rex#1'&&r.source.endsWith('/Sir-Hekhtur')&&r.summary.includes('alive on foot after Canis Rex was destroyed'))).toBe(true);
  expect(profile.find(r=>r.window==='Movement')?.summary).toContain('12″, A 1, BS 2+, S 5, AP -1, D 2');
  expect(profile.find(r=>r.window==='Fight')?.summary).toContain('A 2, WS 2+, S 3, AP 0, D 1');
  expect(rows.some(r=>r.title==='Canis Rex#1 · Ranged weapon profiles'&&r.window==='Movement')).toBe(false);
  expect(rows.find(r=>r.title==='Armiger Helverin#1 · Ranged weapon profiles'&&r.window==='Movement')?.turn).toBe('opponent');
  expect(generate11thReminders(army({'Knight Paladin':1},'Knight Paladin')).some(r=>r.title.includes('Sir Hekhtur'))).toBe(false);
 });
});
