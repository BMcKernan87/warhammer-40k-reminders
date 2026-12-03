import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

const [reviewPath,packPath,corePath]=process.argv.slice(2);
const review=JSON.parse(await readFile(reviewPath,'utf8'));
assert.equal(review.edition,11);
const plain=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/\s+/g,' ').toLowerCase().trim();
const key=s=>plain(s).replace(/[^a-z0-9]/g,'');
const pages=(await readFile(packPath,'utf8')).split('\f').map(key);
const core=(await readFile(corePath,'utf8')).split('\f').map(key);
function pageWith(pages,...phrases){
 const page=pages.findIndex(p=>phrases.every(s=>p.includes(key(s))));
 assert.ok(page>=0,'Publisher text missing '+phrases.join(', '));
 return page+1;
}
const ankh=pageWith(pages,'Destroyer Ankh','Move characteristic','melee weapons equipped by the bearer');
const skyshroud=pageWith(pages,'Deepening Madness','this unit’s ranged attacks have [Assault]','if that unit made an ingress move this turn','Omnilocked Strafing');
const armoury=pageWith(pages,'Prelocational Optimiser','was set up using a Monolith’s Eternity Gate ability this turn','Cosmic Storm','Tesla Sphere weapons have +1 AP');
const critical=pageWith(core,'Lethal Hits','no wound roll','critical wound');
const devastating=pageWith(core,'Devastating Wounds','attack sequence','mortal wounds');
const cases=[
 ['Miniaturised Nebuloscope','Technomancer',/ranged weapons equipped by models in the bearer.s unit.*ignores cover/],
 ['Destroyer Ankh','Overlord',/add 2.*move characteristic of models in the bearer.s unit.*add 2.*attacks characteristic of melee weapons equipped by the bearer/],
 ['Unflinching Will','Overlord',/bearer.s melee weapons.*precision.*anti-infantry 5\+/],
 ['Ingrained Superiority','Overlord',/model in the bearer.s unit makes an attack.*critical wound.*armour penetration.*by 1/],
 ['Atomic Disintegrators','Technomancer',/in your shooting phase.*bearer.s unit is selected to shoot.*also select.*anti-monster 5\+.*anti-vehicle 5\+/],
];
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,options,points,legality,sheets]=await Promise.all(['catalog','roster-instances','upgrades-2026','datasheets-2026','roster-findings','reminders-11th'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const problems=[];
 const profile=(items,id,phase,turn)=>items.filter(r=>r.title.startsWith(id+' · ')&&/weapon (?:abilities|profiles)$/.test(r.title)&&r.window===phase&&r.turn===turn).map(r=>r.summary).join(' ');
 for(const [name,unit,sourceClause] of cases){
  const current=review.enhancements.find(e=>key(e.name)===key(name));
  assert(current,name);
  assert.match(plain(current.description),sourceClause,name);
  const det=review.detachments.find(d=>d.id===current.detachment_id).name;
  const lord='Overlord#1',tech='Technomancer#1',body='Immortals#1',dup='Immortals#2',bearer=unit+'#1';
  let base=roster.individualArmy({...catalog.newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:[det],units:{Overlord:1,Technomancer:1,Immortals:2,Deathmarks:1},warlordId:lord});
  base=roster.setInstanceAttachment(roster.setInstanceAttachment(base,lord,body),tech,body);
  base=roster.setInstanceEquipment(base,lord,name==='Destroyer Ankh'?'Voidscythe':'Tachyon arrow and Overlord’s blade');
  const selected=options.selectUpgrade2026(base,bearer,name);
  assert.deepEqual(legality.rosterFindings(selected).filter(r=>r.severity==='error'),[],name);
  assert.equal(points.rosterCost2026(selected).total-points.rosterCost2026(base).total,Number(current.cost),name);
  const rows=sheets.generate11thReminders(selected),old=sheets.generate11thReminders(base);
  const check=(id,phase,turn,phrase,match=true)=>{
   const current=profile(rows,id,phase,turn);
   if(!current||current.includes(phrase)!==match||profile(old,id,phase,turn).includes(phrase))problems.push(name+' / '+id+' / '+phase+' / '+turn+' / '+phrase+' / '+current);
  };
  if(name==='Miniaturised Nebuloscope')for(const [phase,turn] of [['Shooting','own'],['Movement','opponent']]){
   check(body,phase,turn,'Miniaturised Nebuloscope grants Ignores Cover');
   check(dup,phase,turn,'Miniaturised Nebuloscope',false);
  }
  if(name==='Destroyer Ankh'||name==='Unflinching Will'){
   check(lord,'Fight','either',name==='Destroyer Ankh'?'Destroyer Ankh gives this bearer A 5 (printed 3)':'Unflinching Will grants Anti-Infantry 5+');
   check(body,'Fight','either',name,false);
  }
  if(name==='Ingrained Superiority'){
   check(body,'Shooting','own','improves this attack to AP -2');
   check(body,'Movement','opponent','improves this attack to AP -2');
   check(lord,'Fight','either','Devastating Wounds ends the attack');
   const arrow=rows.filter(r=>r.title.startsWith(lord)&&r.title.toLowerCase().includes('tachyon'));
   if(arrow.length!==2||arrow.some(r=>!r.summary.includes('improves this attack to AP -6')))problems.push(name+' / one-shot arrow');
  }
  if(name==='Atomic Disintegrators'){
   check(body,'Shooting','own','Choose Anti-Monster 5+ or Anti-Vehicle 5+');
   check(dup,'Shooting','own',name,false);
   check(body,'Movement','opponent',name,false);
  }
 }
 assert.deepEqual(problems,[]);
 let spearhead=roster.individualArmy({...catalog.newSelection('Necrons'),units:{'Lokhust Lord':1,'Lokhust Heavy Destroyers':2,'Tomb Blades':1,Obelisk:1,'Tesseract Vault':1},
   warlordId:'Lokhust Lord#1',detachments2026:['Skyshroud Spearhead',"The Phaeron's Armoury"],battleSize2026:'Strike Force'});
 spearhead=roster.setInstanceAttachment(spearhead,'Lokhust Lord#1','Lokhust Heavy Destroyers#2');
 spearhead=options.selectUpgrade2026(spearhead,'Lokhust Lord#1','Deepening Madness');
 assert.deepEqual(legality.rosterFindings(spearhead).filter(r=>r.severity==='error'),[],'Combined detachment muster');
 const rows=sheets.generate11thReminders(spearhead);
 assert(profile(rows,'Lokhust Heavy Destroyers#2','Shooting','own').includes('Assault (after an Advance'));
 assert(!profile(rows,'Lokhust Heavy Destroyers#1','Shooting','own').includes('Assault (after an Advance'));
 assert(profile(rows,'Tomb Blades#1','Shooting','own').includes('made an ingress move this turn'));
 assert(!profile(rows,'Tomb Blades#1','Movement','opponent').includes('Transdimensional Deployment adds'));
 for(const id of ['Obelisk#1','Tesseract Vault#1'])assert.match(profile(rows,id,'Shooting','own'),/Cosmic Storm \(1CP\).*Tesla spheres? to AP -1/);
 const vault=rows.find(r=>r.title.startsWith('Tesseract Vault#1')&&r.summary.includes('Available powers:'));
 assert(vault&&!vault.summary.includes('Cosmic Storm'));
 console.log('Joined and duplicate Destroyers, Tomb Blade ingress and both Tesla weapons compared with the publisher’s Skyshroud and Armoury pages '+skyshroud+' and '+armoury+'.');
 console.log('Five Necron weapon enhancements checked against the published cost and source clause, ordinary/Overwatch weapon decisions, bearer versus formation scope, and removal. Export '+review.revision+', Enhancements SHA-256 '+review.hashes.Enhancements+'. Publisher Necron pack p. '+ankh+' and Core pp. '+[critical,devastating].join(', ')+'.');
}finally{await app.close();}
