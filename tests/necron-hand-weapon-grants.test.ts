import {describe,it,expect} from 'vitest';
import {addSelectionUnit,newSelection} from '../src/catalog';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceEquipment} from '../src/roster-instances';
import {eligibleRetinueBodies,setRetinue} from '../src/necron-retinues';
import {generate11thReminders} from '../src/reminders-11th';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {rosterFindings} from '../src/roster-findings';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {necronDetachmentArmy} from './fixtures/necron-detachment-armies';

const body='Immortals#1',second='Immortals#2',lord='Overlord#1',support='Technomancer#1',retinue='Cryptothralls#1';
function cohort(){
 let a=necronDetachmentArmy('Hand of the Dynasty');
 a=addSelectionUnit(addSelectionUnit(a,'Immortals'),'Cryptothralls');
 if(!eligibleRetinueBodies(a,retinue).some(s=>s.id===body))throw Error('Expected a legal Cryptek retinue');
 return selectUpgrade2026(setRetinue(a,retinue,body),body,'Tools of Dominion');
}
type Rows=ReturnType<typeof generate11thReminders>;
function weapons(rows:Rows,id:string,phase:string,turn:string){
 return rows.filter(r=>r.window===phase&&r.turn===turn&&r.title.startsWith(id+' · ')&&
  (r.title.includes('Ranged weapon')||r.title.includes('Nanosaturation · weapon profiles'))).map(r=>r.summary).join(' ');
}
describe('Hand of the Dynasty and Phaeron movement on the player sheet',()=>{
 it('assigns half range to the actual Immortals copy and every attached weapon in its legal attack windows',()=>{
  const a=cohort(),rows=generate11thReminders(a);
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  for(const [window,turn] of [['Shooting','own'],['Movement','opponent'],['Shooting','opponent']]){
   expect(weapons(rows,body,window,turn)).toMatch(/Gauss blaster.*Rapid Fire 1.*half range 12″/);
   expect(weapons(rows,support,window,turn)).toMatch(/Staff of light.*Rapid Fire 1.*half range 9″/);
   expect(weapons(rows,retinue,window,turn)).toMatch(/Scouring eye.*Rapid Fire 1.*half range 3″/);
   expect(weapons(rows,second,window,turn)).not.toContain('Rapid Fire');
   const arrow=rows.filter(r=>r.window===window&&r.turn===turn&&r.title.startsWith(lord+' · ')&&r.summary.includes('72″ (half range 36″)'));
   expect(arrow.map(r=>r.summary).join(' '),window+' / '+turn+' Tachyon arrow').toContain('On its one use, add one attack');
  }
  expect(weapons(rows,support,'Shooting','own')).toContain('Assault');
  expect(weapons(rows,support,'Shooting','opponent')).not.toContain('Assault');
  expect(weapons(rows,'Doomsday Ark#1','Shooting','opponent')).toBe('');
  expect(rows.find(r=>r.title===body+' · Nanosaturation · weapon profiles')?.summary).toContain('visible attacker within 24″ of the unit');
  expect(rows.some(r=>r.window==='Fight'&&r.summary.includes('Tools of Dominion'))).toBe(false);
  expect(new Set(rows.map(r=>r.id)).size).toBe(rows.length);
  const changed=generate11thReminders(setInstanceEquipment(a,lord,'Voidscythe'));
  expect(changed.some(r=>r.summary.includes('72″ (half range 36″)'))).toBe(false);
 });
 it('keeps a unit upgrade while its joined Bodyguard survives, and ends it on a lone Leader or detached support',()=>{
  const a=cohort(),roster=expandRoster(a);
  const retained=necronDatasheetReminders2026(a,roster.filter(m=>m.id!==body));
  expect(weapons(retained,retinue,'Shooting','own')).toContain('half range 3″');
  expect(weapons(retained,support,'Shooting','own')).toContain('half range 9″');
  const gone=necronDatasheetReminders2026(a,roster.filter(m=>m.id!==body&&m.id!==retinue));
  expect(weapons(gone,support,'Shooting','own')).not.toContain('Rapid Fire');
  expect(gone.some(r=>r.title===support+' · Nanosaturation · weapon profiles')).toBe(false);
  const removed=generate11thReminders(selectUpgrade2026(a,body,null));
  expect(weapons(removed,body,'Shooting','own')).not.toContain('Rapid Fire');
  expect(weapons(removed,body,'Shooting','own')).toContain('Assault');
 });
 it('keeps the two upgrades on separate formations, the firing action restriction and the independent snap limit',()=>{
  let a={...cohort(),detachments2026:['Hand of the Dynasty','Cryptek Conclave']};
  expect(()=>selectUpgrade2026(a,support,'Gauntlet of Compression')).toThrow(/one enhancement/i);
  a=setInstanceAttachment(a,support,second) as typeof a;
  a=selectUpgrade2026(a,support,'Gauntlet of Compression') as typeof a;
  const rows=generate11thReminders(a);
  expect(weapons(rows,second,'Shooting','own')).toMatch(/30″ \(including Gauntlet of Compression\)/);
  expect(weapons(rows,body,'Shooting','own')).toMatch(/24″ \(half range 12″\)/);
  expect(weapons(rows,second,'Shooting','opponent')).toContain('visible attacker within 24″');
  expect(rows.find(r=>r.id==='11e-necron-hod-hypermotility-shooting')).toMatchObject({turn:'own',summary:expect.stringMatching(/start an action.*only Assault weapons can fire.*cannot then start an action/)});
 });
 it('calculates the printed Move for each qualifying engine and excludes other vehicles',()=>{
  const names=['Monolith','Obelisk','Tesseract Vault','Doomsday Ark','The Silent King'];
  const base=individualArmy(names.reduce((a,n)=>addSelectionUnit(a,n),newSelection('Necrons')));
  const rows=generate11thReminders({...base,detachments2026:["The Phaeron's Armoury"]});
  const engines=rows.find(r=>r.id==='11e-necron-phaeron-engines')!;
  expect(engines.units).toEqual(['Monolith#1','Obelisk#1','Tesseract Vault#1']);
  for(const id of engines.units!)expect(engines.summary).toContain(id+' has Move 14″ (printed 8″ + 6″)');
  expect(engines.summary).toMatch(/Normal, Advance and Fall Back.*reduce the maximum distance.*2″.*Charge and ingress/);
  expect(generate11thReminders({...base,detachments2026:[]}).some(r=>r.id===engines.id)).toBe(false);
 });
});
