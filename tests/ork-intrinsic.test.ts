// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {ORK_SHEETS} from '../src/ork-data';
import {ORK_INTRINSIC_INVENTORY} from '../src/ork-intrinsic.generated';
import {ORK_DELEGATED_INTRINSIC,orkDatasheetReminders} from '../src/ork-datasheets';
import {orkDetachmentReminders} from '../src/ork-detachments';
import {orkLoadout,validOrkGear} from '../src/ork-loadouts';
import {orkWarlordCandidates} from '../src/ork-muster';
import type {RosterInstance} from '../src/roster-instances';

const sheets=new Map(ORK_SHEETS.map(s=>[s.unit,s]));
const model=(unit:string,id=unit+'#1'):RosterInstance=>({unit,id,models:sheets.get(unit)!.sizes[0],keepUnattached:true});
const canon=(value:string)=>value.replace(/\([^)]*\)/g,'').replace(/^[^·]+#\d+\s*·\s*/,'').replace(/\s*·\s*[^·]+#\d+/g,'').normalize('NFKD').replace(/[’‘]/g,"'").toLowerCase().replace(/[^a-z0-9]/g,'');
function fixture(unit:string):ArmySelection{
 const names=[...new Set([unit,'Boyz','Beast Snagga Boyz','Squighog Boyz','Warbikers','Gretchin','Deff Dread','Trukk'])];
 const instances=names.map(name=>model(name));
 const target=instances.find(s=>s.unit===unit)!;
 const attach=unit==='Painboss'?'Squighog Boyz':unit==='Runtherd'||unit==='Zodgrod Wortsnagga'?'Gretchin':unit==='Bannernob'||unit==='Weirdboy'?'Boyz':undefined;
 if(attach){target.attachedTo=attach+'#1';target.keepUnattached=false;}
 return {...newSelection('Orks'),instances,detachments2026:['War Horde']};
}
function variants(unit:string):ArmySelection[]{
 const base=fixture(unit),target=base.instances!.find(s=>s.unit===unit)!,result=[base];
 for(const slot of orkLoadout(unit,target.models)?.slots??[])for(const choice of slot.choices){
  const knightGear={[slot.name]:choice.name};
  if(validOrkGear(unit,knightGear,target.models))result.push({...base,instances:base.instances!.map(s=>s.id===target.id?{...s,knightGear}:s)});
 }
 return result;
}

describe('Ork current source inventory and executable coverage',()=>{
 it('audits all 55 matched-play cards and all 108 named intrinsic rules from the current export',()=>{
  expect(Object.keys(ORK_INTRINSIC_INVENTORY).sort()).toEqual(ORK_SHEETS.map(s=>s.unit).sort());
  expect(Object.values(ORK_INTRINSIC_INVENTORY).flat()).toHaveLength(108);
  for(const entries of Object.values(ORK_INTRINSIC_INVENTORY))for(const entry of entries){expect(entry.source).toContain('/wh40k11ed/');expect(entry.sourceHash).toMatch(/^[a-f0-9]{64}$/);}
 });
 for(const unit of Object.keys(ORK_INTRINSIC_INVENTORY))it(unit+' executes every named rule or delegates its concrete behavior',()=>{
  const actual=variants(unit).flatMap(a=>[...orkDatasheetReminders(a,a.instances!),...orkDetachmentReminders(a,a.instances!)].map(r=>canon(r.title)));
  const delegated=new Set((ORK_DELEGATED_INTRINSIC[unit]??[]).map(canon));
  for(const entry of ORK_INTRINSIC_INVENTORY[unit]){const expected=canon(entry.name);expect(actual.some(title=>title===expected||title.startsWith(expected))||delegated.has(expected),unit+' · '+entry.name).toBe(true);}
 });
 it('delegates psychic headers to their executable powers and Supreme Commander to Warlord legality',()=>{
  const weird=fixture('Weirdboy'),kill=fixture('Kill Rig');
  expect(orkDetachmentReminders(weird,weird.instances!).map(r=>r.title)).toEqual(expect.arrayContaining(['Unstable Energies · Weirdboy#1','Da Jump · Weirdboy#1','Warpath · Weirdboy#1']));
  expect(orkDetachmentReminders(kill,kill.instances!).map(r=>r.title)).toEqual(expect.arrayContaining(['Unstable Energies · Kill Rig#1','Beastscent · Kill Rig#1','Warpath · Kill Rig#1']));
  const ghaz={...newSelection('Orks'),instances:[model('Warboss'),model('Ghazghkull Thraka')]} as ArmySelection;
  expect(orkWarlordCandidates(ghaz).map(s=>s.id)).toEqual(['Ghazghkull Thraka#1']);
 });
});

describe('Ork debuff lifetimes after the source has attacked',()=>{
 it('keeps each uniform Mek Gunz effect in the exact later phases, including after the source is destroyed',()=>{
  const cases=[
   ['Bubblechukka',[['Shooting','own'],['Shooting','opponent']]],
   ['Kustom Mega-kannon',[['Command','opponent'],['Movement','opponent'],['Shooting','either'],['Charge','either'],['Fight','either']]],
   ['Smasha Gun',[['Movement','opponent']]],
   ['Traktor Kannon',[['Movement','opponent'],['Charge','either']]],
  ] as const;
  for(const [gun,expected] of cases){
   const source={...model('Mek Gunz'),knightGear:{'Main gun':gun}},army={...newSelection('Orks'),instances:[source]} as ArmySelection;
   const active=orkDatasheetReminders(army,[source]).filter(r=>r.title.includes('Madcap Artillery ·')&&!r.title.endsWith(' · '+gun));
   expect(active.map(r=>[r.window,r.turn]),gun).toEqual(expected);
   const after=orkDatasheetReminders(army,[]).filter(r=>r.title.includes('Madcap Artillery ·'));
   expect(after.map(r=>[r.window,r.turn]),gun).toEqual(expected);
   expect(after.every(r=>r.summary.includes('until the start of your next turn'))).toBe(true);
  }
 });
 it('carries Squig Barrage into the enemy Shooting phase and either Fight phase after the source is gone',()=>{
  const source=model('Rukkatrukk Squigbuggies'),army={...newSelection('Orks'),instances:[source]} as ArmySelection;
  const rows=orkDatasheetReminders(army,[]).filter(r=>r.title.endsWith(' · Squig Barrage · covered enemy'));
  expect(rows.map(r=>[r.window,r.turn])).toEqual([['Shooting','own'],['Shooting','opponent'],['Fight','either']]);
  expect(rows.every(r=>r.summary.includes('destroyed after shooting'))).toBe(true);
 });
});

it('uses only real guns for each surviving mixed-battery effect at every legal size and gun assignment',()=>{
 const guns=['Smasha Gun','Bubblechukka','Traktor Kannon','Kustom Mega-kannon'];
 const titles=['smashed enemy','wobbled enemy','grounded enemy','zapped enemy'];
 const windows=[['Movement:opponent'],['Shooting:own','Shooting:opponent'],['Movement:opponent','Charge:either'],['Command:opponent','Movement:opponent','Shooting:either','Charge:either','Fight:either']];
 let assignments=0;
 for(const size of [1,2,3])for(let variant=0;variant<guns.length**size;variant++){
  const slots=orkLoadout('Mek Gunz',size)!.slots;
  const selected=slots.map((_,index)=>guns[Math.floor(variant/(guns.length**index))%guns.length]);
  const gear=Object.fromEntries(slots.map((slot,i)=>[slot.name,selected[i]]));
  expect(validOrkGear('Mek Gunz',gear,size)).toBe(true);
  const unit={...model('Mek Gunz'),models:size,knightGear:gear};
  const a={...newSelection('Orks'),instances:[unit]};
  const rows=orkDatasheetReminders(a,[]).filter(r=>r.title.includes('Madcap Artillery'));
  expect(new Set(rows.map(r=>r.id)).size).toBe(rows.length);
  for(const [i,gun] of guns.entries()){
   const matches=rows.filter(r=>r.title.endsWith(' · '+titles[i]));
   expect(matches.map(r=>r.window+':'+r.turn)).toEqual(selected.includes(gun)?windows[i]:[]);
   expect(matches.every(r=>r.summary.includes(gun)&&r.summary.includes('until the start of your next turn'))).toBe(true);
   if(new Set(selected).size>1)expect(matches.every(r=>r.summary.includes('every surviving Mek Gun'))).toBe(true);
  }
  assignments++;
 }
 expect(assignments).toBe(84);
});

it('preserves the successful Burna Bomb mark for surviving friendly shooters after the bomber is destroyed',()=>{
 const bomber=model('Burna-bommer'),boyz=model('Boyz');
 const a={...newSelection('Orks'),instances:[bomber,boyz]};
 const marked=(roster:RosterInstance[])=>orkDatasheetReminders(a,roster).filter(r=>r.title.endsWith('Burna Bomb · exposed target'));
 expect(marked([boyz])).toHaveLength(1);
 expect(marked([boyz])[0]).toMatchObject({turn:'own',window:'Shooting',units:[boyz.id]});
 expect(marked([boyz])[0].summary).toContain('through the end of this turn');
 expect(marked([])).toEqual([]);
});
