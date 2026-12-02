import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

const [reviewPath,coverPath,pagesPath]=process.argv.slice(2);
const normalize=text=>text.toLowerCase().replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|quot|rsquo);/g,' ').replace(/\s+/g,' ').trim();
const review=JSON.parse(await readFile(reviewPath,'utf8'));
const cover=normalize(await readFile(coverPath,'utf8'));
const pages=(await readFile(pagesPath,'utf8')).split('\f').map(normalize);
const compact=s=>s.normalize('NFKD').replace(/[^a-z0-9]/g,'');
const pack=pages.find(p=>compact(p).includes('unnaturalaggression')&&compact(p).includes('spreadingmadness'));
if(!pack)console.log('PDF page identification',pages.map((p,i)=>[i+1,p.split(' ').slice(0,5).join(' '),['unnatural','aggression','spreading','methodical','butchery'].filter(w=>compact(p).includes(w))]));
assert(pack,'missing Cursed Legion Stratagem page');
console.log('Printed Cursed Legion activations on PDF page '+(pages.indexOf(pack)+1));
assert.equal(review.edition,11);
assert.match(cover,/version\s*1\.3/, 'expected the September 30 Necrons faction pack v1.3');
const detachment=review.detachments.find(d=>d.name==='Cursed Legion');
assert(detachment);
const published=review.stratagems.filter(s=>s.detachment_id===detachment.id);
const expectations={
 'methodical murder':[/sustained hits 1/i,/sustained hits 1/i],
 'image of death':[/subtract 1.{0,25}hit roll/i,/subtract 1.{0,25}hit rolls/i],
 'mortis protocols':[/reanimation protocols/i,/reanimation protocols/i],
 'driven to butchery':[/once per turn/i,/once per turn/i],
 'spreading madness':[/add 2.{0,20}charge roll/i,/add 2.{0,20}charge roll/i],
 'unnatural aggression':[/one or more of those enemy units/i,/one or more eligible enemies within 6″/i],
};
assert.deepEqual(published.map(s=>normalize(s.name)).sort(),Object.keys(expectations).sort());
const flatPage=compact(pack);
const start=flatPage.indexOf('unnaturalaggression');
const section=flatPage.slice(start);
assert(section.includes('chargephase')&&section.includes('within6')&&section.includes('resolv'), 'missing the 6-inch Charge rule in the publisher text; header offset '+start+' of '+flatPage.length);
const deniesBonus=/doesnot(?:receive|gain)(?:any|a|the)?chargebonus|doesnot(?:receive|gain)(?:the)?benefitoffightsfirst/.test(section);
assert(section.includes('resolvethatcharge')||section.includes('resolveacharge'), 'missing the final resolution in the published effect');
if(!deniesBonus)assert(!section.includes('chargebonus')&&!section.includes('fightsfirst'), 'unrecognized exception in the official effect');
console.log('Faction Pack v1.3 expressly denies a Charge bonus: '+deniesBonus);
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,upgrades,reminders]=await Promise.all(['catalog','roster-instances','upgrades-2026','reminders-11th'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 let army=roster.individualArmy({...['Overlord','Immortals','Skorpekh Destroyers','Triarch Praetorians','Doomsday Ark'].reduce((a,n)=>catalog.addSelectionUnit(a,n),catalog.newSelection('Necrons')),detachments2026:['Cursed Legion']});
 army=roster.setInstanceAttachment(upgrades.selectUpgrade2026(army,'Overlord#1','Destroyer Ankh'),'Overlord#1','Immortals#1');
 const rows=reminders.generate11thReminders(army);
 const other=reminders.generate11thReminders({...army,detachments2026:[],upgrades2026:{}});
 for(const s of published){
  const name=normalize(s.name),[sourceEffect,sheetEffect]=expectations[name];
  assert.match(normalize(s.description),sourceEffect,name+' source');
  assert(compact(pack).includes(compact(name)),name+' must be printed in the faction pack');
  const cards=rows.filter(r=>r.sourceRuleId===s.id);
  assert(cards.length,name+' missing from the sheet');
  for(const row of cards){
   assert(row.title.includes(s.cp_cost+'CP'),name+' CP');
   assert.match(row.summary,sheetEffect,name+' applied effect');
   assert(!row.units.includes('Overlord#1')&&!row.units.includes('Doomsday Ark#1'),name+' selected ineligible target');
  }
  assert(!other.some(r=>r.sourceRuleId===s.id),name+' leaked to an unselected detachment');
 }
 const reactive=rows.find(r=>r.id==='11e-necron-cursed-unnatural');
 assert.equal(reactive.turn,'opponent');
 assert.equal(reactive.timing,'end');
 assert.equal(/no Charge bonus|does not receive any Charge bonus/i.test(reactive.summary),deniesBonus,'publisher ruling takes precedence over the export');
 const fight=rows.find(r=>r.id==='11e-necron-cursed-reactive-charge-fight');
 assert.equal(!!fight,!deniesBonus);
 if(fight){assert.equal(fight.turn,'opponent');assert.deepEqual(fight.units,reactive.units);assert.match(fight.summary,/completed.*Charge move.*Fights First until turn end/);}
 assert.match(rows.find(r=>r.id==='11e-necron-cursed-cold-fervour-shooting').summary,/equipped by Overlord#1\./);
 console.log('Six Cursed Legion costs, effects and eligible formations matched the live '+review.revision+' export and the v1.3 faction pack.');
}finally{await app.close();}
