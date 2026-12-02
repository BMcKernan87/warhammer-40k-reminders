import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';
import {stratagemWindows} from './import-stratagem-windows.mjs';

// IDs distinguish the two Full Tilt rules, which have different effects and CP costs.
const tests={
 '000011005002':[/\+2.*m/ ,/gains 2″ move/,'Knight Castellan'],
 '000011005003':[/blast.*\+1.*a/,/blast.*lose blast and gain one attack/,'Knight Castellan'],
 '000011005004':[/battle.shock.*-1/,/battle.shock roll at −1/,'Knight Castellan'],
 '000010756003':[/within 9.*re.roll a hit roll of 1.*re.roll a wound roll of 1/,/hit and wound rolls of 1.*within 9/,'Knight Paladin'],
 '000010756002':[/deadly demise.*4\+/,/deadly demise.*4\+.*armiger/,'Knight Paladin'],
 '000010756006':[/strength.*toughness.*subtract 1.*wound roll/,/stronger than.*toughness.*−1 to wound/,'Knight Paladin'],
 '000010756005':[/blast.*engagement range.*mortal wound/,/blast.*engaged.*unmodified hit roll of 1.*mortal wound/,'Knight Paladin'],
 '000010756007':[/strategic reserves/,/unengaged armiger.*9″.*strategic reserves/,'Armiger Helverin'],
 '000010756004':[/advance roll.*6.*9/,/\+6″.*advance roll.*armigers and destriers.*\+9″/,'Knight Paladin'],
 '000010498002':[/defensive line.*5\+.*critical hit/,/critical hits.*5\+.*defensive line/,'Knight Paladin'],
 '000010498006':[/sustained hits 2/,/remained stationary.*sustained hits 2/,'Knight Paladin'],
 '000010498004':[/re.roll the hit roll/,/defensive line.*re.roll its hit rolls/,'Knight Paladin'],
 '000010498005':[/move characteristic.*3|add 3.*move characteristic/,/up to two knight units.*add 3″/,'Knight Paladin'],
 '000010498007':[/charge.*battle.shock test/,/charge target.*battle.shock at −1/,'Knight Paladin'],
 '000010498003':[/strength.*toughness.*subtract 1.*wound roll/,/attacks stronger.*toughness.*−1 to wound/,'Knight Paladin'],
 '000009762004':[/move does not prevent.*start an action/,/advance or fall back.*starting an action/,'Skitarii Rangers'],
 '000009762003':[/marked until the end of the battle.*re.roll wound rolls/,/mark the attacker.*rest of the battle.*re.roll wound rolls/,'Skitarii Rangers'],
 '000009762002':[/feel no pain 5\+.*mortal wounds/,/feel no pain 5\+.*mortal wounds/,'Knight Paladin'],
 '000010503006':[/eligible to shoot and declare a charge.*fell back/,/falls back.*shoot and declare a charge/,'Knight Paladin'],
 '000010503007':[/declare a charge.*advanced/,/declare a charge.*advanced/,'Knight Paladin'],
 '000010503002':[/feel no pain 6\+/,/titanic knight gains feel no pain 6\+/,'Knight Paladin'],
 '000010503003':[/monster.*titanic.*walker.*hit roll.*wound roll/,/add 1 to hit and wound.*monster, titanic or walker/,'Knight Paladin'],
 '000010503004':[/3.*engagement range/,/additional 3″.*consolidation.*engaged/,'Knight Paladin'],
 '000010503005':[/level of control.*5.*end of a phase/,/control.*at least 5.*end of a phase/,'Knight Paladin'],
 '000010507003':[/enemy unit.*hit.*armour penetration/,/enemy it hit.*armigers improve ap by 1/,'Armiger Helverin'],
 '000010507005':[/rapid fire 1/,/armiger gains rapid fire 1/,'Armiger Helverin'],
 '000010507002':[/enemy unit.*add 1 to the hit roll/,/armiger adds 1 to melee hit rolls/,'Armiger Helverin'],
 '000010507006':[/armour penetration.*by 1/,/worsen the ap.*by 1/,'Armiger Helverin'],
 '000010507004':[/eligible to shoot.*fell back/,/shoot after falling back/,'Armiger Helverin'],
 '000010507007':[/strategic reserves/,/unengaged and within 9″.*strategic reserves/,'Armiger Helverin'],
 '000011009004':[/eligible to start an action/,/shooting.*starting an action/,'Armiger Helverin'],
 '000011009002':[/battle.shocked/,/clear that armiger.s battle.shock/,'Knight Paladin'],
 '000011009003':[/18/,/bondsman.*armiger within 18″/,'Knight Paladin'],
 '000010494003':[/armoured feet.*8.*titanic feet.*12|titanic feet.*12.*armoured feet.*8/,/armoured feet to 8 attacks and titanic feet to 12.*ap by 1/,'Knight Castellan'],
 '000010494004':[/move characteristic.*advance rolls/,/add 2″ to its move and 2 to its advance rolls/,'Knight Paladin'],
 '000010494006':[/normal move.*d6/,/normal move of up to d6″/,'Knight Paladin'],
 '000010494005':[/lethal hits/,/ranged weapons gain lethal hits/,'Knight Paladin'],
 '000010494002':[/lance/,/melee weapons gain lance/,'Knight Paladin'],
 '000010494007':[/4\+ invulnerable save/,/4\+ invulnerable save/,'Knight Paladin'],
};
const traits={
 'Bold Gallantry':[/advances.*ranged weapons.*assault/,'Shooting','Knight Paladin',/advances.*all friendly imperial knights models gain assault/],
 'Dauntless Defenders':[/foundation.*defensive line.*sustained hits 1/,'Start of battle round','Knight Castellan',/choose two objectives.*40mm.*any part of a model/],
 'Heroes of Legend':[/deed.*quality.*oath/,'Start of turn','Knight Paladin',/unused deed and quality.*later oaths grant 1cp/],
 "Valour's Reward":[/fulfil your oath.*expended enhancement is no longer expended/,'End of opponent turn','Knight Paladin',/army fulfils its current oath.*enhancements become available/],
 'Knightly Teachings':[/three.*armiger.*15/,'Command','Knight Paladin',/three unbonded armigers within 12″.*15″ while honoured/],
 'Knights of Legend':[/feel no pain 6\+/,'Fight','Armiger Warglaive',/feel no pain 6\+.*lose a wound/],
 'Rain of Devastation':[/terrain area.*\+1 to hit rolls/,'Fight','Knight Castellan',/\+1 to hit.*terrain area/],
 'Cogbound Alliance':[/6.*\+1 bs.*heavy.*d3 wounds/,'Shooting','Skitarii Rangers',/within 6″.*ranged bs by 1 and gains heavy/],
 'Driven from Their Lairs':[/bondsman ability.*ranged attacks.*ignores cover/,'Movement','Armiger Helverin',/fire overwatch.*ignores cover.*until the start of your next command phase/],
};
const enhancementTests={
 'acquisitor-at-arms':[/defensive line.*no enemy units.*objective control characteristic/,'Fight','either',/no enemy.*current oc.*printed oc is 10/,'Armiger Helverin'],
 'bringer of justice':[/attacks characteristic.*by 2.*add 1 to the hit roll/,'Fight','either',/adds 2.*melee weapons.*adds 1 to its melee hit rolls/],
 'blessed plate':[/toughness|\+1 t/,'Movement','either',/t13 \(printed 12 \+ 1\)/],
 'magos questoris':[/sacristan pledge.*selected imperial knights model heals 2 additional wounds/,'Command','own',/within 3″.*d3\+2/,'Knight Paladin'],
 "mentor's pride":[/two or more armiger.*re.roll a hit roll of 1/,'Fight','either',/at least two armigers.*re.roll hit rolls of 1/,'Armiger Helverin'],
 'gyro-optimised actuators':[/has mobile/,'Charge','either',/mobile keyword.*dense terrain.*heroic intervention/],
 'bearer of the iron chalice':[/other imperial knights model.*12.*d3.*3 lost wounds/,'Movement','own',/another visible knight within 12″.*d3 wounds.*3 while honoured/,'Knight Castellan'],
 'herald of triumph':[/ends a charge move.*enemy unit within engagement range.*battle.shock test/,'Charge','either',/battle.shock test at −1.*heroic intervention/],
 "hunter's eye":[/ranged weapons.*ignores cover/,'Shooting','own',/ranged weapons gain ignores cover/],
 'bearer of the evanescent ion':[/other imperial knights model.*12.*next movement phase.*stealth/,'Movement','own',/another visible knight within 12″.*stealth.*next movement phase/,'Knight Castellan'],
 'knight of the opus machina (aura)':[/adeptus mechanicus.*6.*melee attacks.*ws.*ap/,'Fight','either',/mechanicus units within 6″.*melee ws and ap by 1/,'Skitarii Rangers'],
 'ancestral overbleed':[/fire overwatch.*heroic intervention.*-1 cp/,'Charge','opponent',/leap to defend costs 0cp.*into the fray costs 1cp/],
 'archeotech autoloaders':[/re.roll rolls to determine the a of a weapon/,'Shooting','own',/equipped weapons with random attacks include.*volcano lance/],
 'fables of nightmare':[/two or more armiger.*melee weapons.*precision/,'Fight','either',/two or more armigers.*precision on their melee weapons/,'Armiger Helverin'],
 'wyrmslayer divination':[/shooting phase.*expended.*fly.*re.roll the hit roll/,'Shooting','own',/expend.*re.roll its hit rolls against units that can fly/],
 "purgation's hand":[/defensive line.*re.roll a hit roll of 1.*re.roll a wound roll of 1/,'Fight','either',/defensive line.*melee hit and wound rolls of 1/],
 'augury halo':[/ranged attack.*defensive line.*ignores cover/,'Shooting','own',/defensive line.*ranged attacks gain ignores cover/],
 'pennant of silvered fury':[/selected to fight.*expended.*sustained hits 2/,'Fight','either',/selected to fight.*expend.*sustained hits 2/],
 'tales of heroism':[/two or more armiger.*ignore any or all modifiers/,'Fight','either',/at least two armigers.*ignore any hit or wound modifiers/,'Armiger Helverin'],
 'mysterious guardian':[/once per battle.*opponent.s turn.*deep strike.*next movement phase/,'Movement','own',/must arrive by ingress.*first turn.*more than 8″.*next shooting phase/],
 "bearer of the judicant's helm":[/other imperial knights model.*within 12.*ignores cover/,'Shooting','own',/another visible knight within 12″.*ignores cover/,'Knight Castellan'],
 'crushing condemnation':[/enemy units were destroyed.*six d6.*4\+.*mortal wound/,'Fight','either',/destroys at least one enemy unit.*visible enemy within 12″.*six d6.*4\+/],
 'martial tuition':[/two or more armiger.*once per turn.*counter.offensive.*0cp/,'Fight','opponent',/at least two armigers.*0cp.*opponent.s fight step.*must fight next/,'Armiger Helverin'],
 "bearer of the lancer's sigil":[/other imperial knights model.*within 12.*re.roll charge rolls/,'Charge','own',/another visible knight within 12″.*re.roll its charge rolls/,'Knight Castellan'],
 'vengeful tread':[/once per turn.*crushing impact.*0cp/,'Charge','own',/once per turn.*crushing impact for 0cp/],
 'sanctuary':[/5\+ invulnerable save/,'Movement','either',/5\+ invulnerable save.*reaction fire/],
};
const plain=value=>value.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/[‑–]/g,'-').replace(/\s+/g,' ').replace(/\s+:/g,':').trim().toLowerCase();
const {tables,hashes}=await loadExport();
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,sheets,legality,upgrades,edition,pricing]=await Promise.all(['catalog','roster-instances','reminders-11th','roster-findings','upgrades-2026','edition-2026','datasheets-2026'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const errors=[],seen=new Set(),primary=new Set(),stages=new Set(),comparedEnhancements=new Set();
 const detachments=tables.Detachments.filter(d=>d.faction_id==='QI'&&!d.type);
 for(const det of detachments){
  const selected=edition.DETACHMENTS_2026['Imperial Knights'].find(d=>plain(d.name)===plain(det.name));
  assert.ok(selected,'Missing published detachment '+det.name);
  const models=['Knight Paladin','Knight Castellan','Knight Destrier','Armiger Helverin','Armiger Warglaive'];
  if(det.name==='Questor Forgepact')models.push('Skitarii Rangers','Skitarii Marshal','Tech-priest Dominus');
  let a=roster.individualArmy({...catalog.newSelection('Imperial Knights'),detachments2026:[selected.name],units:Object.fromEntries(models.map(n=>[n,1])),warlordId:'Knight Paladin#1'});
  if(det.name==='Questor Forgepact'){
   a=roster.setInstanceAttachment(a,'Skitarii Marshal#1','Skitarii Rangers#1');
   a=roster.setInstanceAttachment(a,'Tech-priest Dominus#1','Skitarii Rangers#1');
  }
  if(det.name==='Questoris Companions')a=upgrades.selectUpgrade2026(a,'Knight Paladin#1','Herald of Triumph');
  assert.deepEqual(legality.rosterFindings(a).filter(f=>f.severity==='error'),[],det.name);
  const active=sheets.generate11thReminders(a),removed=sheets.generate11thReminders({...a,detachments2026:[]});
  const printed=tables.Stratagems.filter(r=>r.detachment_id===det.id),windows=stratagemWindows(printed);
  for(const p of printed){
   seen.add(p.id);
   const spec=tests[p.id],effect=plain(p.description).split('effect:')[1];
   if(!spec||!effect||!spec[0].test(effect))errors.push(det.name+' '+p.name+' published: '+effect);
   const key='11e-knight-'+p.id+'-',rows=active.filter(r=>r.id.startsWith(key)),expected=windows[p.name.replace(/[’‘]/g,"'").toLowerCase()].windows;
   if(removed.some(r=>r.id.startsWith(key))||rows.some(r=>!expected[r.window]))errors.push(p.name+' survives detachment removal or appears outside its activation');
   if(p.id==='000010494003'&&rows.some(r=>r.units?.includes('Knight Paladin#1')))errors.push('An unequipped Paladin cannot use the Armoured or Titanic Feet effects');
   for(const [phase,[turn,timing]] of Object.entries(expected)){
    const matches=rows.filter(r=>r.window===phase&&r.turn===turn&&r.timing===timing&&r.title.includes(p.cp_cost+'CP')&&r.units?.includes(spec?.[2]+'#1')&&spec?.[1].test(plain(r.summary)));
    if(matches.length!==1)errors.push(p.name+' '+phase+' '+turn+' '+timing+' '+spec?.[2]+': '+rows.filter(r=>r.window===phase).map(r=>r.summary+' / '+r.units).join(' '));
    stages.add(p.id+' '+phase);
   }
  }
  const clean={...a,upgrades2026:{}},start=pricing.rosterCost2026(clean).total;
  for(const item of tables.Enhancements.filter(p=>p.detachment_id===det.id)){
   const key=plain(item.name),spec=enhancementTests[key];
   if(!spec){errors.push('Unclassified enhancement '+item.name);continue}
   comparedEnhancements.add(key);
   if(!spec[0].test(plain(item.description)))errors.push(item.name+' printed enhancement: '+plain(item.description));
   const offers=roster.expandRoster(clean).flatMap(model=>upgrades.availableUpgrades2026(clean,model).filter(o=>plain(o.name)===key).map(o=>({model,name:o.name})));
   const choice=offers.find(o=>o.model.unit==='Knight Paladin')??offers[0];
   if(!choice){errors.push('No legal purchase for '+item.name);continue}
   const bought=upgrades.selectUpgrade2026(clean,choice.model.id,choice.name),undone=upgrades.selectUpgrade2026(bought,choice.model.id,null);
   const who=spec[4]?spec[4]+'#1':choice.model.id;
   const applied=r=>r.title.startsWith(choice.model.id+' · '+choice.name)&&r.window===spec[1]&&r.turn===spec[2]&&r.units?.includes(who)&&spec[3].test(plain(r.summary));
   if(!sheets.generate11thReminders(bought).some(applied)||sheets.generate11thReminders(undone).some(applied))errors.push(item.name+' incorrect purchase or removal on '+who+' '+spec[1]);
   if(pricing.rosterCost2026(bought).total-start!==Number(item.cost)||pricing.rosterCost2026(undone).total!==start||legality.rosterFindings(bought).some(f=>f.severity==='error'))errors.push(item.name+' illegal purchase or incorrect printed cost '+item.cost);
  }
  for(const printed of tables.Detachment_abilities.filter(p=>p.detachment_id===det.id)){
   const name=printed.name.replace(/[’‘]/g,"'"),spec=traits[name],description=plain(printed.description);
   primary.add(name);
   if(!spec||!spec[0].test(description)){errors.push(name+' published trait: '+description);continue}
   const applied=r=>plain(r.title).includes(plain(name))&&r.window===spec[1]&&r.units?.includes(spec[2]+'#1')&&spec[3].test(plain(r.summary));
   if(!active.some(applied)||removed.some(applied))errors.push(name+' missing selected phase, bearer or effect '+spec[1]);
  }
 }
 assert.deepEqual([...seen].sort(),Object.keys(tests).sort());
 assert.deepEqual([...primary].sort(),Object.keys(traits).sort());
 assert.deepEqual([...comparedEnhancements].sort(),Object.keys(enhancementTests).sort());
 assert.deepEqual(errors,[]);
 console.log(detachments.length+' legal Imperial Knight detachment armies matched '+seen.size+' published Stratagems in '+stages.size+' phase/turn windows and '+primary.size+' primary rules, plus '+comparedEnhancements.size+' legal priced enhancement purchases with phase, effect, recipient and removal. Export '+tables.Last_update[0].last_update+'; Stratagems SHA-256 '+hashes.Stratagems+'; Detachment_abilities SHA-256 '+hashes.Detachment_abilities+'; Enhancements SHA-256 '+hashes.Enhancements+'.');
}finally{await app.close();}
