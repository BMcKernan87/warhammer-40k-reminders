import {describe,it,expect} from 'vitest';
import {newSelection,addSelectionUnit} from '../src/catalog';
import {individualArmy,expandRoster,setInstanceAttachment} from '../src/roster-instances';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {generate11thReminders} from '../src/reminders-11th';
const army=(...units:string[])=>individualArmy(units.reduce((a,u)=>addSelectionUnit(a,u),newSelection('Necrons')));
const id=(a:ReturnType<typeof army>,unit:string)=>expandRoster(a).find(s=>s.unit===unit)!.id;
const named=(a:ReturnType<typeof army>,name:string)=>generate11thReminders(a).filter(r=>r.title.includes(name));
describe('11e v1.2 source corrections',()=>{
 it('includes Ancient Collector only for Trazyn leading a legal formation',()=>{
  const a=army('Trazyn the Infinite','Immortals');
  const l=id(a,'Trazyn the Infinite'),b=id(a,'Immortals');
  const unled=setInstanceAttachment(a,l,null);
  expect(named(unled,'Ancient Collector')).toEqual([]);
  const joined=setInstanceAttachment(unled,l,b);
  expect(named(joined,'Ancient Collector')).toHaveLength(1);
  expect(named(joined,'Ancient Collector')[0]).toMatchObject({window:'Command',timing:'end',units:[l,b]});
  expect(named(joined,'Ancient Collector')[0].summary).toContain('at the end of a phase');
 });
 it('clarifies both Mechanical Augmentation effects rather than implying a choice',()=>{
  const a=army('Illuminor Szeras','Immortals');
  const cues=named(a,'Mechanical Augmentation').filter(r=>r.title.includes('Illuminor Szeras'));
  expect(cues.length).toBeGreaterThan(0);
  expect(cues.every(r=>r.summary.includes('and worsen AP')&&r.summary.includes('both effects')&&r.summary.includes('maximum of AP 0')&&r.summary.includes('up to 12″'))).toBe(true);
  expect(named(army('Illuminor Szeras'),'Mechanical Augmentation')).toHaveLength(0);
 });
});

it('applies Szeras to eligible equipped Battleline and attached weapons throughout their attack windows',()=>{
 const base=army('Illuminor Szeras','Immortals','Plasmancer','Canoptek Scarab Swarms');
 const joined=setInstanceAttachment(base,id(base,'Plasmancer'),id(base,'Immortals'));
 const rows=generate11thReminders(joined);
 const effect='current Mechanical Augmentation range';
 for(const unit of ['Immortals','Plasmancer']){
  for(const phase of ['Movement','Shooting','Fight']){
   const row=rows.find(r=>r.window===phase&&r.title.startsWith(id(base,unit)+' · ')&&r.title.includes('weapon'));
   expect(row?.summary).toContain(effect);
  }
 }
 expect(rows.find(r=>r.window==='Shooting'&&r.title.startsWith('Immortals#1 · Ranged weapon'))?.summary).toContain('printed AP -1 to AP -2');
 expect(rows.filter(r=>r.title.startsWith('Canoptek Scarab Swarms#1')).every(r=>!r.summary.includes(effect))).toBe(true);
 expect(generate11thReminders(base).filter(r=>r.title.startsWith('Plasmancer#1')).every(r=>!r.summary.includes(effect))).toBe(true);
 expect(necronDatasheetReminders2026(joined,expandRoster(joined).filter(s=>s.unit!=='Illuminor Szeras')).some(r=>r.summary.includes(effect))).toBe(false);
 expect(named(army('Illuminor Szeras','Canoptek Scarab Swarms'),'Atomic Energy Manipulator')).toHaveLength(0);
 expect(named(joined,'Atomic Energy Manipulator')).toHaveLength(1);
});

it('combines the two different Pantheon auras only when both their conditions hold',()=>{
 const selected={...army('Illuminor Szeras','Immortals','C’tan Shard of the Nightbringer'),detachments2026:['Pantheon of Woe']};
 const profile=(a:typeof selected)=>generate11thReminders(a).find(r=>r.window==='Shooting'&&r.title.startsWith('Immortals#1 · Ranged weapon'))!.summary;
 expect(profile(selected)).toContain('Distortion Fields improves this weapon’s printed AP to -2 (AP -3 when Mechanical Augmentation also applies)');
 expect(profile({...selected,detachments2026:[]})).not.toContain('AP -3 when Mechanical Augmentation');
});
