import {describe,expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {individualArmy,expandRoster,setInstanceAttachment} from '../src/roster-instances';
import {chaosKnightDatasheetReminders} from '../src/chaos-knight-datasheets';
import {generate11thReminders} from '../src/reminders-11th';
import {rosterFindings} from '../src/roster-findings';

const castigator='Chaos Cerastus Knight Castigator',styrix='Chaos Questoris Knight Styrix',dog='War Dog Huntsman';
const army=(det:string,units:string[],lord:string)=>individualArmy({...newSelection('Chaos Knights'),units:Object.fromEntries(units.map(unit=>[unit,1])),detachments2026:[det],warlordId:lord+'#1'});
describe('printed Chaos Knight datasheet effects on later attacks',()=>{
 it('clears Castigator suppression with its source and preserves the Styrix pin until its printed expiry',()=>{
  const a=army('Traitoris Lance',[castigator,styrix,dog],castigator);
  const active=generate11thReminders(a);
  const suppressed=active.filter(r=>r.title.includes('Storm of Bolts · suppressed'));
  expect(suppressed.map(r=>[r.window,r.turn])).toEqual(expect.arrayContaining([['Movement','either'],['Shooting','opponent'],['Fight','either']]));
  expect(suppressed.every(r=>r.units?.join()===castigator+'#1'&&r.summary.includes('while this Castigator remains on the battlefield'))).toBe(true);
  const remaining=expandRoster(a).map(s=>s.unit===dog?s:{...s,models:0});
  const after=chaosKnightDatasheetReminders(a,remaining);
  expect(after.some(r=>r.title.includes('Storm of Bolts')||r.title.startsWith(styrix+'#1 · Ranged'))).toBe(false);
  const pin=after.filter(r=>r.title.includes('Grav-pinned · enemy'));
  expect(pin.map(r=>[r.window,r.turn])).toEqual([['Movement','opponent'],['Charge','either']]);
  expect(pin.every(r=>r.units?.join()===styrix+'#1'&&r.summary.includes('end of your opponent’s next turn'))).toBe(true);
  expect(pin[0].summary).toContain('subtract 2″ from its Move');
  expect(pin[1].summary).toContain('subtract 2 from its Charge rolls');
  const other=army('Traitoris Lance',[castigator,dog],castigator);
  expect(generate11thReminders(other).some(r=>r.title.includes('Grav-pinned'))).toBe(false);
 });
 it('applies printed dog abilities and living War Dog auras to ordinary attacks on death, keeping snap fire distinct',()=>{
  const a=army('Houndpack Lance',['Knight Desecrator','Knight Rampager',dog,'War Dog Executioner','War Dog Brigand'],'Knight Desecrator');
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  const all=generate11thReminders(a);
  const rage=(id:string)=>all.filter(r=>r.title===id+'#1 · Animalistic Rage · equipped attacks');
  for(const row of rage(dog)){
   expect(row.summary).toMatch(/Huntsman:.*re-roll Wound rolls against Monster or Vehicle/);
   expect(row.summary).toMatch(/Taskmaster.*9″.*12″.*chooses to shoot, affected models re-roll ranged Hit rolls of 1/);
   expect(row.summary).toMatch(/Frenzied Rampage.*chooses to fight, affected models re-roll melee Hit rolls of 1/);
  }
  expect(rage('War Dog Executioner')[0].summary).toMatch(/Executioner:.*below half-strength.*last model.*3″/);
  expect(rage('War Dog Brigand')[0].summary).toMatch(/Brigand: Ranged attacks.*Ignores Cover/);
  const lost=chaosKnightDatasheetReminders(a,expandRoster(a).filter(r=>r.unit!=='Knight Desecrator'));
  expect(lost.filter(r=>r.title.includes('Animalistic Rage · equipped attacks')).every(r=>!r.summary.includes('Taskmaster'))).toBe(true);
  expect(all.filter(r=>r.window==='Movement'&&r.title.endsWith('Ranged weapon profiles')).every(r=>!r.summary.includes('Taskmaster'))).toBe(true);
  expect(generate11thReminders({...a,detachments2026:['Traitoris Lance']}).some(r=>r.title.includes('Animalistic Rage · equipped attacks'))).toBe(false);
 });
 it('retains a surviving original Leader’s grants after Bodyguard loss and clears them when the source is lost',()=>{
  let a=army('Iconoclast Fiefdom',['Knight Desecrator','Accursed Cultists','Dark Commune'],'Knight Desecrator');
  a=setInstanceAttachment(a,'Dark Commune#1','Accursed Cultists#1');
  expect(generate11thReminders(a).some(r=>r.title.includes('Faithful Flock')&&r.units?.includes('Accursed Cultists#1'))).toBe(true);
  const commanderOnly=chaosKnightDatasheetReminders(a,expandRoster(a).filter(r=>r.unit!=='Accursed Cultists'));
  expect(commanderOnly.find(r=>r.title.includes('Faithful Flock'))).toMatchObject({units:['Dark Commune#1'],summary:expect.stringContaining('after Bodyguard loss')});
  expect(commanderOnly.filter(r=>r.title.includes('Dark Ritual')).every(r=>r.units?.join()==='Dark Commune#1')).toBe(true);
  const bodyOnly=chaosKnightDatasheetReminders(a,expandRoster(a).filter(r=>r.unit!=='Dark Commune'));
  expect(bodyOnly.some(r=>r.title.includes('Faithful Flock')||r.title.includes('Dark Ritual'))).toBe(false);
 });
});
