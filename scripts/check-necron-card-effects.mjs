import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';
import {checkNecronDatasheetEffects} from './check-necron-datasheet-effects.mjs';

const review=JSON.parse(await readFile(process.argv[2],'utf8'));
assert.equal(review.edition,11);
assert.equal(review.source,'https://wahapedia.ru/wh40k11ed/');
assert.match(review.hashes?.Datasheets_abilities??'',/^[a-f0-9]{64}$/);
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,sheets,attachments,muster,retinues,upgrades,edition]=await Promise.all(
  ['catalog','roster-instances','reminders-11th','leader-eligibility','necron-muster-legality','necron-retinues','upgrades-2026','edition-2026'].map(name=>app.ssrLoadModule('/src/'+name+'.ts')));
 const make=(...names)=>roster.individualArmy(names.reduce((army,name)=>catalog.addSelectionUnit(army,name),catalog.newSelection('Necrons')));
 const id=(army,name)=>roster.expandRoster(army).find(s=>s.unit===name).id;
 const rows=army=>sheets.generate11thReminders(army);
 const phases=['Command','Movement','Shooting','Charge','Fight'];
 function one(list,phase,predicate,patterns=[],turn,timing){
  const matches=list.filter(row=>row.window===phase&&predicate(row));
  assert.equal(matches.length,1,'expected a single '+phase+' row, found '+matches.length);
  const row=matches[0];
  for(const p of patterns)assert.match(row.summary,p);
  if(turn)assert.equal(row.turn,turn);
  if(timing)assert.equal(row.timing,timing);
  return row;
 }
 const recordById=new Map(review.records.map(card=>[card.id,card]));
 assert.deepEqual([...review.records.map(c=>c.unit)].sort(),[...catalog.CATALOG.Necrons.units].sort());
 const fields=new Map();
 let pairs=0;
 for(const card of review.records){
  const unit=card.unit,army=make(unit),source=id(army,unit),sheet=rows(army);
  const extra=(key,phase)=>r=>r.id==='11e-necron-extra-'+key+'-'+source+'-'+phase;
  const printed=new Set(card.abilities.filter(a=>a.type==='Core').map(a=>a.name||a.reference.name));
  const familyRows={'Deadly Demise':'demise','Feel No Pain':'fnp','Deep Strike':'deep-strike','Stealth':'stealth','Lone Operative':'lone',
   'Hover':'hover','Fights First':'fights-first','Infiltrators':'infiltrators','Super-heavy Walker':'super-heavy'};
  for(const [name,key] of Object.entries(familyRows)){
   assert.equal(sheet.some(r=>r.id.startsWith('11e-necron-extra-'+key+'-'+source+'-')),printed.has(name),unit+' / '+name+' standalone eligibility');
  }
  assert.equal(sheet.some(r=>r.id==='11e-scout-'+source),printed.has('Scouts'),unit+' standalone Scouts');
  for(const ability of card.abilities){
   const name=ability.name||ability.reference?.name,type=ability.type;
   // Bespoke datasheet/wargear triggers have separate formation and equipment fixtures.
   if(type==='Datasheet'||type==='Wargear')continue;
   try{
    switch(name){
     case 'Reanimation Protocols':{
      const r=one(sheet,'Command',r=>r.id==='11e-necron-reanimation',[/end of your Command/i,/D3 wounds/i,/once for each unit/i,/embarked units and units in reserves skip/i],'own','end');
      assert(r.units.includes(source));
      break;
     }
     case 'Deadly Demise':case 'Feel No Pain':{
      const demise=name==='Deadly Demise',key=demise?'demise':'fnp';
      for(const phase of phases){
       const r=one(sheet,phase,extra(key,phase),demise?[/is destroyed/i,/on 6/i,/within 6″/i,/mortal wounds/i]:[/each wound/i,/roll D6/i,/is not lost/i],'either');
       assert.deepEqual(r.units,[source]);
       if(ability.parameter){
        const [value,scope]=String(ability.parameter).split(/\s+(?=\()/);
        assert(r.title.includes(value),unit+' / printed '+ability.parameter);
        if(scope){
         assert.equal(scope,'(Szarekh model only)');
         assert.match(r.summary,/Szarekh \(not a Menhir\)/);
        }
       }
      }
      break;
     }
     case 'Deep Strike':
      one(sheet,'Pre-battle',extra('deep-strike','Pre-battle'),[/reserves/i]);
      one(sheet,'Movement',extra('deep-strike','Movement'),[/Move Units step/i,/more than 8″ horizontally/i,/enemy deployment zone/i],'own');
      one(sheet,'Movement',extra('deep-strike-rapid','Movement'),[/round two or later/i,/more than 8″/i],'opponent','end');
      break;
     case 'Scouts':{
      const r=one(sheet,'Pre-battle',r=>r.id==='11e-scout-'+source,[/Strategic Reserves/i,/wholly within your deployment zone/i,/more than 8″/i]);
      assert.deepEqual(r.units,[source]);
      if(ability.parameter)assert(r.title.includes(String(ability.parameter).replace(/["″]/g,'')));
      break;
     }
     case 'Infiltrators':
      one(sheet,'Pre-battle',extra('infiltrators','Pre-battle'),[/all models/i,/more than 8″ horizontally/i,/enemy deployment zone and every enemy unit/i]);
      break;
     case 'Stealth':
      for(const p of ['Movement','Shooting'])one(sheet,p,extra('stealth',p),[/every surviving model/i,/ranged attacks/i,/Benefit of Cover/i,/unless ignored/i],'either');
      break;
     case 'Lone Operative':
      for(const p of phases)one(sheet,p,extra('lone',p),[/unattached/i,/12″ visibility/i,/enemy model/i,/indirect fire/i],'either');
      break;
     case 'Fights First':
      one(sheet,'Fight',extra('fights-first','Fight'),[/every surviving model/i,/eligible/i,/player whose turn/i,/resume/i],'either');
      break;
     case 'Hover':
      one(sheet,'Movement',extra('hover','Movement'),[/before rolling an Advance/i,/full maximum/i,/2″/i],'own');
      one(sheet,'Charge',extra('hover','Charge'),[/before rolling a charge/i,/full maximum charge distance/i,/2″/i],'own');
      assert(!sheet.some(r=>r.window==='Fight'&&r.title.endsWith(' · Hover')));
      break;
     case 'Super-heavy Walker':
      one(sheet,'Movement',extra('super-heavy','Movement'),[/Normal, Advance and Fall Back/i,/non-Titanic/i,/4″/i,/Mobile/i,/dense terrain/i,/battle-shocked on 1/i],'own');
      break;
     case 'Leader':case 'Support':{
      const targets=review.attachments.filter(pair=>pair.leader_id===card.id&&recordById.has(pair.attached_id));
      assert(targets.length>0);
      assert.equal(attachments.rosterAttachmentRole('Necrons',unit,army),name.toLowerCase());
      for(const target of targets){
       const body=recordById.get(target.attached_id).unit;
       const a=make(unit,body),actor=id(a,unit),root=id(a,body);
       const joined=roster.setInstanceAttachment(a,actor,root);
       assert(roster.validateRosterInstances(joined));
       assert.equal(roster.expandRoster(joined).find(s=>s.id===actor)?.attachedTo,root);
       const healing=one(rows(joined),'Command',r=>r.id==='11e-necron-reanimation',[/as a single unit/i,/restore its lost Bodyguards/i],'own','end');
       assert.deepEqual(healing.units,[root]);
       pairs++;
      }
      break;
     }
     case 'ENSLAVED STAR GOD':
      assert.throws(()=>muster.selectWarlord(army,source));
      assert(!muster.legalWarlordCandidates(army).some(s=>s.id===source));
      break;
     case 'SUPREME COMMANDER':{
      const a=make(unit,'Overlord');
      assert.deepEqual(muster.legalWarlordCandidates(a).map(s=>s.id),[id(a,unit)]);
      assert.equal(muster.resolvedWarlord(a)?.id,id(a,unit));
      assert.throws(()=>muster.selectWarlord(a,id(a,'Overlord')));
      break;
     }
     case 'C’TAN SHARD':
      for(const detachment of edition.DETACHMENTS_2026.Necrons.map(d=>d.name)){
       const a={...army,detachments2026:[detachment]};
       assert.equal(upgrades.availableUpgrades2026(a,roster.expandRoster(a)[0]).length,0);
      }
      break;
     case 'VANGUARD PROTOCOLS':{
      const a=make(unit,'Canoptek Macrocytes','Canoptek Tomb Crawlers');
      const geomancer=id(a,unit),body=id(a,'Canoptek Macrocytes'),retinue=id(a,'Canoptek Tomb Crawlers');
      const joined=roster.setInstanceAttachment(a,geomancer,body);
      const r=one(rows(joined),'Pre-battle',r=>r.id==='11e-scout-'+body,[/Vanguard Protocols/i,/Scouts 8″/i,/Strategic Reserves/i]);
      assert.deepEqual(r.units,[body]);
      const blocked=rows(retinues.setRetinue(joined,retinue,body));
      assert(!blocked.some(r=>r.id==='11e-scout-'+body));
      one(blocked,'Pre-battle',r=>r.id==='11e-vanguard-'+geomancer,[/Scouts 8″/i,/lacks Scouts/i,/cannot use either/i]);
      break;
     }
     case 'CANOPTEK RETINUE':case 'CRYPTEK RETINUE':{
      const a=make(unit,'Necron Warriors','Technomancer'),retinue=id(a,unit),body=id(a,'Necron Warriors');
      assert.throws(()=>retinues.setRetinue(a,retinue,body));
      const joined=retinues.setRetinue(roster.setInstanceAttachment(a,id(a,'Technomancer'),body),retinue,body);
      assert(roster.validateRosterInstances(joined));
      const r=one(rows(joined),'Pre-battle',r=>r.id==='11e-necron-retinue-'+retinue,[/join this Bodyguard/i,/Starting Strength becomes/i]);
      assert.deepEqual(r.units,[retinue,body]);
      break;
     }
     case 'DEPLOYMENT':{
      const three=rows(roster.setInstanceModelCount(army,source,3));
      one(three,'Pre-battle',extra('starsteles','Pre-battle'),[/wholly within 12″/i,/separate unit/i,/Starting Strength 1/i]);
      assert.deepEqual(one(three,'Command',r=>r.id==='11e-necron-reanimation',[/Roll its D3 separately/i]).units,
       [1,2,3].map(i=>source+' · Starstele '+i));
      break;
     }
     case 'TRIARCHAL MENHIRS':
      for(const p of phases)one(sheet,p,extra('menhirs',p),[/Szarekh is destroyed/i,/remaining Triarchal Menhirs are also destroyed/i]);
      break;
     case 'One Shot':{
      const equipped=rows(roster.setInstanceEquipment(army,source,'Tachyon arrow and Overlord’s blade'));
      for(const p of ['Movement','Shooting'])one(equipped,p,r=>r.title.endsWith(' · Tachyon Arrow'),[/once per battle/i,/this bearer/i]);
      const replaced=rows(roster.setInstanceEquipment(army,source,'Voidscythe'));
      assert(!replaced.some(r=>r.title.endsWith(' · Tachyon Arrow')));
      break;
     }
     case 'Phaeron of the Stars (Aura)':case 'Phaeron of the Blades (Aura)':case 'Relentless March (Aura)':{
      const a=make(unit,'Immortals','C’tan Shard of the Nightbringer'),mixed=rows(a),body=id(a,'Immortals'),monster=id(a,'C’tan Shard of the Nightbringer');
      if(name.startsWith('Relentless')){
       const r=one(mixed,'Movement',extra('march','Movement'),[/selected this battle round/i,/within 6″/i,/\+2″ Move/i]);
       assert(r.units.includes(body)&&r.units.includes(monster));
      }else{
       const blades=name.includes('Blades'),key=blades?'blades':'stars';
       for(const p of blades?['Charge','Fight']:['Movement','Shooting','Fight']){
        const r=one(mixed,p,extra(key,p),blades?(p==='Fight'?[/melee Strength/i]:[/re-roll charge rolls/i]):[/re-roll Wound rolls of 1/i,/Snap shooting/i]);
        assert(r.units.includes(body)&&!r.units.includes(monster));
       }
      }
      break;
     }
     default:throw Error('Unreviewed published '+type+' '+name);
    }
    fields.set(type,(fields.get(type)??0)+1);
   }catch(error){throw Error(unit+' / '+type+' / '+name+' — '+error.message);}
  }
 }
 const empty=rows(catalog.newSelection('Necrons')),other=rows(catalog.addSelectionUnit(catalog.newSelection('Orks'),'Boyz'));
 assert(![...empty,...other].some(r=>r.id==='11e-necron-reanimation'));
 console.log(review.records.length+' published cards, '+[...fields.values()].reduce((a,b)=>a+b,0)+' core, faction and special ability fields exercised at '+review.revision+', including '+pairs+' same-faction attachment pairs.');
 console.log(Object.fromEntries(fields));
 checkNecronDatasheetEffects(review,{catalog,roster,sheets,retinues});
 const optionsOf=unit=>review.records.find(c=>c.unit===unit).options.map(o=>o.description.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim());
 const macroOptions=optionsOf('Canoptek Macrocytes'),crawlerOptions=optionsOf('Canoptek Tomb Crawlers');
 assert.equal(macroOptions.length,3);
 assert(macroOptions.some(t=>/All models.*gauss scalpel.*replaced.*tesla caster/i.test(t)));
 assert(macroOptions.some(t=>/1 model.*gauss scalpel or tesla caster.*replaced.*atomiser beam.*nanoscarab projector/i.test(t)));
 assert(macroOptions.some(t=>/1 model.*gauss scalpel or tesla caster.*replaced.*accelerator mandible/i.test(t)));
 assert.equal(crawlerOptions.length,1);
 assert.match(crawlerOptions[0],/1 model.*twin gauss reaper.*replaced.*transdimensional isolator/i);
 // These card clauses permit two uniform ordinary guns and one of each
 // different replacement. The Tomb Crawler pair can replace one gun.
 let allocations=0;
 for(const [unit,size,ordinary,replacements] of [
  ['Canoptek Macrocytes',5,'Gauss scalpel',['Atomiser beam and nanoscarab projector','Accelerator mandible']],
  ['Canoptek Macrocytes',5,'Tesla caster',['Atomiser beam and nanoscarab projector','Accelerator mandible']],
  ['Canoptek Tomb Crawlers',2,'Twin gauss reaper',['Transdimensional isolator']]
 ]){
  let a=make(unit);
  if(unit==='Canoptek Macrocytes')a=roster.setInstanceEquipment(a,id(a,unit),ordinary);
  const choices=[ordinary,...replacements];
  for(let code=0;code<choices.length**size;code++){
   const modelRows=Array.from({length:size},(_,i)=>({primary:choices[Math.floor(code/choices.length**i)%choices.length],gear:[]}));
   const select=()=>roster.setInstanceModelLoadouts(a,id(a,unit),modelRows);
   if(replacements.some(choice=>modelRows.filter(row=>row.primary===choice).length>1)){assert.throws(select);continue;}
   const built=select();
   assert(roster.validateRosterInstances(built));
   assert.deepEqual(roster.expandRoster(built)[0].modelLoadouts,modelRows);
   const sheet=rows(built);
   const attack=sheet.find(r=>r.window==='Shooting'&&r.title.startsWith(id(a,unit)+' · Ranged weapon'));
   assert(attack&&attack.summary.includes(ordinary));
   allocations++;
  }
 }
 assert.equal(allocations,65);
 console.log(allocations+' legal physical weapon assignments and 425 forbidden duplicate replacements checked against the two published option tables.');

 const plain=value=>(value??'').replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|quot);/g,' ').replace(/\s+/g,' ').trim();
 function clause(unit,name,pattern){
  const field=review.records.find(c=>c.unit===unit).abilities.find(a=>(a.name||a.reference?.name||'').toLowerCase().startsWith(name.toLowerCase()));
  assert.match(plain(field?.description||field?.reference?.description),pattern,unit+' / '+name);
 }
 const spyders='Canoptek Spyders',blades='Tomb Blades';
 clause(spyders,'Gloom Prism',/6.*bearer.*feel no pain 5\+.*mortal wounds.*psychic/i);
 clause(spyders,'Fabricator Claw Array',/vehicle.*6.*bearer.*feel no pain 6\+/i);
 clause(blades,'Nebuloscope',/ranged weapons.*bearer.*ignores cover/i);
 clause(blades,'Shadowloom',/bearer.*stealth/i);
 clause(blades,'Shieldvanes',/bearer.*3\+.*save.*move.*8/i);
 clause('Orikan the Diviner','Master Chronomancer',/leading a unit.*models in that unit.*4\+ invulnerable save/i);

 const spies=make(spyders,'Immortals','Doomsday Ark'),spyId=id(spies,spyders);
 const pair=roster.setInstanceModelCount(spies,spyId,2);
 const gear=['Pair of particle beamers','Fabricator claw array','Gloom prism'];
 const subset=mask=>gear.filter((_,i)=>(mask&(1<<i))!==0);
 for(let left=0;left<8;left++)for(let right=0;right<8;right++){
  const declared=[{gear:subset(left)},{gear:subset(right)}];
  const built=roster.setInstanceModelLoadouts(pair,spyId,declared);
  assert(roster.validateRosterInstances(built));
  const sheet=rows(built);
  for(const [item,title] of [[gear[1],'Fabricator Claw Array'],[gear[2],'Gloom Prism']]){
   const bearers=declared.flatMap((m,i)=>m.gear.includes(item)?[i+1]:[]);
   const effects=sheet.filter(r=>r.title===spyId+' · '+title);
   assert.deepEqual(effects.map(r=>r.window).sort(),bearers.length?[...phases].sort():[]);
   for(const r of effects){
    assert(r.units.includes(spyId)&&r.units.includes(id(spies,'Doomsday Ark')));
    assert.equal(r.units.includes(id(spies,'Immortals')),item===gear[2]);
    const who=bearers.length===1?'model '+bearers[0]+' carries':'models 1, 2 carry';
    assert(r.summary.includes(spyId+' '+who+' '+item));
    assert.match(r.summary,/one applicable Feel No Pain roll per wound/i);
   }
  }
 }
 const bladeArmy=make(blades),bladeId=id(bladeArmy,blades);
 for(const primary of ['Twin gauss blaster','Twin tesla carbine','Particle beamer']){
  for(const shield of [false,true])for(const sight of ['', 'Nebuloscope','Shadowloom']){
   const equipped=[...(shield?['Shieldvanes']:[]),...(sight?[sight]:[])];
   const declared=[{primary:'Twin gauss blaster',gear:[]},{primary,gear:equipped},{primary:'Twin tesla carbine',gear:[]}];
   const built=roster.setInstanceModelLoadouts(bladeArmy,bladeId,declared);
   assert(roster.validateRosterInstances(built));
   const sheet=rows(built);
   for(const name of ['Shieldvanes','Nebuloscope','Shadowloom']){
    const effects=sheet.filter(r=>r.title===bladeId+' · '+name);
    assert.equal(effects.length>0,equipped.includes(name));
    for(const r of effects){
     assert(r.summary.includes(bladeId+' model 2 carries '+name));
     if(name==='Nebuloscope')assert(r.summary.includes('Weapons on those bearers: '+primary+'.'));
    }
   }
  }
 }
 console.log('Compared six printed defensive clauses and verified physical bearers, recipients and exclusions for 64 Spyder pairs and 18 Tomb Blade equipment combinations at '+review.revision+'.');
}finally{await app.close();}
