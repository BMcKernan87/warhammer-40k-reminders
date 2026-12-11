// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {TYRANID_SHEETS} from '../src/tyranid-data.generated';
import {TYRANID_INTRINSIC_INVENTORY} from '../src/tyranid-intrinsic.generated';
import {TYRANID_DELEGATED_INTRINSIC,tyranidIntrinsicReminders} from '../src/tyranid-intrinsic';
import {tyranidTransportReminders} from '../src/tyranid-transports';
import {tyranidProfileReminders} from '../src/tyranid-datasheet-core';
import type {RosterInstance} from '../src/roster-instances';

const id=(unit:string)=>unit+'#1';
const sheet=(unit:string)=>TYRANID_SHEETS.find(s=>s.unit===unit)!;
function army(names:string[]):ArmySelection{
 const units:Record<string,number>={},instances:RosterInstance[]=[];
 for(const unit of names){units[unit]=(units[unit]??0)+1;instances.push({unit,id:unit+'#'+units[unit],models:sheet(unit).sizes[0],keepUnattached:true});}
 return {...newSelection('Tyranids'),units,instances};
}
const join=(a:ArmySelection,leader:string,body:string)=>({...a,instances:a.instances!.map(s=>s.id===id(leader)?{...s,attachedTo:id(body),keepUnattached:false}:s)});
const normalized=(name:string)=>name.replace(/\s*\([^)]*\)\s*$/,'').trim();
function fixture(unit:string){
 const body:Readonly<Record<string,string>>={
  'Old One Eye':'Carnifexes','Broodlord':'Genestealers','Neurotyrant':'Zoanthropes','Winged Tyranid Prime':'Gargoyles',
  'Tyranid Prime with Lash Whip':'Termagants','Hyperadapted Raveners':'Raveners'
 };
 const extras=[unit,'Hive Tyrant','Tyrant Guard','Termagants','Carnifexes','Genestealers','Zoanthropes','Gargoyles','Raveners'];
 let a=army([...new Set(extras)]);
 if(body[unit])a=join(a,unit,body[unit]);
 if(unit==='Tyrant Guard')a=join(a,'Hive Tyrant','Tyrant Guard');
 return a;
}

describe('Tyranid current source inventory and executable coverage',()=>{
 it('pins all 52 matched-play cards and 81 named source fields from the December 11 export',()=>{
  expect(Object.keys(TYRANID_INTRINSIC_INVENTORY).sort()).toEqual(TYRANID_SHEETS.map(s=>s.unit).sort());
  expect(Object.values(TYRANID_INTRINSIC_INVENTORY).flat()).toHaveLength(81);
  for(const entries of Object.values(TYRANID_INTRINSIC_INVENTORY))for(const entry of entries){
   expect(entry.source).toContain('/wh40k11ed/');expect(entry.sourceHash).toMatch(/^[a-f0-9]{64}$/);
  }
 });

 for(const unit of Object.keys(TYRANID_INTRINSIC_INVENTORY))it(unit+' executes every named source field or delegates it explicitly',()=>{
  const a=fixture(unit),squad=id(unit);
  const actual=new Set([...tyranidIntrinsicReminders(a),...tyranidTransportReminders(a),...tyranidProfileReminders(a)]
   .filter(r=>r.units?.includes(squad)).map(r=>r.title.replace(squad+' · ','')));
  for(const entry of TYRANID_INTRINSIC_INVENTORY[unit]){
   const name=normalized(entry.name),delegated=TYRANID_DELEGATED_INTRINSIC[unit]?.[entry.name];
   expect(actual.has(name)||!!delegated,unit+' · '+entry.name).toBe(true);
   if(delegated?.includes('Superseded'))expect(actual.has('Tactical Leader')).toBe(true);
  }
 });
});
