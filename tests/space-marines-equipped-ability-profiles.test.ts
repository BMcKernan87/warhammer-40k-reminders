import {describe,expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {expandRoster,individualArmy,setInstanceAttachment} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';
import {spaceMarineWeaponReminders} from '../src/space-marines-weapons';
import {rosterFindings} from '../src/roster-findings';
import type {GeneratedReminder} from '../src/generated-reminders';

const term='Terminator Squad',lib='Librarian In Terminator Armour',lt='Lieutenant',troops='Intercessor Squad',cap='Captain';
const id=(name:string,n=1)=>name+'#'+n;
const muster=(units:Record<string,number>,lord:string)=>individualArmy({...newSelection('Space Marines'),units,warlordId:id(lord),detachments2026:['Devastator Brethren']});
const row=(rows:GeneratedReminder[],who:string,phase:string,title:string)=>rows.find(r=>r.title===who+' · '+title&&r.window===phase)?.summary;
const ranged='Ranged weapon profiles',melee='Melee weapon profiles',returnFire='Reactive ranged weapon profiles';

describe('Marine rules on the actual equipped weapon profile',()=>{
 it('applies Lieutenant Precision throughout its legal unit and only in shooting types that allow a Critical Hit',()=>{
  let a=muster({[cap]:1,[lt]:1,[troops]:2},cap);
  a=setInstanceAttachment(setInstanceAttachment(a,id(cap),id(troops)),id(lt),id(troops));
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  const sheet=generate11thReminders(JSON.parse(JSON.stringify(a)));
  for(const who of [id(troops),id(cap),id(lt)]){
   expect(row(sheet,who,'Shooting',ranged)).toMatch(/Tactical Precision · Lethal Hits \(against targets with neither Monster nor Vehicle/);
   expect(row(sheet,who,'Fight',melee)).toContain('Tactical Precision');
   expect(row(sheet,who,'Shooting',returnFire)).toContain('Tactical Precision');
   expect(row(sheet,who,'Movement',ranged)).not.toContain('Tactical Precision');
  }
  expect(row(sheet,id(troops,2),'Shooting',ranged)).not.toContain('Tactical Precision');
  const fire=row(sheet,id(troops),'Shooting',returnFire);
  expect(fire).toContain('Rapid Fire 1');
  expect(fire).not.toMatch(/Heavy \(\+1|Assault \(after an Advance|can use close-quarters shooting/);
  expect(row(sheet,id(troops),'Shooting',ranged)).toContain('Heavy (+1');
  expect(row(sheet,id(cap),'Fight',melee)).toMatch(/Finest Hour.*only Captain#1 gains Devastating Wounds and uses Master-crafted Power Weapon A 9/);
  expect(row(sheet,id(troops),'Fight',melee)).not.toContain('Finest Hour');
  const without=spaceMarineWeaponReminders(a,expandRoster(a).filter(s=>s.unit!==lt));
  expect(row(without,id(troops),'Fight',melee)).not.toContain('Tactical Precision');
  const left=spaceMarineWeaponReminders(a,expandRoster(a).filter(s=>s.id!==id(troops)));
  expect(row(left,id(cap),'Fight',melee)).toContain('Tactical Precision');
 });
 it('keeps the chosen psychic effects on the right Terminators, including half range and both Fight turns',()=>{
  const a=setInstanceAttachment(muster({[lib]:1,[term]:2},lib),id(lib),id(term));
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  const list=generate11thReminders(a);
  const shots=row(list,id(term),'Shooting',ranged);
  expect(shots).toMatch(/Storm Bolter.*?Thunderous Force if used · Range 30″, half range 15″/);
  expect(shots).toContain('On a 1 the unit becomes Battle-shocked');
  expect(row(list,id(lib),'Shooting',ranged)).toMatch(/Smite.*?Thunderous Force if used · Range 30″/);
  expect(row(list,id(term),'Fight',melee)).toMatch(/Power Fist.*?Might of Heroes if used · S 10/);
  for(const who of [id(lib),id(term)]){
   expect(row(list,who,'Shooting',returnFire)).not.toContain('Thunderous Force');
   expect(row(list,who,'Movement',ranged)).not.toContain('Thunderous Force');
  }
  expect(row(list,id(term,2),'Shooting',ranged)).not.toContain('Thunderous Force');
  expect(row(list,id(term,2),'Fight',melee)).not.toContain('Might of Heroes');
  expect(row(spaceMarineWeaponReminders(a,expandRoster(a).filter(s=>s.unit!==lib)),id(term),'Fight',melee)).not.toContain('Might of Heroes');
 });
 it('applies Phobos Tactical Precision only to its actual Eliminator unit',()=>{
  const phobos='Lieutenant In Phobos Armour',eliminators='Eliminator Squad';
  const force=muster({[cap]:1,[phobos]:1,[eliminators]:2,[troops]:1},cap);
  const a=setInstanceAttachment(force,id(phobos),id(eliminators));
  const sheet=generate11thReminders(a);
  expect(row(sheet,id(eliminators),'Shooting',ranged)).toMatch(/Bolt Sniper Rifle.*?Tactical Precision/);
  expect(row(sheet,id(eliminators,2),'Shooting',ranged)).not.toContain('Tactical Precision');
  expect(row(sheet,id(eliminators),'Shooting',returnFire)).toContain('Precision');
  expect(row(sheet,id(eliminators),'Shooting',returnFire)).not.toContain('Heavy (+1');
  expect(()=>setInstanceAttachment(a,id(phobos),id(troops))).toThrow();
 });
});
