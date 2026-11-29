import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {rosterCost2026} from '../src/datasheets-2026';
import {gscMusterUnits,gscWarlordCandidates,identifySavedAcolytes,selectGscWarlord,gscUnitLimit} from '../src/gsc-muster';
import {gscFiringDeckModelSlots,gscGuardModelSpaces,gscMissingPassengers,gscTransportOptions} from '../src/gsc-army-transports';
import {knightJoinedBodyguard} from '../src/leader-eligibility';
import {generate11thReminders} from '../src/reminders-11th';
import {autoAttachUnambiguousInstances,expandRoster,individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';
import {initialStore,validateStore} from '../src/profiles';
import {openSavedArmies} from '../src/saved-armies';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {GSC_LEADERS} from './fixtures/gsc-leaders';

const guard='Brood Brothers Auxilia',vanguard='Final Day',troops='Cadian Shock Troops',neophytes='Neophyte Hybrids',gunner='Achilles Ridgerunners';
const build=(names:string[],detachment=guard)=>individualArmy(names.reduce((a,n)=>addSelectionUnit(a,n),{...newSelection('Genestealer Cults'),detachments2026:[detachment]} as ArmySelection));
const first=(army:ArmySelection,unit:string)=>expandRoster(army).find(s=>s.unit===unit)!;
const passengers=(a:ArmySelection,unit:string)=>gscTransportOptions(a).find(o=>o.transport.unit===unit)?.passengers;
const cost=(a:ArmySelection)=>rosterCost2026(a).knownPoints;

describe('Genestealer Cults native and conditional allied muster',()=>{
 it.each(GSC_LEADERS)('joins %s to every printed native bodyguard and rejects a foreign one',(leader,bodies)=>{
  for(const body of bodies){
   const a=autoAttachUnambiguousInstances(build([leader,body]));
   expect(knightJoinedBodyguard(a,first(a,leader))?.unit).toBe(body);
   expect(validateSelection(a)).toBe(true);
  }
  const wrong=build([leader,troops]);
  expect(()=>setInstanceAttachment(wrong,leader+'#1',troops+'#1')).toThrow();
 });
 it('counts whole Cult formations, with every attached Character occupying one space',()=>{
  const a=autoAttachUnambiguousInstances(build(['Primus','Nexos',neophytes,'Goliath Truck','Goliath Rockgrinder','Cadian Castellan']));
  expect(passengers(a,'Goliath Truck')).toEqual([neophytes+'#1']);
  expect(passengers(a,'Goliath Rockgrinder')).toEqual([]);
  expect(gscMissingPassengers(a)).toBe(false);
  expect(gscMissingPassengers(addSelectionUnit(a,'Goliath Truck'))).toBe(true);
  expect(gscMissingPassengers(setInstanceModelCount(a,neophytes+'#1',11))).toBe(true);
 });
 it('preserves Command Squad model restrictions and assigns different cargo to two dedicated Guard hulls',()=>{
  const a=build(['Chimera','Taurox Prime','Cadian Castellan',troops,'Cadian Command Squad','Cyclops Demolition Vehicle']);
  expect(passengers(a,'Taurox Prime')).toEqual(['Cadian Castellan#1']);
  expect(passengers(a,'Chimera')).toContain('Cyclops Demolition Vehicle#1');
  expect(passengers(a,'Chimera')).toContain('Cadian Command Squad#1');
  expect(gscMissingPassengers(a)).toBe(false);
  const joined=setInstanceAttachment(a,'Cadian Castellan#1',troops+'#1');
  expect(passengers(joined,'Taurox Prime')).toEqual([]);
  expect(gscMissingPassengers(joined)).toBe(true);
  expect(gscFiringDeckModelSlots('Cadian Heavy Weapons Squad','Heavy Weapon Team')).toBe(2);
  expect(gscFiringDeckModelSlots('Catachan Heavy Weapons Squad','Heavy Weapons Team')).toBe(2);
  expect(gscFiringDeckModelSlots('Krieg Heavy Weapons Squad','Heavy Weapons Gunner')).toBe(2);
  expect(gscFiringDeckModelSlots('Krieg Heavy Weapons Squad','Fire Coordinator')).toBe(1);
  expect(gscGuardModelSpaces('Cyclops Demolition Vehicle','Cyclops Demolition Vehicle')).toBe(7);
 });
 it('fits a single Monster or 20 Tyranid infantry places and rejects multi-wound formations over that allowance',()=>{
  const a=autoAttachUnambiguousInstances(build(['Tyrannocyte','Winged Hive Tyrant','Winged Tyranid Prime','Gargoyles','Hyperadapted Raveners','Raveners','Kelermorph'],vanguard));
  expect(passengers(a,'Tyrannocyte')).toEqual(['Winged Hive Tyrant#1','Gargoyles#1']);
  const detached=setInstanceAttachment(a,'Hyperadapted Raveners#1',null);
  expect(passengers(detached,'Tyrannocyte')).toContain('Raveners#1');
  const oversized=setInstanceModelCount(a,'Gargoyles#1',20);
  expect(passengers(oversized,'Tyrannocyte')).not.toContain('Gargoyles#1');
  expect(gscMissingPassengers(build(['Tyrannocyte','Tyrannocyte'],vanguard))).toBe(true);
  expect(generate11thReminders(a).map(r=>r.id)).not.toContain('11e-gsc-disembark-Tyrannocyte#1');
 });
});
