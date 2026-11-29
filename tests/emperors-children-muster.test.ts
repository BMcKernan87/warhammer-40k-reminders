// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {rosterCost2026,verifiedUnitSizes2026} from '../src/datasheets-2026';
import {EMPERORS_CHILDREN_SHEETS,emperorsChildrenMusterUnits} from '../src/emperors-children-data';
import {emperorsChildrenUnitLimit,emperorsChildrenWarlordCandidates,resolvedEmperorsChildrenWarlord,selectEmperorsChildrenWarlord} from '../src/emperors-children-muster';
import {emperorsChildrenCargoFormations,emperorsChildrenFormations,emperorsChildrenTransportReminders} from '../src/emperors-children-transports';
import {emperorsChildrenLoadout} from '../src/emperors-children-loadouts';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';
import {initialStore} from '../src/profiles';
import {openSavedArmies} from '../src/saved-armies';
import {availableUpgrades2026,selectUpgrade2026} from '../src/upgrades-2026';

const build=(units:string[],d='Carnival of Excess',size:ArmySelection['battleSize2026']='Strike Force')=>{
 let a=individualArmy({...newSelection('Emperor’s Children'),detachments2026:[d],battleSize2026:size});for(const u of units)a=addSelectionUnit(a,u);return a;
};
const id=(s:string)=>s+'#1',find=(a:ArmySelection,s:string)=>a.instances!.find(x=>x.unit===s)!;
it('musters and pays the correct next points bracket for all source sizes of the 23 Legion and Carnival cards',()=>{
 expect(EMPERORS_CHILDREN_SHEETS).toHaveLength(23);
 for(const sheet of EMPERORS_CHILDREN_SHEETS){
  const a=build([sheet.unit]),sizes=verifiedUnitSizes2026(a,sheet.unit)!;
  for(const size of sizes){
   const selected=setInstanceModelCount(a,id(sheet.unit),size);
   expect(validateSelection(selected)).toBe(true);
   expect(rosterCost2026(selected).entries[0].points).toBe(sheet.pointsBySize![sheet.sizes.find(s=>s>=size)!]);
  }
 }
});
it('retains whole attached formations and weights only the actual Terminators and Flawless Blades in a Land Raider',()=>{
 let a=build(['Chaos Rhino','Chaos Land Raider','Flawless Blades','Lord Exultant','Chaos Terminators','Lord Kakophonist','Tormentors','Sorcerer'],'Court of the Phoenician');
 expect(()=>setInstanceAttachment(a,id('Lord Exultant'),id('Flawless Blades'))).toThrow();
 a=selectUpgrade2026(a,id('Lord Exultant'),'Exalted Patron');
 a=setInstanceAttachment(a,id('Lord Exultant'),id('Flawless Blades'));
 a=setInstanceAttachment(a,id('Lord Kakophonist'),id('Chaos Terminators'));
 a=setInstanceAttachment(a,id('Sorcerer'),id('Tormentors'));
 a=setInstanceModelCount(a,id('Flawless Blades'),6);
 const groups=emperorsChildrenCargoFormations(a,find(a,'Chaos Land Raider'));
 expect(groups.map(g=>[g.root.unit,g.spaces])).toEqual([['Flawless Blades',13],['Chaos Terminators',11],['Tormentors',6]]);
 expect(emperorsChildrenCargoFormations(a,find(a,'Chaos Rhino')).map(g=>g.root.unit)).toEqual(['Tormentors']);
 expect(availableUpgrades2026(a,find(a,'Lord Exultant')).map(u=>u.name)).toContain('Exalted Patron');
 a=selectUpgrade2026(a,id('Lord Exultant'),null);expect(find(a,'Lord Exultant').attachedTo).toBeUndefined();
});
it('migrates every saved profile using the former straight apostrophe detachment without rebuilding its squads',()=>{
 const old=build(['Fulgrim','Noise Marines'],"Slaanesh's Chosen");
 const restored=openSavedArmies(JSON.parse(JSON.stringify(initialStore(old))));
 expect(restored.retained).toEqual([]);const curr=restored.store.profiles[0].army;
 expect(curr.detachments2026).toEqual(['Slaanesh’s Chosen']);expect(curr.instances).toEqual(old.instances);
});
