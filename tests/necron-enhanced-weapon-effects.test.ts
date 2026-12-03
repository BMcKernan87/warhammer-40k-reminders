// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceEquipment} from '../src/roster-instances';
import {setRetinue} from '../src/necron-retinues';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {rosterFindings} from '../src/roster-findings';
import {cursedLegionReminders} from '../src/necron-cursed-legion';

const lord='Overlord#1',tech='Technomancer#1',joined='Immortals#1',second='Immortals#2';
function army(detachments:string[],retinue=false){
 let a=individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:detachments,units:{Overlord:1,Technomancer:1,Immortals:2,Deathmarks:1,...(retinue?{Cryptothralls:1}:{})},warlordId:lord});
 a=setInstanceAttachment(setInstanceAttachment(a,lord,joined),tech,joined);
 return retinue?setRetinue(a,'Cryptothralls#1',joined):a;
}
const weapons=(rows:ReturnType<typeof generate11thReminders>,id:string,phase:string,turn:string)=>rows.filter(r=>r.title.startsWith(id+' · ')&&/weapon (abilities|profiles)$/.test(r.title)&&r.window===phase&&r.turn===turn).map(r=>r.summary).join(' ');
const legal=(a:ReturnType<typeof army>)=>expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
it('grants scoped Ignores Cover to all surviving equipped members including a retinue and one-shot arrow',()=>{
 let a=army(['Starshatter Arsenal'],true);
 a=setInstanceEquipment(a,lord,'Tachyon arrow and Overlord’s blade');
 a=selectUpgrade2026(a,tech,'Miniaturised Nebuloscope');
 legal(a);
 const rows=generate11thReminders(a);
 for(const [phase,turn] of [['Shooting','own'],['Movement','opponent']]){
  for(const member of [joined,tech,'Cryptothralls#1'])expect(weapons(rows,member,phase,turn)).toContain('Miniaturised Nebuloscope grants Ignores Cover');
  expect(weapons(rows,second,phase,turn)).not.toContain('Miniaturised Nebuloscope');
  expect(rows.find(r=>r.title.toLowerCase().includes('tachyon')&&r.title.startsWith(lord)&&r.window===phase)?.summary).toContain('Miniaturised Nebuloscope grants Ignores Cover');
 }
 expect(weapons(rows,joined,'Fight','either')).not.toContain('Miniaturised Nebuloscope');
 const live=expandRoster(a);
 const afterLoss=necronDatasheetReminders2026(a,live.filter(s=>s.id!==tech));
 expect(weapons(afterLoss,joined,'Shooting','own')).not.toContain('Miniaturised Nebuloscope');
 expect(weapons(necronDatasheetReminders2026(a,live.filter(s=>s.id!==joined)), 'Cryptothralls#1','Shooting','own')).toContain('Miniaturised Nebuloscope');
});
it.each([
 ['Cursed Legion','Destroyer Ankh','Destroyer Ankh gives this bearer A 5 (printed 3)'],
 ['Obeisance Phalanx','Unflinching Will','Unflinching Will grants Anti-Infantry 5+'],
])('keeps %s / %s with the selected Overlord and equipped melee weapon',(det,upgrade,text)=>{
 let a=setInstanceEquipment(army([det]),lord,'Voidscythe');
 a=selectUpgrade2026(a,lord,upgrade);legal(a);
 const r=generate11thReminders(a);
 expect(weapons(r,lord,'Fight','either')).toContain(text);
 if(upgrade==='Unflinching Will')expect(weapons(r,lord,'Fight','either')).toMatch(/Precision.*visible enemy Character/);
 expect(weapons(r,joined,'Fight','either')).not.toContain(upgrade);
 expect(weapons(r,tech,'Fight','either')).not.toContain(upgrade);
 expect(weapons(r,joined,'Shooting','own')).not.toContain(upgrade);
 expect(weapons(generate11thReminders(selectUpgrade2026(a,lord,null)),lord,'Fight','either')).not.toContain(upgrade);
});
it('resolves Critical Wound AP per profile and keeps automatic wounds and mortal wounds distinct',()=>{
 let a=army(['Annihilation Legion']);
 a=setInstanceEquipment(a,lord,'Tachyon arrow and Overlord’s blade');
 a=selectUpgrade2026(a,lord,'Ingrained Superiority');legal(a);
 const rows=generate11thReminders(a);
 expect(weapons(rows,joined,'Shooting','own')).toContain('improves this attack to AP -2');
 expect(weapons(rows,joined,'Shooting','own')).toContain('If you use Lethal Hits to wound automatically');
 expect(weapons(rows,joined,'Movement','opponent')).toContain('improves this attack to AP -2');
 expect(weapons(rows,joined,'Movement','opponent')).not.toContain('Lethal Hits');
 expect(weapons(rows,lord,'Fight','either')).toContain('Devastating Wounds ends the attack');
 expect(weapons(rows,lord,'Fight','either')).not.toContain('improves this attack to AP -4');
 expect(weapons(rows,second,'Shooting','own')).not.toContain('Ingrained Superiority');
 const arrows=rows.filter(r=>r.title.startsWith(lord)&&r.title.toLowerCase().includes('tachyon'));
 expect(arrows).toHaveLength(2);
 for(const arrow of arrows)expect(arrow.summary).toContain('improves this attack to AP -6');
});
it('offers the optional Atomic augmentation only when the Cryptek formation shoots in its own Shooting phase',()=>{
 const a=selectUpgrade2026(army(['Cryptek Conclave','Hand of the Dynasty']),tech,'Atomic Disintegrators');legal(a);
 const rows=generate11thReminders(JSON.parse(JSON.stringify(a)));
 for(const member of [joined,tech]){
  const r=weapons(rows,member,'Shooting','own');
  expect(r.match(/Atomic Disintegrators adds two options/g)).toHaveLength(1);
  expect(r).toContain('Choose Anti-Monster 5+ or Anti-Vehicle 5+');
  expect(r).toContain('Untapped Power (1CP)');
  expect(weapons(rows,member,'Movement','opponent')).not.toContain('Atomic Disintegrators');
  expect(weapons(rows,member,'Shooting','opponent')).not.toContain('Atomic Disintegrators');
 }
 expect(rows.some(r=>r.title===joined+' · Nanosaturation · weapon profiles')).toBe(true);
 expect(weapons(rows,second,'Shooting','own')).not.toContain('Atomic Disintegrators');
});

it('chooses the Conclave ability after selecting a joined formation and before choosing its shooting type, including a melee-only Cryptek',()=>{
 let a=individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:['Cryptek Conclave'],
  units:{'Orikan the Diviner':1,Immortals:2,Cryptothralls:1,'Doomsday Ark':1},warlordId:'Orikan the Diviner#1'});
 a=setRetinue(setInstanceAttachment(a,'Orikan the Diviner#1',joined),'Cryptothralls#1',joined);
 legal(a);
 const rows=generate11thReminders(JSON.parse(JSON.stringify(a)));
 const movement=rows.find(r=>r.id==='11e-necron-weapon-movement-'+joined);
 expect(movement).toMatchObject({turn:'own',timing:'during',summary:expect.stringContaining('before choosing its shooting type')});
 expect(movement?.summary).toContain('keep every model’s move to 3″ or less');
 expect(movement?.summary).not.toContain('already have Assault from Cryptek Conclave');
 for(const id of [joined,'Cryptothralls#1']){
  const own=weapons(rows,id,'Shooting','own');
  expect(own.match(/choose one Technosorcerous Augmentation/g)).toHaveLength(1);
  expect(own).toContain('Anti-Mounted 4+');
  expect(own).not.toContain('If a model in this formation gained Cryptek');
  expect(own).toMatch(/Molecular Targeting.*Wound roll modifiers until phase end/);
  expect(own).toContain('If Animus Curse previously marked this enemy');
  expect(weapons(rows,id,'Movement','opponent')).not.toContain('Technosorcerous');
  expect(weapons(rows,id,'Movement','opponent')).not.toMatch(/Animus Curse|Molecular Targeting/);
  expect(weapons(rows,id,'Fight','either')).not.toContain('Technosorcerous');
  expect(weapons(rows,id,'Fight','either')).toMatch(/Molecular Targeting.*Wound roll modifiers until phase end/);
 }
 expect(weapons(rows,second,'Shooting','own')).toContain('If a model in this formation gained Cryptek from Synergistic Empowerment');
 expect(weapons(rows,'Doomsday Ark#1','Shooting','own')).not.toContain('Technosorcerous');
 expect(weapons(rows,'Doomsday Ark#1','Shooting','own')).toContain('Molecular Targeting');
 expect(weapons(rows,'Doomsday Ark#1','Shooting','own')).not.toContain('Wound roll modifiers');
 expect(weapons(rows,second,'Shooting','own')).toContain('only if it gained the Cryptek keyword at phase start');
 expect(weapons(rows,second,'Fight','either')).not.toContain('Wound roll modifiers');
 expect(rows.find(r=>r.id==='11e-necron-cryconclave-augmentations')).toMatchObject({turn:'own',units:[joined]});
 expect(rows.find(r=>r.id==='11e-necron-conclave-synergy-carryover')?.turn).toBe('own');
 const noSource=individualArmy({...newSelection('Necrons'),detachments2026:['Cryptek Conclave'],units:{Overlord:1,Immortals:1}});
 expect(weapons(generate11thReminders(noSource),joined,'Shooting','own')).not.toContain('Technosorcerous');
});

it('shows a Cryptek’s inherent Assault and augments the one-shot arrow only in its own shooting activation',()=>{
 let a=setInstanceEquipment(army(['Cryptek Conclave']),lord,'Tachyon arrow and Overlord’s blade');
 a=selectUpgrade2026(a,tech,'Atomic Disintegrators');legal(a);
 const rows=generate11thReminders(a);
 expect(rows.find(r=>r.id==='11e-necron-weapon-movement-'+joined)?.summary).toContain('Ranged weapons on '+tech+' already have Assault');
 const arrows=rows.filter(r=>r.title.startsWith(lord)&&r.title.toLowerCase().includes('tachyon'));
 const own=arrows.find(r=>r.window==='Shooting')!.summary;
 expect(own).toContain('choose one Technosorcerous Augmentation');
 expect(own.match(/Untapped Power \(1CP\)/g)).toHaveLength(1);
 expect(arrows.find(r=>r.window==='Movement')!.summary).not.toContain('Technosorcerous');
});

it('applies Cursed Legion Strength by firing model, and keeps an earlier trigger for surviving attacks after the Destroyer is lost',()=>{
 let a=selectUpgrade2026(army(['Cursed Legion'],true),lord,'Destroyer Ankh');
 a=setInstanceEquipment(a,lord,'Tachyon arrow and Overlord’s blade');
 a=setInstanceEquipment(a,second,'Tesla carbine');legal(a);
 const rows=generate11thReminders(a);
 const arrow=rows.find(r=>r.title.startsWith(lord)&&r.title.toLowerCase().includes('tachyon')&&r.window==='Shooting')!;
 expect(arrow.summary).toMatch(/this Destroyer Cult model S 18 \(printed 16\)/);
 expect(arrow.summary).toContain('Methodical Murder (1CP)');
 for(const id of [joined,tech,'Cryptothralls#1']){
  const shooting=weapons(rows,id,'Shooting','own'),snap=weapons(rows,id,'Movement','opponent');
  expect(shooting).toContain('only after a Destroyer Cult unit has finished attacks');
  expect(shooting).not.toContain('this Destroyer Cult model');
  expect(snap).toContain('Cold Fervour');
  expect(snap).not.toContain('Methodical Murder');
 }
 expect(weapons(rows,second,'Shooting','own')).not.toContain('Methodical Murder');
 const after=expandRoster(a).filter(m=>m.id!==lord);
 expect(weapons(necronDatasheetReminders2026(a,after),joined,'Shooting','own')).toContain('only after a Destroyer Cult unit has finished attacks');
 expect(cursedLegionReminders(a,after).find(r=>r.title.endsWith('Cold Fervour'))?.summary).toContain('earlier this turn');
 const noAnkh=selectUpgrade2026(a,lord,null);
 expect(weapons(generate11thReminders(noAnkh),joined,'Shooting','own')).not.toContain('Cold Fervour');
});

it('prices the Distortion Field AP on each equipped profile and stops offering the wound reroll after the last field is lost',()=>{
 const shard='C’tan Shard of the Nightbringer',ark='Doomsday Ark';
 const a=individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:['Pantheon of Woe'],
  units:{Overlord:1,Immortals:1,[shard]:1,[ark]:1},warlordId:lord});
 legal(a);
 const rows=generate11thReminders(a),shoot=weapons(rows,joined,'Shooting','own');
 expect(shoot).toContain('this weapon’s printed AP to -2');
 expect(shoot).toMatch(/Entrophasic Aura Targeting.*Wound rolls of 1 against an unravelling target/);
 expect(weapons(rows,shard+'#1','Shooting','own')).toContain('Distortion Field');
 expect(weapons(rows,shard+'#1','Shooting','own')).not.toContain('Entrophasic Aura Targeting');
 expect(weapons(rows,ark+'#1','Shooting','own')).toContain('Entrophasic Aura Targeting');
 const snap=weapons(rows,joined,'Movement','opponent');
 expect(snap).toContain('this weapon’s printed AP to -2');
 expect(snap).not.toContain('Entrophasic Aura Targeting');
 const survivors=expandRoster(a).filter(m=>m.unit!==shard);
 const without=weapons(necronDatasheetReminders2026(a,survivors),joined,'Shooting','own');
 expect(without).toContain('re-roll Hit rolls of 1 until phase end');
 expect(without).not.toMatch(/Distortion Field|unravelling target/);
});

it('keeps Mark of the Nekrosor on its bearer’s formation and applies the conditional Strength after Orikan triples his staff',()=>{
 const l='Lokhust Lord',g='Lokhust Heavy Destroyers',orikan='Orikan the Diviner';
 let a=individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:['Cursed Legion'],
  units:{[l]:1,[g]:2,[orikan]:1,Immortals:1},warlordId:l+'#1'});
 a=setInstanceAttachment(setInstanceAttachment(a,l+'#1',g+'#2'),orikan+'#1',joined);
 a=selectUpgrade2026(a,l+'#1','Mark of the Nekrosor');legal(a);
 const rows=generate11thReminders(a);
 expect(weapons(rows,g+'#2','Shooting','own')).toContain('Mark of the Nekrosor adds 1');
 expect(weapons(rows,g+'#1','Shooting','own')).not.toContain('Mark of the Nekrosor');
 expect(weapons(rows,g+'#2','Movement','opponent')).not.toContain('Mark of the Nekrosor');
 expect(weapons(rows,orikan+'#1','Fight','either')).toContain('S 14 if The Stars Are Right is active');
});
