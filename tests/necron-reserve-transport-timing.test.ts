import {describe,it,expect} from 'vitest';
import {newSelection,addSelectionUnit} from '../src/catalog';
import {individualArmy,expandRoster,setInstanceAttachment,type RosterInstance} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {rosterCost2026} from '../src/datasheets-2026';
import {selectWarlord} from '../src/necron-muster-legality';
import {rosterFindings} from '../src/roster-findings';

const army=(...units:string[])=>({...individualArmy(units.reduce((a,u)=>addSelectionUnit(a,u),newSelection('Necrons'))),battleSize2026:'Incursion' as const,detachments2026:['Hand of the Dynasty']});
const declaration=(a:ReturnType<typeof army>)=>generate11thReminders(a).find(r=>r.id==='11e-necron-reserve-declaration');

// Core 20.01/23.01: half the battle-size points, including embarked cargo,
// with actual Aircraft compulsory. The Night Scythe's current errata removes
// Aircraft; Quantum Invader retains its first/second/third own-Movement permission.
// https://assets.warhammer-community.com/eng_01-06_warhammer40k_new40k_core_rules-was6fbu1ix-hfewhmxyiy.pdf
// https://wahapedia.ru/wh40k11ed/factions/necrons/Doom-Scythe
// https://wahapedia.ru/wh40k11ed/factions/necrons/Night-Scythe
describe('Necron compulsory reserves and Night Scythe arrival',()=>{
 it('allows exactly 500 points but excludes a second identical formation at its later copy prices',()=>{
  let a=army('Doom Scythe','Night Scythe','Canoptek Wraiths','Canoptek Wraiths','Technomancer','Technomancer');
  for(const id of ['Technomancer#1','Technomancer#2'])a=setInstanceAttachment(a,id,null);
  a=setInstanceAttachment(a,'Technomancer#1','Canoptek Wraiths#1');
  a=setInstanceAttachment(a,'Technomancer#2','Canoptek Wraiths#2');
  const rows=generate11thReminders(a);
  const transport=rows.find(r=>r.title==='Night Scythe#1 · starting reserves')!;
  expect(transport.units).toEqual(['Night Scythe#1','Canoptek Wraiths#1']);
  expect(transport.summary).toContain('Canoptek Wraiths#1 (500 points)');
  expect(transport.summary).toContain('Canoptek Wraiths#2 (530 points) would exceed');
  const larger=generate11thReminders({...a,battleSize2026:'Strike Force'}).find(r=>r.title===transport.title)!;
  expect(larger.units).toContain('Canoptek Wraiths#2');
 });
 it('keeps each Ghost Ark occupied before allocating infantry to any starting Night Scythe',()=>{
  let a=army('Ghost Ark','Ghost Ark','Night Scythe','Night Scythe','Necron Warriors','Royal Warden','Flayed Ones');
  a=setInstanceAttachment(a,'Royal Warden#1',null);
  const rows=generate11thReminders(a);
  expect(rows.find(r=>r.title==='Night Scythe · embarkation')?.units).toEqual(['Flayed Ones#1']);
  const ships=rows.filter(r=>r.title.endsWith(' · starting reserves'));
  expect(ships.map(r=>r.units)).toEqual([['Night Scythe#1','Flayed Ones#1'],['Night Scythe#2','Flayed Ones#1']]);
  expect(rows.find(r=>r.title==='Night Scythe#1 · Invasion Beams')?.units).toContain('Royal Warden#1');
 });
 it('reserves two Night Scythes against one shared allowance and leaves an actual Ghost Ark passenger',()=>{
  let a=army('Night Scythe','Night Scythe','Doom Scythe','Ghost Ark','Royal Warden','Necron Warriors','Deathmarks','Flayed Ones','Doomsday Ark');
  a=setInstanceAttachment(a,'Royal Warden#1',null);
  expect(rosterCost2026(a).total).toBe(1000);
  const joint=(army:Parameters<typeof generate11thReminders>[0])=>generate11thReminders(army).find(r=>r.title==='Night Scythe#1 + Night Scythe#2 · shared reserves')!;
  const separate=joint(a);
  expect(separate).toMatchObject({window:'Pre-battle',timing:'start',units:['Night Scythe#1','Night Scythe#2']});
  expect(separate.summary).toContain('450 of 500 points');
  expect(separate.summary).toContain('the formations that fit are Royal Warden#1 (500 points).');
  expect(separate.summary).toContain('the cheapest load is 555 points (Royal Warden#1 + Flayed Ones#1)');
  const joined=joint(setInstanceAttachment(a,'Royal Warden#1','Necron Warriors#1'));
  expect(joined.summary).toContain('the cheapest load is 505 points (Flayed Ones#1)');
  expect(joined.summary).not.toContain('Royal Warden#1');
  const strike=joint({...a,battleSize2026:'Strike Force'});
  expect(strike.summary).toContain('With 2 occupied, every legal load fits. Totals range from 555 to 595 points');
 });
 it('identifies the only affordable two-passenger load in a complete 2,000-point Strike Force',()=>{
  let a=army('Night Scythe','Night Scythe','Night Scythe','Doom Scythe','Doom Scythe','Canoptek Wraiths','Canoptek Wraiths','Technomancer','Technomancer','Ghost Ark','Necron Warriors','Royal Warden','Flayed Ones','Deathmarks','Monolith','Canoptek Reanimator');
  for(const id of ['Technomancer#1','Technomancer#2'])a=setInstanceAttachment(a,id,null);
  a=setInstanceAttachment(a,'Technomancer#1','Canoptek Wraiths#1');
  a=setInstanceAttachment(a,'Technomancer#2','Canoptek Wraiths#2');
  a=setInstanceAttachment(a,'Royal Warden#1','Necron Warriors#1');
  const strike=selectWarlord({...a,battleSize2026:'Strike Force'},'Royal Warden#1');
  expect(rosterCost2026(strike).total).toBe(2000);
  expect(rosterFindings(strike).filter(f=>f.severity==='error')).toEqual([]);
  const full=generate11thReminders(strike).find(r=>r.title==='Night Scythe#1 + Night Scythe#2 + Night Scythe#3 · shared reserves')!;
  expect(full.summary).toContain('775 of 1000 points');
  expect(full.summary).toContain('With 1 occupied, every legal load fits. Totals range from 830 to 980 points.');
  expect(full.summary).toContain('With 2 occupied, only Flayed Ones#1 + Deathmarks#1 fits at 890 points.');
  expect(full.summary).toContain('Canoptek Wraiths#1 (at least 1005 points)');
  expect(full.summary).toContain('Canoptek Wraiths#2 (at least 1035 points)');
  expect(full.summary).toContain('With 3 occupied, even the cheapest load is 1065 points');
  expect(full.summary).not.toMatch(/Royal Warden|Necron Warriors|Technomancer/);
 });
 it('prices empty Scythes, prevents reusing a formation and distinguishes every pair from a Strike Force trio',()=>{
  const joint=(a:Parameters<typeof generate11thReminders>[0])=>generate11thReminders(a).filter(r=>r.title.endsWith(' · shared reserves'));
  const scarce=setInstanceAttachment(army('Ghost Ark','Ghost Ark','Night Scythe','Night Scythe','Necron Warriors','Royal Warden','Flayed Ones'),'Royal Warden#1',null);
  expect(joint(scarce)[0].summary).toContain('Only 1 of these transports can have a distinct starting passenger.');
  const bare=army('Doom Scythe','Doom Scythe','Night Scythe','Night Scythe');
  const rows=generate11thReminders(bare);
  expect(rows.find(r=>r.title==='Night Scythe#1 · starting reserves')?.summary).toContain('525 of 500 reserve points');
  expect(joint(bare)[0].summary).toContain('650 of 500 points. Even empty, they exceed');
  expect(rows.some(r=>r.title==='Night Scythe · embarkation')).toBe(false);
  const three={...army('Night Scythe','Night Scythe','Night Scythe','Deathmarks','Flayed Ones'),battleSize2026:'Strike Force' as const};
  const groups=joint(three);
  expect(groups.map(g=>g.units)).toEqual([
   ['Night Scythe#1','Night Scythe#2'],['Night Scythe#1','Night Scythe#3'],['Night Scythe#2','Night Scythe#3'],['Night Scythe#1','Night Scythe#2','Night Scythe#3'],
  ]);
  expect(groups[3].summary).toContain('375 of 1000 points');
  expect(groups[3].summary).toContain('With 2 occupied, every legal load fits. The total is 490 points.');
  expect(groups[3].summary).toContain('Only 2 of these transports can have a distinct starting passenger.');
  expect(joint({...three,battleSize2026:'Incursion'})).toEqual([]);
 });
 it('deducts both Doom Scythes and prices a whole attached formation before offering optional reserves',()=>{
  let a=army('Doom Scythe','Doom Scythe','Royal Warden','Immortals','Immortals','Night Scythe');
  a={...setInstanceAttachment(a,'Royal Warden#1','Immortals#1'),battleSize2026:'Incursion',detachments2026:['Hand of the Dynasty']};
  const prices=new Map(rosterCost2026(a).entries.map(e=>[e.id,e.points]));
  expect(prices.get('Doom Scythe#1')).toBe(200);
  expect(prices.get('Doom Scythe#2')).toBe(200);
  expect(prices.get('Royal Warden#1')!+prices.get('Immortals#1')!).toBe(115);
  expect(declaration(a)).toMatchObject({window:'Pre-battle',units:['Immortals#2'],summary:expect.stringContaining('After compulsory Aircraft, 100 points remain')});
  expect(declaration(a)?.summary).toContain('including units embarked in reserved transports');
 });

 it('keeps Night Scythes optional and applies the actual battle-size allowance',()=>{
  const a=army('Doom Scythe','Night Scythe','Immortals');
  expect(declaration(a)).toMatchObject({units:['Night Scythe#1','Immortals#1'],summary:expect.stringContaining('After compulsory Aircraft, 300 points remain')});
  const strike={...a,battleSize2026:'Strike Force' as const};
  expect(generate11thReminders(strike).find(r=>r.id==='11e-necron-reserve-declaration')?.summary).toContain('After compulsory Aircraft, 800 points remain');
  const aircraft=generate11thReminders(a).filter(r=>r.id.startsWith('11e-necron-aircraft-'));
  expect(aircraft).toHaveLength(6);
  expect(aircraft.every(r=>r.units?.join()==='Doom Scythe#1')).toBe(true);
 });

 it('charges a reserved Ghost Ark and its sole legal occupant together, with independent deployment if another passenger exists',()=>{
  const base=army('Doom Scythe','Doom Scythe','Ghost Ark','Royal Warden','Immortals');
  const a={...setInstanceAttachment(base,'Royal Warden#1',null),battleSize2026:'Incursion' as const,detachments2026:['Hand of the Dynasty']};
  const incursion=declaration(a)!;
  expect(incursion.units).toEqual(['Immortals#1']);
  expect(incursion.summary).toContain('Ghost Ark#1 (550 points)');
  expect(incursion.summary).toContain('Royal Warden#1 (550 points)');
  const other=army('Doom Scythe','Doom Scythe','Ghost Ark','Royal Warden','Necron Warriors','Immortals');
  const second={...setInstanceAttachment(other,'Royal Warden#1',null),battleSize2026:'Incursion' as const,detachments2026:['Hand of the Dynasty']};
  expect(declaration(second)!.units).toEqual(['Royal Warden#1','Necron Warriors#1','Immortals#1']);
  expect(declaration(second)!.summary).toContain('Ghost Ark#1 (550 points)');
  const strike=generate11thReminders({...a,battleSize2026:'Strike Force'}).find(r=>r.id==='11e-necron-reserve-declaration');
  expect(strike?.units).toContain('Ghost Ark#1');
  expect(strike?.units).toContain('Royal Warden#1');
 });

 it('keeps the declaration when every possible optional formation is excluded',()=>{
  const a=army('Doom Scythe','Doom Scythe','Ghost Ark','Necron Warriors','Royal Warden');
  const joined={...setInstanceAttachment(a,'Royal Warden#1','Necron Warriors#1'),battleSize2026:'Incursion' as const,detachments2026:['Hand of the Dynasty']};
  expect(declaration(joined)).toMatchObject({units:[],window:'Pre-battle',summary:expect.stringContaining('Ghost Ark#1 (635 points)')});
  expect(declaration(joined)!.summary).toContain('No additional formation');
  const arrival=generate11thReminders(joined).find(r=>r.id==='11e-necron-reserve-arrival');
  expect(arrival?.units).toContain('Necron Warriors#1');
 });
 it('describes Quantum Invader only in its own Movement ingress window and only while its source survives',()=>{
  const a=army('Night Scythe','Night Scythe','Doom Scythe');
  const rows=generate11thReminders(a).filter(r=>r.title.endsWith(' · Quantum Invader'));
  expect(rows).toHaveLength(2);
  for(const [index,row] of rows.entries()){
   expect(row).toMatchObject({window:'Movement',timing:'during',turn:'own',units:['Night Scythe#'+(index+1)],source:'https://wahapedia.ru/wh40k11ed/factions/necrons/Night-Scythe'});
   expect(row.summary).toMatch(/Move Units step.*first, second or third Movement phase.*ingress move.*regardless of mission rules/);
   expect(row.summary).not.toContain('Reinforcements step');
  }
  const surviving=necronDatasheetReminders2026(a,expandRoster(a).filter(s=>s.id!=='Night Scythe#1'));
  expect(surviving.filter(r=>r.title.endsWith(' · Quantum Invader')).map(r=>r.units)).toEqual([['Night Scythe#2']]);
 });
});

describe('Invasion Beams uses the legal surviving passenger formation',()=>{
 const selected=(...instances:RosterInstance[])=>({...newSelection('Necrons'),instances});
 const beams=(a:ReturnType<typeof selected>,roster=expandRoster(a))=>necronDatasheetReminders2026(a,roster).filter(r=>r.title.endsWith(' · Invasion Beams'));

 it('retains an originally attached Support after Bodyguard losses and the end-of-either-Fight conditions',()=>{
  const a=selected({id:'scythe',unit:'Night Scythe'},{id:'body',unit:'Immortals'},
   {id:'tech',unit:'Technomancer',attachedTo:'body'},{id:'other',unit:'Technomancer'});
  expect(beams(a)).toMatchObject([{window:'Fight',timing:'end',units:['body'],summary:expect.stringMatching(/transport is empty.*unengaged.*wholly within 6″/)}]);
  const survivors=expandRoster(a).filter(s=>s.id!=='body');
  expect(beams(a,survivors).map(r=>r.units)).toEqual([['tech']]);
  expect(beams(a,survivors.filter(s=>s.id!=='scythe'))).toEqual([]);
 });

 it('rejects originally illegal attachments and replaced or detached survivors',()=>{
  const illegal=selected({id:'scythe',unit:'Night Scythe'},{id:'tech',unit:'Technomancer',attachedTo:'scythe'});
  expect(beams(illegal)).toEqual([]);
  const a=selected({id:'scythe',unit:'Night Scythe'},{id:'body',unit:'Immortals'},
   {id:'tech',unit:'Technomancer',attachedTo:'body'});
  const survivors=expandRoster(a).filter(s=>s.id!=='body');
  expect(beams(a,survivors.map(s=>s.id==='tech'?{...s,unit:'Overlord'}:s))).toEqual([]);
  expect(beams(a,survivors.map(s=>s.id==='tech'?{...s,attachedTo:undefined}:s))).toEqual([]);
 });

 it('requires a current Infantry member rather than inheriting a destroyed model’s keyword',()=>{
  const a=selected({id:'scythe',unit:'Night Scythe'},{id:'wraiths',unit:'Canoptek Wraiths'},
   {id:'tech',unit:'Technomancer',attachedTo:'wraiths'});
  expect(beams(a).map(r=>r.units)).toEqual([['wraiths']]);
  expect(beams(a,expandRoster(a).filter(s=>s.id!=='tech'))).toEqual([]);
 });
});
