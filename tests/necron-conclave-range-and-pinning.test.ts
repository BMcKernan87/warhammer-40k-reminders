import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection} from '../src/catalog';
import {individualArmy,expandRoster,setInstanceAttachment,setInstanceEquipment,setInstanceWeaponCounts} from '../src/roster-instances';
import {setRetinue} from '../src/necron-retinues';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {necronBattleFormations} from '../src/necron-battle-units';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {targetedNecronEnhancements} from '../src/necron-targeted-enhancements';
import {generate11thReminders} from '../src/reminders-11th';

const army=(...units:string[])=>individualArmy({...units.reduce((a,n)=>addSelectionUnit(a,n),newSelection('Necrons')),detachments2026:['Cryptek Conclave']});
const gauntlet='Gauntlet of Compression',bolas='Gravitic Bolas';
const body='Necron Warriors#1',cryptek='Technomancer#1',lord='Overlord#1';
function joined(){
 let a=army('Necron Warriors','Necron Warriors','Overlord','Technomancer','Cryptothralls');
 a=setInstanceAttachment(setInstanceAttachment(a,lord,body),cryptek,body);
 a=setRetinue(a,'Cryptothralls#1',body);
 return setInstanceWeaponCounts(a,body,{'Gauss flayer':6,'Gauss reaper':4});
}
describe('Cryptek Conclave effective range and pinning',()=>{
 it('updates real mixed weapon profiles for a Bodyguard, Leader, Support and retinue, leaving the second squad at its printed range',()=>{
  const a=selectUpgrade2026(joined(),cryptek,gauntlet);
  const list=generate11thReminders(a);
  const shots=(id:string,window:string)=>list.filter(r=>r.window===window&&r.title.startsWith(id+' · Ranged weapon')).map(r=>r.summary).join(' ');
  for(const phase of ['Movement','Shooting']){
   expect(shots(body,phase)).toMatch(/Gauss flayer.*30″ \(including Gauntlet of Compression, half range 15″\)/);
   expect(shots(body,phase)).toMatch(/Gauss reaper.*18″ \(including Gauntlet of Compression\)/);
   expect(shots('Necron Warriors#2',phase)).toContain('24″, A 1');
   expect(shots('Necron Warriors#2',phase)).not.toContain(gauntlet);
   expect(shots('Cryptothralls#1',phase)).toMatch(/Scouring eye.*12″ \(including/);
   expect(shots(cryptek,phase)).toMatch(/Staff of light.*24″ \(including/);
  }
  const arrow=list.filter(r=>r.title.startsWith(lord+' ·')&&r.summary.includes('78″ (including'));
  expect(arrow.some(r=>r.window==='Shooting')).toBe(true);
  expect(arrow.some(r=>r.window==='Movement')).toBe(true);
  const noArrow=generate11thReminders(setInstanceEquipment(a,lord,'Voidscythe'));
  expect(noArrow.some(r=>r.summary.includes('78″ (including'))).toBe(false);
  const live=necronDatasheetReminders2026(a,expandRoster(a).filter(m=>m.id!==cryptek));
  expect(live.some(r=>r.summary.includes('(including Gauntlet'))).toBe(false);
 });

 it('honours both the weapon range and the independent snap-shooting or return-fire target restriction',()=>{
  const a=selectUpgrade2026(army('Hexmark Destroyer'),'Hexmark Destroyer#1',gauntlet);
  const list=generate11thReminders(a);
  expect(list.find(r=>r.id==='11e-necron-enh-gauntlet-overwatch')).toMatchObject({turn:'opponent',window:'Movement',summary:expect.stringContaining('within 24″ of the unit')});
  const hex=list.find(r=>r.title.includes('Multi-threat Eliminator')&&r.turn==='opponent');
  expect(hex?.summary).toMatch(/3″.*24″ \(including Gauntlet of Compression\)/);
  expect(list.find(r=>r.id==='11e-necron-enh-gauntlet-return')!.summary).not.toContain('Nanosaturation');
  const stock=selectUpgrade2026(joined(),cryptek,gauntlet);
  expect(generate11thReminders(stock).some(r=>r.id==='11e-necron-enh-gauntlet-return')).toBe(false);
  expect(generate11thReminders({...stock,detachments2026:['Cryptek Conclave','Hand of the Dynasty']}).find(r=>r.id==='11e-necron-enh-gauntlet-return')).toMatchObject({turn:'opponent',units:[body],summary:expect.stringMatching(/Nanosaturation.*24″/)});
 });

 it('pins only an enemy hit by the bearer and preserves its conditional effect through the following enemy turn',()=>{
  const a=selectUpgrade2026(joined(),cryptek,bolas);
  const r=generate11thReminders(a);
  const use=r.find(x=>x.title===cryptek+' · '+bolas)!;
  expect(use).toMatchObject({window:'Shooting',turn:'own',units:[cryptek]});
  expect(use.summary).toMatch(/one non-Titanic enemy unit hit by the bearer’s own attacks.*start of your next turn/);
  const rest=targetedNecronEnhancements(a,necronBattleFormations(a,expandRoster(a).filter(m=>m.id!==cryptek))).filter(r=>r.title.includes(bolas));
  expect(rest.map(x=>[x.window,x.turn])).toEqual([['Movement','opponent'],['Charge','either']]);
  expect(rest[0].summary).toMatch(/subtract 2″.*Move characteristic.*start of your next turn/);
  expect(rest[1].summary).toMatch(/subtract 2 from.*Charge rolls.*reactive charges/);
  expect(generate11thReminders(selectUpgrade2026(a,cryptek,null)).some(r=>r.title.includes(bolas))).toBe(false);
  expect(new Set(r.map(x=>x.id)).size).toBe(r.length);
 });
});
