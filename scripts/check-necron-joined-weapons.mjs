import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

const [reviewPath,corePath,currentCorePath]=process.argv.slice(2);
const review=JSON.parse(await readFile(reviewPath,'utf8'));
assert.equal(review.edition,11);
const plain=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/\s+/g,' ').toLowerCase().trim();
const key=s=>plain(s).replace(/[^a-z0-9]/g,'');
const pages=(await readFile(corePath,'utf8')).split('\f').map(key);
const printedCore=conditions=>{
 const i=pages.findIndex(p=>conditions.every(c=>p.includes(key(c))));
 if(i<0){
  const name=key(conditions[0]);
  const candidate=pages.find(p=>p.includes(name)&&p.includes(key(conditions[1])))??pages.findLast(p=>p.includes(name));
  const where=candidate?.indexOf(name)??0;
  assert.fail('Publisher Core Rules need review: '+conditions.join(', ')+'. Extract at rule: '+candidate?.slice(Math.max(0,where-32),where+420));
 }
 return i+1;
};
const destruction=printedCore(['19.02','last model that started the battle in an attached unit is destroyed']);
const surviving=printedCore(['19.04','continue to benefit','bodyguard unit is destroyed']);
const snap=printedCore(['15.09','unmodified hit roll of 6','cannot re-roll hit rolls']);
// App data 963 (30 September) added the Critical Hit sentence after the June PDF.
// https://gdmissions.app/11th/rules/changelog?v=963
const currentCore=key(await readFile(currentCorePath,'utf8'));
const currentClause=/snapshooting1509.{0,600}unmodifiedhitrollof6.{0,150}(?:those|these)hitsarenotcriticalhits.{0,70}cannotrerollhitrolls/.test(currentCore);
const datedChange=currentCore.includes('30september2026')&&/1509snapshooting.{0,650}thosehitsarenotcriticalhits/.test(currentCore);
assert(currentClause||datedChange,'No verified Core 15.09 September amendment in the supplied source');
const checks=[
 ['Plasmancer','Harbinger of Destruction',/while this model is leading.*ranged attack.*5\+.*critical hit/],
 ['Lokhust Lord','Destroyer Cult',/while this model is leading.*ranged attack.*5\+.*critical hit/],
 ['Skorpekh Lord','United In Destruction',/while this model is leading.*melee weapons.*models in that unit.*lethal hits/],
 ['Orikan the Diviner','The Stars Are Right',/once per battle.*start of the fight phase.*triple.*attacks.*strength.*staff of tomorrow.*successful wound roll.*critical wound/],
];
for(const [unit,name,pattern] of checks){
 const card=review.records.find(c=>c.unit===unit);
 assert(card,unit+' currently missing');
 assert.match(plain(card.abilities.find(a=>key(a.name)===key(name))?.description),pattern,unit+' / '+name);
}
const stars=review.stratagems.find(s=>key(s.name)==='protocolofthevengefulstars');
assert.match(plain(stars?.description),/opponent.s shooting phase.*destroys a necrons unit.*character unit.*within 6.*when it was destroyed.*resolved its attacks.*target only that enemy unit.*eligible target/);

const server=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,output,legal]=await Promise.all(['catalog','roster-instances','reminders-11th','roster-findings'].map(n=>server.ssrLoadModule('/src/'+n+'.ts')));
 const options=[
  ['Plasmancer','Immortals'],['Plasmancer','Necron Warriors'],
  ['Lokhust Lord','Lokhust Destroyers'],['Lokhust Lord','Lokhust Heavy Destroyers'],
  ['Skorpekh Lord','Skorpekh Destroyers'],['Orikan the Diviner','Necron Warriors'],['Orikan the Diviner','Immortals'],
 ];
 for(const [who,body] of options){
  const extra=who.includes('Lord')?[]:['Overlord'];
  const warlord=extra[0]??who;
  const units=Object.fromEntries([who,body,'Deathmarks',...extra].map(n=>[n,1]));
  const base=roster.individualArmy({...catalog.newSelection('Necrons'),detachments2026:['Awakened Dynasty'],units,warlordId:warlord+'#1'});
  const army=roster.setInstanceAttachment(base,who+'#1',body+'#1');
  assert.deepEqual(legal.rosterFindings(army).filter(f=>f.severity==='error'),[],who+' and '+body);
  const rows=output.generate11thReminders(army);
  const weapon=(u,window,turn)=>rows.filter(r=>r.title.startsWith(u+'#1 · ')&&/weapon (?:abilities|profiles)$/.test(r.title)&&r.turn===turn&&r.window===window).map(r=>r.summary).join(' ');
  if(who==='Orikan the Diviner'){
   assert(weapon(who,'Fight','either').includes('A 6, WS 3+, S 12, AP -3, D D3'));
   assert(!weapon(body,'Fight','either').includes('The Stars Are Right'));
  }else if(who==='Skorpekh Lord'){
   assert(weapon(body,'Fight','either').includes(who+'#1 grants Lethal Hits'));
   assert(!weapon(who,'Shooting','own').includes(who+'#1 grants Lethal Hits'));
  }else{
   for(const side of ['own','opponent'])assert(weapon(body,'Shooting',side).includes(who+'#1 makes a successful unmodified 5+'),body+' / '+side);
   assert(!weapon(body,'Movement','opponent').includes(who+'#1 makes a successful unmodified 5+'));
  }
 }
 console.log('Four printed character grants, seven legal formations and the Vengeful Stars reaction agree with '+review.revision+' (Datasheets_abilities SHA-256 '+review.hashes.Datasheets_abilities+'). Publisher core pp. '+[destruction,surviving,snap].join(', ')+' confirm destruction, original-formation duration and snap Hit rolls. The current reproduced Core 15.09 confirms the September Critical Hit amendment.');
}finally{await server.close();}
