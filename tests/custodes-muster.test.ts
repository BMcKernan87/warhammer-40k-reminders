import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {custodesKeywords} from '../src/adeptus-custodes-data';
import {rosterCost2026,verifiedUnitSizes2026} from '../src/datasheets-2026';
import {autoAttachUnambiguousInstances,expandRoster,individualArmy,setInstanceModelCount} from '../src/roster-instances';
import {initialStore,validateStore} from '../src/profiles';
import {openSavedArmies} from '../src/saved-armies';
import {setKnightGear} from '../src/knight-loadouts';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {CUSTODES_MANUAL} from './fixtures/custodes-manual';

const build=(names:string[],detachment='Emissaries Imperatus'):ArmySelection=>individualArmy(names.reduce((a,u)=>addSelectionUnit(a,u),{...newSelection('Adeptus Custodes'),detachments2026:[detachment]} as ArmySelection));
describe('Adeptus Custodes muster',()=>{
 it.each(CUSTODES_MANUAL)('costs %s at every legal strength and repeat-copy threshold and honors legal bodyguards',(unit,bands,bodies)=>{
  const copies=Math.max(3,bands.at(-1)![0]);
  const army=build(Array(copies).fill(unit));
  const sizes=verifiedUnitSizes2026(army,unit)!;
  const min=bands[0][1][0][0],max=bands[0][1].at(-1)![0];
  expect(sizes).toEqual(Array.from({length:max-min+1},(_,i)=>min+i));
  for(const models of sizes){
   const a=expandRoster(army).reduce((prev,s)=>setInstanceModelCount(prev,s.id,models),army);
   expect(rosterCost2026(a).entries.map(e=>e.points)).toEqual(Array.from({length:copies},(_,i)=>(unit==='Shield-Captain'?25:0)+bands.filter(([tier])=>tier<=i+1).at(-1)![1].find(([count])=>count>=models)![1]));
  }
  for(const body of bodies){
   const a=autoAttachUnambiguousInstances(build([unit,body]));
   expect(expandRoster(a)[0].attachedTo).toBe(body+'#1');
   expect(validateStore(JSON.parse(JSON.stringify(initialStore(a))))).toBe(true);
  }
 });
 it('charges the Captain’s shield per equipped copy in addition to eligible enhancements',()=>{
  let army=build(['Shield-Captain','Shield-Captain']);
  expect(rosterCost2026(army).entries.map(e=>e.points)).toEqual([205,225]);
  army=setKnightGear(army,'Shield-Captain#2','Weapons','Guardian Spear');
  army=selectUpgrade2026(army,'Shield-Captain#1','Edge of the Blade');
  expect(rosterCost2026(army).entries.map(e=>e.points)).toEqual([220,200]);
  expect(generate11thReminders(army).some(r=>r.title.includes('Edge of the Blade'))).toBe(true);
 });
 it('keeps older Custodian Guard profiles editable while retaining instance-specific references',()=>{
  const army=autoAttachUnambiguousInstances(build(['Custodian Guard Sodality','Shield-Captain']));
  const raw=JSON.parse(JSON.stringify(initialStore(army)).replaceAll('Custodian Guard Sodality','Custodian Guard'));
  const reopened=openSavedArmies(raw);
  expect(reopened.retained).toEqual([]);
  const updated=reopened.store.profiles[0].army;
  expect(validateSelection(updated)).toBe(true);
  expect(updated.units).toEqual({'Custodian Guard Sodality':1,'Shield-Captain':1});
  expect(expandRoster(updated)[1].attachedTo).toBe('Custodian Guard#1');
  expect(rosterCost2026(updated).total).toBe(445);
 });
});
