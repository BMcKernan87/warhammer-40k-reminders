import {expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceEquipment,setInstanceModelCount,setInstanceWeaponCounts} from '../src/roster-instances';
import {setRetinue} from '../src/necron-retinues';
import {generate11thReminders} from '../src/reminders-11th';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {remainingNecronReminders} from '../src/necron-remaining-detachments';
import {rosterFindings} from '../src/roster-findings';

const id=(unit:string,n=1)=>unit+'#'+n;
const army=(units:Record<string,number>,warlord:string)=>individualArmy({...newSelection('Necrons'),detachments2026:['Awakened Dynasty'],units,warlordId:id(warlord)});
type Sheet=ReturnType<typeof generate11thReminders>;
function weapons(rows:Sheet,who:string,window:string,turn:string){
 return rows.filter(r=>r.window===window&&r.turn===turn&&r.title.startsWith(who+' · ')&&
  / · (?:Ranged weapon (?:abilities|profiles)|Melee weapon (?:abilities|profiles)|Vengeful Stars · weapon profiles)$/.test(r.title)).map(r=>r.summary).join(' ');
}
const legal=(a:ReturnType<typeof army>)=>expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);

it('separates both whole-squad Immortal choices, joined retinue, Torrent and normal return fire from snap shooting',()=>{
 const body='Immortals',mage='Plasmancer',lord='Imotekh the Stormlord',retinue='Cryptothralls';
 let a=army({[body]:2,[mage]:1,[lord]:1,[retinue]:1},lord);
 a=setInstanceAttachment(setInstanceAttachment(a,id(mage),id(body)),id(lord),id(body));
 expect(()=>setInstanceWeaponCounts(a,id(body),{'Gauss blaster':3,'Tesla carbine':2})).toThrow(/same primary weapon/);
 a=setRetinue(a,id(retinue),id(body));
 legal(a);
 const tesla=generate11thReminders(setInstanceEquipment(a,id(body),'Tesla carbine'));
 const rows=generate11thReminders(JSON.parse(JSON.stringify(a)));
 for(const turn of ['own','opponent']){
  const guns=weapons(rows,id(body),'Shooting',turn);
  expect(guns).toMatch(/Gauss blaster.*Lethal Hits.*Plasmancer#1 makes a successful unmodified 5\+/);
  expect(guns).not.toContain('Tesla carbine');
  expect(weapons(tesla,id(body),'Shooting',turn)).toMatch(/Tesla carbine.*Sustained Hits 2.*Plasmancer#1 makes a successful unmodified 5\+/);
  expect(weapons(tesla,id(body),'Shooting',turn)).not.toContain('Gauss blaster');
  for(const unit of [mage,retinue])expect(weapons(rows,id(unit),'Shooting',turn)).toContain('Plasmancer#1 makes a successful unmodified 5+');
  const gunsOfLord=weapons(rows,id(lord),'Shooting',turn);
  expect(gunsOfLord.split('Staff of the Destroyer')[0]).toContain('hits automatically');
  expect(gunsOfLord.split('Staff of the Destroyer')[0]).not.toContain('successful unmodified 5+');
  expect(gunsOfLord.split('Staff of the Destroyer')[1]).toContain('successful unmodified 5+');
  expect(weapons(rows,id(body,2),'Shooting',turn)).not.toContain('successful unmodified 5+');
 }
 expect(weapons(rows,id(body,2),'Shooting','opponent')).toBe('');
 expect(weapons(rows,id(body),'Movement','opponent')).not.toMatch(/successful unmodified 5\+|Sustained Hits|Lethal Hits/);
 expect(weapons(rows,id(body),'Fight','either')).not.toContain('successful unmodified 5+');
 expect(new Set(rows.map(r=>r.id)).size).toBe(rows.length);
});

it('uses the selected Heavy Destroyer guns and the actual Leader after the other unit or original Bodyguard dies',()=>{
 const heavy='Lokhust Heavy Destroyers',lord='Lokhust Lord';
 let a=army({[heavy]:1,[lord]:1,Deathmarks:1},lord);
 a=setInstanceAttachment(setInstanceModelCount(a,id(heavy),2),id(lord),id(heavy));
 a=setInstanceWeaponCounts(a,id(heavy),{'Gauss destructor':1,'Enmitic exterminator':1});
 legal(a);
 const declared=expandRoster(a),survivors=declared.filter(s=>s.unit!=='Deathmarks');
 const normal=weapons(necronDatasheetReminders2026(a,survivors),id(heavy),'Shooting','opponent');
 expect(normal).toMatch(/Enmitic exterminator.*Rapid Fire 6.*Sustained Hits 1.*Lokhust Lord#1.*Gauss destructor.*Lethal Hits.*Lokhust Lord#1/);
 expect(normal).not.toContain('Heavy (+1 to Hit');
 expect(remainingNecronReminders(a,survivors).find(r=>r.id==='11e-necron-awakened-stars')?.units).toEqual([id(heavy)]);
 const last=declared.filter(s=>s.unit===lord);
 expect(weapons(necronDatasheetReminders2026(a,last),id(lord),'Shooting','opponent')).toMatch(/Staff of light.*successful unmodified 5\+/);
 const wrong=last.map(s=>({...s,attachedTo:id('Deathmarks')}));
 expect(weapons(necronDatasheetReminders2026(a,wrong),id(lord),'Shooting','opponent')).toBe('');
 const withoutLord=necronDatasheetReminders2026(a,declared.filter(s=>s.unit!==lord));
 expect(weapons(withoutLord,id(heavy),'Shooting','opponent')).toBe('');
 expect(weapons(withoutLord,id(heavy),'Shooting','own')).not.toContain('successful unmodified 5+');
 const alone=setInstanceAttachment(army({[heavy]:1,[lord]:1},lord),id(lord),id(heavy));
 expect(generate11thReminders(alone).some(r=>r.title.includes('Vengeful Stars'))).toBe(false);
});

it('includes the single-use arrow only while equipped, and grants no Critical Hits in either snap-shot window',()=>{
 const body='Immortals',lord='Overlord',mage='Plasmancer';
 let a=army({[body]:1,[lord]:1,[mage]:1,Deathmarks:1},lord);
 a=setInstanceAttachment(setInstanceAttachment(a,id(lord),id(body)),id(mage),id(body));
 a=setInstanceEquipment(a,id(lord),'Tachyon arrow and Overlord’s blade');
 const rows=generate11thReminders(a);
 const arrow=rows.find(r=>r.title===id(lord)+' · Vengeful Stars · Tachyon arrow');
 expect(arrow).toMatchObject({window:'Shooting',turn:'opponent',units:[id(lord),id(body)]});
 expect(arrow?.summary).toMatch(/once per battle.*72″.*Plasmancer#1 makes a successful unmodified 5\+/i);
 expect(rows.filter(r=>r.window==='Movement'&&r.title.includes('Tachyon Arrow')).every(r=>!r.summary.includes('makes a successful unmodified'))).toBe(true);
 expect(generate11thReminders(setInstanceEquipment(a,id(lord),'Voidscythe')).some(r=>r.title===id(lord)+' · Vengeful Stars · Tachyon arrow')).toBe(false);
 const hand=generate11thReminders({...a,detachments2026:['Hand of the Dynasty']});
 expect(hand.some(r=>r.title.includes('Vengeful Stars'))).toBe(false);
 const snap=hand.find(r=>r.title===id(body)+' · Nanosaturation · weapon profiles');
 expect(snap?.summary).toContain('snap shots');
 expect(snap?.summary).not.toContain('makes a successful unmodified');
});

it('keeps the Skorpekh grant on the original formation and triples only Orikan’s staff for the chosen Fight phase',()=>{
 const blades='Skorpekh Destroyers',lord='Skorpekh Lord',seer='Orikan the Diviner',warriors='Necron Warriors';
 let a=army({[blades]:2,[lord]:1,[seer]:1,[warriors]:1},lord);
 a=setInstanceAttachment(setInstanceAttachment(a,id(lord),id(blades)),id(seer),id(warriors));
 legal(a);
 const rows=generate11thReminders(a);
 for(const name of [id(blades),id(lord)])expect(weapons(rows,name,'Fight','either')).toContain('Skorpekh Lord#1 grants Lethal Hits');
 expect(weapons(rows,id(blades,2),'Fight','either')).not.toContain('grants Lethal Hits');
 expect(weapons(rows,id(lord),'Shooting','own')).not.toContain('grants Lethal Hits');
 expect(weapons(rows,id(seer),'Fight','either')).toMatch(/start of this Fight phase \(once per battle\).*A 6, WS 3\+, S 12, AP -3, D D3.*Critical Wound and triggers Devastating Wounds/);
 expect(weapons(rows,id(warriors),'Fight','either')).not.toContain('The Stars Are Right');
 const last=expandRoster(a).filter(s=>s.unit!==blades&&s.unit!==warriors);
 expect(weapons(necronDatasheetReminders2026(a,last),id(lord),'Fight','either')).toContain('Skorpekh Lord#1 grants Lethal Hits');
});

it('assigns the ranged threshold to both legally mixed Warrior profiles in the same firing unit',()=>{
 const body='Necron Warriors',mage='Plasmancer',lord='Overlord';
 let a=army({[body]:1,[mage]:1,[lord]:1,Deathmarks:1},lord);
 a=setInstanceAttachment(a,id(mage),id(body));
 a=setInstanceWeaponCounts(a,id(body),{'Gauss flayer':6,'Gauss reaper':4});
 legal(a);
 const rows=generate11thReminders(a);
 for(const turn of ['own','opponent']){
  const guns=weapons(rows,id(body),'Shooting',turn);
  expect(guns).toMatch(/Gauss flayer \(6 originally equipped models.*successful unmodified 5\+.*Gauss reaper \(4 originally equipped models.*successful unmodified 5\+/);
 }
});
