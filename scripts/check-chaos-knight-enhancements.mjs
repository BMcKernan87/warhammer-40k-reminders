import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

// Source signature, phase, turn, effect observable on the normal roster sheet.
const tests={
 'cruel lashmaster (aura)':[/damned.*\+2.*m.*end of the phase/,'Movement','own',/damned formation.*add 2″ to its move.*9″/,'Cultist Mob'],
 'iconoclast idol (aura)':[/damned.*heroic intervention.*-1 cp/,'Charge','opponent',/leap to defend costs 0cp.*into the fray costs 1cp/,'Cultist Mob'],
 'throne mechanicum of skulls':[/re.roll charge rolls.*once per battle.*advanced/,'Charge','own',/re.roll.*charge rolls.*once per battle.*advanced/],
 'aspect of the beast':[/start of your command phase.*one dread ability.*bearer.*next command phase/,'Shooting','own',/war dog units within 9″.*re.roll wound rolls of 1/,'War Dog Huntsman'],
 "preyslayer's mantle":[/super.heavy walker/,'Movement','own',/normal, advance and fall back.*4″.*d6/],
 'soul-spoor auspicator':[/ranged attacks.*\+6.*r/,'Shooting','own',/ranged weapons gain 6″ range/],
 'knight diabolus':[/weapon skill.*by 1.*diabolic power.*lance/,'Fight','either',/improve melee ws by 1.*2\+.*diabolic power.*lance/],
 'pterrorshade rookery':[/selected to shoot.*24.*\+6.*detection range/,'Shooting','own',/24″.*detection range increases by 6″.*finishes shooting/],
 "nightmare's master":[/start of the fight phase.*enemy unit.*engagement range.*battle.shock/,'Fight','either',/every enemy unit engaged.*battle.shock test/],
 'snarling rivalry':[/ranged attacks.*ignores cover/,'Shooting','own',/executioner has ignores cover/],
 "tyrant's shadow":[/objective marker.*end of a phase.*deathly terror/,'Command','own',/objective you control.*projects deathly terror/],
 'blasphemous engine':[/add 2.*wounds characteristic.*re.roll.*leadership test/,'Pre-battle','either',/30 wounds \(printed 28 \+ 2\)/],
 'final howl (aura)':[/war dog.*within 6.*re.roll a wound roll of 1/,'Movement','opponent',/fire overwatch.*re.roll wound rolls of 1.*9″/],
 "hunter's helm":[/re.roll advance and charge rolls/,'Movement','own',/re.roll advance rolls/],
 'blade of celerity':[/assault.*once per battle.*fights first/,'Fight','either',/once per battle.*fights first/],
 'hate-filled dominion':[/re.roll rolls.*determine the a of a weapon/,'Shooting','own',/re.roll a roll.*weapon.s attacks/],
 'malevolent heraldry':[/randomly select.*battlefield.*re.roll one or both/,'Command','either',/enemy units within 9″.*-1 leadership/],
 'fleshmetal fusion':[/add 1.*toughness.*unnatural fortitude.*damage.*1.*armour saving throw/,'Shooting','either',/t13.*unnatural fortitude.*armour saves against damage 1/],
 'octagram of conjuration':[/war dog.*within 9.*has shot.*enemy unit hit.*battle.shock/,'Movement','opponent',/fires overwatch.*scored a hit.*battle.shock/,'War Dog Huntsman'],
 'warp-borne stalker':[/deep strike.*once per battle.*end of your opponent.s turn.*strategic reserves/,'Movement','opponent',/round two.*1cp.*rapid ingress.*more than 8″ horizontally/],
 'loping predator':[/ranged weapons.*assault/,'Shooting','own',/ranged weapons gain assault/],
 'veil of medrengard':[/4\+ invulnerable save against ranged.*5\+ invulnerable save against melee/,'Movement','either',/4\+ invulnerable save against ranged.*5\+ invulnerable save against melee/],
 'putrid carapace':[/save characteristic of 2\+.*once per battle.*d6 lost wounds/,'Command','either',/once per battle.*either command.*d6 lost wounds/],
 'bestial aspect':[/ranged weapons.*assault.*unholy hunger.*modifiers.*advance rolls/,'Movement','own',/unholy hunger.*ignore any or all modifiers.*move or advance rolls/],
 'panoply of the cursed knight':[/armour penetration.*by 1/,'Movement','either',/ap of incoming attacks.*by 1.*fire overwatch/],
 'throne tyrannicus':[/other chaos knights character.*within 9.*aura abilities/,'Command','own',/another chaos knights character within 9.*aura abilities that affect friendly war dogs/,'Knight Tyrant'],
 'mirror of fates':[/once per turn.*12.*increase the cp cost.*1cp/,'Fight','either',/once per turn.*opponent targets their own unit.*12″.*1cp/],
 'blessing of the dark master':[/stealth.*once per battle.*saving throw.*damage.*0/,'Movement','either',/stealth.*once per battle.*saving throw.*damage to 0/],
};
const plain=value=>value.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/[‑–]/g,'-').replace(/\s+/g,' ').trim().toLowerCase();
const officialOverrides=new Set(['aspect of the beast','malevolent heraldry']);
const {tables,hashes}=await loadExport();
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try {
 const [catalog,roster,sheet,upgrades,pricing,findings]=await Promise.all(['catalog','roster-instances','reminders-11th','upgrades-2026','datasheets-2026','roster-findings'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const errors=[],seen=new Set();
 const dets=tables.Detachments.filter(r=>r.faction_id==='QT'&&!r.type);
 for(const det of dets){
  const units=['Knight Desecrator','Knight Tyrant','Knight Abominant','War Dog Brigand','War Dog Huntsman','War Dog Executioner'];
  if(det.name==='Iconoclast Fiefdom')units.push('Cultist Mob');
  const a=roster.individualArmy({...catalog.newSelection('Chaos Knights'),units:Object.fromEntries(units.map(u=>[u,1])),detachments2026:[det.name],warlordId:'Knight Desecrator#1'});
  const models=roster.expandRoster(a),basePoints=pricing.rosterCost2026(a).total;
  assert.deepEqual(findings.rosterFindings(a).filter(f=>f.severity==='error'),[],det.name);
  for(const printed of tables.Enhancements.filter(row=>row.detachment_id===det.id)){
   const key=plain(printed.name),config=tests[key];
   if(!config){errors.push('Unclassified '+printed.name);continue}
   seen.add(key);
   const [source,phase,turn,behavior,subject]=config;
   if(!officialOverrides.has(key)&&!source.test(plain(printed.description)))errors.push(key+' source '+plain(printed.description));
   const options=models.flatMap(model=>upgrades.availableUpgrades2026(a,model).filter(o=>plain(o.name)===key).map(o=>({model,name:o.name})));
   const preferred=key==='throne tyrannicus'?'Knight Desecrator':'Knight Tyrant';
   const choice=options.find(o=>o.model.unit===preferred)??options[0];
   if(!choice){errors.push('No legal bearer for '+key);continue}
   const bought=upgrades.selectUpgrade2026(a,choice.model.id,choice.name),cleared=upgrades.selectUpgrade2026(bought,choice.model.id,null);
   const receivedBy=subject?subject+'#1':choice.model.id;
   const matches=r=>r.title.startsWith(choice.model.id+' · '+choice.name)&&r.window===phase&&r.turn===turn&&r.units?.includes(receivedBy)&&behavior.test(plain(r.summary));
   const generated=sheet.generate11thReminders(bought);
   if(!generated.some(matches))errors.push(key+' '+receivedBy+' '+phase+' '+behavior+': '+generated.filter(r=>r.title.startsWith(choice.model.id+' · '+choice.name)).map(r=>r.summary).join(' / '));
   if(sheet.generate11thReminders(cleared).some(matches))errors.push('Residual '+key);
   const total=pricing.rosterCost2026(bought).total;
   if(total-basePoints!==Number(printed.cost)||pricing.rosterCost2026(cleared).total!==basePoints)errors.push(key+' expected '+printed.cost+' paid '+(total-basePoints));
   if(findings.rosterFindings(bought).some(f=>f.severity==='error'))errors.push('Illegal purchase '+key);
  }
 }
 assert.deepEqual([...seen].sort(),Object.keys(tests).sort());
 assert.deepEqual(errors,[]);
 console.log(seen.size+' published Chaos Knight enhancements/upgrades compared to price, legal bearer, removal, recipient and phase effect across '+dets.length+' detachments. Export '+tables.Last_update[0].last_update+'; Enhancements SHA-256 '+hashes.Enhancements+'.');
}finally{await app.close();}
