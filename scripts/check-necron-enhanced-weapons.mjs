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
const conclave=pageWith(pages,'Technosorcerous Augmentations','ranged weapons equipped by Cryptek models','Anti-Infantry 3+','Anti-Mounted 4+','when selecting an ability');
const empowerment=pageWith(pages,'Synergistic Empowerment','excluding Monsters and Vehicles','within 12','one additional ability','ignore any or all modifiers to the Wound roll','until the end of the battle');
const selection=pageWith(core,'Select Unit','Select Shooting Type','that unit is selected to shoot');
const assault=pageWith(core,'Assault Shooting 10.05','Has one or more [Assault] weapons','You can only select [Assault] weapons');
const coldPage=pageWith(pages,'Cold Fervour','weapons equipped by Destroyer Cult models','after that unit has finished resolving its attacks','excluding Destroyer Cult, Monster and Titanic models');
const methodPage=pageWith(pages,'Methodical Murder','excluding Monsters and Vehicles','Sustained Hits 1');
const fieldPage=pageWith(pages,'Cosmic Distortion','within 6','improve the Armour Penetration characteristic of that attack by 1','increased to 9');
const shardPage=pageWith(pages,'Gaze of death 18" D3 2+ 12 -3 D6+3','Melee 6 2+ 14 -4 D6+2','sweep Melee 14 2+ 8 -2 2');
const entropyPage=pageWith(pages,'Entrophasic Aura Targeting','excluding Monsters','re-roll a Hit roll of 1','re-roll a Wound roll of 1');
for(const [table,det,name,clause] of [
 [review.detachmentAbilities,'Cursed Legion','Cold Fervour',/strength characteristic.*destroyer cult models.*end of the turn.*excluding destroyer cult, monster and titanic models/],
 [review.stratagems,'Cursed Legion','Methodical Murder',/excluding monsters and vehicles.*not been selected.*sustained hits 1/],
 [review.enhancements,'Cursed Legion','Mark of the Nekrosor',/model in the bearer.s unit.*add 1 to the hit roll/],
 [review.detachmentAbilities,'Pantheon of Woe','Cosmic Distortion',/within 6.*unravelling.*improve the armour penetration characteristic.*by 1/],
 [review.stratagems,'Pantheon of Woe','Entrophasic Aura Targeting',/excluding monsters.*re.roll a hit roll of 1.*unravelling.*re.roll a wound roll of 1/],
]){
  assert.match(plain(table.find(e=>e.detachment===det&&key(e.name)===key(name))?.description).replace(/\s+,/g,','),clause,name);
}
for(const [entries,name,clause] of [
 [review.detachmentAbilities,'Technosorcerous Augmentations',/cryptek models.*assault.*your shooting phase.*cryptek unit.*anti.infantry 3\+.*anti.mounted 4\+.*heavy.*ignores cover.*models in that unit/],
 [review.stratagems,'Synergistic Empowerment',/start of your shooting phase.*excluding monsters and vehicles.*within 12.*cryptek model.*end of the phase/],
 [review.stratagems,'Untapped Power',/not been selected to shoot this phase.*additional ability/],
 [review.stratagems,'Molecular Targeting',/your shooting phase or the fight phase.*ballistic skill or weapon skill.*hit roll.*cryptek keyword.*wound roll/],
 [review.stratagems,'Animus Curse',/cryptek model.*destroyed.*end of the battle.*targets the attacking unit.*re.roll the hit roll/],
]){
 const entry=entries.find(e=>e.detachment==='Cryptek Conclave'&&key(e.name)===key(name));
 assert.match(plain(entry?.description),clause,name);
}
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
 let conclaveDecisions=0;
 for(const card of review.records){
  const name=card.unit,id=name+'#1',keywords=new Set(card.keywords.map(k=>plain(k.keyword)));
  let army=roster.individualArmy({...catalog.newSelection('Necrons'),units:{Overlord:1,'Illuminor Szeras':1,Immortals:1,'Necron Warriors':1,[name]:1},
   detachments2026:['Cryptek Conclave'],battleSize2026:'Strike Force',warlordId:name==='The Silent King'?id:'Overlord#1'});
  if(card.isSupport)army=roster.setInstanceAttachment(army,id,'Immortals#1');
  assert.deepEqual(legality.rosterFindings(army).filter(f=>f.severity==='error'),[],name+' Conclave muster');
  const rows=sheets.generate11thReminders(army).filter(r=>r.title.startsWith(id+' · ')&&/ · (Ranged|Melee) weapon (abilities|profiles)$/.test(r.title));
  assert(rows.length,name+' equipped weapons');
  for(const row of rows){
   const ownShooting=row.window==='Shooting'&&row.turn==='own',active=keywords.has('cryptek');
   const temporary=!active&&!keywords.has('monster')&&!keywords.has('vehicle');
   assert.equal(row.summary.includes('choose one Technosorcerous Augmentation'),ownShooting&&(active||temporary),name+' available choice in '+row.window);
   assert.equal(row.summary.includes('If a model in this formation gained Cryptek'),ownShooting&&temporary,name+' temporary keyword in '+row.window);
   conclaveDecisions++;
  }
 }
 console.log(review.records.length+' current Conclave cards and '+conclaveDecisions+' equipped-weapon decisions compared with Necrons pp. '+conclave+', '+empowerment+' and Core pp. '+selection+', '+assault+'.');
 let fieldDecisions=0;
 for(const card of review.records){
  const name=card.unit,id=name+'#1',keywords=new Set(card.keywords.map(k=>plain(k.keyword)));
  for(const det of ['Cursed Legion','Pantheon of Woe']){
   let army=roster.individualArmy({...catalog.newSelection('Necrons'),units:{Overlord:1,'Hexmark Destroyer':1,'C’tan Shard of the Nightbringer':1,Immortals:1,'Necron Warriors':1,[name]:1},
    detachments2026:[det],battleSize2026:'Strike Force',warlordId:name==='The Silent King'?id:'Overlord#1'});
   if(card.isSupport)army=roster.setInstanceAttachment(army,id,'Immortals#1');
   assert.deepEqual(legality.rosterFindings(army).filter(f=>f.severity==='error'),[],name+' '+det+' muster');
   const rows=sheets.generate11thReminders(army).filter(r=>r.title.startsWith(id+' · ')&&/ · (Ranged|Melee) weapon (abilities|profiles)$/.test(r.title));
   assert(rows.length,name+' '+det+' equipped attacks');
   for(const row of rows){
    const destroyer=keywords.has('destroyer cult');
    const triggered=!destroyer&&!keywords.has('monster')&&!keywords.has('titanic');
    assert.equal(row.summary.includes('Cold Fervour gives this Destroyer Cult model'),det==='Cursed Legion'&&destroyer,name+' personal Strength');
    assert.equal(row.summary.includes('Cold Fervour gives this model'),det==='Cursed Legion'&&triggered,name+' conditional Strength');
    assert.equal(row.summary.includes('this weapon’s printed AP to'),det==='Pantheon of Woe',name+' target field');
    if(det==='Pantheon of Woe'&&name==='C’tan Shard of the Nightbringer'){
     const aps=row.window==='Fight'?[-5,-3]:[-4];
     for(const ap of aps)assert(row.summary.includes('printed AP to '+ap),name+' field-adjusted AP from publisher page '+shardPage);
    }
    if(row.window==='Movement'||row.turn==='opponent')assert(!/Methodical Murder \(1CP\)|Entrophasic Aura Targeting \(1CP\)/.test(row.summary),name+' reaction');
    fieldDecisions++;
   }
  }
 }
 console.log(fieldDecisions+' Cursed Legion and Pantheon of Woe weapon decisions compared with published pages '+[coldPage,methodPage,fieldPage,entropyPage].join(', ')+'.');
 console.log('Five Necron weapon enhancements checked against the published cost and source clause, ordinary/Overwatch weapon decisions, bearer versus formation scope, and removal. Export '+review.revision+', Enhancements SHA-256 '+review.hashes.Enhancements+'. Publisher Necron pack p. '+ankh+' and Core pp. '+[critical,devastating].join(', ')+'.');
}finally{await app.close();}
