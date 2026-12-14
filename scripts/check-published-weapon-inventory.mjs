import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';
import {hasChaosKnightOfficialWeaponOverride} from './chaos-knight-official-overrides.mjs';
import {hasImperialKnightOfficialWeaponOverride} from './imperial-knight-official-overrides.mjs';

// The published rows are the input. Starting from imported weapon arrays would
// make an omitted profile invisible to both the application and its own check.
const {tables}=await loadExport({directory:process.argv[2]});
const sources=new Map(tables.Datasheets.map(sheet=>[sheet.link.toLowerCase(),sheet]));
const weapons=Map.groupBy(tables.Datasheets_wargear,weapon=>weapon.datasheet_id);
const app=await createServer({logLevel:'silent',server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,include:[]}});
const load=name=>app.ssrLoadModule('/src/'+name+'.ts');
const slug=faction=>({'T’au Empire':'t-au-empire','Emperor’s Children':'emperor-s-children'}[faction]??faction.toLowerCase().replaceAll(' ','-'));
const detachments={'Aeldari':'Devoted of Ynnead','Death Guard':'Tallyband Summoners','Emperor’s Children':'Carnival of Excess','World Eaters':'Khorne Daemonkin','Thousand Sons':'Changehost of Deceit','Chaos Knights':'Iconoclast Fiefdom','Genestealer Cults':'Brood Brother Auxilia'};
const fold=text=>text.normalize('NFKC').replace(/[’‘]/g,"'").replace(/[–—−]/g,'-').replace(/\s+/g,' ').toLowerCase();
const escape=text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

function printedStats(text,w,strength){
 const val=(field,value)=>new RegExp('\\b'+field+' ?'+escape(fold(value))+'(?![a-z0-9+])').test(text);
 const skill=w.bs_ws==='-'?'-':w.bs_ws+'+';
 const range=w.type==='Melee'||(w.range==='N/A'?/marker/.test(text):new RegExp('(?<![0-9])'+w.range+'[″′"]').test(text));
 const attacks=val('a',w.a)||new RegExp('\\b'+escape(fold(w.a))+' attacks?\\b').test(text);
 return range&&attacks&&val(w.type==='Melee'?'ws':'bs',skill)&&val('s',strength)&&val('ap',w.ap)&&val('d',w.d);
}
let profiles=0,inventories=0,withdrawn=0,chaosSuperseded=0,imperialSuperseded=0;
const seen=new Set(),factions=new Set(),missing=[];
try{
 const [data,catalog,rosters,sheets,gear,items,marines,muster,protectors,nec]=await Promise.all(
  ['datasheets-2026','catalog','roster-instances','reminders-11th','knight-loadouts','knight-gear-options','space-marines-factions','space-marines-muster-data','astra-protectors','necron-wargear'].map(load));
 const native=[...data.DATASHEETS_2026.filter(s=>s.faction==='Space Marines'),...data.DATASHEETS_2026.filter(s=>s.faction!=='Space Marines')];
 for(const sheet of native){
  const {faction,unit}=sheet,marine=marines.isSpaceMarineFaction(faction);
	  const sourceKey=sheet.source.toLowerCase();
	  if(seen.has(sourceKey)||!sourceKey.includes('/factions/'+(marine?'space-marines':slug(faction))+'/'))continue;
  let initial={...catalog.newSelection(faction),detachments2026:detachments[faction]?[detachments[faction]]:[]};
  if(marine&&!muster.spaceMarineMusterUnits(initial).includes(unit)){
   initial.detachments2026=[faction==='Space Marines'?'Black Spear Task Force':'Deathwatch Support'];
   if(!muster.spaceMarineMusterUnits(initial).includes(unit))continue;
  }
	  const source=sources.get(sourceKey);
  assert(source,sheet.source);
  const rows=weapons.get(source.id)??[];
  for(const row of rows.filter(w=>!w.name))assert(!row.type&&!row.range&&!row.description,unit+' has an unidentified weapon');
  const raw=rows.filter(w=>w.name);
  let base=rosters.individualArmy(catalog.addSelectionUnit(initial,unit));
  const id=base.instances[0].id;
  if(faction==='Astra Militarum'&&['Nork Deddog','Ogryn Bodyguard'].includes(unit)){
   base=protectors.setAstraProtector(catalog.addSelectionUnit(base,'Cadian Command Squad'),id,'Cadian Command Squad#1');
  }
  const phases=new Map();
  for(const [window,type] of [['Fight','Melee'],['Shooting','Ranged']]){
   const names=raw.filter(w=>w.type===type).map(w=>fold(w.name)).sort((a,b)=>b.length-a.length);
   if(names.length)phases.set(window,new RegExp('(?<![a-z0-9])(?:'+names.map(escape).join('|')+')(?![a-z0-9])','g'));
  }
  const proven=new Set(),physical=new Set(),examples=new Map();
  function check(army){
   const squad=rosters.expandRoster(army).find(s=>s.id===id);
   const loadout=gear.knightLoadoutFor(faction,unit,squad.models,squad.knightGear);
   const signature=JSON.stringify([squad.models,items.equippedItems(loadout,squad.knightGear).sort(),squad.equipment,squad.weaponCounts,squad.wargear]);
   if(physical.has(signature))return;
   physical.add(signature);inventories++;
   const rows=sheets.generate11thReminders(army);
   for(const row of rows){
    const names=phases.get(row.window);
    if(!names||row.turn==='opponent'||!row.units?.includes(id))continue;
    const text=fold(row.title+' '+row.summary),matches=[...text.matchAll(names)];
    for(const [index,match] of matches.entries()){
     const segment=text.slice(match.index+match[0].length,matches[index+1]?.index);
     for(const w of raw){
      if(proven.has(w)||fold(w.name)!==match[0]||(w.type==='Melee')!==(row.window==='Fight'))continue;
      // Grey Knights faction pack v1.2 corrects these two gunner profiles to S5.
      const strength=faction==='Grey Knights'&&['Strike Squad','Purifier Squad'].includes(unit)&&w.name==='Close combat weapon'?'5':w.s;
      if(printedStats(segment,w,strength))proven.add(w);
      else examples.set(w,segment.slice(0,190));
     }
    }
    // Page 24 withdraws the Sergeant's attack profile while the card still
    // permits the equipment. The actual Fight sheet must identify the conflict.
    if(unit==='Kasrkin'&&row.title.endsWith('Sergeant’s power weapon')&&row.source.endsWith('#page=24')&&row.summary.includes('removes its attack profile')){
     const old=raw.find(w=>w.type==='Melee'&&w.name==='Power weapon');
     assert(old);proven.add(old);
    }
   }
  }
  const legalSizes=data.verifiedUnitSizes2026(base,unit);
  assert(legalSizes?.length,unit+' has no legal starting strength');
  for(const size of legalSizes){
   const army=rosters.setInstanceModelCount(base,id,size);
   check(army);
   if(faction==='Necrons'){
    const loadout=nec.NECRON_LOADOUTS[unit];
    for(const choice of loadout.primary?.slice(1)??[])check(rosters.setInstanceEquipment(army,id,choice));
    for(const slot of loadout.slots??[])if(nec.slotLimit(slot,size)>0)for(const choice of slot.choices)check(rosters.setInstanceWargear(army,id,choice,1));
   }else{
    const mounted=rosters.expandRoster(army).find(s=>s.id===id);
    for(const slot of gear.knightLoadoutFor(faction,unit,size)?.slots??[])for(const choice of slot.choices.slice(1)){
     const variant={...mounted,knightGear:{...mounted.knightGear,[slot.name]:choice.name}};
     if(gear.validKnightGear(variant,faction))check(gear.setKnightGear(army,id,slot.name,choice.name));
    }
   }
  }
  for(const w of raw)if(faction==='Chaos Knights'&&hasChaosKnightOfficialWeaponOverride(unit,w.name))chaosSuperseded++;
  else if(faction==='Imperial Knights'&&hasImperialKnightOfficialWeaponOverride(unit,w.name))imperialSuperseded++;
  else if(!proven.has(w))missing.push([faction,unit,w.name,w.type,examples.get(w)??'(absent)'].join(' / '));
  profiles+=raw.length;
  if(unit==='Kasrkin')withdrawn+=raw.filter(w=>w.name==='Power weapon'&&proven.has(w)).length;
	  factions.add(faction);seen.add(sourceKey);
 }
 assert.deepEqual([...factions].sort(),Object.keys(catalog.CATALOG).sort());
 if(missing.length)throw Error(missing.length+' published weapons did not reach the sheet:\n'+missing.join('\n'));
 console.log(seen.size+' distinct cards from '+factions.size+' native builders. '+(profiles-withdrawn-chaosSuperseded-imperialSuperseded)+' current export weapon rows matched printed attack characteristics, '+chaosSuperseded+' Chaos Knight and '+imperialSuperseded+' Imperial Knight rows superseded by the 9 December 2026 Faction Packs, '+withdrawn+' withdrawn profile explained on its bearer, '+inventories+' physical inventory and size configurations. Export '+tables.Last_update[0].last_update+'.');
}finally{await app.close()}
