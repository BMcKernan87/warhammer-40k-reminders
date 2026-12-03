import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const source=await loadExport();
const primary=source.tables.Detachments.filter(d=>d.faction_id==='ORK'&&!d.type);
const words=s=>(s??'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&rsquo;|[’‘]/g,"'").replace(/[–‑]/g,'-').replace(/\s+/g,' ').trim().toLowerCase();
// Select real muster options. The check compares each current primary
// detachment clause with the enabled and removed states of a player's sheet.
const fixtures={
 'War Horde':['Nobz','Get Stuck In',/melee attacks.*sustained hits 1/,[['Fight','either','Get Stuck In',/melee attacks gain sustained hits 1/]]],
 'Bully Boyz':['Meganobz','Displays of Savagery',/meganobz.*nobz.*melee attacks.*sustained hits 1/,[['Fight','either','Displays of Savagery',/meganobz and nobz.*melee attacks/]]],
 'Green Tide':['Boyz','Mob-handed Brutality',/boyz.*sustained hits 1.*infantry.*charge move.*lethal hits/,[['Fight','either','Mob-handed Brutality · Boyz',/melee attacks gain sustained hits 1/],['Fight','either','Mob-handed Brutality · charging Infantry',/charged this turn.*lethal hits.*non-monster/]]],
 'Runt Swarm':['Gretchin','Sneaky Little Gitz',/gretchin.*battleline.*advance.*fall.back.*eligible to start an action/,[['Movement','own','Sneaky Little Gitz',/advance or fall back.*start an action/],['Shooting','own','Sneaky Little Gitz',/other conditions.*shooting mode/]]],
 'Shoota Boyz':['Boyz','Dakka! Dakka! Dakka!',/infantry.*ranged attacks.*assault.*riled up.*\+3/,[['Shooting','own','Dakka! Dakka! Dakka!',/infantry.*assault.*riled up.*3″ range/]]],
 'Taktikal Brigade':['Stormboyz','Suspiciously Well Organised',/stormboyz.*battleline.*fall.back.*eligible to declare a charge/,[['Movement','own','Suspiciously Well Organised',/after falling back.*still charge/],['Charge','own','Suspiciously Well Organised',/after falling back.*still charge/]]],
 'Wreckas':['Flash Gitz',"Wreckin' and Lootin'",/your shooting phase.*selected to shoot.*re.roll hit rolls of 1.*objective/,[['Shooting','own',"Wreckin' and Lootin'",/re.rolls hit rolls of 1.*objective range/]]],
 'Da Big Hunt':['Beast Snagga Boyz','Da Hunt is On',/beast snagga.*monster.*vehicle.*\+1 ap/,[['Shooting','own','Da Hunt is On',/monsters or vehicles.*ap by 1/],['Movement','opponent','Da Hunt is On',/overwatch.*monster or vehicle.*ap by 1/],['Fight','either','Da Hunt is On',/monsters or vehicles.*ap by 1/]]],
 'Madcap Meks':['Mek Gunz','Unpredictable Genius',/your shooting phase.*all of a friendly.*target a single enemy unit.*roll one d6/,[['Shooting','own','Unpredictable Genius',/every ranged attack targets the same enemy.*4\+ invulnerable save.*3″.*d3 mortal wounds.*1 toughness/]]],
 'Dread Mob':['Deff Dread','Try Dat Button!',/your shooting phase.*fight phase.*walker.*excluding titanic.*(?:d6|button)/,[['Shooting','own','Try Dat Button!',/one or two d6.*\+1 attack.*\+2 strength.*ap by 1.*one hazard roll/],['Fight','either','Try Dat Button!',/one or two d6.*one hazard roll/]]],
 'Blitz Brigade':['Battlewagon','Unstoppable Momentum',/wagon.*re.roll.*charge.*advance.*6/,[['Movement','own','Unstoppable Momentum',/advance roll to 6/],['Charge','own','Unstoppable Momentum',/re.roll charge rolls/]]],
 'Kult of Speed':['Warbikers','Adrenaline Junkies',/warbikers.*battleline.*advance.*fall.back.*assault.*eligible to declare a charge/,[['Movement','own','Adrenaline Junkies',/advance or fall back.*assault.*eligible to declare a charge/],['Shooting','own','Adrenaline Junkies',/after an advance.*assault weapons.*fall back.*separate rule/],['Charge','own','Adrenaline Junkies',/advanced or fell back.*charge/]]],
 'Flyboyz':['Dakkajet','Skyborne Loons',/aircraft.*strategic reserves.*riled up.*\+1 to hit/,[['Pre-battle','either','Skyborne Loons · reserves',/do not count.*strategic reserves/],['Shooting','own','Skyborne Loons',/riled.up aircraft and deffkoptas.*1 to hit/]]],
 'Brute Bosses':['Warboss',"'Ard as Nails",/warboss model is destroyed.*selected to fight.*riled up.*3\+/,[['Fight','either',"'Ard as Nails",/warboss is destroyed.*has fought.*riled up.*3\+/]]],
 'Wurrband':['Weirdboy','Powers of da Waaagh!',/psyker models.*psychic.*\+1 s.*every 5 models.*embarked/,[['Shooting','own','Powers of da Waaagh! · Weirdboy#1',/psychic attacks gain \+1 strength.*per|psychic attacks gain \+1 strength.*groups of five/],['Fight','either','Powers of da Waaagh! · Weirdboy#1',/surviving models in groups of five/]]],
};
assert.deepEqual(primary.map(d=>d.name).sort(),Object.keys(fixtures).sort());
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,legality,sheets]=await Promise.all(['catalog','roster-instances','roster-findings','reminders-11th'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const problems=[];let phases=0;
 for(const det of primary){
  const [unit,name,printed,cues]=fixtures[det.name];
  const rules=source.tables.Detachment_abilities.filter(r=>r.detachment_id===det.id);
  const record=rules.find(r=>words(r.name)===words(name));
  if(!record||!printed.test(words(record.description)))problems.push(det.name+' / published '+name+' / '+words(record?.description));
  const names=[...new Set(['Warboss',unit,...(unit==='Weirdboy'?['Boyz']:[])])];
  let army=roster.individualArmy({...names.reduce((a,u)=>catalog.addSelectionUnit(a,u),catalog.newSelection('Orks')),battleSize2026:'Strike Force',detachments2026:[det.name],warlordId:'Warboss#1'});
  if(unit==='Weirdboy')army=roster.setInstanceAttachment(army,'Weirdboy#1','Boyz#1');
  const illegal=legality.rosterFindings(army).filter(f=>f.severity==='error');
  if(illegal.length)problems.push(det.name+' illegal muster '+JSON.stringify(illegal));
  const active=sheets.generate11thReminders(army),removed=sheets.generate11thReminders({...army,detachments2026:[]});
  for(const [phase,turn,title,details] of cues){
   const match=r=>r.window===phase&&r.turn===turn&&words(r.title)===words(title)&&r.units?.includes(unit+'#1')&&details.test(words(r.summary));
   if(active.filter(match).length!==1||removed.some(match))problems.push(det.name+' / '+phase+' / '+title+' / '+active.filter(r=>words(r.title)===words(title)).map(r=>r.summary).join(' / '));
   phases++;
  }
 }
 assert.deepEqual(problems,[]);
 console.log(primary.length+' current Ork primary detachments compared through '+phases+' source-specific timing and effect cases on legal musters, including removal. Export '+source.tables.Last_update[0].last_update+'; Detachment_abilities SHA-256 '+source.hashes.Detachment_abilities+'.');
}finally{await app.close();}
