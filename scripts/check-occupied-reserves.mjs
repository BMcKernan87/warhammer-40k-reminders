import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

const [reviewPath,corePath,podPath]=process.argv.slice(2);
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const review=JSON.parse(await readFile(reviewPath,'utf8'));
assert.equal(review.edition,11);
const ark=review.records.find(c=>c.unit==='Ghost Ark');
assert.match(clean(ark.transport),/10necronwarriormodelsand1necronsinfantrycharactermodel/);
const pod=clean(await readFile(podPath,'utf8'));
assert(pod.includes('11thedition')&&pod.includes('thisunitmuststartthebattleinstrategicreserves'));
assert.match(pod,/12adeptusastartesinfantrymodels.{0,75}gravisjumppackterminatormodels/);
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
 let marines=build('Space Marines',{'Drop Pod':1,Impulsor:1,'Scout Squad':1,'Hellblaster Squad':1,'Land Raider Redeemer':1},'Phobos Shadow Force');
 marines=roster.setInstanceModelCount(marines,'Hellblaster Squad#1',10);
 const marine=declare(marines);
 const tank=prices.rosterCost2026(marines).entries.find(x=>x.unit==='Land Raider Redeemer').points;
 assert(marine.units.includes('Hellblaster Squad#1')&&!marine.units.includes('Land Raider Redeemer#1'));
 assert(marine.summary.includes('Land Raider Redeemer#1 ('+(tank+230+60)+' points)'));
 console.log('Publisher core pp. '+capacity+' and '+limit+', July 22 Dedicated Transport occupancy amendment reproduced in current Core 18.01, current 11e Drop Pod and Ghost Ark ('+review.revision+', Datasheets SHA-256 '+review.hashes.Datasheets+'). Five optional reserve and cargo decisions compared on the generated Incursion and Strike Force sheets.');
}finally{await server.close();}
