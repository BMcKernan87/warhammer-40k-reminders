import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

const review=JSON.parse(await readFile(process.argv[2],'utf8'));
const plain=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/\s+/g,' ').toLowerCase().trim();
const key=s=>plain(s).replace(/[^a-z0-9]/g,'');
assert.equal(review.edition,11);
function clause(table,name,regex){
 const rule=table.find(r=>key(r.name)===key(name));
 assert.match(plain(rule?.description),regex,name);
}
clause(review.detachmentAbilities,'Command Protocols',/character.*leading.*add 1.*hit roll/);
clause(review.detachmentAbilities,'Annihilation Protocol',/destroyer cult unit.*ranged attack.*closest eligible target.*armour penetration/);
clause(review.stratagems,'Protocol of the Conquering Tyrant',/your shooting phase.*half range.*re.roll a hit roll of 1.*character.*leading.*re.roll the hit roll/);
clause(review.stratagems,'Protocol of the Hungry Void',/fight phase.*add 1.*strength.*melee weapons.*leading.*armour penetration.*not cumulative/);
const core=(await readFile(process.argv[3],'utf8')).split('\f').map(key);
const page=core.findIndex(p=>p.includes('unmodifiedhitrollof6')&&p.includes('cannotrerollhitrolls'))+1;
assert(page,'Publisher snap-shooting and re-roll restriction');
function gun(unit,name){
 const card=review.records.find(r=>r.unit===unit),weapon=card?.wargear.find(w=>key(w.name)===key(name));
 assert(weapon,unit+' '+name);
 return weapon;
}
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,sheet,upgrades,rules]=await Promise.all(['catalog','roster-instances','reminders-11th','upgrades-2026','roster-findings'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const id=name=>name+'#1';
 const army=(det,units,warlord)=>roster.individualArmy({...catalog.newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:[det],units,warlordId:id(warlord)});
 const checked=a=>{assert.deepEqual(rules.rosterFindings(a).filter(f=>f.severity==='error'),[]);return sheet.generate11thReminders(a)};
 const text=(rows,n,phase,turn)=>rows.filter(r=>r.title.startsWith(n+' · ')&&r.window===phase&&r.turn===turn&&/weapon (?:profiles|abilities)$/.test(r.title)).map(r=>r.summary).join(' ');
 const joined=id('Immortals'),lord=id('Overlord'),orikan=id('Orikan the Diviner');
 let awakened=army('Awakened Dynasty',{Overlord:1,'Orikan the Diviner':1,Immortals:2,'Tesseract Vault':1},'Overlord');
 awakened=roster.setInstanceAttachment(roster.setInstanceAttachment(awakened,lord,joined),orikan,joined);
 awakened=roster.setInstanceEquipment(awakened,lord,'Tachyon arrow and Overlord’s blade');
 const rows=checked(awakened),gauss=gun('Immortals','Gauss blaster'),arrow=gun('Overlord','Tachyon arrow'),staff=gun('Orikan the Diviner','Staff of Tomorrow');
 assert(text(rows,joined,'Shooting','own').includes('within '+Number(gauss.range)/2+'″ re-roll any Hit roll'));
 assert(text(rows,'Immortals#2','Shooting','own').includes('within '+Number(gauss.range)/2+'″ re-roll Hit rolls of 1'));
 assert(text(rows,joined,'Shooting','opponent').includes('Command Protocols adds 1'));
 assert(!text(rows,joined,'Shooting','opponent').includes('Conquering Tyrant'));
 assert(!/Command Protocols|Conquering Tyrant/.test(text(rows,joined,'Movement','opponent')));
 assert(rows.some(r=>r.title.startsWith(lord)&&r.title.toLowerCase().includes('tachyon')&&r.turn==='own'&&r.summary.includes('within '+Number(arrow.range)/2+'″ re-roll any Hit roll')));
 assert(text(rows,orikan,'Fight','either').includes('S '+(Number(staff.s)+1)+' (S '+(3*Number(staff.s)+1)+' if The Stars Are Right is also active) and AP '+(Number(staff.ap)-1)));
 const vault=rows.find(r=>r.title.includes('Powers of the C’tan')).summary;
 const torrent=vault.split('Cosmic Fire (')[1]?.split('Time’s Arrow (')[0];
 assert(torrent&&torrent.includes('Torrent')&&!torrent.includes('Conquering Tyrant'));
 assert(vault.includes('within '+Number(gun('Tesseract Vault','Antimatter Meteor').range)/2+'″ re-roll Hit rolls of 1'));
 let annihilation=army('Annihilation Legion',{'Lokhust Lord':1,'Lokhust Heavy Destroyers':2},'Lokhust Lord');
 const destroyers=id('Lokhust Heavy Destroyers');
 annihilation=roster.setInstanceAttachment(annihilation,id('Lokhust Lord'),destroyers);
 annihilation=roster.setInstanceEquipment(annihilation,destroyers,'Gauss destructor');
 annihilation=upgrades.selectUpgrade2026(annihilation,id('Lokhust Lord'),'Ingrained Superiority');
 const legion=checked(annihilation),nativeAP=Number(gun('Lokhust Heavy Destroyers','Gauss destructor').ap);
 for(const [phase,turn] of [['Shooting','own'],['Movement','opponent']])
  assert(text(legion,destroyers,phase,turn).includes('Annihilation Protocol gives AP '+(nativeAP-1)+' (AP '+(nativeAP-2)+' if you also score a Critical Wound'));
 assert(!text(sheet.generate11thReminders({...annihilation,detachments2026:[]}),destroyers,'Shooting','own').includes('Annihilation Protocol'));
 console.log('Compared two primary rules and two Stratagems with current source profiles on legal Awakened Dynasty and Annihilation Legion armies, including the one-shot arrow, the Vault’s optional powers, Orikan, ordinary return fire, snap fire and cross-rule AP. Export '+review.revision+', Datasheets_wargear SHA-256 '+review.hashes.Datasheets_wargear+', publisher Core p. '+page+'.');
}finally{await app.close();}
