import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const {tables}=await loadExport({directory:process.argv[2]});
const printedCards=new Map(tables.Datasheets.map(card=>[card.link.toLowerCase(),card.id]));
const fields=Map.groupBy(tables.Datasheets_abilities,entry=>entry.datasheet_id);
const definitions=new Map(tables.Abilities.map(def=>[def.id,def]));
const plain=text=>text.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const ranged=[['Movement','own'],['Movement','opponent'],['Shooting','own'],['Shooting','opponent']];
const attacks=[...ranged,['Fight','either']];
const app=await createServer({logLevel:'silent',server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,include:[]}});
try{
 const [catalog,data,roster,gear,sheets]=await Promise.all(['catalog','datasheets-2026','roster-instances','knight-loadouts','reminders-11th'].map(name=>app.ssrLoadModule('/src/'+name+'.ts')));
 function make(faction,units){
  const army={...catalog.newSelection(faction),detachments2026:faction==='Emperor’s Children'?['Carnival of Excess']:[]};
  return roster.individualArmy(units.reduce((a,unit)=>catalog.addSelectionUnit(a,unit),army));
 }
 const id=name=>name+'#1';
 const attach=(army,leader,body)=>roster.setInstanceAttachment(army,id(leader),id(body));
 function equip(army,unit,item,role=''){
  const squad=roster.expandRoster(army).find(s=>s.id===id(unit));
  const slot=gear.knightLoadoutFor(army.faction,unit,squad.models,squad.knightGear).slots.find(slot=>slot.name.startsWith(role)&&slot.choices.some(choice=>choice.items.includes(item)));
  assert(slot,unit+' / '+item);
  return gear.setKnightGear(army,squad.id,slot.name,slot.choices.find(choice=>choice.items.includes(item)).name);
 }
 const sisters=(...units)=>make('Adepta Sororitas',units),legion=(...units)=>make('Emperor’s Children',units),daemons=(...units)=>make('Chaos Daemons',units);
 const mort='Mortifiers',imag='Imagifier',sac='Celestian Sacresants',junith='Junith Eruita',keeper='Keeper of Secrets',daemonKeeper='Keeper Of Secrets',foot='Daemon Prince of Slaanesh',winged=foot+' with Wings',sorc='Sorcerer',noise='Noise Marines';
 const vehicles=roster.setInstanceModelCount(sisters(mort,mort),id(mort),2);
 const engine=equip(vehicles,mort,'Anchorite sarcophagus','Mortifier 2 ·');
 const guard=sisters(sac,'Canoness',sac),martyrs=sisters(imag,'Battle Sisters Squad','Battle Sisters Squad');
 const princes=legion(foot,winged),keeperBase=legion(keeper),nativeBase=daemons(daemonKeeper);
 const chosen=attach(legion(sorc,noise,noise),sorc,noise);
 let clauses=0,comparisons=0,exclusions=0;
 function rule(army,unit,title,printed,output,stages,{recipients,exclude,absent,legacy,ignore}={}){
  const source=data.DATASHEETS_2026.find(card=>card.faction===army.faction&&card.unit===unit).source;
  const entry=fields.get(printedCards.get(source.toLowerCase())).find(row=>(row.name||definitions.get(row.ability_id)?.name||'').replace(/ \(Psychic\)$/,'')===title);
  assert(entry,unit+' / '+title+' missing from 11e source');
  assert.match(plain(entry.description||definitions.get(entry.ability_id)?.description),printed);
  const matches=a=>sheets.generate11thReminders(a).filter(r=>(r.title===title||r.title===id(unit)+' · '+title)&&r.source?.toLowerCase()===source.toLowerCase()&&r.units?.includes(id(unit)));
  const found=matches(army);
  assert.equal(new Set(found.map(r=>r.id)).size,found.length,title+' duplicate completion identifiers');
  const effective=found.filter(r=>!ignore||!ignore.test(r.summary));
  for(const [phase,turn] of stages){
   const active=effective.filter(r=>r.window===phase&&(r.turn===turn||r.turn==='either')&&r.timing==='during');
   assert.equal(active.length,1,[unit,title,phase,turn].join(' / '));
   const row=active[0];
   assert.match(row.summary,output instanceof RegExp?output:output(phase));
   for(const recipient of recipients??[id(unit)])assert(row.units.includes(recipient),title+' missing '+recipient);
   for(const other of exclude??[])assert(!row.units.includes(other),title+' lent effect to '+other);
   if(legacy&&phase==='Movement'&&turn==='own')assert(row.id.endsWith('Movement:own:end'),row.id);
   comparisons++;
  }
  for(const phase of ['Command','Charge',...(stages===ranged?['Fight']:[])]){
   assert(!effective.some(row=>row.window===phase),title+' leaked into '+phase);exclusions++;
  }
  if(absent){assert.equal(matches(absent).length,0,title+' shown without its bearer, attachment or escort');exclusions++;}
  clauses++;
 }
 const hit=phase=>phase==='Fight'?/subtract 1 from.*Hit rolls/i:/subtract 1 from.*Hit rolls.*snap shooting.*unmodified/i;
 rule(engine,mort,'Anchorite Sarcophagus',/bearer.*move characteristic of 7.*save characteristic of 3\+/i,/3\+ Save.*model 2/i,attacks,{absent:vehicles,exclude:[mort+'#2'],legacy:true,ignore:/Move 7″/});
 rule(attach(martyrs,imag,'Battle Sisters Squad'),imag,'Stanchion of Holy Martyrs',/leading.*save characteristic of 2\+.*4\+ invulnerable/i,/2\+ Save and a 4\+ invulnerable/i,attacks,{recipients:[id(imag),id('Battle Sisters Squad')],exclude:['Battle Sisters Squad#2'],absent:martyrs,legacy:true});
 rule(attach(guard,'Canoness',sac),sac,'Sworn Protectors',/character.*leading.*subtract 1 from the wound roll/i,/Character leads.*subtract 1 from Wound/i,attacks,{recipients:[id(sac),id('Canoness')],exclude:[sac+'#2'],absent:guard,legacy:true});
 rule(sisters(junith),junith,'The Pulpit of Saint Holline’s Basilica',/Stealth.*melee attacks.*-1.*hit/i,phase=>phase==='Fight'?/subtract 1.*melee/i:/Stealth.*Cover.*ranged/i,attacks,{legacy:true});
 rule(legion('Fulgrim'),'Fulgrim','Beguiling Form',/attack that targets this model.*subtract 1 from the Hit/i,hit,attacks);
 rule(chosen,sorc,'Warped Interference',/leading.*ranged attack.*Benefit of Cover/i,/leads.*Benefit of Cover.*ranged/i,ranged,{recipients:[id(sorc),id(noise)],exclude:[noise+'#2'],absent:legion(sorc,noise),legacy:true});
 rule(legion(foot,noise),foot,'Lord of Excess',/within 3.*Slaanesh Infantry units.*Lone Operative/i,/3″.*Slaanesh Infantry.*Lone Operative.*12″/i,ranged,{recipients:[id(foot),id(noise)],absent:princes,legacy:true});
 rule(princes,winged,'Stimulated by Pain',/attack is allocated.*subtract 1.*Damage/i,/allocating an attack.*reduce its Damage.*by 1/i,attacks,{exclude:[id(foot)],legacy:true});
 for(const [base,unit] of [[keeperBase,keeper],[nativeBase,daemonKeeper]]){
  rule(base,unit,'Mesmerising Form',/attack targets this model.*subtract 1 from the Hit/i,hit,attacks);
  rule(equip(base,unit,'Shining aegis'),unit,'Shining Aegis',/bearer has a save characteristic of 3\+/i,/equipped.*3\+ armour Save/i,attacks,{absent:base,legacy:unit===keeper});
 }
 console.log(clauses+' dated card clauses matched '+comparisons+' attack windows and '+exclusions+' ineligible phase or roster cases. Export '+tables.Last_update[0].last_update+'.');
}finally{await app.close()}
