// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceEquipment} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {rosterFindings} from '../src/roster-findings';

const id=(name:string)=>name+'#1';
const muster=(det:string,units:Record<string,number>,warlord:string)=>individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:[det],units,warlordId:id(warlord)});
const profile=(rows:ReturnType<typeof generate11thReminders>,member:string,phase:string,turn:string)=>rows.filter(r=>r.title.startsWith(member+' · ')&&/weapon (abilities|profiles)$/.test(r.title)&&r.window===phase&&r.turn===turn).map(r=>r.summary).join(' ');
const legal=(army:ReturnType<typeof muster>)=>expect(rosterFindings(army).filter(f=>f.severity==='error')).toEqual([]);

it('applies Command Protocols to normal return fire, and Conquering Tyrant only to eligible own-phase attacks within the actual weapon half range',()=>{
 const lord=id('Overlord'),joined=id('Immortals'),unled='Immortals#2';
 let army=muster('Awakened Dynasty',{Overlord:1,Immortals:2,Deathmarks:1},'Overlord');
 army=setInstanceAttachment(army,lord,joined);
 army=setInstanceEquipment(army,lord,'Tachyon arrow and Overlord’s blade');
 legal(army);
 const rows=generate11thReminders(army);
 const ordinary=profile(rows,joined,'Shooting','own'),reaction=profile(rows,joined,'Shooting','opponent');
 expect(ordinary).toContain('within 12″ re-roll any Hit roll');
 expect(reaction).toContain('Command Protocols adds 1 to the Hit roll');
 expect(reaction).not.toContain('Conquering Tyrant');
 expect(profile(rows,unled,'Shooting','own')).toContain('within 12″ re-roll Hit rolls of 1');
 expect(profile(rows,unled,'Shooting','own')).not.toContain('Command Protocols');
 expect(profile(rows,joined,'Movement','opponent')).not.toMatch(/Command Protocols|Conquering Tyrant/);
 const arrow=rows.find(r=>r.title.startsWith(lord)&&r.title.toLowerCase().includes('tachyon')&&r.window==='Shooting'&&r.turn==='own');
 expect(arrow?.summary).toContain('within 36″ re-roll any Hit roll');
 expect(profile(rows,id('Deathmarks'),'Shooting','own')).toContain('within 18″ re-roll Hit rolls of 1');
 const noLeader=necronDatasheetReminders2026(army,expandRoster(army).filter(s=>s.id!==lord));
 expect(profile(noLeader,joined,'Shooting','own')).toContain('within 12″ re-roll Hit rolls of 1');
});

it('resolves Hungry Void after Orikan’s multiplication and limits its AP improvement to led formations',()=>{
 const orikan=id('Orikan the Diviner'),imm=id('Immortals');
 let army=muster('Awakened Dynasty',{'Orikan the Diviner':1,Immortals:2},'Orikan the Diviner');
 army=setInstanceAttachment(army,orikan,imm);
 legal(army);
 const rows=generate11thReminders(army);
 expect(profile(rows,orikan,'Fight','either')).toContain('S 5 (S 13 if The Stars Are Right is also active) and AP -4');
 expect(profile(rows,imm,'Fight','either')).toContain('S 5 and AP -1');
 expect(profile(rows,'Immortals#2','Fight','either')).toContain('Hungry Void (1CP) before fighting, S 5');
 expect(profile(rows,'Immortals#2','Fight','either')).not.toContain('its AP improvement');
 const alone=necronDatasheetReminders2026(army,expandRoster(army).filter(s=>s.id!==imm));
 expect(profile(alone,orikan,'Fight','either')).toContain('S 13 if The Stars Are Right is also active) and AP -4');
});

it('combines the closest-target and Critical Wound AP on actual Destroyer guns, including reaction fire, and drops the upgrade with its source',()=>{
 const lord=id('Lokhust Lord'),body=id('Lokhust Heavy Destroyers');
 let army=muster('Annihilation Legion',{'Lokhust Lord':1,'Lokhust Heavy Destroyers':2,Deathmarks:1},'Lokhust Lord');
 army=setInstanceAttachment(army,lord,body);
 army=setInstanceEquipment(army,body,'Gauss destructor');
 army=setInstanceEquipment(army,'Lokhust Heavy Destroyers#2','Enmitic exterminator');
 army=selectUpgrade2026(army,lord,'Ingrained Superiority');legal(army);
 const rows=generate11thReminders(army);
 for(const [phase,turn] of [['Shooting','own'],['Movement','opponent']]){
  const r=profile(rows,body,phase,turn);
  expect(r).toContain('closest eligible target, Annihilation Protocol gives AP -5 (AP -6 if you also score a Critical Wound');
  expect(profile(rows,'Lokhust Heavy Destroyers#2',phase,turn)).toContain('Annihilation Protocol gives AP -2');
  expect(profile(rows,'Lokhust Heavy Destroyers#2',phase,turn)).not.toContain('Ingrained Superiority');
  expect(profile(rows,id('Deathmarks'),phase,turn)).not.toContain('Annihilation Protocol');
 }
 expect(profile(rows,body,'Fight','either')).not.toContain('Annihilation Protocol');
 const afterLoss=necronDatasheetReminders2026(army,expandRoster(army).filter(m=>m.id!==lord));
 expect(profile(afterLoss,body,'Shooting','own')).toContain('Annihilation Protocol gives AP -5');
 expect(profile(afterLoss,body,'Shooting','own')).not.toContain('Ingrained Superiority');
});
