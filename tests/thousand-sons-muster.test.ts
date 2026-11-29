// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {rosterCost2026,verifiedUnitSizes2026} from '../src/datasheets-2026';
import {detachmentBudget} from '../src/edition-2026';
import {THOUSAND_SONS_SHEETS,thousandSonsMusterUnits} from '../src/thousand-sons-data';
import {thousandSonsCargoFormations,thousandSonsFormations,thousandSonsTransportReminders} from '../src/thousand-sons-transports';
import {thousandSonsLoadout} from '../src/thousand-sons-loadouts';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';
import {initialStore} from '../src/profiles';
import {openSavedArmies} from '../src/saved-armies';
import {availableUpgrades2026,selectUpgrade2026} from '../src/upgrades-2026';

const build=(units:string[],d='Changehost of Deceit',size:ArmySelection['battleSize2026']='Strike Force')=>{
 let a=individualArmy({...newSelection('Thousand Sons'),detachments2026:[d],battleSize2026:size});for(const u of units)a=addSelectionUnit(a,u);return a;
};
const id=(s:string)=>s+'#1',find=(a:ArmySelection,s:string)=>a.instances!.find(x=>x.unit===s)!;
it('prices all legal model counts for the 34 current battle and Changehost datasheets through the ordinary army editor',()=>{
 expect(THOUSAND_SONS_SHEETS).toHaveLength(34);
 for(const sheet of THOUSAND_SONS_SHEETS){
  const a=build([sheet.unit]),sizes=verifiedUnitSizes2026(a,sheet.unit)!;
  for(const size of sizes){
   const selected=setInstanceModelCount(a,id(sheet.unit),size);
   expect(validateSelection(selected)).toBe(true);
   expect(rosterCost2026(selected).entries[0].points).toBe(sheet.pointsBySize![sheet.sizes.find(s=>s>=size)!]);
  }
 }
});
it('accepts printed Infantry riders with Rubrics while excluding a formation with non-Infantry Enlightened and the Terminators from a Rhino',()=>{
 let a=build(['Chaos Rhino','Chaos Land Raider','Ahriman','Exalted Sorcerer on Disc of Tzeentch','Rubric Marines','Tzaangor Enlightened','Sorcerer In Terminator Armour','Scarab Occult Terminators']);
 a=setInstanceAttachment(a,id('Ahriman'),id('Rubric Marines'));a=setInstanceAttachment(a,id('Exalted Sorcerer on Disc of Tzeentch'),id('Tzaangor Enlightened'));
 a=setInstanceAttachment(a,id('Sorcerer In Terminator Armour'),id('Scarab Occult Terminators'));
 expect(thousandSonsCargoFormations(a,find(a,'Chaos Rhino')).map(g=>[g.root.unit,g.spaces])).toEqual([['Rubric Marines',6]]);
 expect(thousandSonsCargoFormations(a,find(a,'Chaos Land Raider')).map(g=>[g.root.unit,g.spaces])).toEqual([['Rubric Marines',6],['Scarab Occult Terminators',12]]);
 a=setInstanceModelCount(a,id('Scarab Occult Terminators'),10);
 expect(thousandSonsCargoFormations(a,find(a,'Chaos Land Raider')).map(g=>g.root.unit)).toEqual(['Rubric Marines']);
});
it('charges by actual fitted Forgefiend guns and applies second-copy Defiler pricing on the same roster',()=>{
 let a=build(['Forgefiend','Defiler','Defiler']);
 const arms=thousandSonsLoadout('Forgefiend')!.slots[0],triple=arms.choices.find(c=>c.items.filter(i=>i==='Ectoplasma cannon').length===3)!;
 a=setKnightGear(a,id('Forgefiend'),arms.name,triple.name);
 expect(rosterCost2026(a).entries.map(e=>[e.points,e.wargearPoints??0])).toEqual([[150,15],[300,0],[350,0]]);
});
