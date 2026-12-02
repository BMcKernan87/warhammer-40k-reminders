import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

const [reviewPath,packPath]=process.argv.slice(2);
const review=JSON.parse(await readFile(reviewPath,'utf8'));
const plain=value=>value.toLowerCase().replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const compact=value=>plain(value).normalize('NFKD').replace(/[^a-z0-9]/g,'');
const pages=(await readFile(packPath,'utf8')).split('\f').map(compact);
const publisher=clauses=>{
 const i=pages.findIndex(p=>clauses.every(c=>p.includes(c)));
 assert(i>=0,'Necron pack v1.3 needs review: '+clauses.join(', '));
 return i+1;
};
assert.equal(review.edition,11);
assert(pages[0].includes('version13'));
const armyPage=publisher(['reanimationprotocols','endofyourcommandphase','healsd3wounds']);
const orbPage=publisher(['attheendofanyphase','healsd6wounds','youcannotresurrectmorethanoneunitperturn']);
const rules=[
 ['Necron Warriors','Their Number is Legion',/each time.*reanimation protocols activate.*re.roll the dice/],
 ['Canoptek Reanimator','Nanoscarab Reanimation Beam (Aura)',/within 3.*reanimation protocols activate.*additional d3 wounds/],
 ['Canoptek Macrocytes','Nanoscarab Projector',/once per battle round.*within 3.*bearer.*1 additional wound/],
 ['Ghost Ark','Repair Barge',/once per turn.*enemy unit.*warriors.*within 3.*lost one or more wounds.*reanimation protocols activate/],
 ['Overlord with translocation shroud','Resurrection Orb',/once per battle.*end of any phase.*d6 wounds.*more than one unit per turn/],
];
for(const [unit,name,pattern] of rules){
 const field=review.records.find(c=>c.unit===unit)?.abilities.find(a=>compact(a.name??'')===compact(name));
 assert(field,unit+' / '+name);
 assert.match(plain(field.description),pattern,unit+' / '+name+' printed condition');
}
const strat=review.stratagems.find(s=>plain(s.name)==='protocol of the undying legions');
assert(strat);
assert.match(plain(strat.description),/one or more of its models destroyed.*d3 wounds.*d3\+1 wounds.*necrons character is leading/);
const more=[
 ['Mortis Protocols',/first time.*destroyer cult.*destroys an enemy unit.*excluding monsters and vehicles.*within 9.*reanimation protocols activate/],
 ['Mass Transmogrification',/monster unit.*destroys an enemy unit.*excluding monsters.*within 6.*unravelling.*reanimation protocols activate/],
 ['Endless Servitude',/end of your fight phase.*excluding monster and titanic units.*objective markers you control.*reanimation protocols activate/],
 ['Potentiality Syphon',/opponent.s command phase.*objective markers.*cryptek unit.*additional 1 wound/],
 ['Reanimation Crypts',/your command phase.*necrons warlord.*reserves.*reanimation protocols activate/],
];
for(const [name,pattern] of more){
 const published=review.stratagems.find(s=>plain(s.name)===plain(name));
 assert(published,name+' missing');
 assert.match(plain(published.description),pattern,name+' targeting or effect changed');
}
const server=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,sheets,legal]=await Promise.all(['catalog','roster-instances','reminders-11th','roster-findings'].map(n=>server.ssrLoadModule('/src/'+n+'.ts')));
 const warriors='Necron Warriors',bearer='Overlord with translocation shroud',macro='Canoptek Macrocytes',reanimator='Canoptek Reanimator';
 let a=roster.individualArmy({...catalog.newSelection('Necrons'),units:Object.fromEntries([warriors,bearer,macro,reanimator,'Ghost Ark','Immortals'].map(name=>[name,1])),detachments2026:['Awakened Dynasty'],warlordId:bearer+'#1'});
 a=roster.setInstanceAttachment(a,bearer+'#1',warriors+'#1');
 const equip=gear=>roster.setInstanceModelLoadouts(a,macro+'#1',Array.from({length:5},(_,i)=>({primary:i===3?gear:'Gauss scalpel',gear:[]})));
 const equipped=equip('Atomiser beam and nanoscarab projector');
 assert.deepEqual(legal.rosterFindings(equipped).filter(f=>f.severity==='error'),[]);
 const rows=sheets.generate11thReminders(equipped);
 const get=(title,window)=>rows.find(r=>r.title.includes(title)&&r.window===window);
 for(const [title,phase,amount] of [['Reanimation Protocols · D3 wounds','Command','heal 2D3 wounds'],['Resurrection Orb','Fight','heal D6+D3 wounds'],['Repair Barge','Shooting','heal 2D3 wounds'],['Protocol of the Undying Legions','Shooting','heals D3+1 wounds (2D3+1 in beam range)']]){
  const row=get(title,phase);
  assert(row?.summary.includes(amount),title+' did not apply '+amount);
  for(const cue of ['Canoptek Macrocytes#1 model 4','once-per-battle-round use','Necron Warriors#1 re-roll','Overlapping beams apply once'])assert(row.summary.includes(cue),title+' missing '+cue);
 }
 assert.match(get('Protocol of the Undying Legions','Shooting').summary,/Immortals#1(?:, [^.]+)? (?:each heal|heals) D3 wounds \(2D3 in beam range\)/);
 assert(!sheets.generate11thReminders(equip('Accelerator mandible')).some(r=>r.title.includes('Resurrection Orb')&&r.summary.includes('projector bearer')));
 const detachments=['Cursed Legion','Pantheon of Woe','Starshatter Arsenal','Cryptek Conclave','Hypercrypt Legion'];
 const rosterWithSources={...equipped,instances:[...roster.expandRoster(equipped),{id:'Skorpekh Destroyers#1',unit:'Skorpekh Destroyers',models:3},{id:'C’tan Shard of the Nightbringer#1',unit:'C’tan Shard of the Nightbringer',models:1}]};
 for(const [i,[title]] of more.entries()){
  const selected={...rosterWithSources,detachments2026:[detachments[i]]};
  const row=sheets.generate11thReminders(selected).find(r=>r.title.includes(title));
  assert(row?.summary.includes('Necron Warriors#1 re-roll'),title+' missing Warriors');
  if(title==='Reanimation Crypts'){
   assert(row.summary.includes('in range of its own beam')&&!row.summary.includes('If the target is within 3″'),title+' off-board scope');
  }else assert(row.summary.includes('Canoptek Macrocytes#1 model 4'),title+' actual projector');
  assert(!rows.some(r=>r.title.includes(title)),title+' available in wrong detachment');
 }
 console.log('Five additional printed detachment activations applied to their own sheets, including reserve-only self effects.');
 console.log('Publisher v1.3 Reanimation p.'+armyPage+' and Orb p.'+orbPage+'; five printed cards and Undying Legions reproduced on four activation paths, with the selected projector included and the replacement excluded. Export '+review.revision+'; Datasheets_abilities SHA-256 '+review.hashes.Datasheets_abilities+'.');
}finally{await server.close();}
