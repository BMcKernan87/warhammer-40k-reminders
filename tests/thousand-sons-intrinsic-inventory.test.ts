// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {THOUSAND_SONS_SHEETS} from '../src/thousand-sons-data';
import {THOUSAND_SONS_INTRINSIC_INVENTORY} from '../src/thousand-sons-intrinsic.generated';
import {THOUSAND_SONS_DELEGATED_INTRINSIC,thousandSonsIntrinsicReminders} from '../src/thousand-sons-intrinsic';
import {thousandSonsLoadout,validThousandSonsGear} from '../src/thousand-sons-loadouts';
import {thousandSonsWarlordCandidates} from '../src/thousand-sons-muster';
import {thousandSonsRitualReminders} from '../src/thousand-sons-rituals';
import type {RosterInstance} from '../src/roster-instances';

const sheets=new Map(THOUSAND_SONS_SHEETS.map(s=>[s.unit,s]));
const model=(unit:string,id=unit+'#1'):RosterInstance=>({unit,id,models:sheets.get(unit)!.sizes[0]});
const canon=(value:string)=>value.replace(/\([^)]*\)/g,'').replace(/^[^·]+#\d+\s*·\s*/,'').normalize('NFKD').replace(/[’‘]/g,"'").toLowerCase().replace(/[^a-z0-9]/g,'');
function fixture(unit:string):ArmySelection{
 const target=model(unit),instances=[target];
 const sheet=sheets.get(unit)!;
 if(sheet.attachmentRole==='leader'&&sheet.bodyguards?.length){
  const body=model(sheet.bodyguards[0]);instances.push(body);target.attachedTo=body.id;target.keepUnattached=false;
 }
 for(const name of ['Rubric Marines','Tzaangors','Scarab Occult Terminators','Mutalith Vortex Beast','Flamers'])if(!instances.some(s=>s.unit===name))instances.push(model(name));
 return {...newSelection('Thousand Sons'),instances,detachments2026:['Changehost of Deceit']};
}
function variants(unit:string):ArmySelection[]{
 const base=fixture(unit),target=base.instances!.find(s=>s.unit===unit)!,result=[base];
 for(const slot of thousandSonsLoadout(unit,target.models)?.slots??[])for(const choice of slot.choices){
  const knightGear={[slot.name]:choice.name};
  if(validThousandSonsGear(unit,knightGear,target.models))result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...s,knightGear}:s)});
 }
 return result;
}

describe('Thousand Sons current source inventory and executable coverage',()=>{
 it('audits all 34 matched-play cards and all 62 named intrinsic rules from the December 4 export',()=>{
  expect(Object.keys(THOUSAND_SONS_INTRINSIC_INVENTORY).sort()).toEqual(THOUSAND_SONS_SHEETS.map(s=>s.unit).sort());
  expect(Object.values(THOUSAND_SONS_INTRINSIC_INVENTORY).flat()).toHaveLength(62);
  for(const entries of Object.values(THOUSAND_SONS_INTRINSIC_INVENTORY))for(const entry of entries){expect(entry.source).toContain('/wh40k11ed/');expect(entry.sourceHash).toMatch(/^[a-f0-9]{64}$/);}
 });
 for(const unit of Object.keys(THOUSAND_SONS_INTRINSIC_INVENTORY))it(unit+' executes every named rule or delegates its concrete behavior',()=>{
  const actual=variants(unit).flatMap(a=>[...thousandSonsIntrinsicReminders(a,a.instances!),...thousandSonsRitualReminders(a,a.instances!)].map(r=>canon(r.title)));
  const delegated=new Set((THOUSAND_SONS_DELEGATED_INTRINSIC[unit]??[]).map(canon));
  for(const entry of THOUSAND_SONS_INTRINSIC_INVENTORY[unit]){
   const expected=canon(entry.name);
   expect(actual.some(title=>title===expected||title.startsWith(expected)||title.endsWith(expected))||delegated.has(expected),unit+' · '+entry.name).toBe(true);
  }
 });
 it('connects delegated card rules to ritual modifiers and compulsory Warlord legality',()=>{
  const a=fixture('Magnus The Red'),rows=thousandSonsRitualReminders(a,a.instances!);
  expect(rows.find(r=>r.title==='Magnus The Red#1 · Rituals')?.summary).toMatch(/two different Rituals.*adds 2/);
  expect(rows.find(r=>r.title==='Mutalith Vortex Beast · Immaterial Flare')?.summary).toMatch(/channels within 6″.*does not stack/);
  expect(thousandSonsWarlordCandidates({...a,instances:[model('Ahriman'),model('Magnus The Red')]}).map(s=>s.id)).toEqual(['Magnus The Red#1']);
 });
});
