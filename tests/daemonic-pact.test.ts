import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {chaosKnightMusterUnits} from '../src/chaos-knights-data';
import {rosterCost2026,verifiedUnitSizes2026} from '../src/datasheets-2026';
import {DAEMONIC_ALLEGIANCES,daemonicPactAllegiance} from '../src/daemonic-pact';
import {knightJoinedBodyguard} from '../src/leader-eligibility';
import {autoAttachUnambiguousInstances,expandRoster,individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {DAEMON_MANUAL} from './fixtures/daemonic-pact-manual';
import {initialStore,validateStore} from '../src/profiles';

const base=():ArmySelection=>({...newSelection('Chaos Knights'),detachments2026:['Traitoris Lance']});
const build=(units:string[])=>individualArmy(units.reduce((a,u)=>addSelectionUnit(a,u),base()));

describe('Daemonic Pact allied muster',()=>{
 it.each(DAEMON_MANUAL)('%s uses every matched-play copy and strength price and accepts its printed Bodyguards',(unit,bands,bodies)=>{
  const army=build([unit,unit,unit]);
  const sizes=verifiedUnitSizes2026(army,unit)!;
  const initialBands=bands[0][1];
  const min=initialBands[0][0],max=initialBands.at(-1)![0];
  expect(sizes).toEqual(Array.from({length:max-min+1},(_,i)=>min+i));
  for(const models of sizes){
   let resized=army;
   for(const squad of expandRoster(army))resized=setInstanceModelCount(resized,squad.id,models);
   expect(rosterCost2026(resized).entries.map(c=>c.points)).toEqual([1,2,3].map(copy=>{
    const [,prices]=bands.filter(([threshold])=>threshold<=copy).at(-1)!;
    return prices.find(([size])=>size>=models)![1];
   }));
  }
  for(const body of bodies){
   const attached=autoAttachUnambiguousInstances(build([unit,body]));
   const leader=expandRoster(attached).find(m=>m.unit===unit)!;
   expect(knightJoinedBodyguard(attached,leader)?.unit).toBe(body);
   expect(validateStore(JSON.parse(JSON.stringify(initialStore(attached))))).toBe(true);
  }
 });
 it('excludes Legends and the battlefield-only Horror forms and supports all matched-play options',()=>{
  expect(chaosKnightMusterUnits(base())).toEqual(expect.arrayContaining(DAEMON_MANUAL.map(([name])=>name)));
  for(const invalid of ['Brimstone Horrors','Plague Toads'])expect(()=>addSelectionUnit(base(),invalid)).toThrow();
  expect(chaosKnightMusterUnits(base())).not.toContain('Cultist Mob');
  for(const unit of ['Pink Horrors','Blue Horrors'])expect(verifiedUnitSizes2026(base(),unit)).toEqual([10]);
 });
});
