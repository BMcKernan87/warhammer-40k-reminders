import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const source=await loadExport(),tables=source.tables;
const dets=new Map(tables.Detachments.filter(d=>d.faction_id==='ORK'&&!d.type).map(d=>[d.id,d.name]));
const published=tables.Enhancements.filter(e=>dets.has(e.detachment_id));
const plain=s=>String(s??'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]|&rsquo;/g,"'").replace(/[‑–−]/g,'-').replace(/\s+/g,' ').trim().toLowerCase();
const key=s=>plain(s).replace(/\s+upgrade$/,'');
const mek='Big Mek',shokk='Big Mek With Shokk Attack Gun',boss='Warboss',jet='Dakkajet';
// Printed effect, phase-sheet effect and bearer. The purchased weapon table
// and its modes are independently exercised by check-ork-purchased-weapons.
const effects={
 'extra sneaky':['Gretchin',/detection range/, 'Movement',/detection range by 3/],
 "kaptin's hat":[boss,/redeploy.*three.*infantry.*strategic reserves/,'Pre-battle',/redeploy up to three.*infantry.*strategic reserves/],
 'smoky gubbinz':['Warbikers',/not fully visible.*benefit of cover/,'Shooting',/not fully visible.*cover/],
 "targetin' gizmos":['Battlewagon',/big mek.*embarked.*ignores cover.*riled up.*sustained hits 1/,'Shooting',/big mek is embarked.*ignore cover.*sustained hits 1/],
 'da krunch':['Weirdboy',/this model has the following weapon/,'Shooting',/24″.*s 8.*ap -1.*d 1/],
 'kill kommanda':[boss,/attached unit.*infiltrators.*stealth/,'Pre-battle',/attached bearer gains infiltrators.*formation/],
 'cybork boosta':[mek,/\+2.*m\b/,'Movement',/bearer gains 2″ move/],
 'ferocious show-off':[boss,/\+1 a.*11\+ models.*\+2 a/,'Fight',/bearer gains 1 melee attack.*11 surviving.*gain 2/],
 'wimp-kickaz':['Nobz',/desperate escape.*riled up.*hazard rolls/,'Movement',/desperate escape.*riled up.*hazard rolls/],
 'supa-glowy fing':[boss,/anti-infantry 4\+.*devastating wounds.*supa-hazardous.*two hazard rolls/,'Shooting',/anti-infantry 4\+.*devastating wounds.*two hazard rolls/],
 'glory hog':['Beastboss',/fall-back.*eligible to declare a charge/,'Charge',/falls back.*eligible to charge/],
 'mekwaaagh! mastermind':[mek,/this unit is riled up/,'Fight',/whole unit is riled up.*5\+ invulnerable/],
 "headwoppa's killchoppa":[boss,/charge move.*this model.s melee attacks.*\+1 ap/,'Fight',/charged this turn.*bearer.s melee ap by 1/],
 'surly as a squiggoth':[boss,/end of a phase.*destroyed.*2\+.*unengaged.*3 wounds/,'Fight',/once per battle per army.*2\+.*unengaged.*3 wounds/],
 'flyboss':[jet,/character.*ingress move.*6.*riled up/,'Movement',/ingress move.*aircraft and deffkoptas within 6″.*riled up/],
 'minefield detail':['Gretchin',/not embarked.*scouts 6/,'Pre-battle',/scouts 6″.*not embarked/],
 'competitive streak':['Deffkilla Wartrike',/re-roll charge rolls/,'Charge',/re-roll charge rolls/],
 "targetin' squigs":[boss,/excluding.*torrent.*\+3/,'Shooting',/3″ range.*other than torrent/],
 'dreadherder':[mek,/within 3.*excluding big mek.*lone operative.*re-roll hit rolls of 1/,'Fight',/selected by dreadherder.*re-roll hit rolls of 1.*turn ends/],
 'temperamental shokka':[shokk,/torrent.*destroyed.*\+1 a.*sustained hits 2/,'Shooting',/torrent.*bearer dies.*one attack.*sustained hits 2/],
 "da boss is watchin'":[boss,/once per battle.*riled up until the start of your next turn/,'Movement',/once per battle per army.*riled up until the start/],
 'it came from da drops':['Beastboss on Squigosaur',/this model has \+1 t/,'Fight',/bearer has \+1 toughness/],
 'supa-snazz dakka':['Flash Gitz',/snazzgun.*rapid fire 1/,'Movement',/overwatch.*snazzgun.*half range/],
 'tellyporta boss':['Warboss In Mega Armour',/excluding vehicle.*deep strike/,'Movement',/arriving from reserves.*deep strike/],
 "'ardboyz":['Boyz',/unit has 4\+ sv/,'Movement',/upgraded boyz unit has a 4\+ save/],
 'boss boomer':['Battlewagon',/warboss model is embarked.*intimidating motivation.*keep huntin/,'Movement',/embarked warboss.*intimidating motivation/],
 "brutal but kunnin'":[boss,/model.s melee attacks have \+1 d/,'Fight',/bearer.s melee attacks gain \+1 damage/],
 'impulsive recon':[jet,/first movement phase.*ingress move/,'Movement',/ingress move in your first movement/],
 'throat-slittas':['Stormboyz',/lethal hits.*non-monster.*vehicle/,'Fight',/melee attacks gain lethal hits.*non-monster.*non-vehicle/],
 "'eadbanger":['Weirdboy',/this model has the following weapon/,'Shooting',/24″.*s 9.*ap -3.*d 3/],
 'blitzboss':[boss,/excluding walker.*embarked.*\+2.*5\+ insv/,'Movement',/carrying this warboss.*5\+ invulnerable/],
 'enhanced runt-maw':[shokk,/when this unit has shot.*hit.*start of your next turn.*leadership rolls/,'Command',/hit and infested.*leadership rolls.*start of your next turn/],
 'warphead':['Weirdboy',/deadly demise d6.*psyker level 2|psyker level 2.*deadly demise d6/,'Pre-battle',/psyker level 2 and deadly demise d6.*re-roll psychic rolls/],
 "kunnin' but brutal":[boss,/fall-back.*eligible to shoot.*declare a charge/,'Shooting',/fell back.*eligible to shoot/],
 'proper killy':[boss,/re-roll hit rolls of 1/,'Fight',/bearer can re-roll hit rolls of 1/],
 'follow me ladz':[boss,/unit has \+2.*m\b/,'Movement',/bearer.s unit has \+2″ move/],
 "morgog's finkin' cap":[boss,/once per battle.*opponent.s movement phase.*normal move.*riled up.*re-roll/,'Movement',/once per battle per army.*unengaged.*riled up.*re-roll/],
 'da gobshot thunderbuss':[boss,/this model has the following weapon/,'Shooting',/24″.*a 6.*s 7.*ap -2.*d 2/],
};
assert.deepEqual(published.map(r=>key(r.name)).sort(),Object.keys(effects).sort());
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,upgrades,prices,legality,sheets]=await Promise.all(['catalog','roster-instances','upgrades-2026','datasheets-2026','roster-findings','reminders-11th'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const errors=[];
 for(const printed of published){
  const name=key(printed.name),[unit,clause,phase,visible]=effects[name],det=dets.get(printed.detachment_id);
  if(!clause.test(plain(printed.description)))errors.push(name+' / source '+plain(printed.description));
  const additions={
   "targetin' gizmos":[mek], 'kill kommanda':['Kommandos'],'dreadherder':['Deff Dread'],'blitzboss':['Battlewagon'],
  };
  const names=[...new Set([boss,'Boyz',unit,...(additions[name]??[])])];
  let base=roster.individualArmy({...names.reduce((a,n)=>catalog.addSelectionUnit(a,n),catalog.newSelection('Orks')),battleSize2026:'Strike Force',detachments2026:[det],warlordId:boss+'#1'});
  const id=unit+'#1';
  if(unit==='Weirdboy'||unit===boss&&name!=='kill kommanda')base=roster.setInstanceAttachment(base,id,'Boyz#1');
  const title=upgrades.eligibleUpgrades2026(base,unit).find(e=>key(e.name)===name)?.name;
  if(!title){errors.push(name+' unavailable in builder for '+unit);continue;}
  let bought=upgrades.selectUpgrade2026(base,id,title);
  if(name==='kill kommanda')bought=roster.setInstanceAttachment(bought,id,'Kommandos#1');
  const findings=legality.rosterFindings(bought).filter(r=>r.severity==='error');
  if(findings.length)errors.push(name+' illegal muster '+JSON.stringify(findings));
  const before=prices.rosterCost2026(base).entries.find(e=>e.id===id),after=prices.rosterCost2026(bought).entries.find(e=>e.id===id);
  if(!after||!before||after.points-before.points!==Number(printed.cost))errors.push(name+' / published '+printed.cost+' points');
  const card=r=>r.window===phase&&plain(r.title).includes(name)&&visible.test(plain(r.summary));
  const rows=sheets.generate11thReminders(bought),removed=sheets.generate11thReminders(upgrades.selectUpgrade2026(bought,id,null));
  if(!rows.some(card)||removed.some(card))errors.push(name+' / '+phase+' / '+rows.filter(r=>plain(r.title).includes(name)).map(r=>r.summary).join(' / '));
 }
 assert.deepEqual(errors,[]);
 console.log(published.length+' Ork enhancements/upgrades checked at the printed bearer price, using a legal builder selection, a source-matched phase effect and removal. Export '+tables.Last_update[0].last_update+'; Enhancements SHA-256 '+source.hashes.Enhancements+'.');
}finally{await app.close();}
