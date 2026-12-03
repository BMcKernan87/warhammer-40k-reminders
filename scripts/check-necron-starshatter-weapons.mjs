import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

const review=JSON.parse(await readFile(process.argv[2],'utf8'));
const text=s=>String(s??'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
const key=s=>text(s).replace(/[^a-z0-9]/g,'');
const checks=[
 [review.detachmentAbilities,'Relentless Onslaught',/necrons model.*excluding monster models.*within range of one or more objective markers.*add 1 to the hit roll.*vehicle.*mounted models.*excluding titanic models.*assault/],
 [review.stratagems,'Merciless Reclamation',/your shooting phase or the fight phase.*excluding monster and titanic units.*not been selected to shoot or fight.*within range of one or more objective markers.*add 1 to the wound roll/],
 [review.enhancements,'Dread Majesty',/excluding monster and titanic units.*within 6.*bearer.*re.roll a hit roll of 1.*re.roll a wound roll of 1/],
];
assert.equal(review.edition,11);
for(const [records,name,clause] of checks)assert.match(text(records.find(r=>key(r.name).replace(/aura$/,'')===key(name))?.description),clause,name);
const core=(await readFile(process.argv[3],'utf8')).split('\f').map(key);
assert(core.some(p=>p.includes('snapshooting')&&p.includes('youcannotrerollhitrolls')),'Publisher snap shooting restriction');
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,sheet,upgrades,rules]=await Promise.all(['catalog','roster-instances','reminders-11th','upgrades-2026','roster-findings'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 assert.equal(review.records.length,52,'Matched-play inventory changed; inspect additions and removals');
 let checked=0,melee=0,reactions=0;
 for(const card of review.records){
  const name=card.unit,id=name+'#1',tags=card.keywords.map(k=>key(k.keyword));
  const units={Overlord:1,Immortals:1,'Necron Warriors':1,[name]:1};
  const warlord=name==='The Silent King'?id:'Overlord#1';
  let army=roster.individualArmy({...catalog.newSelection('Necrons'),units,detachments2026:['Starshatter Arsenal'],battleSize2026:'Strike Force',warlordId:warlord});
  if(card.isSupport)army=roster.setInstanceAttachment(army,id,'Immortals#1');
  army=upgrades.selectUpgrade2026(army,'Overlord#1','Dread Majesty');
  assert.deepEqual(rules.rosterFindings(army).filter(f=>f.severity==='error'),[],name+' muster');
  const rows=sheet.generate11thReminders(army).filter(r=>r.title.startsWith(id+' · '));
  const profiles=rows.filter(r=>/weapon (abilities|profiles)$/.test(r.title));
  const fight=profiles.filter(r=>r.window==='Fight').map(r=>r.summary).join(' ');
  const own=profiles.filter(r=>r.window==='Shooting'&&r.turn==='own').map(r=>r.summary).join(' ');
  const attacks=fight||own;assert(attacks,name+' equipped weapons');
  const monster=tags.includes('monster'),titanic=tags.includes('titanic');
  assert.equal(attacks.includes('Relentless Onslaught adds 1'),!monster,name+' objective hit');
  assert.equal(attacks.includes('Merciless Reclamation (2CP)'),!monster&&!titanic,name+' objective wound');
  assert.equal(attacks.includes('Dread Majesty lets this formation'),!monster&&!titanic,name+' aura');
  if(fight)melee++;
  const snap=profiles.filter(r=>r.window==='Movement'&&r.turn==='opponent');
  for(const r of snap)assert(!/Relentless Onslaught adds|Merciless Reclamation|Dread Majesty lets this formation re-roll Hit/.test(r.summary),name+' snap');
  for(const title of ['Multi-threat Eliminator','Hyperspace Hunters']){
   const reaction=rows.find(r=>r.title.includes(title));
   if(reaction){assert(reaction.summary.includes('Relentless Onslaught adds')&&!reaction.summary.includes('Merciless Reclamation'),name+' normal reaction');reactions++;}
  }
  checked++;
 }
 assert.equal(reactions,2);
 console.log(checked+' current datasheets with legal armies and equipped weapons, '+melee+' melee sheets and both normal reactive shooters compared to Starshatter model/unit exclusions. Edition 11, export '+review.revision+'.');
}finally{await app.close();}
