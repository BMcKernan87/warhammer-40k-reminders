import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const norm=value=>String(value??'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/[‑–]/g,'-').replace(/\s+/g,' ').trim().toLowerCase();
const key=value=>norm(value).replace(/\s*\((psychic|aura)\)/g,'').replace(/[^a-z0-9]/g,'');
const targetDog='War Dog Huntsman',lord='Knight Desecrator';
// Independent source signature and actual use on a specific recipient and phase.
const checks={
 aclassoftheirown:['Pre-battle',/cannot be given enhancements/,/cannot be given enhancements/],
 searingflames:['Shooting',/acheron flame cannon.*end of the phase.*benefit of cover/,/hit by its acheron flame cannon.*cover.*rest of the phase/],
 shockcharge:['Charge',/crushing impact stratagem for 0cp.*already targeted a different unit/,/finishes a charge.*crushing impact.*0 cp/],
 stormofbolts:['Shooting',/excluding monsters and vehicles.*on the battlefield.*suppressed/,/neither a monster nor a vehicle.*next turn.*on the battlefield/],
 macroextinctionprotocols:['Fight',/monster or vehicle.*hit roll.*titanic or towering.*wound roll/,/add 1 to hit.*monster or vehicle.*titanic or towering.*add 1 to wound/],
 repairautosimulacra:['Command',/end of your command phase.*d3 lost wounds/,/end of your command phase.*d3 lost wounds/],
 bastionoffirepower:['Movement',/remains stationary.*lethal hits/,/remains stationary.*lethal hits.*end of the turn/],
 sundereroffortresses:['Fight',/vehicle.*strength and damage.*fortification/,/vehicle.*strength and damage by 1.*fortification.*by 2/],
 seethinghatred:['Fight',/selected to shoot or fight.*one hit roll or.*one wound roll/,/selected to shoot or fight.*one hit roll or one wound roll/],
 bastionofcorruption:['Movement',/reinforcements.*within 12/,/reinforcements cannot be set up within 12″/],
 obsessiveruthlessness:['Fight',/monster(?: or |\/)vehicle.*ignore modifiers.*\bbs\b.*hit rolls and wound rolls/,/monster or vehicle.*bs or ws.*hit and wound rolls/],
 bloodlust:['Fight',/charge move.*devastating wounds/,/charge move.*devastating wounds.*rest of the turn/],
 protectionprotocols:['Charge',/heroic intervention.*regardless of any other uses.*-1\s*cp.*other units/,/heroic intervention costs 1 cp less.*other targeting/],
 executioner:['Movement',/below half.strength.*hit roll.*3.*battle.shock/,/snap shooting destroys.*3″.*battle.shock/],
 stalker:['Fight',/6.*wound roll/,/add 1 to wound.*no other unit.*6″/],
 karnivore:['Charge',/re.roll advance and charge rolls/,/re.roll.*advance rolls and charge rolls/],
 brigand:['Movement',/objective marker.*ignores cover/,/ranged attacks.*objective marker gain ignores cover/],
 huntsman:['Fight',/monster or vehicle.*re.roll the wound roll/,/re.roll wound rolls against monster or vehicle/],
 vortexterrors:['Shooting',/within 24.*visible.*battle.shock/,/start of your shooting phase.*visible.*24″.*battle.shock/],
 warpstorms:['Movement',/end of your movement phase.*within 9.*3\+.*d3 mortal/,/once per enemy unit within 9″.*3\+.*d3 mortal/],
 methodicaldestruction:['Fight',/first battle round.*victim.*re.roll the wound roll.*new enemy unit/,/re.roll.*wound rolls.*victim.*destroyed.*new enemy/],
 cursedflames:['Shooting',/infantry.*hit.*battle.shock/,/enemy infantry unit it hit.*battle.shock/],
 forthedarkgods:['Command',/objective marker.*control.*end of a phase/,/end of your command phase.*retain control.*phase end/],
 bestialraiders:['Movement',/first, second or third.*one higher/,/first, second or third.*one higher/],
 twisteddefenceforce:['Shooting',/within range of an objective.*\+1 sv against ranged attacks/,/objective marker.*save characteristic by 1.*ranged attacks/],
 unrestrainedterror:['Fight',/within 6.*engagement range.*battle.shock/,/each enemy unit engaged.*one battle.shock test/,targetDog],
 darkfervour:['Shooting',/within 6.*assault/,/ranged weapons have assault/,targetDog],
 offeringsforthedarkgods:['Shooting',/within 6.*sustained hits 1/,/ranged weapons gain sustained hits 1/,targetDog],
 consumedwithhunger:['Fight',/within 6.*titanic or towering.*re.roll the hit roll/,/re.roll hit rolls against titanic or towering/,targetDog],
 huntmaster:['Movement',/within 6.*assault/,/ranged weapons have assault/,targetDog],
 preysight:['Movement',/within 6.*ignores cover/,/ranged weapons gain ignores cover/,targetDog],
 dreaddominion:['Command',/within 9.*leadership and objective control/,/leadership and oc by 1/,targetDog],
 infernalaegis:['Shooting',/within 6.*benefit of cover/,/feel no pain 6\+/,targetDog],
 taskmaster:['Shooting',/within 9.*re.roll a hit roll of 1/,/re.roll ranged hit rolls of 1/,targetDog],
 frenziedrampage:['Fight',/within 9.*re.roll a hit roll of 1/,/re.roll melee hit rolls of 1/,targetDog],
 closerangekillers:['Fight',/within 9.*closest eligible.*armour penetration/,/closest eligible target.*ap by 1/,targetDog],
 gravpinned:['Shooting',/infantry.*graviton crusher.*charge rolls/,/infantry hit.*graviton crusher.*2.*charge rolls/],
 howlinghorde:['Shooting',/enemy shooting phase|opponent.s shooting phase/,/enemy shoots.*destroys a model.*surge.*d6″/],
 fieryfaith:['Command',/leading.*re.roll.*leadership test/,/leading.*re.roll leadership tests/,'Cultist Mob'],
 faithfulflock:['Fight',/leading.*cult demagogue.*5\+ invulnerable/,/cult demagogue is alive.*5\+ invulnerable/,'Accursed Cultists'],
 darkritual:['Charge',/once per battle.*cult demagogue.*advanced.*hit roll.*wound roll/,/once per battle.*demagogue survives.*charge after an advance.*hit and wound rolls/,'Accursed Cultists'],
 mutatedbodyguard:['Command',/traitor ogryn.*character.*feel no pain 4\+/,/ogryn survives.*character models.*feel no pain 4\+/],
 brutalexample:['Movement',/leading.*traitor enforcer.*fire overwatch.*0cp.*bodyguard/,/survives and leads.*fire overwatch for 0 cp.*destroy one of its bodyguard models before resolving fire overwatch/,'Traitor Guardsmen Squad'],
};
const {tables,hashes}=await loadExport();
const officialOverrides=new Set(['aclassoftheirown','obsessiveruthlessness','infernalaegis']);
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try {
 const [catalog,roster,reminders,equipment,findings,eligibility,muster]=await Promise.all(['catalog','roster-instances','reminders-11th','knight-loadouts','roster-findings','leader-eligibility','chaos-knights-data.generated'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const shared=new Map(tables.Abilities.map(a=>[a.id,a.name])),sources=new Map(tables.Source.map(s=>[s.id,s]));
 const cards=tables.Datasheets.filter(c=>c.faction_id==='QT'&&!sources.get(c.source_id)?.name.includes('Legends'));
 const errors=[],used=new Set(),inventory=new Set(),leaders={'Cultist Firebrand':'Cultist Mob','Dark Commune':'Accursed Cultists','Traitor Enforcer':'Traitor Guardsmen Squad'};
 let named=0,common=0,saveProfiles=0,brackets=0;
 const problem=(s,n,what)=>errors.push(s+' / '+n+' / '+what);
 for(const card of cards){
  const unit=card.name,id=unit+'#1',body=leaders[unit],fields=tables.Datasheets_abilities.filter(r=>r.datasheet_id===card.id),units=[lord,targetDog,unit,...(body?[body]:[])];
  const strategic=fields.some(r=>key(r.name||shared.get(r.ability_id))==='strategiccommander');
  let a=roster.individualArmy({...catalog.newSelection('Chaos Knights'),units:Object.fromEntries(units.map(n=>[n,1])),detachments2026:['Iconoclast Fiefdom'],warlordId:(strategic?unit:lord)+'#1'});
  if(body)a=roster.setInstanceAttachment(a,id,body+'#1');
  if(unit==='War Dog Moirax'){
   const slot=equipment.knightLoadoutFor('Chaos Knights',unit).slots.find(s=>s.choices.some(o=>o.name==='Conversion beam cannon'));
   a=equipment.setKnightGear(a,id,slot.name,'Conversion beam cannon');
  }
  assert.deepEqual(findings.rosterFindings(a).filter(f=>f.severity==='error'),[],unit+' fixture');
  const list=reminders.generate11thReminders(a),own=list.filter(r=>r.title.startsWith(id+' · '));
  const has=(title,phase,subject,match)=>own.some(r=>key(r.title.slice(id.length+3))===key(title)&&r.window===phase&&r.units?.includes(subject)&&match.test(norm(r.summary)));
  inventory.add(unit);
  for(const printed of fields){
   const name=printed.name||shared.get(printed.ability_id),k=key(name),description=norm(printed.description);
   if(printed.type==='Datasheet'||printed.type==='Wargear'||printed.type==='Wargear profile'){
    named++;
    if(k==='chaosicon'){
     if(!/leadership test.*dark pacts.*re.roll/.test(description)||own.some(r=>key(r.title.slice(id.length+3))===k))problem(unit,name,'Iconoclast cannot make Dark Pacts');
    }else if(k==='conversion'){
     const distance=description.match(/(?:more than|not within)\s+(\d+)/)?.[1];
     if(!distance||!has('Ranged weapon profiles','Shooting',id,new RegExp('conversion.*more than '+distance+'″.*4\\+.*critical')))problem(unit,name,'actual equipped conversion threshold '+distance);
    }else {
     const spec=checks[k];
     if(!spec){problem(unit,name,'Unclassified published ability');continue}
     used.add(k);
     if(!officialOverrides.has(k)&&!spec[1].test(description))problem(unit,name,'printed '+description);
     if(!has(name,spec[0],spec[3]?spec[3]+'#1':id,spec[2]))problem(unit,name,'missing '+spec[0]+' / '+spec[2]);
    }
   }else if(printed.type==='Core'||printed.type==='Faction'){
    common++;
    switch(k){
     case 'deadlydemise':
      if(!has('Deadly Demise '+printed.parameter,'Fight',id,/on a 6 each unit within 6″ suffers/))problem(unit,name,printed.parameter);
      break;
     case 'feelnopain':
      if(!has('Feel No Pain '+printed.parameter,'Shooting',id,/on 6 it keeps that wound/))problem(unit,name,printed.parameter);
      break;
     case 'scouts':
      if(!has('Scouts 6″','Pre-battle',id,/scout up to 6″.*more than 8″/))problem(unit,name,'pre-battle move');
      break;
     case 'leader':
      if(!body||roster.expandRoster(a).find(m=>m.id===id)?.attachedTo!==body+'#1'||!eligibility.instanceBodyguards(a,roster.expandRoster(a).find(m=>m.id===id)).includes(body))problem(unit,name,'joined bodyguard');
      break;
     case 'harbingersofdread':
      if(!list.some(r=>r.title==='Deathly Terror'&&r.window==='Command'&&r.units?.includes(id)&&/leadership characteristic.*within 9″/i.test(r.summary)))problem(unit,name,'Deathly Terror');
      break;
     case 'superheavywalker':
      if(!list.some(r=>r.title==='Super-heavy Walker'&&r.window==='Movement'&&r.turn==='own'&&r.units?.includes(id)&&/normal, advance and fall back.*4″.*mobile.*d3 mortal wounds/i.test(r.summary)))problem(unit,name,'walker movement');
      break;
     case 'darkpacts':
      if(list.some(r=>key(r.title)==='darkpacts'&&r.units?.includes(id)))problem(unit,name,'army faction does not grant Dark Pacts');
      break;
     case 'strategiccommander':
      if(!list.some(r=>r.title==='Strategic Commander'&&r.window==='Start of battle round'&&r.units?.includes(id)&&/gain 1cp/i.test(r.summary)))problem(unit,name,'Warlord-only CP generation');
      break;
     default:problem(unit,name,'Unclassified '+printed.type);
    }
   }else problem(unit,name,'Unclassified field type '+printed.type);
  }
  if(card.damaged_w){
   const [lo,hi]=card.damaged_w.split(/[-‑–]/),oc=norm(card.damaged_description).match(/subtract (\d+) from (?:this|that) model.s objective control/)?.[1];
   if(!hi||!oc||!has('Damaged','Shooting',id,new RegExp(lo+'-'+hi+' wounds remaining, subtract '+oc+'.*objective control and 1 from its hit rolls')))problem(unit,'Damaged',card.damaged_description);
   brackets++;
  }
  for(const model of tables.Datasheets_models.filter(m=>m.datasheet_id===card.id&&/^\d+$/.test(m.inv_sv))){
   const who=unit==='Traitor Enforcer'?'traitor enforcer model only':'this model';
   if(!has('Invulnerable save','Shooting',id,new RegExp(who+'.*'+model.inv_sv+'\\+ invulnerable save')))problem(unit,model.name,'printed save '+model.inv_sv);
   saveProfiles++;
  }
 }
 assert.deepEqual([...used].sort(),Object.keys(checks).sort(),'Missing published ability or outdated expected name');
 assert.deepEqual([...inventory].sort(),muster.CHAOS_KNIGHT_SHEETS.map(s=>s.unit).sort());
 assert.deepEqual(errors,[]);
 console.log(inventory.size+' Chaos Knight and Damned sheets: '+named+' named effects, '+common+' core or faction rules, '+brackets+' damaged brackets and '+saveProfiles+' invulnerable saves exercised on legal rosters. Export '+tables.Last_update[0].last_update+'; Datasheets_abilities SHA-256 '+hashes.Datasheets_abilities+'.');
}finally{await app.close();}
