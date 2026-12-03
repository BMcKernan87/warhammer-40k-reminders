// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceEquipment} from '../src/roster-instances';
import {rosterFindings} from '../src/roster-findings';
import {selectUpgrade2026} from '../src/upgrades-2026';

const lord='Overlord#1',joined='Immortals#2';
function muster(){
 let army=individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:["The Phaeron's Armoury"],
   warlordId:lord,units:{Overlord:1,Immortals:2,Monolith:1,Obelisk:1,'Tesseract Vault':1}});
 army=setInstanceAttachment(army,lord,joined);
 army=setInstanceEquipment(army,lord,'Tachyon arrow and Overlord’s blade');
 return selectUpgrade2026(army,lord,'Prelocational Optimiser');
}
const row=(rows:ReturnType<typeof generate11thReminders>,id:string,window:string)=>rows.find(r=>r.title.startsWith(id+' · Ranged weapon')&&r.window===window)?.summary;
it('changes the AP of the actual Obelisk and Vault spheres without applying the Stratagem to a Vault power or a Monolith',()=>{
 const army=muster(),rows=generate11thReminders(army);
 expect(rosterFindings(army).filter(f=>f.severity==='error')).toEqual([]);
 expect(row(rows,'Obelisk#1','Shooting')).toContain('Cosmic Storm (1CP) improves Tesla sphere to AP -1');
 expect(row(rows,'Tesseract Vault#1','Shooting')).toContain('Cosmic Storm (1CP) improves Tesla spheres to AP -1');
 expect(row(rows,'Monolith#1','Shooting')).not.toContain('Cosmic Storm');
 const power=rows.find(r=>r.title.startsWith('Tesseract Vault#1')&&r.summary.includes('Available powers:'));
 expect(power?.summary).toBeTruthy();
 expect(power?.summary).not.toContain('Cosmic Storm');
 expect(row(generate11thReminders({...army,detachments2026:[]}),'Obelisk#1','Shooting')).not.toContain('Cosmic Storm');
});
it('keeps the earlier gate use for the original armed formation and one-shot arrow, without transferring it to another copy or snap shots',()=>{
 const army=muster(),roster=expandRoster(army);
 for(const live of [roster,roster.filter(s=>s.unit!=='Monolith')]){
  const rows=necronDatasheetReminders2026(army,live);
  expect(row(rows,joined,'Shooting')).toMatch(/used a Monolith’s Eternity Gate this turn.*Prelocational Optimiser.*Lethal Hits or Sustained Hits 1/);
  const arrow=rows.find(r=>r.title.startsWith(lord)&&/Tachyon arrow/i.test(r.title)&&r.window==='Shooting'&&r.turn==='own');
  expect(arrow?.summary).toContain('Prelocational Optimiser');
  expect(row(rows,joined,'Movement')).not.toContain('Prelocational Optimiser');
  expect(row(rows,'Immortals#1','Shooting')).not.toContain('Prelocational Optimiser');
 }
 const withoutBearer=necronDatasheetReminders2026(army,roster.filter(s=>s.id!==lord));
 expect(row(withoutBearer,joined,'Shooting')).not.toContain('Prelocational Optimiser');
 const noGate={...army,instances:roster.filter(s=>s.unit!=='Monolith'),units:{...army.units,Monolith:0}};
 expect(row(generate11thReminders(noGate),joined,'Shooting')).not.toContain('Prelocational Optimiser');
});
