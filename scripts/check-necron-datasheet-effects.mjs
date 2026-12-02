import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

// Each signature describes a decision or effect, its phase and the numbers or
// conditions that distinguish it. The publisher provides the set of card fields.
const signatures={
 'Malevolent Arcing':['Shooting','target','3″','5+','D3'],
 'Sentinel Construct':['Movement','Overwatch','5+'],
 'Harassment Swarm':['Fight','non-Monster','non-Vehicle','3″','Hit'],
 'Nanoscarab Reanimation Beam':['Command','3″','extra D3','Multiple copies'],
 'Self-destruction':['Fight','engaged','Vehicle','D3 mortal','6+'],
 'Chittering swarm':['Command','Engagement Range','minimum 1','6″','Cryptek'],
 'Canoptek Swarm':['Command','Scarab','6″','one destroyed model','each surviving Spyder'],
 'Weapon Sentinels':['Shooting','12″','Ballistic Skill','Wound modifiers'],
 'Wraith Form':['Movement','Normal move','per model','4+','mortal wound'],
 'Carrier Wave':['Command','6″','+1 OC','end of each phase'],
 'Advanced Quantum Shielding':['Shooting','Strength','Toughness','subtract 1','Wound roll'],
 'Timesplinter Mantle':['Fight','melee attacks','−1','Hit'],
 'Chronometron':['Shooting','unengaged','5″','Normal move','charge'],
 'Reanimation Nodes':['Command','Infantry','6″','Feel No Pain 6+'],
 'Ancient Cover':['Movement','friendly or enemy','prevents from being fully visible','every model in the attacking unit','cover'],
 'Fortification':['Shooting','engaged only','Fortifications','Pistol'],
 'Bound Creation':['Fight','Cryptek','Feel No Pain 4+'],
 'Systematic Vigour':['Fight','not fought','2+','after the enemy'],
 'Grand Illusion':['Pre-battle','both armies deploy','up to three','Strategic Reserves'],
 'Necrodermis':['Fight','Damage','by 1'],
 'Drain Life':['Fight','each enemy','6″','4+','D3 mortal'],
 'Matter Absorption':['Shooting','Vehicle','12″','2+','D3 mortal','lost wounds'],
 'Hyperspace Hunters':['Movement','Once per turn','visible','18″','normal reactive'],
 'Atavistic Instigation':['Shooting','heavy death ray','5+','next Shooting phase'],
 'Overwhelming Obliteration':['Movement','stationary','doomsday cannon','Devastating Wounds','turn end'],
 'Flesh Hunger':['Fight','below-half-strength','melee','Critical Hit'],
 'Tectonic Reverberations':['Movement','visible','18″','Charge','next Movement phase'],
 'Obelisk Node Control':['Movement','reserves','12″','controlled objective'],
 'Repair Barge':['Movement','within 3″','lost wounds','once per turn','across all Arks'],
 'Inescapable Death':['Movement','snap shots','unmodified 2+','cannot be re-rolled'],
 'Multi-threat Eliminator':['Shooting','Once per turn','3″','attacker only','normal reactive'],
 'Illuminor':['Command','3″','another friendly Necron','12″ visibility','indirect fire'],
 'Mechanical Augmentation':['Fight','Battleline','3″','outgoing','incoming'],
 'Atomic Energy Manipulator':['Fight','destroyed','3″','rest of the battle','12″'],
 'Implacable Eradication':['Fight','Wound rolls of 1','in range of an objective'],
 'Grand Strategist':['Command','1 CP','battlefield'],
 'Lord of the Storm':['Command','Once per battle','12″','D3+3'],
 'Hard-wired for Destruction':['Shooting','closest eligible','opponent-controlled objective','re-roll'],
 'Optimised for Slaughter':['Shooting','Gauss destructor','Wound rolls of 1','Monsters and Vehicles'],
 'Destroyer Cult':['Shooting','unmodified','ranged Hit','5+','critical'],
 'Driven by Hatred':['Fight','below half-strength','Hit and Wound'],
 'Guardian Protocols':['Fight','Noble','Toughness','Wound roll'],
 'Eternity Gate':['Movement','second battle round','Strategic Reserves','6″','Charge move'],
 'Their Number is Legion':['Command','Reanimation Protocols','re-roll','wounds'],
 'Protective Disciples':['Charge','3″','another friendly Destroyer Cult','12″ visibility','indirect fire'],
 'Infectious Murder-madness':['Fight','closest eligible','Sustained Hits 1','Destroyer Cult models'],
 'Prophet of Destruction':['Fight','another friendly Destroyer Cult','9″','Wound rolls of 1'],
 'Invasion Beams':['Fight','empty','unengaged','wholly within 6″','embark'],
 'Quantum Invader':['Movement','first, second or third','ingress','mission rules'],
 'Gravitic Pulse':['Movement','visible','18″','halve','4+','D3 mortal'],
 'Tunnelling Horrors':['End of opponent turn','unengaged','Strategic Reserves','next Movement phase'],
 'Master Chronomancer':['Fight','attached unit','4+ invulnerable'],
 'The Stars Are Right':['Fight','Once per battle','Triple','Strength','Staff of Tomorrow','critical'],
 'My Will Be Done':['Command','Once per round','targeted by a Stratagem','1 CP'],
 'Implacable Resilience':['Fight','allocated','Damage by 1','Overlord model'],
 'Translocation Shroud':['Movement','6″','instead of rolling','horizontally through models and terrain'],
 'Harbinger of Destruction':['Shooting','unmodified ranged Hit','5+','Critical Hit'],
 'Living Lightning':['Shooting','visible','18″','four dice','4+'],
 'Nightmare Shroud':['Command','opponent','below Starting Strength','6″','−1'],
 'Harbinger of Despair':['Charge','Once per turn','18″','Battle-shock','−1'],
 'Adaptive Strategy':['Charge','Fell Back','shoot','declare a charge'],
 'Engrammatic Logic':['Fight','Once per battle','start','Battle-shock','12″'],
 'Terrifying Monstrosity':['Fight','engaged','one Battle-shock test'],
 'Whirling Onslaught':['Fight','Hit rolls of 1','charged','re-roll'],
 'United In Destruction':['Fight','Melee weapons','attached unit','Lethal Hits'],
 'Crimson Harvest':['Charge','Lord himself','Engagement Range','D3+3'],
 'Rites of Reanimation':['Fight','attached unit','Feel No Pain 5+'],
 'Technomancer':['Movement','one surviving friendly Necron model','6″','D3 lost wounds','once per turn across'],
 'Powers of the C’tan':['Shooting','up to two','one with 1–8','chosen powers','until this phase ends'],
 'Triarch Abilities':['Start of battle round','before either turn','choose one','until next round'],
 'The Silent King':['Shooting','6″','Leadership by 1','Battle-shock rolls'],
 'Evasion Engrams':['Shooting','Normal move','6″','declaring a charge'],
 'Transdimensional Displacement':['Movement','Advance','no maximum distance','8 inches horizontally'],
 'Ancient Collector':['Command','originally attached','objective','Level of Control','end of a phase'],
 'Surrogate Hosts':['Command','eligible friendly host','Ignore its destruction triggers','full wounds'],
 'Relentless Combatants':['Charge','Fell Back','re-roll','Charge roll'],
 'Targeting Relay':['Shooting','one enemy unit it hit','Benefit of Cover','end of this phase'],
 'Accelerator Mandible':['Fight','friendly Canoptek unit','3″','Weapon Skill by 1'],
 'Nanoscarab Projector':['Command','Once per round','3″','add one wound'],
 'Fabricator Claw Array':['Fight','Vehicle','6″','Feel No Pain 6+'],
 'Gloom Prism':['Command','6″','mortal wounds','Psychic','Feel No Pain 5+'],
 'Resurrection Orb':['Command','end of any phase','Reanimation Protocols','D6 wounds','one unit each turn'],
 'Nanoscarab Amulet':['Fight','bearer','Feel No Pain 5+'],
 'Dispersion Shield':['Fight','Shield bearers','4+ invulnerable save'],
 'Nullstone Field Generator':['Command','6″','mortal wounds','Psychic','Feel No Pain 5+'],
 'Plasmacyte':['Fight','per equipped Plasmacyte','melee weapons','Devastating Wounds','phase ends'],
 'Nebuloscope':['Shooting','bearer','Ignores Cover'],
 'Shadowloom':['Shooting','shadowloom bearers','Stealth','every model'],
 'Shieldvanes':['Movement','shieldvane bearers','Move 8″','12″'],
};

const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/[‘’ʼ]/g,"'").replace(/[−–‐‑]/g,'-').replace(/[″"]/g,'in').replace(/\s+/g,' ').trim();
const ruleName=s=>normalize(s.replace(/\s*\(Aura\)\s*$/i,''));
const definitions=new Map(Object.entries(signatures).map(([key,value])=>[ruleName(key),value]));

export function checkNecronDatasheetEffects(review,{catalog,roster,sheets,retinues}){
 const make=(...names)=>roster.individualArmy(names.reduce((a,n)=>catalog.addSelectionUnit(a,n),catalog.newSelection('Necrons')));
 const who=(a,n)=>roster.expandRoster(a).find(m=>m.unit===n).id;
 const attach=(a,n,b)=>roster.setInstanceAttachment(a,who(a,n),who(a,b));
 const gear=(a,n,g)=>roster.setInstanceWargear(a,who(a,n),g,1);
 const cache=new Map(),errors=[],reviewed=[];
 const byId=new Map(review.records.map(c=>[c.id,c.unit]));
 function examples(card){
  const name=card.unit,base=make(name);
  const armies=[base];
  const partners={
   'Canoptek Spyders':'Canoptek Scarab Swarms','Ghost Ark':'Necron Warriors','Night Scythe':'Immortals','Monolith':'Immortals',
   'Illuminor Szeras':'Immortals','Nekrosor Ammentar':'Skorpekh Destroyers','Trazyn the Infinite':'Overlord',
   'Convergence Of Dominion':'Necron Warriors','Canoptek Scarab Swarms':'Technomancer'
  };
  if(partners[name])armies.push(make(name,partners[name]));
  for(const pair of review.attachments){
   const actor=byId.get(pair.leader_id),body=byId.get(pair.attached_id);
   if(actor&&body&&(name===actor||name===body))armies.push(attach(make(actor,body),actor,body));
  }
  const equipment={
   'Canoptek Macrocytes':['Accelerator mandible','Atomiser beam and nanoscarab projector'],
   'Canoptek Spyders':['Fabricator claw array','Gloom prism'],'Lokhust Lord':['Nanoscarab amulet','Resurrection orb'],
   'Ophydian Destroyers':['Plasmacyte'],'Skorpekh Destroyers':['Plasmacyte'],'Tomb Blades':['Nebuloscope','Shadowloom','Shieldvanes']
  };
  for(const choice of equipment[name]??[])armies.push(gear(base,name,choice));
  if(name==='Overlord')armies.push(roster.setInstanceResurrectionOrb(roster.setInstanceEquipment(base,who(base,name),'Voidscythe'),who(base,name),true));
  if(name==='Catacomb Command Barge')armies.push(gear(make(name,'Immortals'),name,'Resurrection orb'));
  if(name==='Lychguard')armies.push(roster.setInstanceEquipment(base,who(base,name),'Hyperphase sword and dispersion shield'));
  if(name==='Cryptothralls'){
   const mixed=attach(make('Necron Warriors','Technomancer',name),'Technomancer','Necron Warriors');
   armies.push(retinues.setRetinue(mixed,who(mixed,name),who(mixed,'Necron Warriors')));
  }
  return armies.flatMap(army=>{
   assert(roster.validateRosterInstances(army),'invalid source fixture '+name);
   const key=JSON.stringify(army);if(!cache.has(key))cache.set(key,sheets.generate11thReminders(army));
   const prefix=who(army,name)+' · ';
   return cache.get(key).filter(r=>r.title.startsWith(prefix)).map(r=>({row:r,title:ruleName(r.title.slice(prefix.length).split(' → ')[0])}));
  });
 }
 for(const card of review.records){
  const rows=examples(card);
  for(const a of card.abilities.filter(a=>['Datasheet','Wargear'].includes(a.type))){
   const name=a.name||a.reference?.name,key=ruleName(name),test=definitions.get(key);
   const eligible=rows.filter(x=>x.title===key||x.title.startsWith(key+' ·')||x.title.startsWith(key+' ('));
   if(!test){errors.push(card.unit+' / '+name+' has no reviewed behavior');continue;}
   const [phase,...effects]=test;
   if(!eligible.some(({row})=>row.window===phase&&effects.every(p=>normalize(row.summary).includes(normalize(p))))){
    const sample=eligible.find(({row})=>row.window===phase)?.row.summary??eligible.map(x=>x.row.window).join(', ');
    errors.push(card.unit+' / '+name+' / '+phase+' requires '+effects.join(' | ')+'; observed '+sample.slice(0,700));
   }
   reviewed.push([card.unit,a.type,name,a.description||a.reference?.description]);
  }
 }
 const digest=createHash('sha256').update(JSON.stringify(reviewed)).digest('hex');
 console.log(reviewed.length+' publisher datasheet and wargear fields; source digest '+digest);
 // December 1, 2026, 20:06:33 export. A changed source description requires
 // rereading its card even if the previous behavioral signature still passes.
 assert.equal(digest,'828c49dd93e7aa201882df278d08b185a524c65b042f6b5d9601e36f5b0d6a0c','Published Necron card wording changed; reconcile the affected rules before updating the source digest.');
 if(errors.length)throw Error('Source-to-sheet mismatches:\n'+errors.join('\n'));
 console.log(reviewed.length+' named effects passed through '+cache.size+' distinct legal selections at '+review.revision);
}
