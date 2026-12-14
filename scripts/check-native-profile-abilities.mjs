import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const {tables}=await loadExport({directory:process.argv[2]});
const links=new Map(tables.Datasheets.map(s=>[s.link.toLowerCase(),s]));
const names=new Map(tables.Abilities.map(a=>[a.id,a.name]));
const abilities=Map.groupBy(tables.Datasheets_abilities,a=>a.datasheet_id);
const allPhases=['Command','Movement','Shooting','Charge','Fight'].map(phase=>[phase,'either']);
const incoming=[['Movement','own'],['Movement','opponent'],['Shooting','own'],['Shooting','opponent']];
const deployment=[['Pre-battle','either']];
const windows=new Map([
 ['Deadly Demise',allPhases],['Feel No Pain',allPhases],['Stealth',incoming],['Lone Operative',incoming],
 ['Scouts',deployment],['Infiltrators',deployment],['Fights First',[['Fight','either']]],
 ['Deep Strike',[...deployment,['Movement','own'],['Movement','opponent']]],
]);
const slug=faction=>({'T’au Empire':'t-au-empire','Emperor’s Children':'emperor-s-children'}[faction]??faction.toLowerCase().replaceAll(' ','-'));
const det={'Death Guard':'Tallyband Summoners','Emperor’s Children':'Carnival of Excess','World Eaters':'Khorne Daemonkin','Thousand Sons':'Changehost of Deceit','Aeldari':'Devoted of Ynnead','Chaos Knights':'Iconoclast Fiefdom','Genestealer Cults':'Brood Brother Auxilia'};
const fold=text=>text.toLowerCase().replace(/[^a-z0-9+]/g,'');
const app=await createServer({logLevel:'silent',server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,include:[]}});
const cards=new Set(),factions=new Set(),missing=[];
let traits=0,checks=0;
try{
 const [data,catalog,roster,reminders,marines,muster,guard]=await Promise.all(
  ['datasheets-2026','catalog','roster-instances','reminders-11th','space-marines-factions','space-marines-muster-data','astra-protectors'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 for(const sheet of data.DATASHEETS_2026){
  const {faction,unit}=sheet,marine=marines.isSpaceMarineFaction(faction);
  if(!sheet.source.includes('/factions/'+(marine?'space-marines':slug(faction))+'/'))continue;
  const published=links.get(sheet.source.toLowerCase());
  assert(published,sheet.source);
  const native=(abilities.get(published.id)??[]).filter(a=>windows.has(names.get(a.ability_id)));
  if(!native.length)continue;
  let base={...catalog.newSelection(faction),detachments2026:det[faction]?[det[faction]]:[]};
  if(marine&&!muster.spaceMarineMusterUnits(base).includes(unit)){
   base.detachments2026=[faction==='Space Marines'?'Black Spear Task Force':'Deathwatch Support'];
   if(!muster.spaceMarineMusterUnits(base).includes(unit))continue;
  }
  let army=roster.individualArmy(catalog.addSelectionUnit(base,unit));
  const id=army.instances[0].id;
  if(faction==='Astra Militarum'&&['Ogryn Bodyguard','Nork Deddog'].includes(unit)){
   army=guard.setAstraProtector(catalog.addSelectionUnit(army,'Cadian Command Squad'),id,'Cadian Command Squad#1');
  }
  const rows=reminders.generate11thReminders(army).filter(r=>r.source?.toLowerCase()===sheet.source.toLowerCase()&&r.units?.includes(id));
  for(const key of native){
   const name=names.get(key.ability_id),parameter=key.parameter.trim().split(' ')[0];
   for(const [phase,turn] of windows.get(name)){
    const match=rows.filter(r=>{
     if(r.window!==phase||r.turn&&r.turn!=='either'&&r.turn!==turn)return false;
     // The published Death Approaches erratum replaces the normal own-turn
     // ingress reminder with two separate enemy distances. Rapid Ingress stays 8".
     if(unit==='Deathshroud Terminators'&&name==='Deep Strike'&&phase==='Movement'&&turn==='own')
      return r.title.endsWith('Death Approaches')&&/Deep Strike.*6″.*Afflicted.*8″/.test(r.summary);
     const title=r.title.replace(id+' · ','');
     if(!fold(title).includes(fold(name)))return false;
     if(name==='Lone Operative')return r.summary.includes((parseInt(parameter)||12)+'″');
     if(name==='Scouts')return (r.title+' '+r.summary).includes(parseInt(parameter)+'″');
     if(name==='Deadly Demise')return fold(r.title).includes(fold(name+parameter))&&r.summary.includes('6″')&&/mortal wound/i.test(r.summary);
     if(name==='Feel No Pain')return fold(r.title).includes(fold(name+parameter))&&(r.summary.includes(parameter)||parameter==='6+'&&/on (?:a )?6\b/i.test(r.summary))&&/wound/i.test(r.summary);
     if(name==='Stealth')return /benefit of cover/i.test(r.summary);
     return true;
    });
    if(match.length!==1)missing.push([faction,unit,name,parameter,phase,turn,match.length].join(' / '));
    checks++;
   }
   traits++;
  }
  cards.add(sheet.source);factions.add(faction);
 }
 assert.deepEqual([...factions].sort(),Object.keys(catalog.CATALOG).sort());
 if(missing.length)throw Error(missing.length+' source/phase differences:\n'+missing.join('\n'));
 console.log(traits+' printed native core abilities on '+cards.size+' distinct cards across '+factions.size+' builders matched '+checks+' phase/turn requirements. Export '+tables.Last_update[0].last_update+'.');
}finally{await app.close()}
