import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

const review=JSON.parse(await readFile(process.argv[2],'utf8'));
assert.equal(review.edition,11);
assert.match(review.hashes.Enhancements,/^[a-f0-9]{64}$/);
const tech='Technomancer',lord='Overlord',destroyer='Skorpekh Lord';
const configs={
 'Enlivened Sentinels':['Necron Warriors','Pre-battle',/scouts 5/,/scouts 5|5″/],
 'Tools of Dominion':['Immortals','Shooting',/rapid fire 1/,/rapid fire 1/],
 'Recursive Reanimation':['Tomb Blades','Command',/reanimation protocols.*\+1/,/add 1.*reanimation/],
 'Deepening Madness':['Lokhust Heavy Destroyers','Shooting',/assault/,/assault/],
 'Mortality Shroud':['Obelisk','Command',/8.*below starting strength.*battle.shock/,/8.*below starting strength.*battle.shock/],
 'Prelocational Optimiser':[tech,'Shooting',/eternity gate.*lethal hits.*sustained hits|eternity gate.*sustained hits.*lethal hits/,/eternity gate.*lethal hits or sustained hits 1/],
 'Dread Majesty':[lord,'Fight',/hit roll of 1.*wound roll of 1/,/hit rolls of 1 and wound rolls of 1/],
 'Miniaturised Nebuloscope':[tech,'Shooting',/ignores cover/,/ignores cover/],
 'Demanding Leader':[lord,'Command',/shoot.*fell back/,/shoot after falling back/],
 'Chrono-impedance Fields':[lord,'Command',/subtract 1.*damage/,/subtract 1.*damage/],
 'Quantum Abacus':[tech,'Command',/4\+.*gain 1\s?cp/,/4\+.*refunds? 1 cp/],
 'Atomic Disintegrators':[tech,'Shooting',/anti.monster 5\+.*anti.vehicle 5\+/,/anti.monster 5\+.*anti.vehicle 5\+/],
 'Gauntlet of Compression':[tech,'Shooting',/add 6.*range characteristic/,/range.*6″/],
 'Gravitic Bolas':[tech,'Shooting',/pinned.*subtract 2.*move.*subtract 2.*charge rolls/,/pinned.*subtract 2″.*move.*2 from its charge rolls/],
 'Destroyer Ankh':[lord,'Fight',/add 2.*attacks characteristic.*melee weapons/,/\+2 melee weapon attacks|add 2.*attacks/],
 'Murdermind':[tech,'Movement',/destroyer cult.*add 3.*move/,/bearer alone gains 3″ move/],
 'Mark of the Nekrosor':[destroyer,'Fight',/add 1.*hit roll/,/add 1.*hit rolls/],
 'Cursed Circlet':[destroyer,'Shooting',/surge move.*d6/,/surge.*d6/],
 'Dimensional Sanctum':[tech,'Pre-battle',/infiltrators/,/infiltrators/],
 'Hyperphasic Fulcrum':[tech,'Fight',/re.roll a wound roll of 1/,/re.roll wound rolls of 1/],
 'Autodivinator':[tech,'Command',/2\+.*gain 1\s?cp/,/2\+ gain 1 cp/],
 'Metalodermal Tesla Weave':[tech,'Charge',/d3 mortal wounds.*3 mortal wounds/,/2.5 deals d3 mortal wounds.*6 deals 3/],
 'Dimensional Overseer':[tech,'End of opponent turn',/add one.*number of units/,/selection limit by one/],
 'Arisen Tyrant':[tech,'Fight',/re.roll a hit roll of 1.*set up/,/re.roll hit rolls of 1.*set up/],
 'Hyperspatial Transfer Node':[tech,'Movement',/add 6.*move/,/add 6″ to move/],
 'Osteoclave Fulcrum':[tech,'Pre-battle',/deep strike/,/deep strike/],
 'Veil of Darkness':[lord,'End of opponent turn',/strategic reserves|deep strike/,/strategic reserves.*deep strike/],
 'Nether-realm Casket':[lord,'Shooting',/stealth/,/stealth.*cover/],
 'Phasal Subjugator':[lord,'Fight',/add 1.*hit roll/,/\+1 to hit/],
 'Enaegic Dermal Bond':[lord,'Fight',/feel no pain 4\+/,/feel no pain 4\+/],
 'Eternal Madness':[lord,'Fight',/4\+.*fight/,/4\+.*fights/],
 'Ingrained Superiority':[lord,'Fight',/critical wound.*armour penetration/,/improve ap by 1.*critical wounds/],
 'Soulless Reaper':[destroyer,'Movement',/3\+.*cannot fall back/,/3\+.*cannot fall back/],
 'Eldritch Nightmare':[destroyer,'Fight',/engagement range.*battle.shock/,/engaged.*bearer model.*battle.shock/],
 'Honourable Combatant':[lord,'Fight',/opponent loses 1\s?cp/,/opponent loses 1 cp/],
 'Unflinching Will':[lord,'Fight',/precision.*anti.infantry 5\+/,/precision.*anti.infantry 5\+/],
 'Warrior Noble':[lord,'Fight',/melee attack.*subtract 1.*hit roll/,/melee attacks.*−1 to hit/],
 'Eternal Conqueror':[lord,'Fight',/objective marker.*re.roll the hit roll/,/re.roll hits.*objective marker/],
 'Singularity Matrix':['C’tan Shard of the Deceiver','Fight',/12.*increase the cp cost/,/12″.*increase.*cp cost by 1/],
 'Quantum Goad':['C’tan Shard of the Nightbringer','Charge',/charge.*advanced/,/charge after advancing/],
 'Animus Damper':['C’tan Shard of the Void Dragon','Shooting',/leadership test.*hit roll.*wound roll/,/leadership test.*−1 hit.*−1 wound/],
 'Reletavistic Tether':['Transcendent C’tan','Charge',/within 8.*declare a charge/,/within 8″.*cannot declare a charge/],
};
const plain=text=>text.replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();
// The September faction pack and October Field Manual use Prelocational; the December CSV omits its initial P.
const key=s=>plain(s).replace(/ \(aura\)| upgrade$/g,'').replace(/[’‘]/g,"'").replace(/^relocational optimiser$/,'prelocational optimiser');
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [fixtures,catalog,roster,upgrades,points,reminders,legality]=await Promise.all([
  app.ssrLoadModule('/tests/fixtures/necron-detachment-armies.ts'),...['catalog','roster-instances','upgrades-2026','datasheets-2026','reminders-11th','roster-findings'].map(n=>app.ssrLoadModule('/src/'+n+'.ts'))]);
 const byName=new Map(review.enhancements.map(e=>[key(e.name),e]));
 assert.deepEqual([...byName.keys()].sort(),Object.keys(configs).map(key).sort());
 const errors=[];
 for(const [name,[unit,window,printed,visible]] of Object.entries(configs)){
  const record=byName.get(key(name)),id=unit+'#1';
  const det=review.detachments.find(d=>d.id===record.detachment_id).name.replace(/[’‘]/g,"'").replace('Skysword Spearhead','Skyshroud Spearhead');
  let a=fixtures.necronDetachmentArmy(det);
  for(const n of [unit,...(name==='Prelocational Optimiser'?['Monolith']:[])])if(!a.units[n])a=catalog.addSelectionUnit(a,n);
  const mandatory=det==='Pantheon of Woe';
  const baseline=mandatory?{...a,detachments2026:[]}:a;
  const army=mandatory?a:upgrades.selectUpgrade2026(a,id,name);
  if(!printed.test(plain(record.description)))errors.push(name+' published effect differs from '+printed);
  const priced=points.rosterCost2026(army).entries.find(e=>e.id===id);
  const before=points.rosterCost2026(baseline).entries.find(e=>e.id===id);
  if(!priced||!before||priced.points-before.points!==Number(record.cost))errors.push(name+' bearer price; entry keys '+Object.keys(priced??{}));
  if(legality.rosterFindings(army).some(f=>f.severity==='error'))errors.push(name+' did not run on a legal army');
  const sourceCues=rows=>rows.filter(r=>r.window===window&&(r.title.toLowerCase().includes(name.toLowerCase())||name==='Enlivened Sentinels'&&r.summary.includes(name)));
  const positive=sourceCues(reminders.generate11thReminders(army));
  if(!positive.some(r=>visible.test(plain(r.summary))))errors.push(name+' '+window+' missing '+visible+'; '+positive.map(r=>r.summary).join(' '));
  if(sourceCues(reminders.generate11thReminders(baseline)).some(r=>visible.test(plain(r.summary))))errors.push(name+' applied before it was selected');
 }
 assert.deepEqual(errors,[]);
 console.log('38 selectable enhancements and four mandatory bindings checked for printed cost on the real bearer, legal selection and a phase-specific effect, including exclusion on removal. Export '+review.revision+'; Enhancements SHA-256 '+review.hashes.Enhancements+'.');
}finally{await app.close();}
