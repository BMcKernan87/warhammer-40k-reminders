// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection,type Faction} from '../src/catalog';
import {generate11thReminders,grouped11thReminders} from '../src/reminders-11th';
import {individualArmy,setInstanceAttachment} from '../src/roster-instances';

function army(faction:Faction,...units:string[]){
 let list=individualArmy(newSelection(faction));
 for(const name of units)list=addSelectionUnit(list,name);
 return list;
}
const cases=[
 ['Necrons','Overlord','Overlord with translocation shroud','My Will Be Done'],
 ['Aeldari','Autarch','Autarch Wayleaper','Path of Command'],
 ['Drukhari','Archon','Archon','Devious Mastermind'],
 ['Tyranids','Hive Tyrant','Winged Hive Tyrant','Will of the Hive Mind'],
 ['T’au Empire','Kroot War Shaper','Kroot War Shaper','War Leader'],
 ['Chaos Space Marines','Chaos Lord','Chaos Lord with Jump Pack','Lord of Chaos'],
] as const;
it.each(cases)('%s prints one army-wide discount per phase with both actual bearers and recognizes former checkmarks',(faction,first,second,title)=>{
 const a=army(faction,first,second),raw=generate11thReminders(a);
 const before=raw.filter(r=>r.sharedDiscount?.name===title);
 expect(before).toHaveLength(10);
 const combined=grouped11thReminders(a).flatMap(g=>g.reminders).filter(r=>r.title===title);
 expect(combined.map(r=>r.window)).toEqual(['Command','Movement','Shooting','Charge','Fight']);
 for(const rule of combined){
  const previous=before.filter(r=>r.window===rule.window);
  expect(rule.units).toContain(first+'#1');expect(rule.units).toContain(second+(first===second?'#2':'#1'));
  expect(rule.summary).toContain('Choose one eligible bearer');
  for(const old of previous)expect(rule.mergedSheetEntries).toContainEqual({id:old.id,window:old.window,units:old.units});
 }
 const solo=army(faction,first);
 const individual=generate11thReminders(solo).filter(r=>r.sharedDiscount?.name===title);
 expect(grouped11thReminders(solo).flatMap(g=>g.reminders).filter(r=>r.sharedDiscount?.name===title)).toEqual(individual);
});
it('identifies the unit of each attached Overlord and leaves the two personal Resurrection Orbs separate',()=>{
 let a=army('Necrons','Overlord with translocation shroud','Overlord with translocation shroud','Immortals','Necron Warriors');
 a=setInstanceAttachment(a,'Overlord with translocation shroud#1','Immortals#1');
 a=setInstanceAttachment(a,'Overlord with translocation shroud#2','Necron Warriors#1');
 const command=grouped11thReminders(a).find(g=>g.window==='Command')!.reminders;
 const discount=command.filter(r=>r.title==='My Will Be Done');
 expect(discount).toHaveLength(1);expect(discount[0].summary).toContain('Overlord with translocation shroud#1 in Immortals#1');
 expect(discount[0].summary).toContain('Overlord with translocation shroud#2 in Necron Warriors#1');
 expect(command.filter(r=>r.title.includes('Resurrection Orb'))).toHaveLength(2);
});
it('keeps the Daemon Prince’s defensive aura separate from the identically named Chaos Lord discount',()=>{
 const a=army('Chaos Space Marines','Chaos Lord','Chaos Lord In Terminator Armour','Heretic Astartes Daemon Prince','Legionaries');
 const shooting=grouped11thReminders(a).find(g=>g.window==='Shooting')!.reminders.filter(r=>r.title==='Lord of Chaos');
 const discount=shooting.find(r=>r.sharedDiscount);
 expect(discount?.summary).toContain('reduce a Stratagem');expect(discount?.units).not.toContain('Heretic Astartes Daemon Prince#1');
 expect(shooting.some(r=>!r.sharedDiscount&&r.summary.includes('Lone Operative'))).toBe(true);
});
it('keeps the Ynnari Archons’ Reborn Mastermind allowance independent of Path of Command',()=>{
 let a:ArmySelection={...army('Aeldari','Yvraine'),detachments2026:['Devoted of Ynnead']};
 for(const name of ['Autarch','Autarch Wayleaper','Ynnari Archon','Ynnari Archon'])a=addSelectionUnit(a,name);
 const command=grouped11thReminders(a).find(g=>g.window==='Command')!.reminders;
 const discounts=command.filter(r=>r.sharedDiscount);
 expect(discounts.map(r=>r.title).sort()).toEqual(['Path of Command','Reborn Mastermind']);
 expect(discounts.find(r=>r.title==='Reborn Mastermind')?.units).toEqual(['Ynnari Archon#1','Ynnari Archon#2']);
 expect(discounts.find(r=>r.title==='Path of Command')?.units).toEqual(['Autarch#1','Autarch Wayleaper#1']);
});
it('offers one free Hexmark Overwatch per turn while retaining the 2+ snap-shot ability of each model',()=>{
 const movement=grouped11thReminders(army('Necrons','Hexmark Destroyer','Hexmark Destroyer')).find(g=>g.window==='Movement')!.reminders;
 const free=movement.filter(r=>r.sharedDiscount?.name==='Inescapable Death · free Overwatch');
 expect(free).toHaveLength(1);
 expect(free[0]).toMatchObject({timing:'end',turn:'opponent',units:['Hexmark Destroyer#1','Hexmark Destroyer#2'],summary:expect.stringMatching(/Once per turn.*0 CP.*different unit/)});
 expect(movement.filter(r=>r.title.endsWith(' · Inescapable Death')&&r.summary.includes('unmodified 2+')).map(r=>r.units)).toEqual([['Hexmark Destroyer#1'],['Hexmark Destroyer#2']]);
});
it('lists both Lictor reserve choices on a single free ingress and keeps each model’s Feeder Tendrils',()=>{
 const groups=grouped11thReminders(army('Tyranids','Lictor','Lictor'));
 const trail=groups.flatMap(g=>g.reminders).filter(r=>r.title==='Pheromone Trail');
 expect(trail).toHaveLength(1);
 expect(trail[0]).toMatchObject({window:'Movement',turn:'opponent',timing:'end',units:['Lictor#1','Lictor#2'],summary:expect.stringMatching(/Once per battle round.*Strategic Reserves.*first battle round/)});
 expect(groups.flatMap(g=>g.reminders).filter(r=>r.title==='Feeder Tendrils')).toHaveLength(2);
});
