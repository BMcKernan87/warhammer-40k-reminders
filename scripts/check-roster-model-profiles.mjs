import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const {tables}=await loadExport({directory:process.argv[2]});
const source=new Map(tables.Datasheets.map(s=>[s.link.toLowerCase(),s]));
const models=Map.groupBy(tables.Datasheets_models,m=>m.datasheet_id);
const norm=value=>String(value).replace(/[″"’′+\s]/g,'').replaceAll('–','-');
const chars=(...stats)=>stats.map(norm).join('/');
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true}});
try{
 const [data,rows,gear]=await Promise.all(['datasheets-2026','roster-profile-rows','knight-loadouts'].map(name=>app.ssrLoadModule('/src/'+name+'.ts')));
 const distinct=new Set(),single=new Set(),factions=new Set(),missing=new Set();
 let configurations=0,displayed=0;
 for(const sheet of data.DATASHEETS_2026){
  const printed=source.get(sheet.source.toLowerCase());
  assert(printed,sheet.source);
  const sourceModels=models.get(printed.id);
  const values=new Set(sourceModels.map(m=>chars(m.m,m.t,m.sv,m.w,m.ld,m.oc)));
  const {faction,unit}=sheet,id=unit+'#1';
  if(!sheet.modelProfiles){
   const p=sheet.profile;
   assert(p,faction+' / '+unit+' lacks a printed profile');
   const stats=chars(p.move,p.toughness,p.save,p.wounds,p.leadership,p.objectiveControl);
   if(!values.has(stats))missing.add([faction,unit,stats,...values].join(' / '));
   single.add(sheet.source);factions.add(faction);continue;
  }
  function check(squad){
   const result=rows.rosterProfileRows(sheet,squad);
   if(result.some(r=>r.count===undefined)||result.reduce((n,r)=>n+r.count,0)!==squad.models){
    missing.add([faction,unit,squad.models,JSON.stringify(result.map(r=>[r.name,r.count]))].join(' / '));return;
   }
   for(const {name,profile:p,count} of result){
    assert(Number.isInteger(count)&&count>0,unit+' / '+name);
    const stats=chars(p.move,p.toughness,p.save,p.wounds,p.leadership,p.objectiveControl);
    if(!values.has(stats))missing.add([faction,unit,name,stats,...values].join(' / '));
   }
   displayed+=result.length;configurations++;
  }
  for(const size of data.verifiedUnitSizes2026({faction},unit)){
   const squad={id,unit,models:size};
   check(squad);
   // Model-role and composition slots can change which printed profiles apply.
   for(const slot of gear.knightLoadoutFor(faction,unit,size)?.slots??[]){
    if(slot.name!=='Composition'&&!slot.choices.some(choice=>!choice.items.length))continue;
    for(const choice of slot.choices.slice(1)){
     const next={...squad,knightGear:{[slot.name]:choice.name}};
     if(gear.validKnightGear(next,faction))check(next);
    }
   }
  }
  distinct.add(sheet.source);factions.add(faction);
 }
 if(missing.size)throw Error(missing.size+' roster/source differences:\n'+[...missing].join('\n'));
 console.log(single.size+' single-profile and '+distinct.size+' distinct multi-profile cards in '+factions.size+' faction builders; '+configurations+' size or role selections, '+displayed+' printed starting profiles reconciled with '+tables.Last_update[0].last_update+'.');
}finally{await app.close()}
