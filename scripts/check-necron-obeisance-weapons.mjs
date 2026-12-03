import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

const [reviewPath,packPath,corePath]=process.argv.slice(2);
const review=JSON.parse(await readFile(reviewPath,'utf8'));
const normal=text=>text.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
const printed=[
  [review.detachmentAbilities,'Worthy Foes',/your command phase.*select one enemy unit.*start of your next command phase.*noble, lychguard or triarch unit.*targets that unit.*add 1 to the wound roll/],
  [review.enhancements,'Eternal Conqueror',/overlord model only.*model in the bearer.s unit.*within range of an objective marker.*re.roll the hit roll/],
  [review.enhancements,'Unflinching Will',/overlord model only.*bearer.s melee weapons.*precision.*anti.infantry 5\+/],
  [review.stratagems,'Enslaved Artifice',/your shooting phase or the fight phase.*excluding titanic units.*not been selected to shoot or fight.*end of the phase.*unmodified hit roll of 5\+ scores a critical hit/],
  [review.stratagems,'Suffer No Rival',/fight phase.*lychguard or triarch unit.*not been selected to fight.*end of the phase.*melee weapons.*models in your unit.*precision/],
];
assert.equal(review.edition,11);
for(const [table,name,clause] of printed){
  const entry=table.find(r=>r.detachment==='Obeisance Phalanx'&&normal(r.name)===normal(name));
  assert.match(normal(entry?.description??''),clause,name);
}
// Some Poppler releases join adjacent words in these PDFs. Check the complete
// clauses on the same published page independently of its typographic spacing.
async function checkPage(path,clauses,label){
  const compact=value=>value.toLowerCase().replace(/[^a-z0-9]/g,'');
  const pages=(await readFile(path,'utf8')).split('\f').map(compact);
  assert(pages.some(page=>clauses.every(clause=>page.includes(compact(clause)))),label);
}
await checkPage(packPath,['Worthy Foes Detachment Rule','In your Command phase, select one enemy unit','Noble, Lychguard or Triarch unit from your army','add 1 to the Wound roll'],'Publisher Necrons p.29');
await checkPage(corePath,['Snap Shooting 15.09','Each attack only hits on an unmodified hit roll of 6','You cannot re-roll hit rolls'],'Publisher Core p.57');

const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
  const [catalog,roster,sheet,legality]=await Promise.all(['catalog','roster-instances','reminders-11th','roster-findings'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
  let decisions=0;
  for(const card of review.records){
    const name=card.unit,id=name+'#1',keywords=new Set(card.keywords.map(k=>normal(k.keyword)));
    const guard=keywords.has('lychguard')||keywords.has('triarch'),worthy=guard||keywords.has('noble');
    let army=roster.individualArmy({...catalog.newSelection('Necrons'),units:{Overlord:1,Immortals:1,'Necron Warriors':1,[name]:1},
      detachments2026:['Obeisance Phalanx'],battleSize2026:'Strike Force',warlordId:name==='The Silent King'?id:'Overlord#1'});
    if(card.isSupport)army=roster.setInstanceAttachment(army,id,'Immortals#1');
    assert.deepEqual(legality.rosterFindings(army).filter(f=>f.severity==='error'),[],name+' muster');
    const rows=sheet.generate11thReminders(army);
    const mark=rows.find(r=>r.title==='Worthy Foes'&&r.window==='Command');
    assert.equal(mark?.turn,'own',name+' command selection');
    assert.equal(mark.units.includes(card.isSupport?'Immortals#1':id),worthy,name+' formation keyword');
    const weapons=rows.filter(r=>r.title.startsWith(id+' · ')&&/ · (Ranged|Melee) weapon (abilities|profiles)$/.test(r.title));
    assert(weapons.length,name+' equipped weapon');
    for(const weapon of weapons){
      const snap=weapon.window==='Movement',melee=weapon.window==='Fight';
      assert.equal(weapon.summary.includes('Worthy Foes adds 1'),worthy,name+' mark in '+weapon.window);
      if(melee||snap){
        assert.equal(weapon.summary.includes('Enslaved Artifice (1CP)'),!snap&&!keywords.has('titanic'),name+' paid critical hits in '+weapon.window);
        assert.equal(weapon.summary.includes('Suffer No Rival (1CP)'),melee&&guard,name+' precision in '+weapon.window);
      }
      decisions++;
    }
  }
  console.log(review.records.length+' current Necron cards and '+decisions+' equipped-weapon decisions compared with Obeisance Phalanx. Edition 11, export '+review.revision+'.');
}finally{await app.close();}
