import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

// One revision for every faction. Compare the equipped output with the source
// columns independently of the faction importers and their display formatters.
const {tables,hashes}=await loadExport({directory:process.argv[2]});
const sourceByLink=new Map(tables.Datasheets.map(card=>[card.link.toLowerCase(),card]));
const weaponsBySheet=Map.groupBy(tables.Datasheets_wargear,weapon=>weapon.datasheet_id);
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
const module=name=>app.ssrLoadModule('/src/'+name+'.ts');
const baseName=name=>name.split(/\s+[–—-]\s+/)[0].toLowerCase().replaceAll('’',"'");
const identity=name=>baseName(name).replace(/[^a-z0-9]/g,'');
const sources=new Set(),reached=new Set(),allProfiles=new Set(),splitProfiles=new Set();
let inventories=0,checks=0;
try{
 const [catalog,rosters,data,gear,items,reminders,protectors]=await Promise.all(['catalog','roster-instances','datasheets-2026','knight-loadouts','knight-gear-options','reminders-11th','astra-protectors'].map(module));
 const printed=(army)=>reminders.generate11thReminders(army);
 // These selections cover every faction, including the four chapter builders.
 // Each named weapon is standard equipment on its specific model.
 const examples=[
  ['Necrons','Immortals','Close combat weapon'],['Orks','Gretchin','Scavenged Shivs'],
  ['Tyranids','Termagants','Chitinous claws and teeth'],['Adepta Sororitas','Battle Sisters Squad','Close combat weapon'],
  ['Adeptus Custodes','Sentinel Guard Sodality','Sentinel Blade'],['Adeptus Mechanicus','Skitarii Rangers','Close combat weapon'],
  ['Aeldari','Asurmen','Sword of Asur'],['Astra Militarum','Deathstrike','Armoured tracks'],
  ['Black Templars','High Marshal Helbrecht','Sword of the High Marshals - Strike'],['Blood Angels','Commander Dante','The Axe Mortalis'],
  ['Chaos Daemons','Bloodletters','Hellblade'],['Chaos Knights','Knight Rampager','Reaper chainsword – strike'],
  ['Chaos Space Marines','Havocs','Astartes chainsword'],['Dark Angels','Azrael','The Sword of Secrets'],
  ['Death Guard','Poxwalkers','Improvised weapon'],['Drukhari','Archon','Huskblade'],
  ['Emperor’s Children','Tormentors','Close combat weapon'],['Genestealer Cults','Aberrants','Aberrant weapons'],
  ['Grey Knights','Strike Squad','Nemesis force weapon'],['Imperial Agents','Voidsmen-at-arms','Vicious bite'],
  ['Imperial Knights','Knight Gallant','Reaper chainsword – strike'],['Leagues of Votann','Hearthkyn Warriors','Close combat weapon'],
  ['Space Wolves','Logan Grimnar','Axe Morkai - Strike'],['T’au Empire','Pathfinder Team','Close combat weapon'],
  ['Thousand Sons','Rubric Marines','Close combat weapon'],['World Eaters','Khorne Berzerkers','Chainblade'],
  ['Space Marines','Intercessor Squad','Knives and Fists'],
 ];
 assert.deepEqual(examples.map(e=>e[0]).sort(),Object.keys(catalog.CATALOG).sort());
 function selection(faction,unit,detachments=[]){
  const army={...catalog.newSelection(faction),detachments2026:detachments};
  let result;
  try{result=rosters.individualArmy(catalog.addSelectionUnit(army,unit));}
  catch(error){throw Error('Current profile is not selectable: '+faction+' / '+unit,{cause:error});}
  if(faction==='Astra Militarum'&&['Ogryn Bodyguard','Nork Deddog'].includes(unit)){
   result=catalog.addSelectionUnit(result,'Cadian Command Squad');
   result=protectors.setAstraProtector(result,unit+'#1','Cadian Command Squad#1');
  }
  return result;
 }
 for(const [faction,unit,name] of examples){
  const sheet=data.DATASHEETS_2026.find(s=>s.faction===faction&&s.unit===unit);
  const source=sourceByLink.get(sheet.source.toLowerCase());
  const profile=weaponsBySheet.get(source.id).find(w=>w.type==='Melee'&&w.name.toLowerCase()===name.toLowerCase());
  assert(profile,faction+' / '+unit+' / '+name);
  const rows=printed(selection(faction,unit)).filter(r=>r.window==='Fight'&&r.turn!=='opponent'&&/Melee weapon/i.test(r.title)&&r.summary.includes(name));
  assert.equal(rows.length,1,faction+' / '+unit+' / '+name);
  const segment=rows[0].summary.split(name).at(-1).split(/\d+ × /)[0];
  for(const [field,value] of [['A',profile.a],['WS',profile.bs_ws+'+'],['S',profile.s],['AP',profile.ap],['D',profile.d]]){
   const pattern=new RegExp('\\b'+field+' ?'+value.replaceAll('+','\\+')+'(?=[;,. )]|$)');
   assert.match(segment,pattern,faction+' / '+unit+' / '+field);
  }
 }

 const merged=async(file,variable)=>Object.entries((await module(file))[variable]);
 const families=[
  ['Adeptus Custodes','custodes-card-data.generated','KNIGHT_CARD_STATS'],
  ['Chaos Daemons','daemon-card-data.generated','KNIGHT_CARD_STATS'],
  ['Chaos Daemons','shadow-marine-card-data.generated','KNIGHT_CARD_STATS',['Shadow Legion']],
  ['Genestealer Cults','gsc-card-data.generated','KNIGHT_CARD_STATS'],
  ['Genestealer Cults','brood-brother-cards.generated','GUARD_CARDS',['Brood Brother Auxilia']],
  ['Astra Militarum','astra-militarum-data','ASTRA_CARDS'],
  ['Death Guard','dg-profiles.generated','DG_CARDS',['Tallyband Summoners']],['Emperor’s Children','ec-profiles.generated','EC_CARDS',['Carnival of Excess']],
  ['Grey Knights','gk-profiles.generated','GK_CARDS'],['Leagues of Votann','votann-card-data.generated','VOTANN_CARDS'],
  ['World Eaters','world-eater-profiles.generated','WORLD_EATER_CARDS',['Khorne Daemonkin']],['Thousand Sons','ts-profiles.generated','TS_CARDS',['Changehost of Deceit']],
 ];
 const collections=await Promise.all(families.map(async([faction,file,variable,dets])=>[faction,await merged(file,variable),dets??[]]));
 const agents=(await module('knight-assigned-agents.generated')).ASSIGNED_AGENT_DATA;
 collections.push(['Imperial Agents',agents.map(a=>[a.sheet.unit,{source:a.sheet.source,weapons:a.weapons.map(w=>({...w,phase:w.type==='Melee'?'Fight':'Shooting'}))}]),[]]);
 const finalDay=(await module('final-day-loadouts.generated')).FINAL_DAY_KITS;
 collections.push(['Genestealer Cults',finalDay.map(c=>[c.unit,c]),['Final Day']]);
 for(const [faction,cards,dets] of collections)for(const [unit,card] of cards){
  if(!catalog.CATALOG[faction].units.includes(unit)){
   assert(Object.values(catalog.CATALOG).some(entry=>entry.units.includes(unit)),'Current profile has no selectable faction: '+faction+' / '+unit);
   continue;
  }
  const source=sourceByLink.get(card.source.toLowerCase());
  assert(source,'Unknown current source '+card.source);
  const raw=weaponsBySheet.get(source.id)??[];
  sources.add(source.link);
  const base=selection(faction,unit,dets),id=base.instances[0].id;
  const sheet=data.DATASHEETS_2026.find(s=>s.unit===unit&&s.faction===faction);
  for(const size of sheet.sizes){
   const kit=gear.knightLoadoutFor(faction,unit,size);
   const seen=new Set();
   function check(army){
    const squad=rosters.expandRoster(army).find(s=>s.id===id);
    const carried=items.equippedItems(gear.knightLoadoutFor(faction,unit,size,squad.knightGear),squad.knightGear).map(identity).sort();
    const signature=JSON.stringify(carried);
    if(seen.has(signature))return;
    seen.add(signature);
    const all=printed(army);
    inventories++;
    for(const weapon of card.weapons){
     const key=[faction,unit,weapon.phase,weapon.name].join(' / ');
     allProfiles.add(key);
     let w=raw.find(w=>(w.type==='Melee'?'Fight':'Shooting')===weapon.phase&&w.name===weapon.name);
     // The Commander's missing sponson rows were reconciled with both the
     // independent equipment assignment and the identical native Battle Tank.
     if(!w&&unit==='Leman Russ Commander'&&weapon.name.startsWith('Plasma cannon ')){
      const tank=tables.Datasheets.find(s=>s.faction_id==='AM'&&s.name==='Leman Russ Battle Tank');
      w=weaponsBySheet.get(tank.id).find(row=>row.name===weapon.name);
     }
     assert(w,key);
     const amended=faction==='Grey Knights'&&['Strike Squad','Purifier Squad'].includes(unit)&&w.name==='Close combat weapon';
     const range=w.type==='Melee'?'':w.range==='N/A'?'Target marker, ':w.range+'″, ';
     const line=range+'A '+w.a+', '+(w.type==='Melee'?'WS ':'BS ')+(w.bs_ws==='-'?'–':w.bs_ws+'+')+', S '+(amended?'5':w.s)+', AP '+w.ap+', D '+w.d;
     assert.equal(weapon.statline,line,key);
     const rows=all.filter(r=>r.units?.includes(id)&&r.window===weapon.phase&&r.turn!=='opponent'&&new RegExp(weapon.phase==='Fight'?'Melee weapon':'Ranged weapon','i').test(r.title));
     const label=' × '+weapon.name+(weapon.mode?' (choose one profile per weapon)':'')+' — ';
     const matches=rows.flatMap(r=>r.summary.split(/(?<=\.) (?=\d+ × )/)).filter(s=>s.includes(label));
     const item=faction==='World Eaters'&&unit==='Bloodcrushers'&&w.name==='Bladed horn'?'juggernautsbladedhorn':identity(weapon.name);
     const n=carried.filter(i=>i===item).length;
     if(matches.length){
      assert.equal(matches.length,1,key+' duplicate');
      assert(matches[0].includes(line),key+' missing printed statistics');
      assert(n>0&&matches[0].includes(n+label),key+' equipped copy count '+n+' / '+matches[0]);
      reached.add(key);
     }else if(!n&&['Pink Horrors','Blue Horrors'].includes(unit)&&(/yellow/i.test(w.name)||unit==='Pink Horrors'&&/blue/i.test(w.name))){
      const replacement=all.filter(r=>r.window===weapon.phase&&r.units?.includes(id)&&r.title.endsWith('Split models · weapons'));
      assert.equal(replacement.length,1,key+' conditional replacement');
      const model=/yellow/i.test(w.name)?'Brimstone Horror':'Blue Horror';
      const words=(w.type==='Ranged'?w.range+'″, ':'')+w.a+(w.a==='1'?' attack, ':' attacks, ')+(w.type==='Melee'?'WS ':'BS ')+w.bs_ws+'+, S'+w.s+', AP '+w.ap+', D'+w.d;
      const expected=faction==='Thousand Sons'?words:line;
      assert(replacement[0].summary.includes(model+' — '+w.name+' ('+expected),key+' replacement characteristics');
      splitProfiles.add(key);
     }else if(n){
      // Deathstrike may only fire its missile using its designated marker.
      if(unit==='Deathstrike'&&w.name==='Deathstrike missile'){
       assert(all.some(r=>r.window==='Shooting'&&r.turn==='own'&&r.title.endsWith('Plasma Warhead')&&r.summary.includes(line)),key);
       reached.add(key);
      }else assert.fail(key+' absent from the equipped '+weapon.phase+' sheet');
     }
     checks++;
    }
   }
   const mounted=rosters.setInstanceModelCount(base,id,size);
   check(mounted);
   for(const slot of kit?.slots??[])for(const choice of slot.choices.slice(1)){
    const squad=rosters.expandRoster(mounted).find(s=>s.id===id);
    const candidate={...squad,knightGear:{...squad.knightGear,[slot.name]:choice.name}};
    if(gear.validKnightGear(candidate,faction))check(gear.setKnightGear(mounted,id,slot.name,choice.name));
    else assert.throws(()=>gear.setKnightGear(mounted,id,slot.name,choice.name),/unavailable/);
   }
  }
 }
 assert.deepEqual([...allProfiles].filter(key=>!reached.has(key)&&!splitProfiles.has(key)),[],'unreachable source weapon');
 console.log(examples.length+' faction builders matched current native attack characteristics. '+sources.size+' source cards, '+inventories+' distinct physical inventories, '+reached.size+' equipped and '+splitProfiles.size+' conditional replacement profiles, '+checks+' source/selection comparisons. Export '+tables.Last_update[0].last_update+' / '+hashes.Datasheets_wargear+'.');
}finally{await app.close();}
