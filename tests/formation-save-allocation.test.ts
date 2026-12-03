import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection} from '../src/catalog';
import {formationDeploymentReminders} from '../src/formation-deployment';
import {necronKeywords} from '../src/necron-wargear';
import {necronFormationRoots,setRetinue} from '../src/necron-retinues';
import {generate11thReminders} from '../src/reminders-11th';
import {expandRoster,individualArmy,setInstanceModelCount,setInstanceModelLoadouts,setInstanceAttachment,setInstanceEquipment,setInstanceWargear} from '../src/roster-instances';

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

it('retains the printed defensive groups of the original Orikan, Warden and Cryptek retinue after Warrior losses',()=>{
 const warden='Royal Warden#1',seer='Orikan the Diviner#1',thralls='Cryptothralls#1',warriors='Necron Warriors#1';
 let a=army('Necron Warriors','Necron Warriors','Royal Warden','Orikan the Diviner','Cryptothralls');
 a=setRetinue(setInstanceAttachment(setInstanceAttachment(a,warden,warriors),seer,warriors),thralls,warriors);
 const declared=expandRoster(a);
 const rows=(lost:string[])=>{
  const formations=necronFormationRoots(a,declared.filter(s=>!lost.includes(s.id)));
  const keywords=(u:string)=>Object.keys(necronKeywords).filter(k=>necronKeywords[k].has(u));
  return formationDeploymentReminders(a,formations,keywords).filter(r=>r.title.includes('Save allocation'));
 };
 expect(saveRows(a,warriors)[0].summary).toContain('highest surviving Toughness (T 5 with both present)');
 const survivors=rows([warriors]).filter(r=>r.title.startsWith(thralls));
 expect(survivors).toHaveLength(3);
 for(const r of survivors){
  expect(r.summary).toContain('Starting Bodyguard Toughness is 4');
  expect(r.summary).toContain('Cryptothralls#1 — W 3, Sv 3+, InSv 4+');
  expect(r.summary).toContain('Royal Warden#1 (Character) — W 4, Sv 3+, InSv 4+');
 }
 const last=rows([warriors,thralls]);
 expect(last).toHaveLength(3);
 expect(last.every(r=>r.summary.includes('T 5 with both present')&&r.summary.includes('Master Chronomancer'))).toBe(true);
 const ended=rows([warriors,seer]).filter(r=>r.title.startsWith(thralls));
 expect(ended).toHaveLength(3);
 expect(ended.every(r=>r.summary.includes('W 4, Sv 3+')&&!r.summary.includes('InSv 4+')&&!r.summary.includes('Master Chronomancer'))).toBe(true);
 expect(rows([warriors]).some(r=>r.title.startsWith('Necron Warriors#2'))).toBe(false);
});

it('keeps shields, scopes, stealth and Spyder auras on the physical models selected in the builder',()=>{
 const blades='Tomb Blades#1',spiders='Canoptek Spyders#1';
 let a=setInstanceModelCount(army('Tomb Blades','Canoptek Spyders','Immortals','Doomsday Ark'),spiders,2);
 a=setInstanceModelLoadouts(a,blades,[
  {primary:'Twin gauss blaster',gear:['Shadowloom']},{primary:'Particle beamer',gear:['Shieldvanes','Nebuloscope']},{primary:'Particle beamer',gear:[]},
 ]);
 a=setInstanceModelLoadouts(a,spiders,[{gear:['Fabricator claw array']},{gear:['Gloom prism']}]);
 const rows=generate11thReminders(JSON.parse(JSON.stringify(a)));
 const item=(title:string)=>rows.filter(r=>r.title.endsWith(' · '+title));
 expect(item('Gloom Prism')).toHaveLength(5);
 expect(item('Gloom Prism').every(r=>r.summary.includes(spiders+' model 2 carries Gloom prism')&&r.units?.includes('Immortals#1'))).toBe(true);
 expect(item('Fabricator Claw Array')).toHaveLength(5);
 expect(item('Fabricator Claw Array').every(r=>r.summary.includes(spiders+' model 1 carries Fabricator claw array')&&r.units?.includes('Doomsday Ark#1')&&!r.units?.includes('Immortals#1'))).toBe(true);
 expect(item('Nebuloscope')).toHaveLength(2);
 expect(item('Nebuloscope').every(r=>r.summary.includes('Particle beamer')&&r.summary.includes(blades+' model 2 carries Nebuloscope'))).toBe(true);
 expect(item('Shadowloom')).toHaveLength(2);
 expect(item('Shadowloom').every(r=>r.summary.includes(blades+' model 1 carries Shadowloom'))).toBe(true);
 expect(saveRows(a,blades)[0].summary).toContain(blades+' model 2 carries Shieldvanes');
 const legacy={...a,instances:expandRoster(a).map(s=>({...s,modelLoadouts:undefined}))};
 expect(generate11thReminders(legacy).some(r=>/model \d+ carries (?:Gloom prism|Shieldvanes)/.test(r.summary))).toBe(false);
});
