import {describe,it,expect} from 'vitest';
import {newSelection,addSelectionUnit,validateSelection,removeSelectionUnit} from '../src/catalog';
import {individualArmy,expandRoster,setInstanceAttachment,autoAttachUnambiguousInstances,removeRosterInstance} from '../src/roster-instances';
import {necronUnitLimit,legalWarlordCandidates,resolvedWarlord,selectWarlord,unresolvedSupports,NECRON_EPIC_HEROES_11E} from '../src/necron-muster-legality';
import {NECRON_SUPPORTS} from '../src/attachments';
import {generate11thReminders} from '../src/reminders-11th';
const army=(...units:string[])=>individualArmy(units.reduce((a,u)=>addSelectionUnit(a,u),newSelection('Necrons')));
const id=(a:ReturnType<typeof army>,unit:string)=>expandRoster(a).find(s=>s.unit===unit)!.id;
describe('11e Necron mustering',()=>{
 it('does not guess among two eligible destinations or allow a second Support slot',()=>{
  const a=army('Technomancer','Plasmancer','Immortals','Necron Warriors');
  expect(unresolvedSupports(autoAttachUnambiguousInstances(a))).toHaveLength(2);
  const b=setInstanceAttachment(a,id(a,'Technomancer'),id(a,'Immortals'));
  expect(()=>setInstanceAttachment(b,id(a,'Plasmancer'),id(a,'Immortals'))).toThrow();
  expect(unresolvedSupports(autoAttachUnambiguousInstances(b))).toHaveLength(0);
 });
 it('detects malformed imported Support links and resolves removal without losing the draft',()=>{
  const a=army('Technomancer','Immortals','Doomsday Ark');
  const b={...a,instances:expandRoster(a).map(s=>s.unit==='Technomancer'?{...s,attachedTo:id(a,'Doomsday Ark')}:s)};
  expect(unresolvedSupports(b)).toHaveLength(1);
  const c=setInstanceAttachment(a,id(a,'Technomancer'),id(a,'Immortals'));
  const d=removeRosterInstance(c,id(c,'Immortals'));
  expect(unresolvedSupports(d)).toHaveLength(1);
  expect(validateSelection(d)).toBe(true);
 });
 it('retains the chosen Warlord across edits and restricts Warlord-targeted stratagems',()=>{
  let a=army('Overlord','Royal Warden','Immortals');
  a=selectWarlord(a,id(a,'Royal Warden'));
  const b={...a,detachments2026:['Hypercrypt Legion']};
  expect(generate11thReminders(b).find(r=>r.title.includes('Reanimation Crypts'))?.units).toEqual([id(b,'Royal Warden')]);
  const c={...a,detachments2026:['Obeisance Phalanx']};
  expect(generate11thReminders(c).filter(r=>r.title.includes('Your Time Is Nigh')).every(r=>r.units?.[0]===id(c,'Royal Warden'))).toBe(true);
  expect(generate11thReminders({...army('Transcendent C’tan'),detachments2026:['Hypercrypt Legion']}).some(r=>r.title.includes('Reanimation Crypts'))).toBe(false);
  expect(resolvedWarlord(removeRosterInstance(a,id(a,'Royal Warden')))?.unit).toBe('Overlord');
 });
});
