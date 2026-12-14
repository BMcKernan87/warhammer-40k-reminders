import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const text=value=>String(value??'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/[‑–]/g,'-').replace(/\s+/g,' ').trim().toLowerCase();
const key=value=>text(value).replace(/[^a-z0-9]/g,'');
const dog='Armiger Helverin',paladin='Knight Paladin',rangers='Skitarii Rangers';
const rules={
 // Window, printed condition/effect, and the independently located cue on the roster.
 seasonednoble:['Shooting',/closest eligible.*armour penetration/,/ranged ap by 1.*closest eligible/],
 aggressiveassault:['Shooting',/closest eligible.*hit roll/,/add 1 to ranged hit rolls.*closest eligible/],
 thintheirranks:['Shooting',/monsters and vehicles.*devastating wounds|devastating wounds.*monster/,/devastating wounds.*neither monster nor vehicle/],
 martialpride:['Fight',/consolidat.*3.*engagement range/,/3″.*end engaged/],
 punishingsalvoes:['Movement',/remains stationary.*sustained hits 1/,/remains stationary.*sustained hits 1.*turn ends/],
 exemplarofthecode:['Pre-battle',/start of the battle.*quarry.*wound roll/,/start of the battle.*enemy unit.*quarry/],
 ramjets:['Movement',/normal.*advance.*d3/,/normal move or advance.*d3″/],
 saturationfire:['Shooting',/objective marker.*ignores cover|ignores cover.*objective marker/,/ranged attacks ignore cover.*objective/],
 thundercharge:['Fight',/thundershock spear.*bellatus reaper chainsword.*attacks/,/both.*spear.*chainsword.*add 2/],
 titanhunter:['Shooting',/monster or vehicle.*re.roll the damage roll/,/monster or vehicle.*re.roll its damage roll/],
 thundershock:['Shooting',/thundercoil harpoon.*6.*4\+.*d3 mortal/,/thundercoil harpoon.*6″.*4\+.*d3 mortal/],
 searingflames:['Shooting',/acheron flame cannon.*end of the phase.*benefit of cover/,/acheron flame cannon.*cover.*rest of the phase/],
 macroextinctionprotocols:['Fight',/monster or vehicle.*hit roll.*titanic or towering.*wound roll/,/1 to hit.*monster or vehicle.*titanic or towering.*1 to wound/],
 stormofbolts:['Shooting',/excluding monsters and vehicles.*on the battlefield.*suppressed/,/non.monster, non.vehicle.*next turn.*on the battlefield/],
 shockcharge:['Charge',/crushing impact.*0cp.*already targeted/,/crushing impact for 0 cp.*another unit/],
 repairautosimulacra:['Command',/end of your command phase.*d3 lost wounds/,/end of your command phase.*d3 lost wounds/],
 gravpinned:['Shooting',/infantry.*graviton crusher.*charge rolls/,/infantry.*graviton crusher.*2 to charge rolls/],
 bastionoffirepower:['Movement',/remains stationary.*lethal hits/,/stationary.*lethal hits.*rest of the turn/],
 sundereroffortresses:['Fight',/vehicle.*strength and damage.*fortification/,/strength and damage.*vehicle.*2.*fortification/],
 suppressionprotocols:['Shooting',/excluding monsters and vehicles.*armiger autocannon.*start of your next turn/,/non.monster, non.vehicle.*armiger autocannon.*start of your next turn/],
 impetuousglory:['Fight',/charge move.*reaper chain.cleaver.*strike.*sweep/,/charged this turn.*1 attack on strike.*2 attacks on sweep/],
 protectionprotocols:['Charge',/heroic intervention.*regardless of any other uses.*-1\s*cp/,/end of the enemy charge phase.*heroic intervention.*1 cp.*another use/],
 legendaryfreeblade:['Fight',/once per turn.*stratagem.*reduce.*1cp/,/once per battle round.*core stratagem.*cp cost by 1/],
 chainbreaker:['Fight',/once per battle.*start of any phase.*imperium.*12/,/once per battle.*start.*friendly imperium unit within 12″/],
 objectivescouted:['Command',/end of your command phase.*level of control/,/end of your command phase.*level of control.*phase end/],
 radsaturationaura:['Fight',/excluding vehicle units.*within 3.*objective control/,/without the vehicle keyword within 3″.*subtract 1.*oc/],
 dataspike:['Fight',/start of the fight phase.*vehicle.*4\+.*d6 mortal.*weapon skill/,/start of either fight phase.*vehicle.*4\+.*d6 mortal.*weapon skill/],
 ionaegisaura:['Shooting',/armiger.*within 6.*benefit of cover/,/armiger model within 6″.*feel no pain 6\+/,dog],
 selflessprotector:['Shooting',/not fully visible.*benefit of cover.*4\+ invulnerable/,/cannot fully see.*cover.*4\+ invulnerable/,dog],
 servoskulluplink:['Command',/once per battle.*start of any phase.*skitarii.*battle.shocked.*within 6/,/once per battle.*start of a phase.*battle.shock.*skitarii unit within 6″/,rangers],
 defendthedivinework:['Fight',/once per battle.*start of any phase.*4\+ invulnerable/,/once per battle.*start of any phase.*4\+ invulnerable/,rangers],
 lordofthemachinecult:['Fight',/leading.*feel no pain 5\+/,/feel no pain 5\+.*while leading/,rangers],
 galvanicfield:['Shooting',/leading.*lethal hits/,/lethal hits.*while leading/,rangers],
 controledict:['Fight',/leading.*re.roll the hit roll/,/re.roll its hit rolls.*while leading/,rangers],
 omnispex:['Shooting',/ranged weapons.*bearer.s unit.*ignores cover/,/bearer is alive.*ranged weapons.*ignores cover/],
 enhanceddatatether:['Command',/targeted with a stratagem.*5\+.*1cp|stratagem.*5\+.*1cp/,/bearer.s unit is targeted.*gain 1 cp on 5\+/],
 aclassoftheirown:['Pre-battle',/cannot be given enhancements/,/cannot be given enhancements/],
 tacticalleader:['Shooting',/core stratagem.*-1 cp/,/once per battle round.*core stratagem.*cost by 1/],
};
const bonds={
 paladinsduty:['Fight',/lethal hits.*lance/,/lethal hits.*lance/],
 errantsduty:['Movement',/advance rolls?.*assault|assault.*advance rolls?/,/re.roll its advance roll.*assault/],
 wardensduty:['Shooting',/sustained hits 1.*ignores cover|ignores cover.*sustained hits 1/,/sustained hits 1.*ignores cover/],
 gallantsduty:['Charge',/charge rolls?.*hit roll|hit rolls?.*charge roll/,/re.roll its charge roll.*melee hit rolls/],
 crusadersduty:['Shooting',/ranged attack.*hit roll/,/1 to hit rolls.*ranged/],
 mentor:['Fight',/quarry.*re.roll the wound roll/,/quarry.*re.roll its wound rolls/],
 defendersduty:['Fight',/subtract 1.*damage/,/subtract 1 from the damage/],
 acheronsduty:['Fight',/start of the fight phase.*battle.shock.*1/,/start of either fight phase.*battle.shock.*1/],
 atraposduty:['Fight',/titanic or towering.*hit roll.*wound roll/,/titanic or towering.*hit and wound rolls/],
 castigatorsduty:['Shooting',/sustained hits 1.*armour penetration|armour penetration.*sustained hits 1/,/sustained hits 1.*ap by 1/],
 lancersduty:['Charge',/charge.*advanced/,/charge.*advanced/],
 magaerasduty:['Shooting',/closest eligible.*strength and armour penetration/,/closest eligible.*strength and ap by 1/],
 styrixsduty:['Fight',/selected to shoot or fight.*resolved all of its attacks.*battle.shock.*subtracting one/,/shot or fought.*enemy unit it hit.*battle.shock.*1/],
};
const officialDatasheetOverrides=new Set(['aclassoftheirown','tacticalleader','ionaegisaura']);
// The publisher's June 2026 core book, 19.04, is checked independently of the card export.
if(process.argv[2]){
 const book=readFileSync(process.argv[2],'utf8').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
 for(const phrase of ['abilitiesinattachedunits','continuetobenefitfromtheirown','theystartedthebattleinanattachedunit','untiltheattackingunithasresolvedallofitsattacks']){
  assert.ok(book.includes(phrase),'Core 19.04 needs review: '+phrase);
 }
}
const {tables,hashes}=await loadExport();
const server=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,sheet,loadouts,findings,cards]=await Promise.all(['catalog','roster-instances','reminders-11th','knight-loadouts','roster-findings','imperial-knight-weapon-data.generated'].map(n=>server.ssrLoadModule('/src/'+n+'.ts')));
 const common=new Map(tables.Abilities.map(a=>[a.id,a.name])),sources=new Map(tables.Source.map(s=>[s.id,s]));
 const printed=tables.Datasheets.filter(s=>s.faction_id==='QI'&&!sources.get(s.source_id)?.name.includes('Legends'));
 assert.deepEqual(printed.map(c=>c.name).sort(),Object.keys(cards.KNIGHT_CARD_STATS).sort(),'Independent Imperial Knight and Forgepact inventory');
 const errors=[],seen=new Set(),seenBonds=new Set();let named=0,shared=0,saves=0,brackets=0;
 for(const card of printed){
  const unit=card.name,pilot=unit==='Sir Hekhtur',selected=pilot?'Canis Rex':unit,id=selected+'#1';
  const leader=['Tech-priest Dominus','Tech-priest Manipulus','Skitarii Marshal'].includes(unit);
  const fields=tables.Datasheets_abilities.filter(f=>f.datasheet_id===card.id);
  const isStrategicCommander=fields.some(field=>key(field.name||common.get(field.ability_id))==='strategiccommander');
  const names=[paladin,dog,selected,...(leader?[rangers]:[])];
  let a=roster.individualArmy({...catalog.newSelection('Imperial Knights'),units:Object.fromEntries(names.map(n=>[n,1])),detachments2026:['Questor Forgepact'],warlordId:(isStrategicCommander?selected:paladin)+'#1'});
  if(leader)a=roster.setInstanceAttachment(a,id,rangers+'#1');
  if(unit==='Knight Destrier')a=loadouts.setKnightGear(loadouts.setKnightGear(a,id,'Gatling arm','Bellatus reaper chainsword'),id,'Bombard arm','Thundershock spear');
  if(unit==='Armiger Moirax'){
   const slot=loadouts.knightLoadoutFor(a.faction,unit).slots.find(s=>s.choices.some(o=>o.name==='Conversion beam cannon'));
   a=loadouts.setKnightGear(a,id,slot.name,'Conversion beam cannon');
  }
  const equipped=option=>loadouts.setKnightGear(a,id,'Standard rifle bearer equipment',option);
  assert.deepEqual(findings.rosterFindings(a).filter(f=>f.severity==='error'),[],unit+' legal fixture');
  const all=sheet.generate11thReminders(a);
  const matches=(rows,title,window,subject,pattern)=>rows.find(r=>key(r.title)===key(id+' · '+title)&&r.window===window&&r.units?.includes(subject)&&pattern.test(text(r.summary)));
  const problem=(name,reason)=>errors.push(unit+' / '+name+' / '+reason);
  for(const field of fields){
   const name=field.name||common.get(field.ability_id),k=key(name),desc=text(field.description);
   if(['Datasheet','Wargear','Wargear profile'].includes(field.type)){
    named++;
    const bond=k.endsWith('bondsman'),ruleKey=k.startsWith('tacticalleader')?'tacticalleader':bond?k.slice(0,-8):k;
    if(k==='conversion'){
     const distance=desc.match(/(?:more than|not within)\s+(\d+)/)?.[1];
     if(!distance||!matches(all,'Ranged weapon profiles','Shooting',id,new RegExp('conversion.*more than '+distance+'″.*4\\+.*critical')))problem(name,'equipped conversion threshold '+distance);
     continue;
    }
    const spec=bond?bonds[ruleKey]:rules[ruleKey];
    if(!spec){problem(name,'unclassified '+field.type+' field');continue}
    (bond?seenBonds:seen).add(ruleKey);
    if(!officialDatasheetOverrides.has(ruleKey)&&!spec[1].test(desc))problem(name,'printed '+desc);
    const gear=k==='omnispex'||k==='enhanceddatatether';
    const rows=gear?sheet.generate11thReminders(equipped(name.replace(/^enhanced data-tether$/i,'Enhanced data-tether'))):all;
    const subject=bond?dog+'#1':spec[3]?spec[3]+'#1':id;
    const currentName=k==='legendaryfreeblade'||ruleKey==='tacticalleader'?'Tactical Leader':name;
    if(!matches(rows,currentName,spec[0],subject,spec[2]))problem(name,'missing '+subject+' / '+spec[0]+' / '+spec[2]);
    if(gear){
     const other=sheet.generate11thReminders(equipped(k==='omnispex'?'Enhanced data-tether':'Omnispex'));
     if(matches(other,name,spec[0],subject,spec[2]))problem(name,'remained after equipment change');
    }
   }else if(['Core','Faction'].includes(field.type)){
    shared++;
    switch(k){
     case 'deadlydemise':
      if(!matches(all,'Deadly Demise '+field.parameter,'Fight',id,/on a 6 every unit within 6″ suffers/))problem(name,field.parameter);
      break;
     case 'codechivalric':
      if(!all.some(r=>r.title==='Code Chivalric · Martial Valour'&&r.window==='Fight'&&r.units?.includes(id)&&/one Hit roll and one Wound roll/.test(r.summary)))problem(name,'model-specific quality');
      break;
     case 'superheavywalker':
      if(!all.some(r=>r.title==='Super-heavy Walker'&&r.turn==='own'&&r.window==='Movement'&&r.units?.includes(id)&&/terrain sections 4″ or less.*mobile keyword.*d3 mortal wounds/i.test(r.summary)))problem(name,'walker movement');
      break;
     case 'leader':case 'support':
      if(!leader||roster.expandRoster(a).find(s=>s.id===id)?.attachedTo!==rangers+'#1')problem(name,'legal Forgepact attachment');
      break;
     case 'doctrinaimperatives':
      if(all.some(r=>key(r.title).includes('doctrinaimperatives')&&r.units?.includes(id)))problem(name,'needs an Adeptus Mechanicus army');
      break;
     case 'scouts':
      if(!matches(all,'Scouts 6″','Pre-battle',id,/scout up to 6″.*more than 8″/))problem(name,'unjoined formation setup');
      break;
     case 'loneoperative':
      if(!pilot||!matches(all,'Sir Hekhtur · Lone Operative','Shooting',id,/pilot has disembarked.*outside 12″/))problem(name,'disembarked pilot');
      break;
     case 'strategiccommander':
      if(!all.some(r=>r.title==='Strategic Commander'&&r.window==='Start of battle round'&&r.units?.includes(id)&&/gain 1cp/i.test(r.summary)))problem(name,'Warlord-only CP generation');
      break;
     default:problem(name,'unclassified '+field.type+' field');
    }
   }else if(pilot&&k==='usingsirhekhtur'){
    named++;
    if(!/must perform an emergency disembarkation.*stratagems other than core stratagems.*not considered to be destroyed.*until sir hekhtur is also destroyed/.test(desc)
      ||!matches(all,'Sir Hekhtur · emergency disembarkation','Fight',id,/must make an emergency disembarkation.*not considered destroyed or to have left the battlefield until sir hekhtur is also destroyed.*only your core stratagems/))problem(name,'conditional pilot disembarkation, destruction and Stratagem targeting: '+desc);
   }else problem(name,'unclassified field '+field.type);
  }
  if(card.damaged_w){
   const hi=card.damaged_w.split(/[-‑–]/)[1],oc=text(card.damaged_description).match(/subtract (\d+) from (?:this|that) model.s objective control/)?.[1];
   if(!hi||!oc||!matches(all,'Damaged','Fight',id,new RegExp('1-'+hi+' wounds remaining, subtract '+oc+'.*oc.*subtract 1 from its hit rolls')))problem('Damaged',card.damaged_description);
   brackets++;
  }
  for(const model of tables.Datasheets_models.filter(m=>m.datasheet_id===card.id&&/^\d+$/.test(m.inv_sv))){
   saves++;
   const save=new RegExp('this model.*'+model.inv_sv+'\\+ invulnerable save');
   if(!matches(all,'Invulnerable save','Shooting',id,save))problem(model.name,'printed '+model.inv_sv+'+ save');
   if(!!matches(all,'Invulnerable save','Fight',id,save)===/ranged/.test(text(model.inv_sv_descr)))problem(model.name,'melee save eligibility');
  }
 }
 assert.deepEqual(errors,[]);
 assert.deepEqual([...seen].sort(),Object.keys(rules).sort(),'missing printed or expected named rules');
 assert.deepEqual([...seenBonds].sort(),Object.keys(bonds).sort(),'missing printed or expected Bondsman rules');
 console.log(printed.length+' Imperial Knight and Forgepact cards matched '+named+' named effects, '+shared+' core or faction fields, '+brackets+' damaged brackets and '+saves+' invulnerable saves. Export '+tables.Last_update[0].last_update+'; Datasheets_abilities SHA-256 '+hashes.Datasheets_abilities+'.');
}finally{await server.close();}
