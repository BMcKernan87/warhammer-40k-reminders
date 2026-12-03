import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';
const review=JSON.parse(await readFile(process.argv[2],'utf8'));
const clean=s=>String(s??'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
const key=s=>clean(s).replace(/[^a-z0-9]/g,'');
assert.equal(review.edition,11);
const checks=[
 [review.detachmentAbilities,'Power Matrix',/model in a cryptek or canoptek unit.*re.roll a hit roll of 1.*wholly within.*re.roll the hit roll/],
 [review.enhancements,'Hyperphasic Fulcrum',/bearer is leading a unit.*wholly within.*model in that unit.*re.roll a wound roll of 1/],
 [review.stratagems,'Cynosure of Eradication',/start of your shooting phase.*start of the fight phase.*wholly within.*weapons equipped by cryptek or canoptek models.*devastating wounds/],
 [review.stratagems,'Curse of the Cryptek',/cryptek model.*destroyed.*until the end of the battle.*friendly canoptek model.*hit roll.*wound roll/],
 [review.stratagems,'Solar Pulse',/start of your shooting phase.*one objective marker within 18.*until the end of the phase.*friendly necrons models.*ignores cover/],
 [review.stratagems,'Suboptimal Facade',/opponent.s charge phase.*canoptek unit.*target of that charge.*wholly within.*reanimation protocols activate/],
 [review.stratagems,'Murderous Reanimation',/fight phase.*destroyer cult or flayed ones unit.*destroyed an enemy unit.*below half.strength.*reanimation protocols activate/],
];
for(const [records,name,clause] of checks)assert.match(clean(records.find(r=>key(r.name)===key(name))?.description),clause,name);
const pack=(await readFile(process.argv[3],'utf8')).split('\f').map(key);
const page=pack.findIndex(p=>p.includes('reanimationprotocols')&&p.includes('healsd3wounds'))+1;
assert(page,'Publisher Reanimation Protocols not found');
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,sheet,rules]=await Promise.all(['catalog','roster-instances','reminders-11th','roster-findings'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const make=(det,units)=>roster.individualArmy({...catalog.newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:[det],units,warlordId:'Overlord#1'});
 const checked=a=>{assert.deepEqual(rules.rosterFindings(a).filter(f=>f.severity==='error'),[]);return sheet.generate11thReminders(a)};
 const profile=(rows,id,phase,turn)=>rows.filter(r=>r.title.startsWith(id+' · ')&&r.window===phase&&r.turn===turn&&/weapon (?:abilities|profiles)$/.test(r.title)).map(r=>r.summary).join(' ');
 const cards=review.records.filter(c=>c.keywords.some(k=>['cryptek','canoptek'].includes(clean(k.keyword))));
 assert(cards.length>0);
 let supports=0;
 for(const card of cards){
  const name=card.unit,id=name+'#1';
  let a=make('Canoptek Court',{Overlord:1,Immortals:2,[name]:1});
  if(card.isSupport){
   assert(review.attachments.some(r=>key(r.leader)===key(name)&&key(r.bodyguard)==='immortals'),name+' missing attachment');
   a=roster.setInstanceAttachment(a,id,'Immortals#2');supports++;
  }
  const rows=checked(a);
  const melee=profile(rows,id,'Fight','either');
  assert(melee.includes('Power Matrix lets this formation'),name+' melee matrix');
  if(card.wargear.filter(w=>w.type==='Melee').every(w=>!clean(w.description).includes('devastating wounds')))
   assert(melee.includes('Cynosure of Eradication'),name+' native model');
  assert(!melee.includes('Solar Pulse'),name+' phase');
  if(card.isSupport){
   assert(profile(rows,'Immortals#2','Shooting','own').includes('Power Matrix'));
   assert(!profile(rows,'Immortals#2','Shooting','own').includes('Cynosure'));
   assert(!profile(rows,'Immortals#2','Movement','opponent').includes('Power Matrix lets'));
   assert(profile(rows,'Immortals#1','Shooting','own').includes('Solar Pulse'));
   assert(!profile(rows,'Immortals#1','Shooting','own').includes('Power Matrix'));
  }
  assert(!profile(sheet.generate11thReminders({...a,detachments2026:[]}),id,'Fight','either').includes('Power Matrix'));
 }
 for(const [det,title,phase,turn,subject] of [['Canoptek Court','Suboptimal Facade','Charge','opponent','Canoptek Macrocytes'],['Annihilation Legion','Murderous Reanimation','Fight','either','Flayed Ones']]){
  let a=make(det,{Overlord:1,'Canoptek Macrocytes':1,'Canoptek Reanimator':2,'Flayed Ones':1,Immortals:1});
  a=roster.setInstanceModelLoadouts(a,'Canoptek Macrocytes#1',Array.from({length:5},(_,i)=>({primary:i===2?'Atomiser beam and nanoscarab projector':'Gauss scalpel',gear:[]})));
  const row=checked(a).find(r=>r.title.startsWith(title)&&r.window===phase&&r.turn===turn);
  assert(row?.units.includes(subject+'#1')&&!row.units.includes('Immortals#1'),title+' targets');
  assert(row.summary.includes('heal 2D3 wounds')&&row.summary.includes('Overlapping beams apply once')&&row.summary.includes('Canoptek Macrocytes#1 model 3'),title+' actual Reanimation modifiers');
 }
 console.log(cards.length+' published Cryptek and Canoptek datasheets, '+supports+' legal Support attachments, seven published effects, and two Reanimation activation windows compared to the generated sheets. Export '+review.revision+', Datasheets_keywords '+review.hashes.Datasheets_keywords+', publisher Reanimation p. '+page+'.');
}finally{await app.close();}
