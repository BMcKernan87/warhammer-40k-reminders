import {describe,expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {individualArmy,expandRoster,setInstanceAttachment} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';
import {chaosKnightDetachmentReminders} from '../src/chaos-knight-detachments';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {rosterFindings} from '../src/roster-findings';

const titan='Knight Tyrant',dog='War Dog Huntsman',cult='Cultist Mob',accursed='Accursed Cultists',commune='Dark Commune',fire='Cultist Firebrand';
const army=(det:string,units:string[])=>individualArmy({...newSelection('Chaos Knights'),detachments2026:[det],
 units:Object.fromEntries(units.map(u=>[u,1])),warlordId:titan+'#1'});
describe('Chaos Knight lasting effects and formation targets',()=>{
 it('checks the whole joined Damned formation before offering Dark Sacrifice',()=>{
  let a=army('Iconoclast Fiefdom',[titan,cult,accursed,commune,fire]);
  a=setInstanceAttachment(a,fire+'#1',cult+'#1');
  a=setInstanceAttachment(a,commune+'#1',accursed+'#1');
  const list=generate11thReminders(a);
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  expect(list.find(r=>r.title.includes('Dark Sacrifice'))).toMatchObject({turn:'own',window:'Command',units:[cult+'#1'],summary:expect.stringContaining('Eligible Knights: Knight Tyrant#1')});
  expect(list.find(r=>r.title==='Wretched Thralls')?.units?.sort()).toEqual([accursed+'#1',cult+'#1'].sort());
  const after=chaosKnightDetachmentReminders(a,expandRoster(a).filter(m=>m.unit!==titan));
  expect(after.some(r=>r.title.includes('Dark Sacrifice'))).toBe(false);
  const mark=after.filter(r=>r.title.includes('attacks against a marked enemy'));
  expect(mark.map(r=>[r.window,r.turn])).toEqual([['Shooting','own'],['Fight','either']]);
  expect(mark.every(r=>r.summary.includes('Critical Hit')&&r.units?.length===2)).toBe(true);
  expect(chaosKnightDetachmentReminders(army('Iconoclast Fiefdom',[cult]),[{unit:cult,id:cult+'#1'}]).some(r=>r.title.includes('attacks against a marked enemy'))).toBe(false);
 });
 it.each([
  ['Bastions of Tyranny','Pitiless Focus',titan,false],
  ['Helhunt Lance','Contemptuous Volleys',titan,true],
  ['Houndpack Lance','Cunning Hunter',dog,true],
 ] as const)('applies the %s Fall Back permission to later decisions without charging twice',(det,strat,unit,canCharge)=>{
  const list=generate11thReminders(army(det,[titan,dog,'War Dog Stalker','War Dog Brigand']));
  const follow=list.filter(r=>r.title.startsWith(strat+' · ')&&!r.title.includes('CP'));
  expect(follow.map(r=>r.window)).toEqual(canCharge?['Shooting','Charge']:['Shooting']);
  expect(follow.every(r=>r.turn==='own'&&r.units?.includes(unit+'#1')&&r.summary.includes('Only if this unit used '+strat))).toBe(true);
  if(det==='Houndpack Lance')expect(follow.some(r=>r.units?.includes(titan+'#1'))).toBe(false);
  if(det==='Bastions of Tyranny')expect(follow.some(r=>r.units?.includes(dog+'#1'))).toBe(false);
 });
 it('retains a prior enemy effect after the original Knight is lost and respects its expiry',()=>{
  const bastion=army('Bastions of Tyranny',[titan,dog]);
  const later=chaosKnightDetachmentReminders(bastion,expandRoster(bastion).filter(s=>s.unit!==titan));
  const suppressed=later.filter(r=>r.title.includes('suppressed attacks'));
  expect(suppressed.map(r=>r.window)).toEqual(['Movement','Shooting','Fight']);
  expect(suppressed.every(r=>r.units?.join()===titan+'#1'&&r.summary.includes('start of your next Command phase'))).toBe(true);
  expect(suppressed[0].summary).toContain('Snap shots use unmodified Hit rolls');
  const infernal=army('Infernal Lance',[titan,dog]);
  const burn=generate11thReminders(infernal).filter(r=>r.title.includes('Balefire · aflame'));
  expect(burn.map(r=>[r.window,r.turn])).toEqual([['Movement','opponent'],['Charge','either']]);
  expect(burn[0].summary).toMatch(/failed its Battle-shock test.*subtract 2″.*Move characteristic/);
  expect(burn[1].summary).toMatch(/subtract 2 from its Charge rolls.*end of your opponent’s next turn/);
  expect(generate11thReminders(bastion).some(r=>r.title.includes('Balefire · aflame'))).toBe(false);
 });
 it('applies the selected bearer’s personal surge test or armour to the attack that triggers it',()=>{
  const base=army('Infernal Lance',[titan,dog]);
  const engine=generate11thReminders(selectUpgrade2026(base,titan+'#1','Blasphemous Engine'));
  const end=engine.filter(r=>r.title.startsWith('Profane Symbiosis'));
  expect(end).toHaveLength(5);
  expect(end.every(r=>r.timing==='end'&&r.summary.includes('suffering D3 mortal wounds on failure')&&r.summary.includes('Knight Tyrant#1 re-roll its own Leadership test'))).toBe(true);
  const fort=engine.find(r=>r.title==='Malefic Surge · Unnatural Fortitude'&&r.window==='Movement');
  expect(fort).toMatchObject({turn:'either',summary:expect.stringMatching(/Fire Overwatch.*5\+ invulnerable save or Feel No Pain 6\+/)});
  const fused=generate11thReminders(selectUpgrade2026(base,titan+'#1','Fleshmetal Fusion'));
  expect(fused.find(r=>r.window==='Movement'&&r.title.includes('Fleshmetal Fusion'))).toMatchObject({units:[titan+'#1'],summary:expect.stringMatching(/Toughness.*Damage 1 attacks/)});
  expect(fused.find(r=>r.title.startsWith('Profane Symbiosis'))?.summary).not.toContain('Blasphemous Engine');
 });
});
