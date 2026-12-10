import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';
import {stratagemWindows} from './import-stratagem-windows.mjs';

const effects={
 'rune-cursed stronghold':[/feel no pain 5\+.*mortal wound/,/feel no pain 5\+.*mortal wounds/],
 'pitiless focus':[/eligible to shoot/,/shoot after that move/],
 'intimidating reminder':[/suppressed.*hit rolls/,/suppress one unit it hit.*next command.*−1 to hit/],
 'flush the quarry':[/desperate escape.*automatically passed/,/within 9.*mobile/],
 'merciless fusillade':[/sustained hits 1/,/sustained hits 1/],
 'beasthide manifestation':[/armour penetration.*by 1/,/ap.*by 1.*attacking unit finishes/],
 'contemptuous volleys':[/shoot and declare a charge/,/shoot and declare a charge/],
 'feral arrogance':[/feel no pain 5\+.*mortal wounds/,/feel no pain 5\+.*mortal wounds/],
 'goaded beast':[/surge move.*d6/,/surge.*d6/],
 'hungry for combat':[/5\+.*critical hit/,/critical hits.*5\+/],
 'vox-howl':[/battle.shock test.*leadership test/,/battle.shock.*leadership test/],
 'animalistic rage':[/shoot or fight.*enemy unit that just destroyed it/,/shoot or fight only its destroyer/],
 'encircling pack':[/strategic reserves/,/strategic reserves/],
 'harrying hounds':[/normal move.*6/,/normal move.*6/],
 'cunning hunter':[/shoot and declare a charge/,/shoot and declare a charge/],
 'stalking focus':[/ranged attacks.*-1 ap/,/ranged attacks.*ap by 1/],
 'insensate bloodthirst':[/feel no pain 5\+/,/feel no pain 5\+/],
 'leash of the masters':[/attacks.*eligible to start an action/,/attacks.*starting an action/],
 'avenge the masters!':[/marked.*end of the battle.*lethal hits/,/mark it.*rest of the battle.*lethal hits/],
 'dark sacrifice':[/d3\+3.*mortal wounds.*heals/,/d3\+3.*mortal wounds.*heals/],
 'coursing thralls':[/visible enemy.*12.*\+6.*detection range/,/visible enemy.*12.*6.*detection range/],
 'hellforged construction':[/armour penetration.*by 1/,/ap.*by 1/],
 'profane symbiosis':[/malefic surge/,/malefic surge.*leadership test.*d3 mortal wounds/],
 'corrupting taint':[/objective marker.*under your control.*end of a phase/,/objective.*opponent exceeds your control.*phase end/],
 'unleash balefire':[/battle.shock test.*aflame.*subtract 2.*move.*subtract 2.*charge rolls/,/battle.shock test.*aflame.*move characteristic.*2″.*charge rolls by 2/],
 'warp vision':[/ignores cover/,/ignores cover/],
 'diabolic bulwark':[/4\+ invulnerable save/,/4\+ invulnerable save/],
 'crushed like vermin':[/six d6.*4\+.*mortal wound/,/six d6.*4\+.*mortal wound/],
 'trophy hunter':[/additional 3.*engagement range/,/3″ additional consolidation.*engaged/],
 'titanic duel':[/re.roll a hit roll of 1.*re.roll a wound roll of 1/,/re.roll hit and wound rolls of 1.*titanic/],
 'runes of disdain':[/subtract 1.*damage/,/subtract 1 from damage/],
 'spiteful demise':[/deadly demise.*4\+/,/deadly demise.*4\+/],
 'claimed for the dark gods':[/level of control of 5/,/control 5.*phase end/],
 'conquerors without mercy':[/armour penetration.*by 1.*6.*battle.shock/,/melee ap by 1.*within 6.*battle.shock/],
 'imperious advance':[/desperate escape.*automatically passed/,/desperate escape automatically/],
 'a long leash':[/until the start of your next command phase.*aura abilities/,/aura ranges.*start of your next command/],
 'disdain for the weak':[/feel no pain 6\+.*feel no pain 5\+/,/feel no pain 6\+.*5\+.*battle.shocked/],
 'storm of darkness':[/stealth.*-1 to hit rolls/,/stealth.*−1 to hit in melee/],
 'pterrorshades':[/six d6.*4\+.*mortal wound.*lost wound/,/six d6.*4\+.*mortal wound.*heals/],
};
const passives={
 'Paragons of Terror':[/one additional dread ability/, 'Start of battle round','Knight Tyrant#1',/all dread abilities.*round one/],
 'Malefic Surge':[/leadership test.*d3 mortal wounds.*empowered/,'Movement','War Dog Huntsman#1',/spend its empowered state.*5\+ invulnerable save or feel no pain 6\+/],
 'Tyrannical Court':[/objective control.*by 2/,'Fight','Knight Desecrator#1',/oc 12.*printed 10 \+ 2/],
 'Marked Prey':[/visible to the attacking model.*sustained hits 1/,'Shooting','War Dog Brigand#1',/choose lethal hits or sustained hits 1/],
 'Masters of the Pack':[/two or more friendly war dog models.*affected by that aura/,'Fight','Knight Desecrator#1',/one or more friendly war dog.*affected by that aura/],
 'Annihilate the Unworthy':[/battle.shocked.*\+1 to the hit roll/,'Shooting','Knight Tyrant#1',/add 1 to hit rolls against targets below starting strength/],
 'Scenting Fear':[/visible enemy.*12.*\+6.*detection range/,'Shooting','War Dog Huntsman#1',/visible enemy within 24.*\+3.*detection range/],
 'Wretched Thralls':[/500 points.*re.roll leadership rolls/,'Charge','Cultist Mob#1',/damned units can re.roll leadership rolls/],
};
const plain=value=>value.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/[‑–]/g,'-').replace(/\s+/g,' ').replace(/\s+:/g,':').trim().toLowerCase();
const officialPassiveOverrides=new Set(['Paragons of Terror','Marked Prey','Masters of the Pack','Annihilate the Unworthy','Scenting Fear']);
const officialStratagemOverrides=new Set(['flush the quarry']);
const {tables,hashes}=await loadExport();
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try {
 const [catalog,roster,sheets,legality]=await Promise.all(['catalog','roster-instances','reminders-11th','roster-findings'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const dets=tables.Detachments.filter(r=>r.faction_id==='QT'&&!r.type);
 const seen=new Set(),traits=new Set(),windows=new Set(),errors=[];
 for(const det of dets){
  const units=['Knight Desecrator','Knight Tyrant','War Dog Brigand','War Dog Huntsman','War Dog Executioner'];
  if(det.name==='Iconoclast Fiefdom')units.push('Cultist Mob','Cultist Firebrand','Accursed Cultists','Dark Commune');
  let a=roster.individualArmy({...catalog.newSelection('Chaos Knights'),units:Object.fromEntries(units.map(u=>[u,1])),detachments2026:[det.name],warlordId:'Knight Desecrator#1'});
  if(det.name==='Iconoclast Fiefdom'){
   a=roster.setInstanceAttachment(a,'Cultist Firebrand#1','Cultist Mob#1');
   a=roster.setInstanceAttachment(a,'Dark Commune#1','Accursed Cultists#1');
  }
  assert.deepEqual(legality.rosterFindings(a).filter(f=>f.severity==='error'),[],det.name);
  const active=sheets.generate11thReminders(a),removed=sheets.generate11thReminders({...a,detachments2026:[]});
  const printed=tables.Stratagems.filter(s=>s.detachment_id===det.id);
  const timings=stratagemWindows(printed);
  for(const s of printed){
   const name=plain(s.name),effect=effects[name],description=plain(s.description).split('effect:')[1];
   if(!effect||!description||(!officialStratagemOverrides.has(name)&&!effect[0].test(description)))errors.push(name+' printed effect '+effect?.[0]+': '+description);
   const rulePrefix='11e-chaos-knight-'+s.id+'-';
   const selected=active.filter(r=>r.id.startsWith(rulePrefix));
   const expected=name==='claimed for the dark gods'?{Movement:['own','end']}:
    name==='hellforged construction'?{Shooting:['opponent','during'],Fight:['either','during']}:
    timings[s.name.replace(/[’‘]/g,"'").toLowerCase()].windows;
   if(removed.some(r=>r.id.startsWith(rulePrefix)))errors.push(name+' remains after removal');
   if(selected.some(r=>!expected[r.window]))errors.push(name+' appears outside its activation window');
   for(const [phase,[turn,timing]] of Object.entries(expected)){
    const row=selected.find(r=>r.window===phase);
    if(!row||row.turn!==turn||row.timing!==timing||!row.title.includes(s.cp_cost+'CP')||!effect?.[1].test(plain(row.summary))||!row.units?.length)
     errors.push(name+' '+phase+' '+turn+' '+timing+' / '+effect?.[1]+' / '+(row?.summary??'missing'));
    windows.add(s.id+' '+phase);
   }
   seen.add(name);
  }
  for(const rule of tables.Detachment_abilities.filter(r=>r.detachment_id===det.id)){
   const config=passives[rule.name];
   if(!config){errors.push('Unclassified detachment rule '+rule.name);continue}
   const [source,phase,subject,behavior]=config;
   if(!officialPassiveOverrides.has(rule.name)&&!source.test(plain(rule.description)))errors.push(rule.name+' source: '+plain(rule.description));
   const applies=r=>r.window===phase&&r.title.includes(rule.name)&&r.units?.includes(subject)&&behavior.test(plain(r.summary));
   if(!active.some(applies)||removed.some(applies))errors.push(rule.name+' '+subject+' '+phase+' '+behavior);
   traits.add(rule.name);
  }
 }
 assert.deepEqual([...seen].sort(),Object.keys(effects).sort());
 assert.deepEqual([...traits].sort(),Object.keys(passives).sort());
 assert.deepEqual(errors,[]);
 console.log(dets.length+' legal Chaos Knight detachment rosters matched '+seen.size+' printed Stratagems in '+windows.size+' phase/turn windows and '+traits.size+' primary detachment rules. Export '+tables.Last_update[0].last_update+'; Stratagems SHA-256 '+hashes.Stratagems+'; Detachment_abilities SHA-256 '+hashes.Detachment_abilities+'.');
}finally{await app.close();}
