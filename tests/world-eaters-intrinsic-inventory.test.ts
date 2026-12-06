// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {WORLD_EATERS_SHEETS} from '../src/world-eaters-data';
import {WORLD_EATERS_INTRINSIC_INVENTORY} from '../src/world-eaters-intrinsic.generated';
import {WORLD_EATERS_DELEGATED_INTRINSIC,worldEatersIntrinsicReminders} from '../src/world-eaters-intrinsic';
import {worldEaterProfileReminders} from '../src/world-eater-core';
import {worldEatersBlessingReminders} from '../src/world-eaters-blessings';
import {worldEaterLoadout,validWorldEaterGear} from '../src/world-eater-loadouts';
import {worldEatersWarlordCandidates} from '../src/world-eaters-muster';
import type {RosterInstance} from '../src/roster-instances';

const sheets=new Map(WORLD_EATERS_SHEETS.map(s=>[s.unit,s]));
const model=(unit:string,id=unit+'#1'):RosterInstance=>({unit,id,models:sheets.get(unit)!.sizes[0],keepUnattached:true});
const canon=(value:string)=>value.replace(/\([^)]*\)/g,'').replace(/^[^·]+#\d+\s*·\s*/,'').normalize('NFKD').replace(/[’‘]/g,"'").toLowerCase().replace(/[^a-z0-9]/g,'');
function fixture(unit:string):ArmySelection{
 const names=[...new Set([unit,'Khorne Berzerkers','Jakhals','Eightbound','Exalted Eightbound','Chaos Land Raider','Chaos Rhino'])];
 const instances=names.map(name=>model(name));
 const target=instances.find(s=>s.unit===unit)!;
 const sheet=sheets.get(unit)!;
 if(sheet.attachmentRole==='leader'&&sheet.bodyguards?.length){
  const bodyName=unit==='Slaughterbound'?'Eightbound':sheet.bodyguards.find(name=>names.includes(name))??sheet.bodyguards[0];
  let body=instances.find(s=>s.unit===bodyName);
  if(!body){body=model(bodyName);instances.push(body);}
  target.attachedTo=body.id;target.keepUnattached=false;
 }
 return {...newSelection('World Eaters'),instances,detachments2026:['Khorne Daemonkin']};
}
function variants(unit:string):ArmySelection[]{
 const base=fixture(unit),target=base.instances!.find(s=>s.unit===unit)!,result=[base];
 for(const slot of worldEaterLoadout(unit,target.models)?.slots??[])for(const choice of slot.choices){
  const knightGear={[slot.name]:choice.name};
  if(validWorldEaterGear(unit,knightGear,target.models))result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...s,knightGear}:s)});
 }
 return result;
}

describe('World Eaters current source inventory and executable coverage',()=>{
 it('audits all 30 matched-play cards and all 59 named intrinsic rules from the December 4 export',()=>{
  expect(Object.keys(WORLD_EATERS_INTRINSIC_INVENTORY).sort()).toEqual(WORLD_EATERS_SHEETS.map(s=>s.unit).sort());
  expect(Object.values(WORLD_EATERS_INTRINSIC_INVENTORY).flat()).toHaveLength(59);
  for(const entries of Object.values(WORLD_EATERS_INTRINSIC_INVENTORY))for(const entry of entries){expect(entry.source).toContain('/wh40k11ed/');expect(entry.sourceHash).toMatch(/^[a-f0-9]{64}$/);}
 });
 for(const unit of Object.keys(WORLD_EATERS_INTRINSIC_INVENTORY))it(unit+' executes every named rule or delegates its concrete behavior',()=>{
  const actual=variants(unit).flatMap(a=>[...worldEatersIntrinsicReminders(a,a.instances!),...worldEatersBlessingReminders(a,a.instances!),...worldEaterProfileReminders(a,a.instances!)].map(r=>canon(r.title)));
  const delegated=new Set((WORLD_EATERS_DELEGATED_INTRINSIC[unit]??[]).map(canon));
  for(const entry of WORLD_EATERS_INTRINSIC_INVENTORY[unit]){
   const expected=canon(entry.name);
   expect(actual.some(title=>title===expected||title.startsWith(expected)||title.endsWith(expected))||delegated.has(expected),unit+' · '+entry.name).toBe(true);
  }
 });
 it('connects delegated headings to Warlord legality, Blessings modifiers, and conditional deployment',()=>{
  const angron=fixture('Angron');
  expect(worldEatersWarlordCandidates({...angron,instances:[model('Angron'),model('Khârn The Betrayer')]}).map(s=>s.unit)).toEqual(['Angron']);
  expect(worldEatersBlessingReminders(angron,angron.instances!).find(r=>r.title==='Blessings of Khorne')?.summary).toMatch(/Blood God’s Favour.*six dice/);
  const skulls=fixture('Khorne Lord of Skulls');
  expect(worldEatersBlessingReminders(skulls,skulls.instances!).find(r=>r.title==='Blessings of Khorne')?.summary).toMatch(/Idol of Blessed Blood.*Khorne Lord of Skulls#1/);
  const bound=fixture('Slaughterbound'),rows=worldEaterProfileReminders(bound,bound.instances!);
  expect(rows.find(r=>r.title.includes('Scouts 6″'))).toMatchObject({title:expect.stringContaining('LORD OF THE EIGHTBOUND'),window:'Pre-battle',units:['Eightbound#1','Slaughterbound#1']});
  const exalted={...bound,instances:bound.instances!.map(s=>s.unit==='Slaughterbound'?{...s,attachedTo:'Exalted Eightbound#1'}:s)};
  expect(worldEaterProfileReminders(exalted,exalted.instances!).find(r=>r.title.includes('Deep Strike')&&r.window==='Pre-battle')).toMatchObject({units:['Exalted Eightbound#1','Slaughterbound#1']});
 });
});
