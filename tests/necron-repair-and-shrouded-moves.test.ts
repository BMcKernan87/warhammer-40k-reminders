import {describe,expect,it} from 'vitest';
import {newSelection,addSelectionUnit} from '../src/catalog';
import {individualArmy,setInstanceAttachment,setInstanceModelCount,setInstanceWargear} from '../src/roster-instances';
import {setRetinue} from '../src/necron-retinues';
import {generate11thReminders} from '../src/reminders-11th';

const build=(...names:string[])=>individualArmy(names.reduce((a,n)=>addSelectionUnit(a,n),newSelection('Necrons')));
const source='Overlord with translocation shroud#1',body='Necron Warriors#1',tech='Technomancer#1';
const phases=['Command','Movement','Shooting','Charge','Fight'];

describe('Necron repairs and granted moves select actual models and formations',()=>{
 it('separates repairable models in a joined bodyguard and each individual Starstele',()=>{
  let a=build('Necron Warriors','Technomancer','Overlord','Cryptothralls','The Silent King','Convergence Of Dominion','Immortals');
  a=setInstanceAttachment(setInstanceAttachment(a,tech,body),'Overlord#1',body);
  a=setRetinue(a,'Cryptothralls#1',body);
  a=setInstanceModelCount(a,'Convergence Of Dominion#1',3);
  const rows=generate11thReminders(a).filter(r=>r.title===tech+' · Technomancer');
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({window:'Movement',turn:'own',timing:'end',previousSheetEntry:{window:'Movement',units:[tech]}});
  expect([...(rows[0].units??[])].sort()).toEqual([tech,'Overlord#1','Cryptothralls#1','The Silent King#1',...[1,2,3].map(n=>'Convergence Of Dominion#1 · Starstele '+n)].sort());
  expect(rows[0].summary).toMatch(/D3 lost wounds.*once per turn across all Technomancers.*Szarekh or one surviving Triarchal Menhir/);
 });
 it('gives both friendly attached and independent formations the conditional auras only while their actual equipment is present',()=>{
  let a=build('Canoptek Spyders','Nekrosor Ammentar','Canoptek Reanimator','Necron Warriors','Plasmancer','Canoptek Macrocytes');
  a=setInstanceAttachment(a,'Plasmancer#1',body);
  const active=setInstanceWargear(setInstanceWargear(a,'Canoptek Spyders#1','Gloom prism',1),'Canoptek Macrocytes#1','Atomiser beam and nanoscarab projector',1);
  const rows=generate11thReminders(active);
  for(const [actor,title] of [['Canoptek Spyders','Gloom Prism'],['Nekrosor Ammentar','Nullstone Field Generator'],['Canoptek Reanimator','Nanoscarab Reanimation Beam'],['Canoptek Macrocytes','Nanoscarab Projector']]){
   const cards=rows.filter(r=>r.title===actor+'#1 · '+title);
   expect(cards.map(r=>r.window)).toEqual(title.startsWith('Nanoscarab')?['Command']:phases);
   expect(cards.every(r=>r.units?.includes(body)&&r.units.includes('Canoptek Reanimator#1')&&!r.units.includes('Plasmancer#1'))).toBe(true);
   expect(cards[0].previousSheetEntry?.units).toEqual([actor+'#1']);
  }
  const without=generate11thReminders(a);
  expect(without.some(r=>r.title.endsWith(' · Gloom Prism')||r.title.endsWith(' · Nanoscarab Projector'))).toBe(false);
 });
 it('applies the Shroud to legal granted Normal moves for that formation and removes it when detached',()=>{
  let a=build('Necron Warriors','Overlord with translocation shroud','Chronomancer','Canoptek Tomb Crawlers','Immortals');
  a=setInstanceAttachment(setInstanceAttachment(a,source,body),'Chronomancer#1',body);
  const sheet=(army:typeof a,det:string)=>generate11thReminders({...army,detachments2026:[det]});
  const chrono=(army:typeof a)=>sheet(army,'Canoptek Court').find(r=>r.title.startsWith('Chronomancer#1 · Chronometron')&&r.window==='Shooting')!;
  expect(chrono(a).summary).toMatch(/Translocation Shroud.*cross models and terrain horizontally.*5″ limit/);
  const court=(army:typeof a)=>sheet(army,'Canoptek Court').find(r=>r.id==='11e-necron-court-reactive');
  expect(court(a)?.summary??'').not.toContain('Translocation Shroud');
  const withCrawlers=setRetinue(a,'Canoptek Tomb Crawlers#1',body);
  expect(court(withCrawlers)).toMatchObject({window:'Movement',turn:'opponent',summary:expect.stringContaining('For '+body+', Translocation Shroud')});
  const star=sheet(a,'Starshatter Arsenal').find(r=>r.id==='11e-necron-starshatter-reactive')!;
  expect(star).toMatchObject({window:'Shooting',turn:'opponent'});
  expect(star.summary).toContain('For '+body+', Translocation Shroud');
  expect(star.summary).not.toContain('For Immortals#1');
  expect(chrono(setInstanceAttachment(a,source,null)).summary).not.toContain('Translocation Shroud');
 });
 it('withholds an unusable Advance re-roll while preserving Assault on an armed Shroud unit',()=>{
  const get=(name:string)=>{
   const a=build('Overlord with translocation shroud',name),joined=setInstanceAttachment(a,source,name+'#1');
   return generate11thReminders({...joined,detachments2026:['Awakened Dynasty']}).filter(r=>r.id==='11e-necron-awakened-storm');
  };
  expect(get('Lychguard')).toEqual([]);
  expect(get('Necron Warriors')).toMatchObject([{units:[body],window:'Movement',turn:'own',summary:expect.stringMatching(/fixed 6″ Advance with no roll to re-roll.*gain Assault/)}]);
 });
});
