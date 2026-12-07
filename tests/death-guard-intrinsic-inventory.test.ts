// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {DEATH_GUARD_SHEETS} from '../src/death-guard-data';
import {DEATH_GUARD_INTRINSIC_INVENTORY} from '../src/death-guard-intrinsic.generated';
import {deathGuardContagionReminders} from '../src/death-guard-contagion';
import {DEATH_GUARD_DELEGATED_INTRINSIC,deathGuardIntrinsicReminders} from '../src/death-guard-intrinsic';
import {deathGuardLoadout,validDeathGuardGear} from '../src/death-guard-loadouts';
import {deathGuardWarlordCandidates} from '../src/death-guard-muster';
import {dgProfileReminders} from '../src/dg-datasheet-core';
import type {RosterInstance} from '../src/roster-instances';

const sheets=new Map(DEATH_GUARD_SHEETS.map(s=>[s.unit,s]));
const model=(unit:string,id=unit+'#1'):RosterInstance=>({unit,id,models:sheets.get(unit)!.sizes[0],keepUnattached:true});
const canon=(value:string)=>value.replace(/\([^)]*\)/g,'').replace(/^[^·]+#\d+\s*·\s*/,'').normalize('NFKD').replace(/[’‘]/g,"'").toLowerCase().replace(/[^a-z0-9]/g,'');
function fixture(unit:string):ArmySelection{
 const names=[...new Set([unit,'Plague Marines','Poxwalkers','Plaguebearers','Blightlord Terminators','Deathshroud Terminators','Chaos Land Raider','Chaos Rhino'])];
 const instances=names.map(name=>model(name));
 const target=instances.find(s=>s.unit===unit)!;
 const sheet=sheets.get(unit)!;
 if(sheet.attachmentRole==='leader'&&sheet.bodyguards?.length){
  const bodyName=sheet.bodyguards.find(name=>names.includes(name))??sheet.bodyguards[0];
  let body=instances.find(s=>s.unit===bodyName);
  if(!body){body=model(bodyName);instances.push(body);}
  target.attachedTo=body.id;target.keepUnattached=false;
 }
 if(unit==='Blightlord Terminators'||unit==='Deathshroud Terminators'){
  const leader=model('Lord of Contagion');leader.attachedTo=target.id;leader.keepUnattached=false;instances.push(leader);
 }
 return {...newSelection('Death Guard'),instances,detachments2026:['Tallyband Summoners']};
}
function variants(unit:string):ArmySelection[]{
 const base=fixture(unit),target=base.instances!.find(s=>s.unit===unit)!,result=[base];
 if(target.attachedTo)result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...s,attachedTo:undefined,keepUnattached:true}:s)});
 for(const slot of deathGuardLoadout(unit,target.models)?.slots??[])for(const choice of slot.choices){
  const knightGear={[slot.name]:choice.name};
  if(validDeathGuardGear(unit,knightGear,target.models))result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...s,knightGear}:s)});
 }
 return result;
}

describe('Death Guard current source inventory and executable coverage',()=>{
 it('audits all 36 matched-play cards and all 70 named intrinsic rules from the December 4 export',()=>{
  expect(Object.keys(DEATH_GUARD_INTRINSIC_INVENTORY).sort()).toEqual(DEATH_GUARD_SHEETS.map(s=>s.unit).sort());
  expect(Object.values(DEATH_GUARD_INTRINSIC_INVENTORY).flat()).toHaveLength(70);
  for(const entries of Object.values(DEATH_GUARD_INTRINSIC_INVENTORY))for(const entry of entries){expect(entry.source).toContain('/wh40k11ed/');expect(entry.sourceHash).toMatch(/^[a-f0-9]{64}$/);}
 });
 for(const unit of Object.keys(DEATH_GUARD_INTRINSIC_INVENTORY))it(unit+' executes every named rule or delegates its concrete behavior',()=>{
  const actual=variants(unit).flatMap(a=>[...deathGuardIntrinsicReminders(a,a.instances!),...deathGuardContagionReminders(a,a.instances!),...dgProfileReminders(a,a.instances!)].map(r=>canon(r.title)));
  const delegated=new Set((DEATH_GUARD_DELEGATED_INTRINSIC[unit]??[]).map(canon));
  for(const entry of DEATH_GUARD_INTRINSIC_INVENTORY[unit]){
   const expected=canon(entry.name);
   expect(actual.some(title=>title===expected||title.startsWith(expected)||title.endsWith(expected))||delegated.has(expected),unit+' · '+entry.name).toBe(true);
  }
 });
 it('connects delegated headings to the aura modifier, once-per-turn choice and compulsory Warlord legality',()=>{
  const poxes=fixture('Lord of Poxes'),range=deathGuardContagionReminders(poxes,poxes.instances!).find(r=>r.title==='Nurgle’s Gift · Contagion Range');
  expect(range?.summary).toMatch(/From Lord of Poxes#1 itself, use 6″ \/ 9″ \/ 12″.*other models.*3″ \/ 6″ \/ 9″/);
  const mortarion=fixture('Mortarion'),rows=deathGuardIntrinsicReminders(mortarion,mortarion.instances!);
  for(const title of ['Diseased Influence','Boon of Death','Inflamed Reprisal'])expect(rows.find(r=>r.title===title)?.summary).toContain('Once per turn');
  expect(deathGuardWarlordCandidates({...mortarion,instances:[model('Mortarion'),model('Lord of Contagion')]}).map(s=>s.unit)).toEqual(['Mortarion']);
 });
});
