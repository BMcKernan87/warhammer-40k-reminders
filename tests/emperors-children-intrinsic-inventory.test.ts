// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {EMPERORS_CHILDREN_SHEETS} from '../src/emperors-children-data';
import {EMPERORS_CHILDREN_INTRINSIC_INVENTORY} from '../src/emperors-children-intrinsic.generated';
import {EMPERORS_CHILDREN_DELEGATED_INTRINSIC,emperorsChildrenIntrinsicReminders} from '../src/emperors-children-intrinsic';
import {ecProfileReminders} from '../src/ec-datasheet-core';
import {emperorsChildrenLoadout,validEmperorsChildrenGear} from '../src/emperors-children-loadouts';
import {emperorsChildrenWarlordCandidates} from '../src/emperors-children-muster';
import type {RosterInstance} from '../src/roster-instances';

const sheets=new Map(EMPERORS_CHILDREN_SHEETS.map(s=>[s.unit,s]));
const model=(unit:string,id=unit+'#1'):RosterInstance=>({unit,id,models:sheets.get(unit)!.sizes[0],keepUnattached:true});
const canon=(value:string)=>value.replace(/\([^)]*\)/g,'').replace(/^[^·]+#\d+\s*·\s*/,'').normalize('NFKD').replace(/[’‘]/g,"'").toLowerCase().replace(/[^a-z0-9]/g,'');
function fixture(unit:string):ArmySelection{
 const names=[...new Set([unit,'Tormentors','Infractors','Noise Marines','Chaos Terminators','Chaos Land Raider','Chaos Rhino'])];
 const instances=names.map(name=>model(name));
 const target=instances.find(s=>s.unit===unit)!;
 const sheet=sheets.get(unit)!;
 if(sheet.attachmentRole==='leader'&&sheet.bodyguards?.length){
  const bodyName=unit==='Lord Exultant'?'Tormentors':sheet.bodyguards.find(name=>names.includes(name))??sheet.bodyguards[0];
  let body=instances.find(s=>s.unit===bodyName);
  if(!body){body=model(bodyName);instances.push(body);}
  target.attachedTo=body.id;target.keepUnattached=false;
 }
 return {...newSelection('Emperor’s Children'),instances,detachments2026:['Carnival of Excess']};
}
function variants(unit:string):ArmySelection[]{
 const base=fixture(unit),target=base.instances!.find(s=>s.unit===unit)!,result=[base];
 if(target.attachedTo)result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...s,attachedTo:undefined,keepUnattached:true}:s)});
 for(const slot of emperorsChildrenLoadout(unit,target.models)?.slots??[])for(const choice of slot.choices){
  const knightGear={[slot.name]:choice.name};
  if(validEmperorsChildrenGear(unit,knightGear,target.models))result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...s,knightGear}:s)});
 }
 return result;
}

describe('Emperor’s Children current source inventory and executable coverage',()=>{
 it('audits all 23 matched-play cards and all 46 named intrinsic rules from the December 4 export',()=>{
  expect(Object.keys(EMPERORS_CHILDREN_INTRINSIC_INVENTORY).sort()).toEqual(EMPERORS_CHILDREN_SHEETS.map(s=>s.unit).sort());
  expect(Object.values(EMPERORS_CHILDREN_INTRINSIC_INVENTORY).flat()).toHaveLength(46);
  for(const entries of Object.values(EMPERORS_CHILDREN_INTRINSIC_INVENTORY))for(const entry of entries){expect(entry.source).toContain('/wh40k11ed/');expect(entry.sourceHash).toMatch(/^[a-f0-9]{64}$/);}
 });
 for(const unit of Object.keys(EMPERORS_CHILDREN_INTRINSIC_INVENTORY))it(unit+' executes every named rule or delegates its concrete behavior',()=>{
  const actual=variants(unit).flatMap(a=>[...emperorsChildrenIntrinsicReminders(a,a.instances!),...ecProfileReminders(a,a.instances!)].map(r=>canon(r.title)));
  const delegated=new Set((EMPERORS_CHILDREN_DELEGATED_INTRINSIC[unit]??[]).map(canon));
  for(const entry of EMPERORS_CHILDREN_INTRINSIC_INVENTORY[unit]){
   const expected=canon(entry.name);
   expect(actual.some(title=>title===expected||title.startsWith(expected)||title.endsWith(expected))||delegated.has(expected),unit+' · '+entry.name).toBe(true);
  }
 });
 it('connects compulsory Warlord legality and the conditional Lord of the Host deployment grant',()=>{
  const fulgrim=fixture('Fulgrim');
  expect(emperorsChildrenWarlordCandidates({...fulgrim,instances:[model('Fulgrim'),model('Lord Exultant')]}).map(s=>s.unit)).toEqual(['Fulgrim']);
  const host=fixture('Lord Exultant'),rows=ecProfileReminders(host,host.instances!);
  expect(rows.find(r=>r.title.includes('LORD OF THE HOST · Infiltrators'))).toMatchObject({
   window:'Pre-battle',units:['Tormentors#1','Lord Exultant#1'],source:expect.stringContaining('/Lord-Exultant'),
  });
  expect(rows.find(r=>r.title.includes('LORD OF THE HOST'))?.summary).toMatch(/Declare Battle Formations.*Infiltrators.*Scouts 6″.*every model/);
 });
});
