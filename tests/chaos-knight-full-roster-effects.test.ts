import {describe,it,expect} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {individualArmy} from '../src/roster-instances';
import {rosterCost2026} from '../src/datasheets-2026';
import {rosterFindings} from '../src/roster-findings';
import {generate11thReminders} from '../src/reminders-11th';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {setKnightGear} from '../src/knight-loadouts';

const brigand='War Dog Brigand',hunter='War Dog Huntsman',executioner='War Dog Executioner';
function army(detachments:string[],units:Record<string,number>,warlord:string):ArmySelection{
 return individualArmy({...newSelection('Chaos Knights'),units,detachments2026:detachments,warlordId:warlord+'#1'});
}
const houndpack=()=>{
 const a=army(['Houndpack Lance'],{[brigand]:2,[hunter]:2,'War Dog Moirax':1,'War Dog Karnivore':2},brigand);
 return selectUpgrade2026({...a,battleSize2026:'Incursion',chaosWarDogCharacterIds:[brigand+'#1',hunter+'#1','War Dog Moirax#1']},brigand+'#1','Final Howl (Aura)');
};
const hunting=()=>selectUpgrade2026(army(['Hunting Warpack','Lords of Dread'],{'Knight Desecrator':2,'Knight Rampager':1,'Knight Tyrant':1,[brigand]:1,[hunter]:1,[executioner]:1,'War Dog Karnivore':1},'Knight Desecrator'),hunter+'#1','Soul-Spoor Auspicator');

describe('Chaos Knight Dreads and equipped weapons on mustered armies',()=>{
 it('keeps a 1,000-point Houndpack’s outgoing snap fire separate from the destroyed War Dog’s ordinary return attacks',()=>{
  const a=houndpack(),list=generate11thReminders(a);
  expect(rosterCost2026(a).total).toBe(1000);
  expect(rosterFindings(a).filter(r=>r.severity==='error')).toEqual([]);
  const snap=list.find(r=>r.id==='11e-chaos-knight-doom-Movement');
  expect(snap).toMatchObject({turn:'opponent',timing:'end',summary:expect.stringMatching(/Fire Overwatch.*Wound rolls.*battle-shocked.*unmodified snap-shot Hit rolls/)});
  expect(snap?.units).toHaveLength(7);
  const rage=list.filter(r=>r.title===hunter+'#2 · Animalistic Rage · equipped attacks');
  expect(rage.map(r=>[r.window,r.turn])).toEqual([['Shooting','opponent'],['Fight','either']]);
  for(const r of rage){
   expect(r.summary).toMatch(/before being selected to attack.*choose to shoot or fight.*only if eligible.*normal Hit rolls/i);
   expect(r.summary).toMatch(/Daemonbreath spear.*18″, A 2, BS 3\+, S 12, AP -4, D D6/);
   expect(r.summary).toMatch(/Reaper chaintalon – strike.*A 4, WS 3\+.*Reaper chaintalon – sweep.*A 8, WS 3\+/);
  }
  expect(list.find(r=>r.title==='Marked Prey · attacks')).toMatchObject({summary:expect.stringContaining('choose Lethal Hits or Sustained Hits 1')});
  expect(list.some(r=>r.title==='Marked Prey · Animalistic Rage')).toBe(false);
  expect(new Set(list.map(r=>r.id)).size).toBe(list.length);
 });
 it('uses 2,000 actual points, bearer-only ranges, and current control for qualifying Characters',()=>{
  const a=setKnightGear(hunting(),hunter+'#1','Hull weapon','Daemonbreath meltagun');
  expect(rosterCost2026(a).total).toBe(2000);
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  const list=generate11thReminders(a),title=hunter+'#1 · Ranged weapon profiles';
  for(const r of list.filter(r=>r.title===title)){
   expect(r.summary).toMatch(/Daemonbreath meltagun.*18″ \(including Soul-Spoor Auspicator, half range 9″\)/);
   expect(r.summary).toMatch(/Daemonbreath spear.*24″ \(including Soul-Spoor Auspicator, half range 12″\)/);
   expect(r.summary).not.toContain('Diabolus heavy stubber');
  }
  const court=list.filter(r=>r.title==='Tyrannical Court');
  expect(court.map(r=>r.window)).toEqual(['Command','Movement','Shooting','Charge','Fight']);
  expect(court.every(r=>r.turn==='either'&&r.timing==='end'&&r.summary.includes('Knight Desecrator#2 OC 12 (printed 10 + 2)'))).toBe(true);
  expect(court.every(r=>!r.units?.includes(hunter+'#1'))).toBe(true);
  expect(list.find(r=>r.id==='11e-chaos-knight-doom-Movement')?.units?.some(id=>id.startsWith('Knight '))).toBe(false);
  expect(list.some(r=>r.title.includes('Animalistic Rage'))).toBe(false);
  const stock=generate11thReminders(selectUpgrade2026(a,hunter+'#1',null));
  expect(stock.find(r=>r.title===title)?.summary).toContain('12″, A 1, BS 3+, S 9, AP -4');
 });
 it('applies Dread auras to the actual Knight models in every phase and keeps Damned allies outside them',()=>{
  const list=generate11thReminders(army(['Iconoclast Fiefdom'],{'Knight Desecrator':1,[hunter]:1,'Cultist Mob':1},'Knight Desecrator'));
  const terror=list.filter(r=>r.title==='Deathly Terror');
  expect(terror).toHaveLength(5);
  for(const r of terror){
   expect(r.turn).toBe('either');
   expect(r.units).toEqual(['Knight Desecrator#1',hunter+'#1']);
   expect(r.summary).toMatch(/9″.*not an Aura.*Dominion does not extend/);
  }
  const dark=list.filter(r=>r.title==='Darkness · Stealth');
  expect(dark).toEqual([expect.objectContaining({window:'Shooting',turn:'opponent',summary:expect.stringContaining('more than 12″')})]);
  expect(list.find(r=>r.title==='Despair · force Battle-shock')).toMatchObject({turn:'own',window:'Command',units:['Knight Desecrator#1']});
  expect(list.find(r=>r.title==='Dismay · Battle-shock step')).toMatchObject({turn:'opponent',window:'Command'});
 });
 it('restricts a War Dog upgrade and the reactive Charge reroll to the chosen copy and legal phase',()=>{
  const a=army(['Hunting Warpack','Lords of Dread'],{'Knight Desecrator':1,[executioner]:2},'Knight Desecrator');
  const b=selectUpgrade2026(selectUpgrade2026(a,executioner+'#1','Snarling Rivalry'),'Knight Desecrator#1','Throne Mechanicum of Skulls');
  const rows=generate11thReminders(b);
  const weapons=(n:number)=>rows.filter(r=>r.title===executioner+'#'+n+' · Ranged weapon profiles');
  expect(weapons(1)).toHaveLength(2);
  expect(weapons(1).every(r=>/2 × War Dog autocannon.*Ignores Cover.*48″, A 4/.test(r.summary))).toBe(true);
  expect(weapons(2).every(r=>!r.summary.includes('Ignores Cover'))).toBe(true);
  const charges=rows.filter(r=>r.title==='Knight Desecrator#1 · Throne Mechanicum of Skulls');
  expect(charges.some(r=>r.turn==='opponent'&&r.timing==='end'&&/Heroic Intervention.*re-roll its Charge roll/.test(r.summary))).toBe(true);
  expect(charges.find(r=>r.turn==='own')?.summary).toContain('Once per battle in your Charge phase');
 });
});
