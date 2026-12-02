import {describe,expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {expandRoster,individualArmy,setInstanceAttachment} from '../src/roster-instances';
import {rosterCost2026} from '../src/datasheets-2026';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {knightDetachmentReminders} from '../src/imperial-knight-detachments';
import {imperialKnightDatasheetReminders} from '../src/imperial-knight-datasheets';
import {rosterFindings} from '../src/roster-findings';

const pal='Knight Paladin',warden='Knight Warden',dog='Armiger Helverin',rangers='Skitarii Rangers',marshal='Skitarii Marshal',priest='Tech-priest Dominus';
const army=(det:string,units:string[])=>individualArmy({...newSelection('Imperial Knights'),units:Object.fromEntries(units.map(unit=>[unit,1])),detachments2026:[det],warlordId:pal+'#1'});
describe('Imperial Knight Oaths, continuing bonds and Forgepact formations',()=>{
 it('resolves OC, Leadership and permitted rerolls in a 1,000-point Forgepact',()=>{
  const a=setInstanceAttachment({...army('Questor Forgepact',[pal,warden,dog,rangers,marshal]),battleSize2026:'Incursion'},marshal+'#1',rangers+'#1');
  expect(rosterCost2026(a).total).toBe(1000);
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  const sheet=generate11thReminders(a);
  const legacy=sheet.filter(r=>r.title==='Code Chivalric · Legacy Unsullied');
  expect(legacy.map(r=>r.window).sort()).toEqual(['Charge','Command','Fight','Movement','Shooting']);
  for(const row of legacy){
   expect(row.summary).toMatch(/Knight Paladin#1 OC 12, Ld 5\+/);
   expect(row.summary).toMatch(/Armiger Helverin#1 OC 8, Ld 6\+/);
   expect(row.units).not.toContain(rangers+'#1');
  }
  expect(sheet.find(r=>r.title==='Code Chivalric · Martial Valour'&&r.window==='Movement')).toMatchObject({turn:'opponent',units:[dog+'#1'],summary:expect.stringContaining('one Wound roll')});
  expect(sheet.find(r=>r.title==='Code Chivalric · Eager for the Challenge'&&r.turn==='opponent')?.summary).toContain('caps the modified result at 6');
 });
 it('persists marks for a legal 2,000-point Forgepact with a Tech-priest Leader and Marshal Support on the same Ranger unit',()=>{
  const start=army('Questor Forgepact',['Canis Rex',pal,'Knight Preceptor',warden,dog,'Armiger Warglaive',rangers,marshal,priest]);
  let a=setInstanceAttachment(start,marshal+'#1',rangers+'#1');
  a=setInstanceAttachment(a,priest+'#1',rangers+'#1');
  a=selectUpgrade2026(a,priest+'#1','Magos Questoris');
  expect(rosterCost2026(a).total).toBe(2000);
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  const all=generate11thReminders(a);
  expect(all.find(r=>r.title==='Cogbound Alliance · Assisted Targeting')?.units).toEqual([rangers+'#1']);
  expect(all.find(r=>r.title.includes('Magos Questoris'))?.units).toContain(pal+'#1');
  const after=knightDetachmentReminders(a,expandRoster(a).filter(s=>[rangers,marshal,priest].includes(s.unit)));
  const mark=after.filter(r=>r.title.includes('marked enemy'));
  expect(mark.map(r=>[r.window,r.turn])).toEqual([['Movement','opponent'],['Shooting','own'],['Fight','either']]);
  expect(mark.every(r=>r.units?.join()===rangers+'#1'&&r.summary.includes('rest of the battle'))).toBe(true);
  expect(after.find(r=>r.title.includes('action eligibility'))).toMatchObject({units:[rangers+'#1'],window:'Shooting',turn:'own'});
  expect(after.some(r=>r.title==='Cogbound Alliance · Assisted Targeting')).toBe(false);
 });
 it('keeps only previously granted bond effects after losing the provider and uses applicable parts during Overwatch',()=>{
  const a=army('Throne-Bonded Outriders',[pal,warden,'Cerastus Knight Atrapos',dog]);
  const left=expandRoster(a).filter(s=>s.unit===dog);
  const det=knightDetachmentReminders(a,left),rows=imperialKnightDatasheetReminders(a,left);
  expect(det.find(r=>r.title==='Driven from Their Lairs'&&r.window==='Movement')).toMatchObject({turn:'opponent',timing:'end',units:[dog+'#1']});
  expect(det.some(r=>r.title==='Use Bondsman abilities')).toBe(false);
  const snap=rows.filter(r=>r.title.includes('Bondsman) · Fire Overwatch'));
  expect(snap).toHaveLength(2);
  expect(snap.every(r=>r.units?.join()===dog+'#1'&&r.summary.includes('until the start of your next Command phase'))).toBe(true);
  expect(snap.find(r=>r.title.includes(warden))?.summary).toContain('Snap shots cannot score Critical Hits');
  expect(snap.find(r=>r.title.includes('Atrapos'))?.summary).toContain('Snap shooting prohibits Hit re-rolls');
  expect(rows.some(r=>r.title===warden+'#1 · Ranged weapon profiles')).toBe(false);
  expect(knightDetachmentReminders(army('Throne-Bonded Outriders',[dog]),left).some(r=>r.title==='Driven from Their Lairs')).toBe(false);
 });
 it('keeps an Unstoppable Warrior’s shoot and charge permissions off the Armiger',()=>{
  const a=army('Questoris Companions',[pal,dog]);
  const rows=generate11thReminders(a).filter(r=>r.title.includes('Unstoppable Warrior · after Falling Back'));
  expect(rows.map(r=>r.window)).toEqual(['Shooting','Charge']);
  expect(rows.every(r=>r.turn==='own'&&r.units?.join()===pal+'#1'&&r.summary.includes('Only if'))).toBe(true);
 });
});
