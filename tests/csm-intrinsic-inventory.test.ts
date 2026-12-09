// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {CSM_CULT_SHEETS} from '../src/csm-army-data';
import {csmArmyLoadout,validCsmArmyGear} from '../src/csm-army-loadouts';
import {CSM_SHEETS} from '../src/csm-data';
import {CSM_DELEGATED_INTRINSIC,csmIntrinsicReminders} from '../src/csm-intrinsic';
import {CSM_INTRINSIC_INVENTORY} from '../src/csm-intrinsic.generated';
import {csmMarkChoices} from '../src/csm-muster-data';
import {instanceBodyguards} from '../src/leader-eligibility';
import {generate11thReminders} from '../src/reminders-11th';
import type {RosterInstance} from '../src/roster-instances';

const available=[...CSM_SHEETS,...CSM_CULT_SHEETS];
const sheets=new Map(available.map(s=>[s.unit,s]));
const units=available.map(s=>s.unit);
const model=(unit:string,id=unit+'#1'):RosterInstance=>({unit,id,models:sheets.get(unit)!.sizes[0],keepUnattached:true});
const canon=(value:string)=>value.replace(/\([^)]*\)/g,'').replace(/^[^·]+#\d+\s*·\s*/,'').normalize('NFKD').replace(/[’‘]/g,"'").toLowerCase().replace(/[^a-z0-9]/g,'');
function fixture(unit:string):ArmySelection{
 const instances=units.map(name=>model(name)),target=instances.find(s=>s.unit===unit)!,sheet=sheets.get(unit)!;
 if(sheet.attachmentRole==='leader'&&sheet.bodyguards?.length){
  const body=instances.find(s=>s.unit===sheet.bodyguards![0])!;
  target.attachedTo=body.id;target.keepUnattached=false;
 }
 if(sheet.attachmentRole==='support'&&sheet.bodyguards?.length){
  const body=instances.find(s=>s.unit===sheet.bodyguards![0])!;
  const leader=instances.find(s=>s.id!==target.id&&sheets.get(s.unit)?.attachmentRole==='leader'&&sheets.get(s.unit)?.bodyguards?.includes(body.unit))!;
  target.attachedTo=body.id;target.keepUnattached=false;leader.attachedTo=body.id;leader.keepUnattached=false;
 }
 return {...newSelection('Chaos Space Marines'),instances,detachments2026:['Veterans of the Long War']};
}
function variants(unit:string):ArmySelection[]{
 const base=fixture(unit),target=base.instances!.find(s=>s.unit===unit)!,result=[base];
 if(target.attachedTo)result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...s,attachedTo:undefined,keepUnattached:true}:s)});
 for(const csmMark of csmMarkChoices(base,target))result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...target,csmMark}:s)});
 for(const slot of csmArmyLoadout(unit,target.models)?.slots??[])for(const choice of slot.choices){
  const knightGear={[slot.name]:choice.name};
  if(validCsmArmyGear(unit,knightGear,target.models))result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...target,knightGear}:s)});
 }
 return result;
}

describe('Chaos Space Marines current source inventory and executable coverage',()=>{
 it('audits all 58 matched-play cards and all 120 named intrinsic rules from the December 4 export',()=>{
  expect(Object.keys(CSM_INTRINSIC_INVENTORY).sort()).toEqual([...units].sort());
  expect(Object.values(CSM_INTRINSIC_INVENTORY).flat()).toHaveLength(120);
  for(const entries of Object.values(CSM_INTRINSIC_INVENTORY))for(const entry of entries){expect(entry.source).toContain('/wh40k11ed/');expect(entry.sourceHash).toMatch(/^[a-f0-9]{64}$/);}
 });
 for(const unit of Object.keys(CSM_INTRINSIC_INVENTORY))it(unit+' executes every named rule or delegates its concrete behavior',()=>{
  const actual=variants(unit).flatMap(a=>csmIntrinsicReminders(a,a.instances!).map(r=>canon(r.title)));
  const delegated=new Set((CSM_DELEGATED_INTRINSIC[unit]??[]).map(canon));
  for(const entry of CSM_INTRINSIC_INVENTORY[unit]){
   const expected=canon(entry.name);
   expect(actual.some(title=>title===expected||title.startsWith(expected)||title.endsWith(expected))||delegated.has(expected),unit+' · '+entry.name).toBe(true);
  }
 });
 it('connects delegated attachment headings and suppresses cult rules that cannot function in a CSM army',()=>{
  const army=newSelection('Chaos Space Marines'),leader=model('Chaos Lord');
  expect(instanceBodyguards(army,leader)).toEqual(expect.arrayContaining(['Nemesis Claw','Red Corsairs Raiders']));
  for(const unit of ['Khorne Berzerkers','Plague Marines']){
   const titles=variants(unit).flatMap(a=>csmIntrinsicReminders(a,a.instances!).map(r=>r.title));
   expect(titles).not.toContain(unit==='Khorne Berzerkers'?'Icon of Khorne':'Infused with the Blessings of Nurgle');
  }
 });
 it('routes representative native, attached, transport and allegiance rules through the normal phase sheet',()=>{
  const abaddon=generate11thReminders(fixture('Abaddon The Despoiler'));
  expect(abaddon.some(r=>r.title==='The Warmaster'&&r.window==='Command')).toBe(true);
  const jump=generate11thReminders(fixture('Chaos Lord with Jump Pack'));
  expect(jump.some(r=>r.title==='Cruel Hunter'&&r.window==='Fight')).toBe(true);
  const landRaider=generate11thReminders(fixture('Chaos Land Raider'));
  expect(landRaider.some(r=>r.title==='Assault Ramp'&&r.window==='Movement')).toBe(true);
  const princeArmy=variants('Heretic Astartes Daemon Prince').find(a=>a.instances!.find(s=>s.unit==='Heretic Astartes Daemon Prince')?.csmMark==='Nurgle')!;
  expect(generate11thReminders(princeArmy).some(r=>r.title==='Daemonic Allegiance · Nurgle')).toBe(true);
 });
});
