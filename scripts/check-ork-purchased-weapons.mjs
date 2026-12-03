import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const source=await loadExport();
const rows=source.tables.Enhancements;
const plain=s=>(s??'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/gi,' ').replace(/&quot;|&#34;|&#8243;/g,'"').replace(/[−–‑]/g,'-').replace(/\s+/g,' ').trim();
async function publishedPage(path){
 for(const host of ['wahapedia.ru','www.wahapedia.ru']){
  const response=await fetch('https://'+host+'/wh40k11ed/'+path,{signal:AbortSignal.timeout(35000)}).catch(()=>undefined);
  if(response?.ok)return plain(await response.text()).replace(/&(?:rsquo|lsquo|apos);|&#(?:39|8217);|[’‘]/gi,"'").replace(/&minus;|&#8722;/gi,'-').toLowerCase();
 }
 throw Error('Current 11e page unavailable: '+path);
}
const [faction,core]=await Promise.all([publishedPage('factions/orks/'),publishedPage('the-rules/core-rules/')]);
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,upgrades,costs,reminders]=await Promise.all(['catalog','roster-instances','upgrades-2026','datasheets-2026','reminders-11th'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const make=(det,...units)=>roster.individualArmy({...units.reduce((a,u)=>catalog.addSelectionUnit(a,u),catalog.newSelection('Orks')),detachments2026:[det]});
 for(const [key,det,bearer,stats,cost,keywords] of [
  ['000011155002','Wurrband','Weirdboy',[24,3,4,5,-1,1],10,['Blast 3','Hazardous','Lethal Hits','Psychic']],
  ['000011155003','Wurrband','Weirdboy',[24,2,4,6,-3,3],15,['Hazardous','Precision','Psychic']],
  ['000011148007','Brute Bosses','Warboss',[24,6,4,7,-2,2],20,['Lethal Hits','Rapid Fire 6']],
 ]){
  const printed=rows.find(r=>r.id===key);assert(printed);
  assert.equal(Number(printed.cost),cost);
  assert.match(plain(printed.description),/this model has the following weapon/i);
  const statsPattern=stats.map((n,i)=>String(n)+(i===0?'["″]?':i===2?'\\+?':'')).join('\\s+');
  const name=printed.name.toLowerCase().replace(/[’‘]/g,"'");
  const near=[...faction.matchAll(new RegExp(name,'g'))].map(m=>faction.slice(m.index,m.index+300));
  const table=near.find(t=>new RegExp(statsPattern).test(t)&&keywords.every(word=>t.includes(word.toLowerCase())));
  assert.ok(table,'Rendered enhancement weapon table differs for '+printed.name+': '+near.slice(-2).join(' / '));
  const army=make(det,bearer,'Boyz','Trukk'),who=bearer+'#1';
  const joined=roster.setInstanceAttachment(army,who,'Boyz#1');
  const bought=upgrades.selectUpgrade2026(joined,who,printed.name);
  assert.equal(costs.rosterCost2026(bought).total-costs.rosterCost2026(joined).total,cost);
  const sheet=reminders.generate11thReminders(bought),gun=sheet.filter(r=>r.title===who+' · '+printed.name);
  assert.equal(gun.length,2);
  for(const [phase,turn] of [['Movement','opponent'],['Shooting','own']]){
   const actual=gun.find(r=>r.window===phase&&r.turn===turn);
   assert(actual&&actual.units.length===1&&actual.units[0]===who);
   const [range,attacks,skill,strength,ap,damage]=stats;
   const expectedS=det==='Wurrband'?(strength+3)+' (Wurrband, printed '+strength+')':strength;
   assert(actual.summary.includes(range+'″, A '+attacks+', BS '+skill+'+, S '+expectedS+', AP '+ap+', D '+damage));
   assert.equal(actual.summary.includes('Lethal Hits'),phase==='Shooting'&&keywords.includes('Lethal Hits'));
  }
  assert(sheet.find(r=>r.title.startsWith('Trukk#1 · Firing Deck'))?.summary.includes(printed.name));
  const removed=reminders.generate11thReminders(upgrades.selectUpgrade2026(bought,who,null));
  assert(!removed.some(r=>r.title===who+' · '+printed.name||r.title.startsWith('Trukk#1 · Firing Deck')&&r.summary.includes(printed.name)));
 }
 const squigs=rows.find(r=>r.id==='000011140003'),snazz=rows.find(r=>r.id==='000011132003');
 assert.match(plain(squigs.description),/unit.*ranged attacks.*excluding.*torrent.*\+3/i);
 assert.match(plain(snazz.description),/unit.*snazzgun.*rapid fire 1/i);
 const showoffs=source.tables.Stratagems.find(r=>r.id==='000011133004');
 assert.match(plain(showoffs.description),/opponent.*shooting phase.*hit by those attacks.*normal shooting.*only target that enemy/i);
 const base=roster.setInstanceAttachment(make('Wreckas','Big Mek','Flash Gitz','Trukk'),'Big Mek#1','Flash Gitz#1');
 const bought=upgrades.selectUpgrade2026(base,'Flash Gitz#1',snazz.name);
 assert.equal(costs.rosterCost2026(bought).total-costs.rosterCost2026(base).total,Number(snazz.cost));
 const sheet=reminders.generate11thReminders(bought);
 const reactive=sheet.find(r=>r.title==='Flash Gitz#1 · Gun-Crazy Show-offs · weapon profiles');
 assert.equal(reactive?.turn,'opponent');
 assert.equal(reactive.summary.match(/Rapid Fire 1 \(/g)?.length,3);
 assert.match(core,/flash gitz.{0,90}supa-snazz dakka.{0,90}big mek.{0,90}trukk.{0,200}finderz keeperz.{0,120}more dakka.{0,100}supa-snazz dakka/i);
 const deck=sheet.find(r=>r.title.startsWith('Trukk#1 · Firing Deck'));
 assert.match(deck.summary,/passengers keep Finderz Keeperz, More Dakka, Supa-snazz Dakka for attacks made by their own unit/);
 console.log('Three purchased guns checked against their printed weapon tables and points in both firing windows and Firing Deck. Also checked Targetin’ Squigs, Supa-snazz Dakka and Gun-Crazy Show-offs against the current Ork export '+source.tables.Last_update[0].last_update+'; Enhancements SHA-256 '+source.hashes.Enhancements+'.');
}finally{await app.close();}
