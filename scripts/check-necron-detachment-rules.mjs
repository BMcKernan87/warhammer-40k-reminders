import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

// The current export is independent of the app's registry. For each primary
// rule, check its printed effect and the same decision on a legal player's sheet.
const checks={
 'Command Protocols':{
  printed:[/character.*leading.*add 1.*hit roll/],
  cues:[['Shooting','Immortals#1',/leading.*add 1.*hit rolls/],['Fight','Immortals#1',/leading.*add 1.*hit rolls/]]},
 'Annihilation Protocol':{
  printed:[/re.roll.*charge roll.*below half.strength.*add 1/,/closest eligible target.*armour penetration/],
  cues:[['Charge','Skorpekh Destroyers#1',/re.roll.*charge roll.*add 1.*below half.strength/],['Movement','Lokhust Heavy Destroyers#1',/improve ap by 1.*closest eligible target/]]},
 'Power Matrix':{
  printed:[/deployment zone is always/,/at least half/,/re.roll.*hit roll of 1.*wholly within/],
  cues:[['Command',null,/deployment zone always.*control at least half/],['Fight','Canoptek Wraiths#1',/re.roll hit rolls of 1.*inside the matrix.*re.roll all/]]},
 'Technosorcerous Augmentations':{
  printed:[/cryptek models.*assault/,/anti.infantry 3\+.*anti.mounted 4\+.*ignores cover/],
  cues:[['Shooting','Immortals#1',/cryptek models.*assault.*anti.infantry 3\+.*anti.mounted 4\+.*heavy.*ignores cover/]]},
 'Cold Fervour':{
  printed:[/add 2.*strength.*destroyer cult models/,/first time each turn.*below half.strength.*finished resolving/],
  cues:[['Shooting','Lokhust Heavy Destroyers#1',/always add 2.*lokhust heavy destroyers#1/],['Fight','Immortals#1',/first destroyer cult unit.*below half.strength.*until turn end/]]},
 'Hypermotility Protocols':{
  printed:[/ranged attacks.*assault/,/advance move.*eligible to start an action/],
  cues:[['Movement','Immortals#1',/start an action after it advances.*other requirements/],['Shooting','Necron Warriors#1',/after advancing.*start an action.*only assault weapons can fire.*cannot then start an action/]]},
 'Hyperphasing':{
  printed:[/end of your opponent.s turn/,/within engagement range/,/strategic reserves/],
  cues:[['End of opponent turn','Monolith#1',/up to 2 unengaged.*strategic reserves.*first battle round/]]},
 'Worthy Foes':{
  printed:[/your command phase.*select one enemy unit/,/noble.*lychguard.*triarch.*add 1.*wound roll/],
  cues:[['Command','Lychguard#1',/mark one enemy unit.*next command phase/],['Movement','Triarch Stalker#1',/\+1 to wound.*overwatch.*start of your next command/]]},
 'Cosmic Distortion':{
  printed:[/within 6.*unravelling/,/armour penetration.*by 1/,/3 mortal wounds.*9/],
  cues:[['Charge','C’tan Shard of the Nightbringer#1',/3 mortal wounds.*6″ to 9″/],['Shooting','Doomsday Ark#1',/ap by 1.*attacker can be outside.*only once/,'Attacks against unravelling units']]},
 'Transdimensional Deployment':{
  printed:[/tomb blades.*deep strike/,/ingress move this turn.*\+1 to hit rolls/],
  cues:[['Pre-battle','Tomb Blades#1',/deep strike.*reserves/],['Shooting','Tomb Blades#1',/ingress move this turn.*\+1 to hit/]]},
 'Relentless Onslaught':{
  printed:[/excluding monster.*objective markers.*add 1 to the hit roll/,/vehicle.*mounted.*excluding titanic.*assault/],
  cues:[['Shooting','Doomsday Ark#1',/excluding monsters gain \+1 to hit.*objectives.*non.titanic vehicle and mounted models gain assault/],['Fight','Tomb Blades#1',/\+1 to hit.*within range of objectives/]]},
 'Empowered Engines':{
  printed:[/titanic fly units have \+6.*m/],
  cues:[['Movement','Obelisk#1',/move 14″.*printed 8″ \+ 6″.*maximum distance.*2″/]]},
};
const plain=text=>text.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&#39;|&rsquo;|[’‘]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
const review=JSON.parse(await readFile(process.argv[2],'utf8'));
assert.equal(review.edition,11);
assert.equal(review.source,'https://wahapedia.ru/wh40k11ed/');
assert.match(review.hashes.Detachment_abilities,/^[a-f0-9]{64}$/);
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [fixtures,sheets,legality]=await Promise.all(['tests/fixtures/necron-detachment-armies','src/reminders-11th','src/roster-findings'].map(path=>app.ssrLoadModule('/'+path+'.ts')));
 const failures=[],seen=new Set(),matches=new Set();
 for(const det of review.detachments){
  const name=det.name.replace(/[’‘]/g,"'").replace('Skysword Spearhead','Skyshroud Spearhead');
  const army=fixtures.necronDetachmentArmy(name);
  assert.deepEqual(legality.rosterFindings(army).filter(f=>f.severity==='error'),[],name);
  const active=sheets.generate11thReminders(army),removed=sheets.generate11thReminders({...army,detachments2026:[]});
  const rules=review.detachmentAbilities.filter(r=>r.detachment_id===det.id);
  for(const rule of rules){
   const config=Object.entries(checks).find(([key])=>plain(key)===plain(rule.name));
   if(!config){failures.push(name+' unexpected published rule '+rule.name);continue}
   const [key,{printed,cues}]=config;
   seen.add(key);
   for(const effect of printed)if(!effect.test(plain(rule.description)))failures.push(key+' published effect differs from '+effect+' in '+plain(rule.description));
   for(const [window,unit,effect,title=key] of cues){
    const applies=r=>r.window===window&&plain(r.title).includes(plain(title))&&(!unit||r.units?.includes(unit))&&effect.test(plain(r.summary));
    if(!active.some(applies))failures.push(key+' missing '+window+' / '+unit+' / '+effect+'; '+active.filter(r=>r.window===window&&plain(r.title).includes(plain(title))).map(r=>r.summary).join(' '));
    if(removed.some(applies))failures.push(key+' effect survives removing its detachment');
    matches.add(key+' '+window);
   }
  }
  if(!rules.length)failures.push('No primary rule for '+name);
 }
 assert.deepEqual([...seen].sort(),Object.keys(checks).sort(),'Published primary rules for all twelve detachments');
 assert.deepEqual(failures,[]);
 console.log(seen.size+' published primary Necron detachment rules matched targeted phase decisions in '+matches.size+' rule/phase pairs and disappeared on deselection. Export '+review.revision+'; Detachment_abilities SHA-256 '+review.hashes.Detachment_abilities+'.');
}finally{await app.close();}
