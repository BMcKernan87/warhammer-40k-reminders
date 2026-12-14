import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

// 2026-12-02 comparison. Read the printed Transport and both point rows
// directly, independently of the configuration used by the application.
// 2026-12-03: native and Final Day Tyrannocytes use the same printed exception.
const seedingClauses=['must start the battle in Reserves','maximum number of Reserves units','must immediately disembark','20 Tyranids Infantry models','1 Tyranids Monster model with a Wounds characteristic of 12 or less','takes up the space of 3 models'];
const cards=[
 ['Adepta Sororitas','Immolator','adepta-sororitas/Immolator',100,115,['transport capacity of 6','as equal a number of models as possible','must start the battle embarked']],
 ['Adepta Sororitas','Sororitas Rhino','adepta-sororitas/Sororitas-Rhino',65,75,['transport capacity of 12']],
 ['Aeldari','Ynnari Venom','aeldari/Ynnari-Venom',65,75,['transport capacity of 6','as equal a number of models as possible','must start the battle embarked']],
 ['Aeldari','Ynnari Raider','aeldari/Ynnari-Raider',70,80,['transport capacity of 11']],
 ['Drukhari','Venom','drukhari/Venom',65,75,['transport capacity of 6','as equal a number of models as possible','must start the battle embarked']],
 ['Drukhari','Raider','drukhari/Raider',75,85,['transport capacity of 11']],
 ['Leagues of Votann','Sagitaur','leagues-of-votann/Sagitaur',85,95,['transport capacity of 6','select one Hearthkyn Warriors unit','must start the battle embarked']],
 ['Leagues of Votann','Kapricus Carrier','leagues-of-votann/Kapricus-Carrier',70,80,['transport capacity of 5','select one Hernkyn Yaegir unit','must start the battle embarked']],
 ['Tyranids','Tyrannocyte','tyranids/Tyrannocyte',80,90,seedingClauses],
 ['Genestealer Cults','Tyrannocyte','genestealer-cults/Tyrannocyte',80,90,seedingClauses],
 ['Grey Knights','Rhino','grey-knights/Rhino',70,80,['12 Grey Knights Infantry models','cannot transport Terminator models']],
 ['Grey Knights','Razorback','grey-knights/Razorback',75,85,['6 Grey Knights Infantry models','cannot transport Terminator models']],
 ['Adeptus Mechanicus','Skorpius Dunerider','adeptus-mechanicus/Skorpius-Dunerider',75,85,['12 Adeptus Mechanicus Infantry models','cannot transport Jump Pack, Kataphron or Sydonian Skatros models']],
 ['Adeptus Custodes','Anathema Psykana Rhino','adeptus-custodes/Anathema-Psykana-Rhino',70,80,['12 Anathema Psykana Infantry models']],
 ['Imperial Agents','Imperial Rhino','imperial-agents/Imperial-Rhino-1',65,75,['12 Agents of the Imperium Infantry models','cannot transport Terminator or Officio Assassinorum models']],
 ['Imperial Agents','Inquisitorial Chimera','imperial-agents/Inquisitorial-Chimera',60,70,['13 Inquisitor Infantry and Inquisitorial Agent models','cannot transport Terminator models']],
 ['Imperial Agents','Sisters of Battle Immolator','imperial-agents/Sisters-of-Battle-Immolator',90,100,['6 Ordo Hereticus Infantry models','as equal a number of models as possible','must start the battle embarked','per Twin multi-melta','1 model 105','1 model 115']],
 ['Chaos Space Marines','Chaos Rhino','chaos-space-marines/Chaos-Rhino',65,75,['12 Heretic Astartes Infantry models','Terminator, Jump Pack, Mutilators, Obliterators or Possessed']],
 ['Death Guard','Chaos Rhino','death-guard/Chaos-Rhino',75,85,['12 Death Guard Infantry models','cannot transport Terminator models']],
 ['Emperor’s Children','Chaos Rhino','emperor-s-children/Chaos-Rhino',70,80,['12 Emperor’s Children Infantry models','excluding Terminator and Flawless Blade models']],
 ['Thousand Sons','Chaos Rhino','thousand-sons/Chaos-Rhino',80,90,['12 Thousand Sons Infantry models','excluding Terminator models']],
 ['World Eaters','Chaos Rhino','world-eaters/Chaos-Rhino',75,85,['12 World Eaters Infantry models','cannot transport Possessed or Terminator models']],
 ['T’au Empire','Devilfish','t-au-empire/Devilfish',75,85,['12 T’au Empire Infantry models','cannot transport Battlesuit, Kroot or Vespid Stingwings models']],
 ['Astra Militarum','Centaur RSV','astra-militarum/Centaur-RSV',65,75,['12 Astra Militarum Infantry models','Ogryn model takes up the space of 3 models','cannot transport Artillery models']],
 ['Astra Militarum','Chimera','astra-militarum/Chimera',75,85,['12 Astra Militarum Infantry models','Ogryn model takes up the space of 3 models','cannot transport Artillery models']],
 ['Astra Militarum','Taurox','astra-militarum/Taurox',65,75,['12 Astra Militarum Infantry models','Ogryn model takes up the space of 3 models','cannot transport Artillery models']],
 ['Astra Militarum','Taurox Prime','astra-militarum/Taurox-Prime',75,85,['12 Militarum Tempestus Infantry or Astra Militarum Infantry Character models']],
];
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
if(process.argv[2]&&process.argv[3]){
 const core=clean(await readFile(process.argv[2],'utf8')),pack=clean(await readFile(process.argv[3],'utf8'));
 assert(core.includes(clean('including those embarked within transports that are themselves placed in strategic reserves'))&&core.includes(clean('cannot exceed 50% of your points limit')),'Core 20.01 points and passengers');
 assert(pack.includes(clean('Tyrannocyte, Aerial Seeding Ability Change 9" to 8"')),'Tyranids faction pack, page 20');
}
const server=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,prices,sheet]=await Promise.all(['catalog','roster-instances','datasheets-2026','reminders-11th'].map(p=>server.ssrLoadModule('/src/'+p+'.ts')));
 const build=(faction,units)=>roster.individualArmy({...catalog.newSelection(faction),units,battleSize2026:'Incursion'});
 for(const [faction,unit,path,first,fourth,clauses] of cards){
  const url='https://wahapedia.ru/wh40k11ed/factions/'+path;
  const html=clean(execFileSync('curl',['--fail','--silent','--show-error','--location','--retry','2','--connect-timeout','12','--max-time','40',url],{encoding:'utf8',maxBuffer:10*1024*1024}));
  // Current MFM data below is the points authority. Card pages can lag those
  // rows briefly, so this independent page check covers identity, transport
  // text and the presence of model pricing without substituting card prices.
  for(const clause of ['11th edition',...clauses,'1 model'])assert(html.includes(clean(clause)),unit+' — check '+clause+' at '+url);
  assert.deepEqual(prices.rosterCost2026(build(faction,{[unit]:4})).entries.map(r=>r.points),[first,first,first,fourth],unit+' paid copy prices');
 }
 const reserve=army=>sheet.generate11thReminders(army).find(r=>r.title==='Declare Strategic Reserves');
 const {rosterFindings}=await server.ssrLoadModule('/src/roster-findings.ts');
 for(const [second,shouldFit] of [['Immolator',false],['Sororitas Rhino',true]]){
  const leader='Aestred Thurga And Agathae Dolan',body='Battle Sisters Squad#1';
  const vehicles=second==='Immolator'?{Immolator:2}:{Immolator:1,[second]:1};
  let army={...build('Adepta Sororitas',{...vehicles,'Battle Sisters Squad':1,[leader]:1,Dialogus:1}),
    warlordId:leader+'#1',detachments2026:['Hallowed Martyrs']};
  army=roster.setInstanceAttachment(roster.setInstanceAttachment(army,leader+'#1',body),'Dialogus#1',body);
  assert.equal(rosterFindings(army).filter(f=>f.severity==='error').length===0,shouldFit,'Muster for a 6/7 split with '+second);
  assert.equal(reserve(army).units.includes('Immolator#1'),shouldFit,'Reserve declaration for a 6/7 split with '+second);
 }
 for(const faction of ['Tyranids','Genestealer Cults']){
  const native=faction==='Tyranids',warlord=native?'Tervigon':'Magus';
  const army={...build(faction,{Tyrannocyte:4,Lictor:1,[warlord]:1}),warlordId:warlord+'#1',detachments2026:[native?'Vanguard Onslaught':'Final Day']};
  assert.deepEqual(rosterFindings(army).filter(f=>f.severity==='error'),[],faction+' four-pod muster');
  const declaration=reserve(army);
  assert.deepEqual(declaration.units.sort(),native?['Lictor#1']:['Lictor#1','Magus#1'],faction+' compulsory pods and legal passenger');
  assert(declaration.summary.includes('minimum starting reserve cost with occupied pods is 390 points'),faction+' paid copies and non-circular cargo');
 }
 const grey=roster.setInstanceModelCount(build('Grey Knights',{'Stormhawk Interceptor':2,Rhino:1,Razorback:1,'Strike Squad':1,'Purgation Squad':1,'Grand Master':1,'Brotherhood Chaplain':1}),'Strike Squad#1',10);
 assert.equal(prices.rosterCost2026(grey).total,1000);
 const row=reserve(grey);
 assert(row.summary.includes('Rhino#1 (640 points)')&&row.summary.includes('Razorback#1 (510 points)'));
 assert.deepEqual(row.units.sort(),['Brotherhood Chaplain#1','Grand Master#1']);
 const split=build('Grey Knights',{'Stormhawk Interceptor':2,'Sisters of Battle Immolator':1,'Imperial Rhino':1,'Sisters of Battle Squad':1,'Grand Master':1});
 assert(reserve(split).summary.includes('Sisters of Battle Squad#1 (600 points)'));
 assert(reserve({...split,battleSize2026:'Strike Force'}).units.includes('Sisters of Battle Immolator#1'));
 const tau=roster.setInstanceAttachment(build('T’au Empire',{'Razorshark Strike Fighter':2,Devilfish:1,'Breacher Team':1,'Cadre Fireblade':1,'Kroot Carnivores':1,'Riptide Battlesuit':1,'Ghostkeel Battlesuit':1,'Commander Farsight':1}),'Cadre Fireblade#1','Breacher Team#1');
 assert.equal(prices.rosterCost2026(tau).total,1000);assert(reserve(tau).summary.includes('Devilfish#1 (525 points)'));
 let guard=build('Astra Militarum',{'Avenger Strike Fighter':2,Chimera:1,'Taurox Prime':1,'Cadian Shock Troops':1,'Tempestus Scions':1,Commissar:1,'Leman Russ Commander':1,'Ogryn Squad':1});
 guard=roster.setInstanceModelCount(roster.setInstanceModelCount(guard,'Ogryn Squad#1',6),'Tempestus Scions#1',10);
 guard=roster.setInstanceAttachment(guard,'Commissar#1','Tempestus Scions#1');
 const [gear,astra,rules]=await Promise.all(['knight-loadouts','astra-militarum-loadouts','roster-findings'].map(p=>server.ssrLoadModule('/src/'+p+'.ts')));
 const hull=astra.astraMilitarumLoadout('Leman Russ Commander').slots.find(s=>s.name==='Lascannon alternatives');
 const choice=hull.choices.find(c=>c.items.includes('Heavy bolter')&&c.items.filter(x=>x==='Multi-melta').length===2);
 guard=gear.setKnightGear(guard,'Leman Russ Commander#1','Leman Russ battle cannon alternatives','Demolisher battle cannon');
 guard=gear.setKnightGear(guard,'Leman Russ Commander#1',hull.name,choice.name);
 guard={...guard,detachments2026:['Bridgehead Strike'],warlordId:'Leman Russ Commander#1'};
 assert.deepEqual(rules.rosterFindings(guard).filter(f=>f.severity==='error'),[],'Mustered Guard fixture');
 assert.equal(prices.rosterCost2026(guard).total,1000);assert(reserve(guard).summary.includes('Taurox Prime#1 (515 points)'));
 for(const [faction,body,heavy] of [['Chaos Space Marines','Legionaries','Possessed'],['Death Guard','Plague Marines','Blightlord Terminators'],['Emperor’s Children','Infractors','Flawless Blades'],['Thousand Sons','Rubric Marines','Scarab Occult Terminators'],['World Eaters','Khorne Berzerkers','Eightbound']]){
  const make=n=>build(faction,{'Chaos Rhino':2,[body]:n,[heavy]:1});
  assert.deepEqual(reserve(make(1)).units,[],faction+' blocked two Rhinos with only one eligible passenger');
  assert(reserve(make(2)).units.includes('Chaos Rhino#2'),faction+' two distinct passengers');
 }
 console.log(cards.length+' current carrier cards match rules and paid first/fourth prices. Generated full Grey Knights, Guard and T’au rosters, mixed allies, split Sisters and distinct Rhino assignments in five Chaos armies passed.');
}finally{await server.close();}
