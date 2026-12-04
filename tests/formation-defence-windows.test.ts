import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type Faction} from '../src/catalog';
import {individualArmy} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';
import {setKnightGear,knightLoadoutFor} from '../src/knight-loadouts';

function selected(faction:Faction,unit:string){
 return individualArmy(addSelectionUnit(newSelection(faction),unit));
}
const during=['Movement:own','Movement:opponent','Shooting:own','Shooting:opponent'];
describe('defensive reactions with the actual attacker, bearer and formation',()=>{
 it.each([
  ['Adeptus Custodes','Telemon Heavy Dreadnought','Guardian Eternal',false],
  ['Adeptus Custodes','Custodian Wardens','Living Fortress',true],
  ['Genestealer Cults','Kelermorph','Lone Operative',false],
  ['Chaos Knights','War Dog Karnivore','Invulnerable save',false],
  ['Orks','Ghazghkull Thraka','Invulnerable save',true],
 ] as const)('%s / %s applies %s once in each eligible window',(faction,unit,title,melee)=>{
  const rows=generate11thReminders(selected(faction,unit)).filter(r=>r.title===unit+'#1 · '+title);
  expect(rows.every(r=>r.timing==='during')).toBe(true);
  expect(rows.map(r=>r.window+':'+r.turn).sort()).toEqual([...during,...(melee?['Fight:either']:[])].sort());
 });

 it('prints the Einhyr Champion’s equipped crest only for that bearer and keeps the saved Movement checkmark',()=>{
  const unit='Einhyr Champion',faction='Leagues of Votann',id=unit+'#1';
  const army=selected(faction,unit),slot=knightLoadoutFor(faction,unit,1)!.slots.find(s=>s.choices.some(c=>c.name==='Weavefield Crest'))!;
  const withCrest=setKnightGear(army,id,slot.name,'Weavefield Crest');
  const rows=generate11thReminders(withCrest).filter(r=>r.title===id+' · Weavefield Crest');
  expect(rows).toHaveLength(5);
  expect(rows.every(r=>r.units?.length===1&&r.units[0]===id&&r.summary.includes('itself'))).toBe(true);
  expect(rows.find(r=>r.window==='Movement'&&r.turn==='own')).toMatchObject({id:'11e-votann-card:'+id+':Weavefield Crest:Movement:own:end',timing:'during'});
  const other=slot.choices.find(c=>c.name!=='Weavefield Crest')!;
  expect(generate11thReminders(setKnightGear(withCrest,id,slot.name,other.name)).some(r=>r.title===id+' · Weavefield Crest')).toBe(false);
 });
});
