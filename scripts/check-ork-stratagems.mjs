import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const source=await loadExport();
const dets=new Map(source.tables.Detachments.filter(d=>d.faction_id==='ORK'&&!d.type).map(d=>[d.id,d.name]));
const published=source.tables.Stratagems.filter(s=>dets.has(s.detachment_id));
const clean=s=>(s??'').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&quot;/g,'"').replace(/[’‘]|&rsquo;/g,"'").replace(/[‑–−]/g,'-').replace(/\s+/g,' ').trim().toLowerCase();
const fixtures={
 'Blitz Brigade':['Battlewagon','Boyz'],'Bully Boyz':['Nobz'],'Da Big Hunt':['Beast Snagga Boyz'],'Dread Mob':['Deff Dread'],
 'Flyboyz':['Dakkajet','Deffkoptas'],'Green Tide':['Boyz'],'Kult of Speed':['Rukkatrukk Squigbuggies','Warbikers','Boyz'],
 'Madcap Meks':['Mek Gunz'],'Runt Swarm':['Gretchin','Boyz'],'Shoota Boyz':['Boyz'],'Taktikal Brigade':['Stormboyz'],
 'War Horde':['Boyz','Battlewagon'],'Wreckas':['Flash Gitz','Battlewagon'],
};
// Independent source and player-facing effect cues, with an actual mustered target.
const effects={
 'impending krunch':['Battlewagon',/battle-shock roll.*-1/,/engaged.*battle-shock.*-1/],
 "keep it runnin'":['Boyz',/infantry unit embarks.*transport/,/eligible to fight.*embark.*6″/],
 'readied brawlers':['Battlewagon',/embarked.*assault disembark/,/normal move.*assault disembark/],
 'hulking brutes':['Nobz',/greater than.*-1 to wound.*\+1cp/,/strength greater.*toughness.*-1 to wound.*extra 1cp/],
 'too arrogant to die':['Nobz',/not been selected to fight.*riled up.*4\+/,/before it fights.*riled up.*4\+/],
 'armed to da teef':['Nobz',/re-roll hit rolls of 1.*riled up.*re-roll hit rolls/,/re-roll hit rolls of 1.*any hit roll.*riled up/],
 "where d'ya fink you're going?":['Beast Snagga Boyz',/desperate escape.*three additional hazard rolls.*battle-shocked/,/desperate escape.*three additional hazard rolls.*-1/],
 'goaded into action':['Beast Snagga Boyz',/surge move.*d6.*riled up.*re-roll/,/surge.*d6.*re-roll.*riled up/],
 'instinctive hunters':['Beast Snagga Boyz',/strategic reserves/,/unengaged.*6″.*strategic reserves/],
 'dread power':['Deff Dread',/riled up until the start of your next turn/,/riled up until the start of your next turn/],
 'crazed rampage':['Deff Dread',/\+3.*deff dread.*4\+/,/add 3.*deff dread.*4\+/],
 'stomping juggernaut':['Deff Dread',/mobile/,/selected to move or declares a charge.*mobile/],
 "flyin' headbutt":['Dakkajet',/deadly demise.*12.*eight d6.*4\+/,/deadly demise.*12″.*eight d6.*4\+/],
 'long, uncontrolled bursts':['Deffkoptas',/fly.*re-roll hit rolls/,/re-roll ranged hit rolls.*fly/],
 'whirligig evasion':['Deffkoptas',/normal move.*d6.*riled up.*6/,/8″.*normal move.*d6″.*6″.*riled up/],
 "'ere we go":['Boyz',/\+2 to advance rolls/,/\+2.*advance rolls/],
 'mob mentality':['Boyz',/visible friendly orks unit within 12.*automatically successful/,/13 models.*visible.*12″.*automatically passes/],
 'unbridled carnage':['Boyz',/melee attacks have \+1 a/,/after charging.*melee attacks gain 1 attack/],
 'speediest freeks':['Warbikers',/fail on an unmodified hit roll of 1-3/,/unmodified hit rolls of 1-3/],
 'delicious eating squigs':['Rukkatrukk Squigbuggies',/infantry units within 3.*heals 3 wounds/,/infantry.*within 3″.*heals 3 wounds/],
 'dakkastorm':['Warbikers',/sustained hits 1/,/speed freeks.*sustained hits 1/],
 'vindictive artillerists':['Mek Gunz',/lethal hits.*sustained hits 1.*hazardous/,/lethal hits.*sustained hits 1.*hazardous/],
 'grot shields':['Gretchin',/hit roll.*results in a hit.*attack sequence.*1 mortal wound/,/successful ranged hit roll.*mortal wound.*torrent automatically hits/],
 'scarper!':['Gretchin',/normal move.*d6.*6.*attached/,/8″.*d6″.*attached.*6″/],
 'infested war zone':['Gretchin',/new gretchin unit.*strategic reserves.*starting strength.*full wounds/,/identical new unit.*strategic reserves.*starting strength and wounds/],
 'never enough dakka':['Boyz',/sustained hits 1/,/ranged attacks gain sustained hits 1/],
 'kustom dakka':['Boyz',/excluding monster.*vehicle.*\+1 to wound/,/\+1 to wound.*other than monsters and vehicles/],
 "glowin' dakka":['Boyz',/within 9.*\+1 ap/,/improve ap by 1.*within 9″/],
 'while their backs are turned':['Stormboyz',/normal move.*6/,/began the phase engaged.*unengaged.*6″/],
 'mind mostly on the mission':['Stormboyz',/eligible to start an action/,/advances or falls back.*eligible to start an action/],
 'dubious restraint':['Stormboyz',/objective.*controlling.*secured/,/objective.*controls.*secured/],
 'fungus-fuel injection':['Battlewagon',/\+2.*m\b/,/mounted or vehicle.*move by 2″/],
 "breakin' heads":['Boyz',/d3.*mortal wounds.*no longer battle-shocked/,/attached infantry.*d3 mortal wounds.*no longer battle-shocked/],
 'close-range dakka':['Boyz',/rapid fire 1.*\+1 to the value/,/rapid fire 1.*existing rapid fire value by 1/],
 "mow 'em down":['Battlewagon',/cleave 1.*\+1 to the value/,/non-walker vehicle.*charged.*cleave 1.*existing cleave by 1/],
 'orks is never beaten':['Boyz',/not been selected to fight.*riled up.*4\+/,/non-titanic.*riled up.*4\+/],
 "hit 'em harder":['Boyz',/melee attacks.*lethal hits/,/selected to fight.*melee attacks gain lethal hits/],
 'gun-crazy show-offs':['Flash Gitz',/normal shooting.*only target that enemy unit/,/normal shooting.*only that enemy/],
 'grab it':['Flash Gitz',/normal move.*6.*objective.*not eligible to declare a charge/,/6″.*objective.*prevents a charge.*decline the move/],
 "drive-by bustin'":['Battlewagon',/firing deck.*\+1 to hit rolls/,/firing deck gain \+1 to hit/],
};
const phases=['Command','Movement','Shooting','Charge','Fight'];
function activations(when){
 const trigger=when.split(',')[0].trim();
 const times=trigger.startsWith('start/end')?['start','end']:trigger.startsWith('end of')?['end']:trigger.startsWith('start of')&&!trigger.includes('battle-shock step')?['start']:['during'];
 const windows=trigger.includes('any phase')?phases:phases.filter(p=>new RegExp('\\b'+p+'\\b','i').test(trigger));
 assert.ok(windows.length,'Published WHEN '+when);
 return windows.flatMap(phase=>{
  const turn=trigger.includes('opponent')?'opponent':trigger.includes('your')&&!(phase==='Fight'&&trigger.includes('or the fight'))?'own':'either';
  return times.map(t=>[phase,turn,t].join('/'));
 }).sort();
}
assert.deepEqual(published.map(s=>clean(s.name)).sort(),Object.keys(effects).sort());
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,legality,sheets]=await Promise.all(['catalog','roster-instances','roster-findings','reminders-11th'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const problems=[];let count=0;
 for(const [det,names] of Object.entries(fixtures)){
  let army=roster.individualArmy({...['Warboss',...names].reduce((a,u)=>catalog.addSelectionUnit(a,u),catalog.newSelection('Orks')),battleSize2026:'Strike Force',detachments2026:[det],warlordId:'Warboss#1'});
  if(det==='War Horde')army=roster.setInstanceAttachment(army,'Warboss#1','Boyz#1');
  if(det==='Green Tide')army=roster.setInstanceModelCount(army,'Boyz#1',20);
  const issues=legality.rosterFindings(army).filter(r=>r.severity==='error');
  if(issues.length)problems.push(det+' illegal muster '+JSON.stringify(issues));
  const on=sheets.generate11thReminders(army),off=sheets.generate11thReminders({...army,detachments2026:[]});
  for(const rule of published.filter(s=>dets.get(s.detachment_id)===det)){
   const key=clean(rule.name),[unit,sourceEffect,playerEffect]=effects[key],data=clean(rule.description);
   const sections=data.match(/when\s*:\s*(.*?)\s*target\s*:\s*(.*?)\s*effect\s*:\s*(.*)/);
   if(!sections||!sourceEffect.test(sections[3]))problems.push(key+' published '+(sections?.[3]??data));
   const cues=on.filter(r=>r.id.startsWith('11e-orks-'+rule.id+'-')),expected=activations(sections?.[1]??'');
   if(JSON.stringify(cues.map(r=>[r.window,r.turn,r.timing].join('/')).sort())!==JSON.stringify(expected)||off.some(r=>r.id.startsWith('11e-orks-'+rule.id+'-')))problems.push(key+' activation '+JSON.stringify(cues.map(r=>[r.window,r.turn,r.timing]))+' expected '+expected);
   for(const r of cues){
    if(!r.units?.includes(unit+'#1')||!r.title.endsWith(' · '+rule.cp_cost+'CP')||!playerEffect.test(clean(r.summary)))problems.push(key+' '+r.units+' '+r.title+' '+r.summary);
   }
   count+=cues.length;
  }
 }
 assert.deepEqual(problems,[]);
 console.log(published.length+' Ork Stratagems checked through '+count+' phase, turn and timing activations on legal musters in '+Object.keys(fixtures).length+' detachments. Current source '+source.tables.Last_update[0].last_update+'; Stratagems SHA-256 '+source.hashes.Stratagems+'.');
}finally{await app.close();}
