// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {rosterCost2026,verifiedUnitSizes2026} from '../src/datasheets-2026';
import {GREY_KNIGHTS_SHEETS,greyKnightsMusterUnits} from '../src/grey-knights-data';
import {greyKnightsCargoFits,greyKnightsCargoFormations,greyKnightsFormations} from '../src/grey-knights-transports';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';
import {greyKnightsLoadout} from '../src/grey-knights-loadouts';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {initialStore} from '../src/profiles';
import {openSavedArmies} from '../src/saved-armies';

const id=(unit:string)=>unit+'#1';
function build(units:string[],size:ArmySelection['battleSize2026']='Strike Force'){
 let a=individualArmy({...newSelection('Grey Knights'),detachments2026:['Brotherhood Strike'],battleSize2026:size});
 for(const unit of units)a=addSelectionUnit(a,unit);
 return a;
}
const instance=(a:ArmySelection,name:string)=>a.instances!.find(s=>s.unit===name)!;
const join=(a:ArmySelection,leader:string,body:string)=>setInstanceAttachment(a,id(leader),id(body));
function gear(a:ArmySelection,unit:string,owner:string,items:string[]){
 const squad=instance(a,unit),key=(list:readonly string[])=>[...list].sort().join('|');
 const slot=greyKnightsLoadout(unit,squad.models)!.slots.find(s=>s.name.startsWith(owner)&&s.choices.some(c=>key(c.items)===key(items)))!;
 return setKnightGear(a,squad.id,slot.name,slot.choices.find(c=>key(c.items)===key(items))!.name);
}

it.each(GREY_KNIGHTS_SHEETS.map(s=>[s.unit,s] as const))('%s musters every published strength and uses its actual roster pricing',(unit,sheet)=>{
 const a=build([unit]);
 for(const size of verifiedUnitSizes2026(a,unit)!){
  const selected=setInstanceModelCount(a,id(unit),size);
  expect(validateSelection(selected)).toBe(true);
  expect(rosterCost2026(selected).entries[0].points).toBe(sheet.pointsBySize![sheet.sizes.find(s=>s>=size)!]);
 }
});
it('charges every native gun and later copy independently while preserving a paid banner on resize',()=>{
 let a=build(['Brotherhood Librarian','Brotherhood Librarian','Grand Master In Nemesis Dreadknight','Paladin Squad']);
 expect(rosterCost2026(a).entries.slice(0,2).map(e=>e.points)).toEqual([95,105]);
 a=gear(a,'Grand Master In Nemesis Dreadknight','Additional weapons',['Heavy psycannon','Sublimator']);
 expect(rosterCost2026(a).entries[2].points).toBe(240);
 a=setInstanceModelCount(a,id('Paladin Squad'),5);
 a=gear(a,'Paladin Squad','Paladin 1 ·',["Ancient's banner",'Psycannon']);
 a=gear(a,'Paladin Squad','Paladin 2 ·',['Psycannon']);
 expect(rosterCost2026(a).entries[3].points).toBe(240);
 a=setInstanceModelCount(a,id('Paladin Squad'),4);
 expect(rosterCost2026(a).entries[3].points).toBe(190);
 const reopened=openSavedArmies(JSON.parse(JSON.stringify(initialStore(a))));
 expect(reopened.retained).toEqual([]);expect(reopened.store.profiles[0].army.instances).toEqual(a.instances);
});
