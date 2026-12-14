import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {createServer} from 'vite';

const [reviewPath,corePath,podPath,kommandosPath,trukkPath,appendixPath]=process.argv.slice(2);
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const review=JSON.parse(await readFile(reviewPath,'utf8'));
assert.equal(review.edition,11);
const ark=review.records.find(c=>c.unit==='Ghost Ark');
assert.match(clean(ark.transport),/10necronwarriormodelsand1necronsinfantrycharactermodel/);
const scythe=review.records.find(c=>c.unit==='Night Scythe');
assert.match(clean(scythe.transport),/transportcapacityof1necronsinfantryunit/);
const aircraft=review.records.filter(c=>c.keywords.some(k=>k.keyword.toUpperCase()==='AIRCRAFT')).map(c=>c.unit);
assert.deepEqual(aircraft,['Doom Scythe']);
const pod=clean(await readFile(podPath,'utf8'));
assert(pod.includes('11thedition')&&pod.includes('thisunitmuststartthebattleinstrategicreserves'));
assert.match(pod,/12adeptusastartesinfantrymodels.{0,75}gravisjumppackterminatormodels/);
const [kommandos,trukk,appendix]=await Promise.all([kommandosPath,trukkPath,appendixPath].map(async p=>clean(await readFile(p,'utf8'))));
// The live card currently displays 115 while the pinned current MFM remains
// authoritative at 125; the generated-sheet assertions below retain 125.
assert(kommandos.includes('11thedition')&&kommandos.includes('eachwithastartingstrengthof5')&&kommandos.includes('bombsquigabilityandwhichoneofthoseunits')&&kommandos.includes('9kommandomodels')&&kommandos.includes('10models115'),'Current Kommando split, ability choice, 10-model composition and observed card price');
// The live card may lag the current Munitorum Field Manual price. Confirm the
// tier is still printed, while the pinned MFM remains authoritative at 70.
assert(trukk.includes('12orksinfantrymodels')&&trukk.includes('eachmegaarmourmodeltakesupthespaceof2models')&&trukk.includes('your4thunitcosts1model'),'Current Trukk capacity and fourth-copy price tier');
assert(appendix.includes('asequalanumberofmodelsaspossible')&&appendix.includes('duetoattachedleadersupportmodels')&&appendix.includes('canonlybesubdividedinthiswayonce'),'Current Core Appendix 01.02.06 including attached models');
const pages=(await readFile(corePath,'utf8')).split('\f').map(clean);
const page=(...fragments)=>{
 const i=pages.findIndex(p=>fragments.every(s=>p.includes(clean(s))));
 if(i<0){
  const rank=p=>fragments.filter(s=>p.includes(clean(s))).length;
  const nearest=[...pages].sort((a,b)=>rank(b)-rank(a))[0]??'';
  const at=nearest.indexOf(clean(fragments[0]));
  assert.fail('Publisher Core '+fragments[0]+' needs review. Extract: '+nearest.slice(Math.max(0,at-25),at+840));
 }
 return i+1;
};
const capacity=page('18.01','transport capacity remaining for the whole unit');
// July 22 App data 909 added the Dedicated Transport sentence after the June PDF.
// The current Drop Pod page reproduces Core 18.01 alongside its transport rule.
assert(pod.includes('afriendlyunitmustbeembarkedwithineachfriendlydedicatedtransportmodel')
 &&pod.includes('modelwithoutanembarkedunitisdestroyed'),'current 18.01 Dedicated Transport amendment');
const limit=page('20.01','including those embarked','cannot exceed 50','points limit');

const server=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,sheet,prices]=await Promise.all(['catalog','roster-instances','reminders-11th','datasheets-2026'].map(n=>server.ssrLoadModule('/src/'+n+'.ts')));
 const build=(faction,units,det)=>roster.individualArmy({...catalog.newSelection(faction),units,battleSize2026:'Incursion',detachments2026:[det]});
 let necrons=build('Necrons',{'Doom Scythe':2,'Ghost Ark':1,'Royal Warden':1,'Necron Warriors':1},'Hand of the Dynasty');
 necrons=roster.setInstanceAttachment(necrons,'Royal Warden#1','Necron Warriors#1');
 const declare=army=>sheet.generate11thReminders(army).find(r=>r.title==='Declare Strategic Reserves');
 const row=declare(necrons);
 assert.deepEqual(row?.units,[]);
 assert(row.summary.includes('Ghost Ark#1 (635 points)'));
 assert(declare({...necrons,battleSize2026:'Strike Force'}).units.includes('Ghost Ark#1'));
 const current=JSON.parse(await readFile(join(dirname(reviewPath),'candidate.json'),'utf8'));
 assert.equal(current.edition,11);
 const cost=(name,size,copy=1)=>{
  const data=current.datasheets.find(d=>d.unit===name);
  return data.laterCopyPointsBySize?.[copy]?.[size]??data.pointsBySize[size];
 };
 let flight=build('Necrons',{'Doom Scythe':1,'Night Scythe':1,'Ghost Ark':1,'Necron Warriors':1,'Canoptek Wraiths':2,Technomancer:2},'Hand of the Dynasty');
 for(const count of [1,2])flight=roster.setInstanceAttachment(flight,'Technomancer#'+count,'Canoptek Wraiths#'+count);
 const flightRows=sheet.generate11thReminders(flight);
 const deploy=flightRows.find(r=>r.title==='Night Scythe · embarkation');
 assert.deepEqual(deploy.units,['Canoptek Wraiths#1','Canoptek Wraiths#2']);
 assert(deploy.summary.includes('exclude Necron Warriors#1'));
 const occupied=flightRows.find(r=>r.title==='Night Scythe#1 · starting reserves');
 const reserved=cost('Doom Scythe',1)+cost('Night Scythe',1);
 for(const copy of [1,2]){
  const id='Canoptek Wraiths#'+copy,total=reserved+cost('Canoptek Wraiths',3,copy)+cost('Technomancer',1,copy);
  assert(occupied.summary.includes(id+' ('+total+' points)'));
  assert.equal(occupied.units.includes(id),total<=500);
 }
 let fleet=build('Necrons',{'Night Scythe':2,'Doom Scythe':1,'Ghost Ark':1,'Royal Warden':1,'Necron Warriors':1,Deathmarks:1,'Flayed Ones':1,'Doomsday Ark':1},'Awakened Dynasty');
 fleet=roster.setInstanceAttachment(fleet,'Royal Warden#1',null);
 const joint=a=>sheet.generate11thReminders(a).find(r=>r.title==='Night Scythe#1 + Night Scythe#2 · shared reserves');
 const base=cost('Doom Scythe',1)+cost('Night Scythe',1)+cost('Night Scythe',1,2);
 const warden=cost('Royal Warden',1),flayed=cost('Flayed Ones',5);
 assert.equal(prices.rosterCost2026(fleet).total,1000);
 assert(joint(fleet).summary.includes(base+' of 500 points'));
 assert(joint(fleet).summary.includes('Royal Warden#1 ('+(base+warden)+' points)'));
 assert(joint(fleet).summary.includes('cheapest load is '+(base+warden+flayed)+' points'));
 const joined=roster.setInstanceAttachment(fleet,'Royal Warden#1','Necron Warriors#1');
 assert(joint(joined).summary.includes('cheapest load is '+(base+flayed)+' points'));
 assert(!joint(joined).summary.includes('Royal Warden#1'));
 const trio={...build('Necrons',{'Night Scythe':3,'Doom Scythe':2,'Canoptek Wraiths':2,Technomancer:2,'Ghost Ark':1,'Necron Warriors':1,'Royal Warden':1,'Flayed Ones':1,Deathmarks:1,Monolith:1,'Canoptek Reanimator':1},'Hand of the Dynasty'),battleSize2026:'Strike Force'};
 let loaded=trio;
 for(const i of [1,2])loaded=roster.setInstanceAttachment(loaded,'Technomancer#'+i,null);
 for(const i of [1,2])loaded=roster.setInstanceAttachment(loaded,'Technomancer#'+i,'Canoptek Wraiths#'+i);
 loaded=roster.setInstanceAttachment(loaded,'Royal Warden#1','Necron Warriors#1');
 const three=sheet.generate11thReminders(loaded).find(r=>r.units?.length===3&&r.title.endsWith(' · shared reserves'));
 const fixed=base+cost('Night Scythe',1,3)+cost('Doom Scythe',1,2);
 assert.equal(prices.rosterCost2026(loaded).total,2000);
 assert(three.summary.includes('only Flayed Ones#1 + Deathmarks#1 fits at '+(fixed+flayed+cost('Deathmarks',5))+' points'));
 for(const i of [1,2]){
  const least=fixed+flayed+cost('Canoptek Wraiths',3,i)+cost('Technomancer',1,i);
  assert(three.summary.includes('Canoptek Wraiths#'+i+' (at least '+least+' points)'));
 }
 console.log('Compared optional Night Scythes together, the compulsory aircraft, distinct passengers and attached or separate Wardens with the current cards and published Core 18.01/20.01.');
 console.log('Current Necron carrier keywords, one-unit capacity and both published costs for Wraiths and their Technomancers compared with actual occupied Night Scythe declarations.');
 let marines=build('Space Marines',{'Drop Pod':1,Impulsor:1,'Scout Squad':1,'Hellblaster Squad':1,'Land Raider Redeemer':1},'Phobos Shadow Force');
 marines=roster.setInstanceModelCount(marines,'Hellblaster Squad#1',10);
 const marine=declare(marines);
 const tank=prices.rosterCost2026(marines).entries.find(x=>x.unit==='Land Raider Redeemer').points;
 assert(marine.units.includes('Hellblaster Squad#1')&&!marine.units.includes('Land Raider Redeemer#1'));
 assert(marine.summary.includes('Land Raider Redeemer#1 ('+(tank+230+60)+' points)'));
 const muster=await server.ssrLoadModule('/src/ork-muster.ts');
 let orks=build('Orks',{'Boss Snikrot':1,Kommandos:1,Trukk:2},'War Horde');
 orks=roster.setInstanceAttachment(orks,'Boss Snikrot#1','Kommandos#1');
 assert.deepEqual(muster.orkMusterFindings(orks),[]);
 assert.equal(prices.rosterCost2026(orks).total,325);
 assert(sheet.generate11thReminders(orks).find(r=>r.title==='Trukk#2 · starting passengers').summary.includes('Kommandos#1 (5 and 6 models)'));
 const tight=build('Orks',{'Wazbom Blastajet':2,Trukk:1,Warboss:1},'War Horde');
 assert.deepEqual(declare(tight).units,[]);
 assert(declare(tight).summary.includes('Trukk#1 (590 points)'));
 assert(declare({...tight,detachments2026:['Flyboyz']}).units.includes('Trukk#1'));
 console.log('Current Ork cards and Appendix 01.02.06 compared with physical joined Kommando counts, Trukk copy prices, distinct occupants, compulsory Aircraft and Flyboyz on generated sheets.');
 console.log('Publisher core pp. '+capacity+' and '+limit+', July 22 Dedicated Transport occupancy amendment reproduced in current Core 18.01, current 11e Drop Pod and Ghost Ark ('+review.revision+', Datasheets SHA-256 '+review.hashes.Datasheets+'). Five optional reserve and cargo decisions compared on the generated Incursion and Strike Force sheets.');
}finally{await server.close();}
