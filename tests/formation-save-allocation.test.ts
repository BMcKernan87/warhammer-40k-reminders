import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection} from '../src/catalog';
import {setRetinue} from '../src/necron-retinues';
import {generate11thReminders} from '../src/reminders-11th';
import {individualArmy,setInstanceAttachment,setInstanceEquipment,setInstanceWargear} from '../src/roster-instances';

const army=(...units:string[])=>individualArmy(units.reduce((a,u)=>addSelectionUnit(a,u),newSelection('Necrons')));
const saveRows=(a:ArmySelection,id:string)=>generate11thReminders(a).filter(r=>r.title===id+' · Save allocation');

describe('printed Core 05.03, 05.04, 19.02–19.04 and 24.28 with current model profiles',()=>{
 it('separates Wraith, retinue and character saves and uses Bodyguard Toughness in both players’ attack windows',()=>{
  let a=army('Canoptek Wraiths','Technomancer','Cryptothralls','Canoptek Wraiths');
  a=setInstanceAttachment(a,'Technomancer#1','Canoptek Wraiths#1');
  a=setRetinue(a,'Cryptothralls#1','Canoptek Wraiths#1');
  const rows=saveRows(a,'Canoptek Wraiths#1');
  expect(rows.map(r=>[r.window,r.turn,r.timing])).toEqual([['Movement','either','during'],['Shooting','either','during'],['Fight','either','during']]);
  for(const r of rows){
   expect(r.units).toEqual(['Canoptek Wraiths#1']);
   expect(r.summary).toContain('Starting Bodyguard Toughness is 6');
   expect(r.summary).toContain('3 × Canoptek Wraiths#1 — W 4, Sv 3+, InSv 4+');
   expect(r.summary).toContain('2 × Cryptothralls#1 — W 3, Sv 3+ / Technomancer#1 (Character) — W 4, Sv 4+.');
   expect(r.summary).toMatch(/Wounded non-Character groups go first.+wounded Characters before unwounded Characters/);
  }
  expect(saveRows(a,'Canoptek Wraiths#2')).toEqual([]);
 });
 it('a living Orikan grants the 4+ save only inside his actual formation, including the other attached Character',()=>{
  let a=army('Orikan the Diviner','Royal Warden','Necron Warriors','Necron Warriors');
  a=setInstanceAttachment(a,'Orikan the Diviner#1','Necron Warriors#1');
  a=setInstanceAttachment(a,'Royal Warden#1','Necron Warriors#1');
  const line=saveRows(a,'Necron Warriors#1')[0].summary;
  expect(line).toContain('10 × Necron Warriors#1 — W 1, Sv 4+, InSv 4+');
  expect(line).toMatch(/Royal Warden#1 \(Character\) — W \d+, Sv [0-9]\+, InSv 4\+/);
  expect(line).toMatch(/Orikan the Diviner#1 \(Character\).+?InSv 4\+/);
  expect(saveRows(a,'Necron Warriors#2')).toEqual([]);
  const detached=setInstanceAttachment(a,'Orikan the Diviner#1',null);
  expect(saveRows(detached,'Necron Warriors#1')[0].summary).not.toMatch(/Master Chronomancer|InSv 4/);
 });
 it('only the selected shield bearers improve their saves and identical defensive profiles share one group',()=>{
  let a=army('Lychguard','Overlord','Tomb Blades','Tomb Blades');
  a=setInstanceAttachment(a,'Overlord#1','Lychguard#1');
  expect(saveRows(a,'Lychguard#1')[0].summary).toContain('5 × Lychguard#1 — W 2, Sv 3+ /');
  a=setInstanceEquipment(a,'Lychguard#1','Hyperphase sword and dispersion shield');
  expect(saveRows(a,'Lychguard#1')[0].summary).toContain('5 × Lychguard#1 — W 2, Sv 3+, InSv 4+');
  a=setInstanceWargear(a,'Tomb Blades#1','Shieldvanes',1);
  const line=saveRows(a,'Tomb Blades#1')[0].summary;
  expect(line).toContain('Tomb Blades#1 with Shieldvanes — W 2, Sv 3+');
  expect(line).toContain('2 × Tomb Blades#1 without Shieldvanes — W 2, Sv 4+');
  expect(saveRows(a,'Tomb Blades#2')).toEqual([]);
  expect(saveRows(setInstanceWargear(a,'Tomb Blades#1','Shieldvanes',3),'Tomb Blades#1')).toEqual([]);
 });
 it('separates Szarekh from two non-Character Menhirs in the same purchased unit',()=>{
  const a=army('The Silent King');
  expect(saveRows(a,'The Silent King#1')[0].summary).toContain('2 × Triarchal Menhirs — W 5, Sv 2+, InSv 4+ / Szarekh (Character) — W 16, Sv 2+, InSv 4+');
  const challenge=generate11thReminders(a).find(r=>r.title.includes('Epic Challenge'))!;
  expect(challenge.summary).toContain('At the start of the Allocation Order step');
  expect(challenge.summary).toMatch(/until these Precision attacks are resolved or the group is destroyed/);
  expect(challenge.summary).toContain('Szarekh');
 });
 it('prints incoming reaction attacks for an attached Ork formation and omits unattached duplicates',()=>{
  let a=individualArmy(['Warboss','Boyz','Boyz'].reduce((s,u)=>addSelectionUnit(s,u),newSelection('Orks')));
  expect(generate11thReminders(a).filter(r=>r.title==='Attacks against attached units')).toEqual([]);
  a=setInstanceAttachment(a,'Warboss#1','Boyz#1');
  const rows=generate11thReminders(a).filter(r=>r.title==='Attacks against attached units');
  expect(rows.map(r=>[r.window,r.turn,r.units])).toEqual(['Movement','Shooting','Fight'].map(w=>[w,'either',['Boyz#1']]));
  expect(rows[0].summary).toContain('Each model keeps its own keywords');
  expect(generate11thReminders(a).find(r=>r.window==='Movement'&&r.title==='Attached abilities after casualties')?.summary).toContain('A revived source');
 });
});
