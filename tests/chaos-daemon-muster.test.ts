import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {daemonKeywords,daemonMusterUnits} from '../src/chaos-daemons-data';
import {rosterCost2026,verifiedUnitSizes2026} from '../src/datasheets-2026';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {detachmentBudget} from '../src/edition-2026';
import {DAEMON_MANUAL} from './fixtures/daemonic-pact-manual';
import {initialStore,validateStore} from '../src/profiles';
import {autoAttachUnambiguousInstances,expandRoster,individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';

const build=(units:string[],detachment='Daemonic Incursion'):ArmySelection=>individualArmy(units.reduce((a,u)=>addSelectionUnit(a,u),{...newSelection('Chaos Daemons'),detachments2026:[detachment]} as ArmySelection));
describe('native Chaos Daemons muster',()=>{
 it.each(DAEMON_MANUAL)('%s keeps native prices and profiles distinct from allied restrictions',(unit,bands,bodies)=>{
  const a=build([unit,unit,unit]);
  const sizes=verifiedUnitSizes2026(a,unit)!;
  for(const models of sizes){
   let current=a;
   for(const squad of expandRoster(a))current=setInstanceModelCount(current,squad.id,models);
   expect(rosterCost2026(current).entries.map(e=>e.points)).toEqual([1,2,3].map(copy=>bands.filter(b=>b[0]<=copy).at(-1)![1].find(b=>b[0]>=models)![1]));
  }
  if(!bodies.length)return;
  for(const body of bodies){
   const joined=autoAttachUnambiguousInstances(build([unit,body]));
   expect(expandRoster(joined)[0].attachedTo).toBe(body+'#1');
  }
 });
 it('charges eligible native enhancements and generates their printed reminders through the normal sheet',()=>{
  const a=build(['Bloodthirster','Bloodletters'],'Blood Legion');
  const upgraded=selectUpgrade2026(a,'Bloodthirster#1','Fury’s Cage');
  expect(rosterCost2026(upgraded).entries[0]).toMatchObject({basePoints:320,points:340,enhancementPoints:20});
  expect(generate11thReminders(upgraded).filter(row=>row.title.includes('Fury’s Cage')).length).toBeGreaterThan(0);
  expect(()=>selectUpgrade2026(a,'Bloodletters#1','Fury’s Cage')).toThrow();
  expect(detachmentBudget('Chaos Daemons',['Daemonic Incursion'],'Strike Force').dispositions).toEqual(['Take and Hold','Disruption']);
  expect(detachmentBudget('Chaos Daemons',['Lords of the Warp'],'Incursion').dispositions).toEqual(['Take and Hold']);
 });
});
