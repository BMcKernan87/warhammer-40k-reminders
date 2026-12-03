// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceEquipment} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';

const lord='Overlord#1',marks='Deathmarks#1',hex='Hexmark Destroyer#1',vault='Tesseract Vault#1',monster='C’tan Shard of the Nightbringer#1',imotekh='Imotekh the Stormlord#1';
function muster(){
 let army=individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:['Starshatter Arsenal'],warlordId:lord,units:{
  Overlord:1,Immortals:1,Deathmarks:1,'Hexmark Destroyer':1,'Tesseract Vault':1,'C’tan Shard of the Nightbringer':1,'Imotekh the Stormlord':1,'Flayed Ones':1,
 }});
 army=setInstanceAttachment(army,lord,'Immortals#1');
 return selectUpgrade2026(army,lord,'Dread Majesty');
}
const profiles=(rows:ReturnType<typeof generate11thReminders>,id:string,phase:string,turn:string)=>rows.filter(r=>r.title.startsWith(id+' · ')&&/weapon (abilities|profiles)$/.test(r.title)&&r.window===phase&&r.turn===turn).map(r=>r.summary).join(' ');
it('distinguishes the objective bonus, paid Stratagem, aura and normal versus snap reactions on the actual weapon rows',()=>{
 const rows=generate11thReminders(muster());
 const own=profiles(rows,marks,'Shooting','own'),fight=profiles(rows,'Immortals#1','Fight','either');
 for(const text of [own,fight]){
  expect(text).toContain('Relentless Onslaught adds 1 to the Hit roll');
  expect(text).toContain('Merciless Reclamation (2CP)');
  expect(text).toContain('Dread Majesty lets this formation re-roll Hit and Wound rolls of 1 while within 6″ of '+lord);
 }
 expect(own).toContain('shoots in your Shooting phase');
 expect(fight).toContain('fights in either Fight phase');
 const hunters=rows.find(r=>r.title.startsWith(marks)&&r.title.includes('Hyperspace Hunters'))!.summary;
 const reply=rows.find(r=>r.title.startsWith(hex)&&r.title.includes('Multi-threat Eliminator'))!.summary;
 for(const t of [hunters,reply]){
  expect(t).toContain('Relentless Onslaught adds 1 to the Hit roll');
  expect(t).toContain('Dread Majesty lets this formation re-roll Hit and Wound');
  expect(t).not.toContain('Merciless Reclamation');
 }
 expect(reply).toContain('18″, A 6, BS 2+');
 const snap=profiles(rows,marks,'Movement','opponent');
 expect(snap).toContain('Dread Majesty lets this formation re-roll Wound rolls of 1');
 expect(snap).not.toMatch(/Relentless Onslaught adds|Merciless Reclamation|re-roll Hit/);
 expect(profiles(rows,'Flayed Ones#1','Fight','either')).toContain('Dread Majesty lets this formation re-roll Hit rolls of 1');
});
it('uses model and formation exclusions separately, includes the one-shot arrow and limits each chosen Vault power',()=>{
 let a=muster();
 a=setInstanceEquipment(a,lord,'Tachyon arrow and Overlord’s blade');
 const rows=generate11thReminders(a);
 const arrow=rows.find(r=>r.title.startsWith(lord)&&r.title.toLowerCase().includes('tachyon')&&r.window==='Shooting'&&r.turn==='own');
 expect(arrow?.summary).toContain('Merciless Reclamation (2CP)');
 const powers=rows.find(r=>r.title.startsWith(vault)&&r.summary.includes('Available powers:'))!.summary;
 expect(powers).toContain('Relentless Onslaught adds 1 to the Hit roll for Antimatter Meteor, Time’s Arrow');
 expect(powers).toContain('If firing Antimatter Meteor indirectly');
 expect(powers).not.toMatch(/Merciless Reclamation|Dread Majesty/);
 const night=profiles(rows,monster,'Fight','either');
 expect(night).not.toMatch(/Relentless Onslaught adds|Merciless Reclamation|Dread Majesty/);
 const im=profiles(rows,imotekh,'Shooting','own');
 expect(im).toContain('Relentless Onslaught adds 1 to the Hit roll for Staff of the Destroyer');
 expect(im).not.toContain('Hit roll for Gauntlet of Fire');
});
it('removes a dead or unselected Majesty bearer while preserving the active detachment rule',()=>{
 const a=muster(),roster=expandRoster(a);
 for(const live of [roster.filter(s=>s.id!==lord),roster.map(s=>s.id===lord?{...s,models:0}:s)]){
  const text=profiles(necronDatasheetReminders2026(a,live),marks,'Shooting','own');
  expect(text).toContain('Relentless Onslaught adds 1');expect(text).not.toContain('Dread Majesty');
 }
 const other=profiles(generate11thReminders({...a,detachments2026:['Canoptek Court']}),marks,'Shooting','own');
 expect(other).not.toMatch(/Relentless Onslaught adds|Merciless Reclamation|Dread Majesty/);
});
