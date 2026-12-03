import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createServer} from 'vite';

// 2026-12-02 comparison. Read the printed Transport and both point rows
// directly, independently of the configuration used by the application.
const cards=[
 ['Grey Knights','Rhino','grey-knights/Rhino',70,80,['12 Grey Knights Infantry models','cannot transport Terminator models']],
 ['Grey Knights','Razorback','grey-knights/Razorback',75,85,['6 Grey Knights Infantry models','cannot transport Terminator models']],
 ['Adeptus Mechanicus','Skorpius Dunerider','adeptus-mechanicus/Skorpius-Dunerider',75,85,['12 Adeptus Mechanicus Infantry models','cannot transport Jump Pack, Kataphron or Sydonian Skatros models']],
 ['Adeptus Custodes','Anathema Psykana Rhino','adeptus-custodes/Anathema-Psykana-Rhino',70,80,['12 Anathema Psykana Infantry models']],
 ['Imperial Agents','Imperial Rhino','imperial-agents/Imperial-Rhino-1',65,75,['12 Agents of the Imperium Infantry models','cannot transport Terminator or Officio Assassinorum models']],
 ['Imperial Agents','Inquisitorial Chimera','imperial-agents/Inquisitorial-Chimera',60,70,['13 Inquisitor Infantry and Inquisitorial Agent models','cannot transport Terminator models']],
 ['Imperial Agents','Sisters of Battle Immolator','imperial-agents/Sisters-of-Battle-Immolator',90,100,['6 Ordo Hereticus Infantry models','as equal a number of models as possible','must start the battle embarked','per Twin multi-melta','1 model 105','1 model 115']],
];
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const server=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,prices,sheet]=await Promise.all(['catalog','roster-instances','datasheets-2026','reminders-11th'].map(p=>server.ssrLoadModule('/src/'+p+'.ts')));
 const build=(faction,units)=>roster.individualArmy({...catalog.newSelection(faction),units,battleSize2026:'Incursion'});
 for(const [faction,unit,path,first,fourth,clauses] of cards){
  const url='https://wahapedia.ru/wh40k11ed/factions/'+path;
  const html=clean(execFileSync('curl',['--fail','--silent','--show-error','--location','--retry','2','--connect-timeout','12','--max-time','40',url],{encoding:'utf8',maxBuffer:10*1024*1024}));
  for(const clause of ['11th edition',...clauses,'1 model '+first,'1 model '+fourth])assert(html.includes(clean(clause)),unit+' — check '+clause+' at '+url);
  assert.deepEqual(prices.rosterCost2026(build(faction,{[unit]:4})).entries.map(r=>r.points),[first,first,first,fourth],unit+' paid copy prices');
 }
 const reserve=army=>sheet.generate11thReminders(army).find(r=>r.title==='Declare Strategic Reserves');
 const grey=roster.setInstanceModelCount(build('Grey Knights',{'Stormhawk Interceptor':2,Rhino:1,Razorback:1,'Strike Squad':1,'Purgation Squad':1,'Grand Master':1,'Brotherhood Chaplain':1}),'Strike Squad#1',10);
 assert.equal(prices.rosterCost2026(grey).total,1000);
 const row=reserve(grey);
 assert(row.summary.includes('Rhino#1 (640 points)')&&row.summary.includes('Razorback#1 (510 points)'));
 assert.deepEqual(row.units.sort(),['Brotherhood Chaplain#1','Grand Master#1']);
 const split=build('Grey Knights',{'Stormhawk Interceptor':2,'Sisters of Battle Immolator':1,'Imperial Rhino':1,'Sisters of Battle Squad':1,'Grand Master':1});
 assert(reserve(split).summary.includes('Sisters of Battle Squad#1 (600 points)'));
 assert(reserve({...split,battleSize2026:'Strike Force'}).units.includes('Sisters of Battle Immolator#1'));
 console.log('Seven 11th-edition carrier cards match capacities, exclusions and first/fourth prices. The generated 1,000-point Grey Knights and allied split reserve declarations match.');
}finally{await server.close();}
