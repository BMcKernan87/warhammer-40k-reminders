import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';
import {stratagemWindows} from './import-stratagem-windows.mjs';

// Each pair checks a gameplay effect in the current export and in the player-facing card.
// The export supplies the independent identity, CP, phase, timing and active player.
const effects={
 'masks of death':[/subtract 1.*hit roll/,/−1 to hit/],
 "insanity's ire":[/surge move.*d6/,/surge.*d6/],
 'blood-fuelled cruelty':[/mortal wounds.*normal move/,/mortal wounds.*normal move/],
 'pitiless hunters':[/pile.in.*consolidat.*6/,/pile.in.*consolidat.*6/],
 'murderous reanimation':[/reanimation protocols/,/reanimation/],
 'the spoor of frailty':[/hit roll.*wound roll/,/hit.*wound/],
 'protocol of the conquering tyrant':[/half range.*re.roll.*hit roll/,/re.roll.*hit.*half.*range/],
 'protocol of the hungry void':[/strength.*armour penetration/,/strength.*ap/],
 'protocol of the eternal revenant':[/half.*wounds/,/half.*wounds/],
 'protocol of the vengeful stars':[/attacking unit.*resolved its attacks.*shoot.*only.*that enemy unit/,/shoot.*attacker|attacker.*shoot/],
 'protocol of the sudden storm':[/assault.*advance roll/,/assault.*advance/],
 'protocol of the undying legions':[/reanimation protocols.*d3/,/reanimation.*d3/],
 'curse of the cryptek':[/hit roll.*wound roll.*attacking unit|attacking unit.*hit roll.*wound roll/,/hit and wound.*battle/],
 'cynosure of eradication':[/devastating wounds/,/devastating wounds/],
 'solar pulse':[/18.*ignores cover/,/18.*ignores cover/],
 'suboptimal facade':[/reanimation protocols/,/reanimation protocols/],
 'countertemporal shift':[/ranged attack.*18/,/18.*ranged attacks/],
 'reactive subroutines':[/normal move.*6/,/normal move.*6/],
 'molecular targeting':[/modifiers.*wound roll/,/ignore.*hit modifiers.*wound/],
 'untapped power':[/one additional ability/,/one extra.*ability/],
 'synergistic empowerment':[/12.*cryptek keyword/,/cryptek keyword.*12/],
 'potentiality syphon':[/reanimation protocols.*additional 1 wound/,/reanimation.*(one|1) extra wound/],
 'microscarab swarm':[/invulnerable save/,/[45]\+ invulnerable save/],
 'animus curse':[/end of the battle.*re.roll.*hit roll/,/re.roll hits.*rest of the battle/],
 'spreading madness':[/engagement range.*add 2.*charge roll/,/add 2.*charge roll.*engagement range/],
 'methodical murder':[/sustained hits 1/,/sustained hits 1/],
 'image of death':[/subtract 1.*hit roll/,/subtract 1.*hit rolls/],
 'unnatural aggression':[/only targets one or more.*resolve that charge/,/resolve a charge only against/],
 'driven to butchery':[/shoot.*charge.*advanced/,/shoot.*charge after advancing/],
 'mortis protocols':[/reanimation protocols/,/reanimation protocols/],
 'dominance protocols':[/\+1 oc.*end of the turn/,/oc by 1.*turn ends/],
 'will of the conqueror':[/objective.*secured/,/secure.*objective/],
 'nanosaturation':[/snap shooting.*enemy unit/,/snap shoot.*attacker/],
 'hyperphasic recall':[/wholly within 6.*monolith/,/wholly within 6.*monolith/],
 'reanimation crypts':[/reserves.*reanimation protocols/,/reanimation protocols.*reserves/],
 'cosmic precision':[/more than 6.*horizontally/,/more than 6.*horizontally/],
 'dimensional corridor':[/eligible to charge/,/may charge/],
 'entropic damping':[/hazardous/,/hazardous/],
 'quantum deflection':[/4\+ invulnerable save/,/4\+ invulnerable save/],
 'nanoassembly protocols':[/subtract 1.*damage/,/damage by 1/],
 'suffer no rival':[/precision/,/precision/],
 'enslaved artifice':[/5\+.*critical hit/,/5\+.*critical hit/],
 'sentinels of eternity':[/4\+.*fight/,/4\+.*fight/],
 'your time is nigh':[/battle.shock.*leadership/,/battle.shock.*leadership/],
 'territorial obsession':[/objective control.*add 3/,/(\+1|add 1).*?(\+3|add 3)/],
 'chronodistortion':[/4\+.*fight/,/4\+.*fight/],
 'entrophasic aura targeting':[/re.roll a hit roll of 1.*re.roll a wound roll of 1/,/re.roll hit rolls of 1/],
 'mass transmogrification':[/unravelling at the start of the phase.*reanimation protocols/,/unravelling at the start of this phase.*reanimation protocols/],
 'disharmonisation cascade':[/deadly demise.*3\+/,/deadly demise.*3\+/],
 'molecular erosion':[/battle.shock.*d3\+1/,/battle.shock.*d3\+1/],
 'phase melding':[/desperate escape.*subtract 1/,/desperate escape.*subtract 1/],
 'evasive protocols':[/wound roll|wound rolls/,/wound/],
 'swift as death':[/normal move.*d3\+3/,/normal move.*d3\+3/],
 'omnilocked strafing':[/move does not prevent.*eligible to shoot/,/fell back.*shoot|shoot afterward/],
 'unyielding forms':[/strength.*toughness.*subtract 1.*wound/,/toughness.*−1 to wound/],
 'merciless reclamation':[/objective.*add 1.*wound roll/,/\+1 to wound.*objective/],
 'dimensional tunnel':[/horizontally through models.*terrain/,/horizontally through models.*terrain/],
 'chronoshift':[/add 6.*move characteristic/,/\+6.*move/],
 'reactive reposition':[/normal move.*d6/,/normal move.*d6/],
 'endless servitude':[/reanimation protocols/,/reanimation protocols/],
 'particle pulse':[/12.*3.*detection range/,/12.*detection range.*3/],
 'cosmic storm':[/tesla sphere.*\+1 ap/,/tesla sphere.*ap by 1/],
 'subsurface quantumweave':[/1 ap.*enemy unit has attacked/,/ap by 1.*until.*attacker finishes/],
};
const clean=text=>text.replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|quot|rsquo);/g,' ').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
const review=JSON.parse(await readFile(process.argv[2],'utf8'));
assert.equal(review.edition,11);
assert.equal(review.source,'https://wahapedia.ru/wh40k11ed/');
assert.match(review.hashes.Stratagems,/^[a-f0-9]{64}$/);
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [fixtures,sheets,legality]=await Promise.all([app.ssrLoadModule('/tests/fixtures/necron-detachment-armies.ts'),app.ssrLoadModule('/src/reminders-11th.ts'),app.ssrLoadModule('/src/roster-findings.ts')]);
 const errors=[],covered=[],phases=new Set();
 const empty=fixtures.necronDetachmentArmy('Awakened Dynasty');
 const noDetachment=sheets.generate11thReminders({...empty,detachments2026:[]});
 for(const det of review.detachments){
  const name=det.name.replace(/[’‘]/g,"'").replace('Skysword Spearhead','Skyshroud Spearhead');
  const army=fixtures.necronDetachmentArmy(name);
  assert.deepEqual(legality.rosterFindings(army).filter(f=>f.severity==='error'),[],name+' army');
  const rows=sheets.generate11thReminders(army);
  const printed=review.stratagems.filter(s=>s.detachment_id===det.id);
  const windows=stratagemWindows(printed);
  for(const rule of printed){
   const key=clean(rule.name),markers=effects[key],data=clean(rule.description).split('effect:')[1]?.split('restrictions:')[0];
   if(!markers||!data||!markers[0].test(data))errors.push(key+' source effect differs from '+markers?.[0]);
   const cues=rows.filter(r=>r.sourceRuleId===rule.id);
   const expected=windows[key]?.windows;
   if(!cues.length||!expected||noDetachment.some(r=>r.sourceRuleId===rule.id))errors.push(key+' activation missing or leaked');
   if(!expected||!markers)continue;
   for(const [window,[turn,timing]] of Object.entries(expected)){
    const relevant=cues.filter(r=>r.window===window);
    if(!relevant.length)errors.push(key+' missing from '+window);
    for(const r of relevant){
     if(!r.title.includes(rule.cp_cost+'CP')||r.timing!==timing||r.turn!==turn)errors.push(key+' printed cost, turn or timing differs in '+window);
     if(!markers[1].test(clean(r.summary)))errors.push(key+' '+window+' effect differs from '+markers[1]+': '+r.summary);
    }
    phases.add(rule.id+' '+window);
   }
   if(cues.some(r=>!expected[r.window]))errors.push(key+' appears in an unpublished window');
   covered.push(key);
  }
 }
 assert.deepEqual([...covered].sort(),Object.keys(effects).sort());
 assert.deepEqual(errors,[]);
 console.log(covered.length+' Necron Stratagems from '+review.detachments.length+' detachments matched the printed CP, effect cues, turn and timing in '+phases.size+' activation windows on legal armies. Export '+review.revision+'; Stratagems SHA-256 '+review.hashes.Stratagems+'.');
}finally{await app.close();}
