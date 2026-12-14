import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const {tables}=await loadExport({directory:process.argv[2]});
// Datasheet URL path casing is presentation-only and occasionally changes in
// the publisher export (for example, Translocation-Shroud). Keep the source
// identity strict while treating that casing as equivalent.
const byLink=new Map(tables.Datasheets.map(sheet=>[sheet.link.toLowerCase(),sheet]));
const models=Map.groupBy(tables.Datasheets_models,model=>model.datasheet_id);
const app=await createServer({logLevel:'silent',server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,include:[]}});
const slug=faction=>({'T’au Empire':'t-au-empire','Emperor’s Children':'emperor-s-children'}[faction]??faction.toLowerCase().replaceAll(' ','-'));
const alliedDetachments={'Death Guard':'Tallyband Summoners','Emperor’s Children':'Carnival of Excess','World Eaters':'Khorne Daemonkin','Thousand Sons':'Changehost of Deceit','Aeldari':'Devoted of Ynnead','Chaos Knights':'Iconoclast Fiefdom'};
const ranged=[['Shooting','opponent'],['Shooting','own'],['Movement','own'],['Movement','opponent']];
const fight=['Fight','either'];
const checked=new Set(),factions=new Set();
function applicableSaves(profiles){
 const groups=new Map();
 for(const model of profiles.filter(m=>/^[2-6]$/.test(m.inv_sv))){
  const note=model.inv_sv_descr.toLowerCase().replace(/^\*?\s*/,'').replace(/\.$/,'');
  const value=Number(model.inv_sv);
  let shots=value,melee=value,bearer='';
  if(note==='against ranged attacks only')melee=null;
  else if(note==='against melee attacks only')shots=null;
  else if(/^(this invulnerable save is improved to )?4\+ against melee attacks(?: only)?$/.test(note))melee=4;
  else if(note.endsWith(' only')){
   bearer=note.replace(/(?: model)? only$/,'');
   assert.equal(model.name.toLowerCase(),bearer);
  }else if(note==='excluding the cyber-mastiff')bearer='Cyber-mastiff is excluded';
  else if(/^see shadow ?field ability \(below\)$/.test(note))bearer='this '+(note.includes('shadow field')?'Ynnari Archon':'Archon');
  else assert(!note,'Unknown printed save restriction '+model.name+' / '+note);
  groups.set([shots,melee,bearer].join('/'),{shots,melee,bearer});
 }
 return [...groups.values()];
}
let selections=0,windows=0;
try{
 const [catalog,roster,data,reminders,marines,muster]=await Promise.all(
  ['catalog','roster-instances','datasheets-2026','reminders-11th','space-marines-factions','space-marines-muster-data'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 for(const sheet of data.DATASHEETS_2026){
  const {faction,unit}=sheet,marine=marines.isSpaceMarineFaction(faction);
  if(!sheet.source.includes('/factions/'+(marine?'space-marines':slug(faction))+'/'))continue;
  const source=byLink.get(sheet.source.toLowerCase());
  assert(source,sheet.source);
  const profiles=models.get(source.id);
  assert(profiles?.length,source.name);
  const saves=applicableSaves(profiles);
  if(!saves.length)continue;
  let army={...catalog.newSelection(faction),detachments2026:alliedDetachments[faction]?[alliedDetachments[faction]]:[]};
  if(marine&&!muster.spaceMarineMusterUnits(army).includes(unit)){
   // A chapter can take certain Deathwatch units through its support detachment.
   army.detachments2026=[faction==='Space Marines'?'Black Spear Task Force':'Deathwatch Support'];
   if(!muster.spaceMarineMusterUnits(army).includes(unit))continue;
  }
  army=roster.individualArmy(catalog.addSelectionUnit(army,unit));
  const id=army.instances[0].id;
  const rows=reminders.generate11thReminders(army).filter(r=>r.units?.includes(id)&&r.source?.toLowerCase()===sheet.source.toLowerCase()&&/invulnerable save/i.test(r.title));
  const applies=(row,[window,turn])=>row.window===window&&[turn,'either',undefined].includes(row.turn)&&row.timing==='during';
  for(const {shots,melee,bearer} of saves)for(const stage of [...ranged,fight]){
   const expected=stage===fight?melee:shots;
   const relevant=rows.filter(row=>applies(row,stage));
   const scoped=relevant.filter(r=>!bearer||r.summary.toLowerCase().includes(bearer.toLowerCase()));
   const matches=scoped.filter(r=>{
    const text=(r.title+' '+r.summary).toLowerCase();
    return text.includes(expected+'+ invulnerable save')||bearer&&text.includes(bearer.toLowerCase()+' '+expected+'+');
   });
   if(expected===null)assert.equal(relevant.length,0,[faction,unit,'ineligible',...stage].join(' / '));
   else assert.equal(matches.length,1,[faction,unit,bearer,expected+'+',...stage].join(' / '));
   windows++;
  }
  selections++;checked.add(source.link);factions.add(faction);
 }
 assert.deepEqual([...factions].sort(),Object.keys(catalog.CATALOG).sort());
 console.log(selections+' native selections across '+factions.size+' builders, '+checked.size+' distinct source cards and '+windows+' attack windows verified against '+tables.Last_update[0].last_update+'.');
}finally{await app.close();}
