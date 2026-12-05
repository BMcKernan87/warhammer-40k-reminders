// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection,type Faction} from '../src/catalog';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {rosterCost2026} from '../src/datasheets-2026';
import {spaceMarineMinimumReservePoints} from '../src/space-marines-muster';
import {generate11thReminders} from '../src/reminders-11th';
import {spaceMarineCargoFormations,spaceMarineDedicatedSatisfied,spaceMarineMinimumPodPassengerPoints,spaceMarineTransportReminders} from '../src/space-marines-transports';

const id=(unit:string,n=1)=>unit+'#'+n;
const squad=(army:ArmySelection,unit:string,n=1)=>expandRoster(army).find(s=>s.id===id(unit,n))!;
function build(units:string[],faction:Faction='Space Wolves'){
 let army=individualArmy({...newSelection(faction),battleSize2026:'Strike Force' as const,detachments2026:faction==='Space Wolves'?['Saga of the Great Wolf']:['Ironstorm Spearhead']});
 for(const unit of units)army=addSelectionUnit(army,unit);
 return army;
}
const split=(army:ArmySelection)=>setKnightGear(army,id('Grey Hunters'),'Battle formation','Split unit');
const reserve=(army:ArmySelection)=>generate11thReminders(army).find(r=>r.title==='Declare Strategic Reserves')!;

it('withholds all starting choices when a declared pack cannot fill three vehicles, then restores them with another passenger',()=>{
 const army=split(build(['Grey Hunters','Drop Pod','Rhino','Rhino','Ballistus Dreadnought']));
 const card=reserve(army);
 expect(card.units).toEqual([]);
 expect(card.summary).toContain('cannot fill every Dedicated Transport');
 const fixed=reserve(addSelectionUnit(army,'Scout Squad'));
 expect(fixed.units).toContain('Ballistus Dreadnought#1');
 expect(fixed.units).toContain('Rhino#2');
 expect(fixed.summary).not.toContain('cannot fill every Dedicated Transport');
});

it('counts the two pack parts once in compulsory Pods when qualifying other formations at the reserve boundary',()=>{
 const army={...split(build(['Grey Hunters','Drop Pod','Drop Pod','Land Raider','Ballistus Dreadnought'])),battleSize2026:'Incursion' as const};
 const card=reserve(army);
 expect(card.units).toEqual(['Grey Hunters#1','Ballistus Dreadnought#1']);
 const landRaider=rosterCost2026(army).entries.find(e=>e.unit==='Land Raider')!.points!;
 expect(card.summary).toContain('Land Raider#1 ('+(300+landRaider)+' points)');
 expect(card.summary).not.toContain('depend on the unresolved points');
 expect(reserve({...army,battleSize2026:'Strike Force'}).units).toContain('Land Raider#1');
 const later=generate11thReminders(army).filter(r=>/reserve-arrival|reserve-deadline|final-reserves/.test(r.id));
 expect(later).toHaveLength(4);
 for(const r of later){
  expect(r.units).toEqual(expect.arrayContaining(['Grey Hunters#1 · Group 1','Grey Hunters#1 · Group 2']));
  expect(r.units).not.toContain('Grey Hunters#1');
 }
});

it('counts a pack’s assigned priest and enhancement before displaying an unresolved single-part option',()=>{
 let army=build(['Grey Hunters','Wolf Priest','Drop Pod','Drop Pod','Drop Pod','Impulsor','Scout Squad','Intercessor Squad']);
 army=setInstanceModelCount(setInstanceModelCount(army,id('Scout Squad'),10),id('Intercessor Squad'),10);
 army=selectUpgrade2026(setInstanceAttachment(army,id('Wolf Priest'),id('Grey Hunters')),id('Wolf Priest'),'Howlmaw');
 army=setKnightGear(split(army),id('Grey Hunters'),'Leader group','Group 2');
 const card=reserve({...army,battleSize2026:'Incursion'});
 expect(card.units).toEqual([]);
 expect(card.summary).toContain('Grey Hunters#1 · Group 1');
 expect(card.summary).not.toContain('Grey Hunters#1 · Group 2');
 expect(card.summary).not.toMatch(/90 points per (group|part)|half costs/);
 expect(reserve(army).units).toContain('Grey Hunters#1');
});

it('keeps allied seats separate from the pack and can combine an allied Immolator split with a native pack split',()=>{
 const units=['Grey Hunters','Drop Pod','Rhino','Sisters of Battle Immolator','Imperial Rhino','Sisters of Battle Squad'];
 const army=split(build(units));
 expect(reserve(army).units).toEqual(expect.arrayContaining(['Grey Hunters#1','Rhino#1','Imperial Rhino#1','Sisters of Battle Immolator#1']));
 expect(reserve(split(build(units.slice(0,-1)))).units).toEqual([]);
});

it('counts a split Grey Hunter unit exactly once when two Pods require both parts',()=>{
 const army=split(build(['Grey Hunters','Drop Pod','Drop Pod']));
 expect(spaceMarineDedicatedSatisfied(army)).toBe(true);
 expect(spaceMarineCargoFormations(army,squad(army,'Drop Pod')).map(g=>g.root.id)).toEqual(['Grey Hunters#1 · Group 1','Grey Hunters#1 · Group 2']);
 expect(spaceMarineMinimumPodPassengerPoints(army)).toBe(180);
 expect(spaceMarineMinimumReservePoints(army)).toBe(300);
});

it('keeps a split unit’s partial price unknown when one part can occupy a Pod and the other a Rhino',()=>{
 const army=split(build(['Grey Hunters','Drop Pod','Rhino']));
 expect(spaceMarineDedicatedSatisfied(army)).toBe(true);
 expect(spaceMarineMinimumPodPassengerPoints(army)).toBeNull();
 expect(spaceMarineMinimumReservePoints(army)).toBeNull();
});

it('keeps a partial price unknown with two Pods when another formation can replace one split part',()=>{
 const army=split(build(['Grey Hunters','Intercessor Squad','Drop Pod','Drop Pod']));
 expect(spaceMarineDedicatedSatisfied(army)).toBe(true);
 expect(spaceMarineMinimumPodPassengerPoints(army)).toBeNull();
});

it('proves both parts enter Pods when a Gravis formation must occupy the remaining Impulsor',()=>{
 const army=split(build(['Grey Hunters','Aggressor Squad','Drop Pod','Drop Pod','Impulsor']));
 expect(spaceMarineDedicatedSatisfied(army)).toBe(true);
 expect(spaceMarineCargoFormations(army,squad(army,'Drop Pod')).some(g=>g.root.unit==='Aggressor Squad')).toBe(false);
 expect(spaceMarineCargoFormations(army,squad(army,'Impulsor')).some(g=>g.root.unit==='Aggressor Squad')).toBe(true);
 expect(spaceMarineMinimumPodPassengerPoints(army)).toBe(180);
});

it('proves neither split part enters a Pod when the larger formations require both Pods',()=>{
 let army=build(['Grey Hunters','Intercessor Squad','Assault Intercessor Squad','Drop Pod','Drop Pod','Impulsor','Impulsor']);
 army=setInstanceModelCount(army,id('Intercessor Squad'),10);army=setInstanceModelCount(army,id('Assault Intercessor Squad'),10);army=split(army);
 expect(spaceMarineDedicatedSatisfied(army)).toBe(true);
 expect(spaceMarineCargoFormations(army,squad(army,'Drop Pod')).map(g=>g.root.id)).toContain('Grey Hunters#1 · Group 1');
 expect(spaceMarineCargoFormations(army,squad(army,'Impulsor')).map(g=>g.root.unit)).toEqual(['Grey Hunters','Grey Hunters']);
 expect(spaceMarineMinimumPodPassengerPoints(army)).toBe(340);
 expect(spaceMarineMinimumReservePoints(army)).toBe(460);
});

it('adds an attached source’s complete upgraded price once when both parts must enter Pods',()=>{
 let army=build(['Wolf Priest','Grey Hunters','Drop Pod','Drop Pod']);
 army=setInstanceAttachment(army,id('Wolf Priest'),id('Grey Hunters'));army=selectUpgrade2026(army,id('Wolf Priest'),'Howlmaw');army=split(army);
 expect(spaceMarineDedicatedSatisfied(army)).toBe(true);
 expect(rosterCost2026(army).entries.find(e=>e.id===id('Wolf Priest'))?.points).toBe(90);
 expect(spaceMarineMinimumPodPassengerPoints(army)).toBe(270);
 expect(spaceMarineMinimumReservePoints(army)).toBe(390);
 const unknown=rosterCost2026(army).entries.map(e=>e.id===id('Wolf Priest')?{...e,points:null}:e);
 expect(spaceMarineMinimumPodPassengerPoints(army,expandRoster(army),unknown)).toBeNull();
});

it('does not infer an exact cost when the remaining Dedicated Transports cannot all be filled',()=>{
 const army=split(build(['Grey Hunters','Drop Pod','Drop Pod','Rhino']));
 expect(spaceMarineDedicatedSatisfied(army)).toBe(false);
 expect(spaceMarineMinimumPodPassengerPoints(army)).toBeNull();
});

it.each(['Repulsor','Repulsor Executioner'])('prints the Black Templars %s Jump Pack two-space allowance',unit=>{
 const army=build([unit,'Captain With Jump Pack'],'Black Templars'),cargo=spaceMarineCargoFormations(army,squad(army,unit));
 expect(cargo.find(g=>g.root.unit==='Captain With Jump Pack')).toMatchObject({models:1,spaces:2});
 const reminder=spaceMarineTransportReminders(army).find(r=>r.title===id(unit)+' · Declare passengers')!;
 expect(reminder.summary).toContain('Each Jump Pack, Gravis or Terminator model uses 2 spaces');
 expect(reminder.summary).not.toContain('Cannot carry JUMP PACK');
});

it('keeps the generic Repulsor Jump Pack prohibition in its capacity reminder',()=>{
 const army=build(['Repulsor','Captain With Jump Pack'],'Space Marines');
 const reminder=spaceMarineTransportReminders(army).find(r=>r.title==='Repulsor#1 · Declare passengers')!;
 expect(reminder.summary).toContain('Cannot carry JUMP PACK');
 expect(reminder.summary).toContain('Each Gravis or Terminator model uses 2 spaces');
 expect(spaceMarineCargoFormations(army,squad(army,'Repulsor')).some(g=>g.root.unit==='Captain With Jump Pack')).toBe(false);
});
