// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {daemonWarlordCandidates} from '../src/chaos-daemon-muster';
import {daemonMusterFindings} from '../src/chaos-daemon-muster';
import {DAEMONIC_PACT_SHEETS} from '../src/daemonic-pact-data.generated';
import {CHAOS_DAEMONS_INTRINSIC_INVENTORY} from '../src/chaos-daemons-intrinsic.generated';
import {CHAOS_DAEMONS_DELEGATED_INTRINSIC,daemonDatasheetReminders} from '../src/daemon-datasheets';
import {daemonLoadout} from '../src/daemonic-pact-loadouts';
import {knightEquippedItems,validKnightGear} from '../src/knight-loadouts';
import type {RosterInstance} from '../src/roster-instances';

const unitKey=(unit:string)=>unit.toLowerCase().replace(/[^a-z0-9]/g,'');
const sheets=new Map(DAEMONIC_PACT_SHEETS.map(s=>[unitKey(s.unit),s]));
const units=DAEMONIC_PACT_SHEETS.map(s=>s.unit);
const model=(unit:string,id=unit+'#1'):RosterInstance=>{const sheet=sheets.get(unitKey(unit))!;return {unit:sheet.unit,id,models:sheet.sizes[0],keepUnattached:true}};
const canon=(value:string)=>value.replace(/\([^)]*\)/g,'').replace(/^[^·]+#\d+\s*·\s*/,'').normalize('NFKD').replace(/[’‘]/g,"'").toLowerCase().replace(/[^a-z0-9]/g,'');
function fixture(unit:string):ArmySelection{
 const sheet=sheets.get(unitKey(unit))!,instances=units.map(name=>model(name)),target=instances.find(s=>unitKey(s.unit)===unitKey(unit))!;
 if(sheet.attachmentRole==='leader'&&sheet.bodyguards?.length){
  const body=instances.find(s=>s.unit===sheet.bodyguards![0])!;
  target.attachedTo=body.id;target.keepUnattached=false;
 }
 return {...newSelection('Chaos Daemons'),instances,detachments2026:['Daemonic Incursion']};
}
function variants(unit:string):ArmySelection[]{
 const base=fixture(unit),target=base.instances!.find(s=>unitKey(s.unit)===unitKey(unit))!,result=[base];
 if(target.attachedTo)result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...s,attachedTo:undefined,keepUnattached:true}:s)});
 for(const slot of daemonLoadout(unit,target.models)?.slots??[])for(const choice of slot.choices){
  const knightGear={[slot.name]:choice.name},candidate={...target,knightGear};
  if(validKnightGear(candidate,'Chaos Daemons'))result.push({...base,instances:base.instances!.map(s=>s.id===target.id?candidate:s)});
 }
 return result;
}

describe('Chaos Daemons current source inventory and executable coverage',()=>{
 it('audits all 53 matched-play cards and all 136 named intrinsic rules from the December 4 export',()=>{
  expect(Object.keys(CHAOS_DAEMONS_INTRINSIC_INVENTORY).map(unitKey).sort()).toEqual(units.map(unitKey).sort());
  expect(Object.values(CHAOS_DAEMONS_INTRINSIC_INVENTORY).flat()).toHaveLength(136);
  for(const entries of Object.values(CHAOS_DAEMONS_INTRINSIC_INVENTORY))for(const entry of entries){expect(entry.source).toContain('/wh40k11ed/');expect(entry.sourceHash).toMatch(/^[a-f0-9]{64}$/);}
 });
 for(const unit of Object.keys(CHAOS_DAEMONS_INTRINSIC_INVENTORY))it(unit+' executes every named rule or delegates its concrete behavior',()=>{
  const actual=variants(unit).flatMap(a=>daemonDatasheetReminders(a,a.instances!).map(r=>canon(r.title)));
  const delegated=new Set((CHAOS_DAEMONS_DELEGATED_INTRINSIC[unit]??[]).map(canon));
  for(const entry of CHAOS_DAEMONS_INTRINSIC_INVENTORY[unit]){
   const expected=canon(entry.name);
   expect(actual.some(title=>title===expected||title.startsWith(expected)||title.endsWith(expected))||delegated.has(expected),unit+' · '+entry.name).toBe(true);
  }
 });
 it('connects delegated headings to compulsory Warlord and physical allegiance behavior',()=>{
  const bel=fixture('Be’lakor');
  expect(daemonWarlordCandidates({...bel,instances:[model('Be’lakor'),model('Bloodthirster')]}).map(s=>s.unit)).toEqual(['Be’lakor']);
  for(const unit of ['Daemon Prince of Chaos','Daemon Prince Of Chaos With Wings']){
   const rows=variants(unit),equipped=rows.flatMap(a=>a.instances!).filter(s=>s.unit===unit&&s.knightGear?.['Daemonic allegiance']);
   expect(new Set(equipped.map(s=>s.knightGear?.['Daemonic allegiance']))).toEqual(new Set(['Khorne','Tzeentch','Nurgle','Slaanesh']));
   expect(equipped.every(s=>knightEquippedItems(s).includes('Infernal cannon'))).toBe(true);
  }
  const flamer={...fixture('Exalted Flamer'),instances:fixture('Exalted Flamer').instances!.map(s=>s.unit==='Exalted Flamer'?{...s,enhancement:'impossible'}:s)};
  expect(daemonWarlordCandidates(flamer).some(s=>s.unit==='Exalted Flamer')).toBe(false);
  expect(daemonMusterFindings(flamer).map(f=>f.code)).toContain('daemon-upgrade-forbidden');
  const pink=fixture('Pink Horrors'),pinkRows=daemonDatasheetReminders(pink,pink.instances!);
  expect(pinkRows.find(r=>r.title.endsWith(' · Switch to Blue Horrors'))?.summary).toMatch(/last Pink Horror.*Blue Horrors datasheet/);
 });
});
