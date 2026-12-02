import {describe,it,expect} from 'vitest';
import {newSelection,addSelectionUnit,validateSelection} from '../src/catalog';
import {setEquipment} from '../src/equipment';
import {generateReminders} from '../src/generated-reminders';
import {initialStore,createProfile,updateProfile,deleteProfile,validateStore,openProfileRoster} from '../src/profiles';
describe('equipment and saved army isolation',()=>{
 it('changes reminders when Immortal weapons change',()=>{
  const base=addSelectionUnit(newSelection(),'Immortals');
  const gauss=generateReminders(base).map(x=>x.id);
  const tesla=generateReminders(setEquipment(base,'Immortals','Tesla carbine')).map(x=>x.id);
  expect(gauss).toContain('equipment-Immortals-Gauss blaster');
  expect(tesla).toContain('equipment-Immortals-Tesla carbine');
  expect(tesla).not.toContain('equipment-Immortals-Gauss blaster');
 });
 it('rejects equipment for absent units',()=>expect(()=>setEquipment(newSelection(),'Immortals','Tesla carbine')).toThrow());
 it('rejects invalid imported loadouts',()=>{const a=addSelectionUnit(newSelection(),'Immortals');expect(validateSelection({...a,equipment:{Immortals:'Invented weapon'}})).toBe(false);expect(validateSelection({...a,equipment:{Immortals:'Tesla carbine'}})).toBe(true);});
 it('isolates roster, battle state and completion per profile',()=>{
  const a=initialStore();
  const b=createProfile(a,'second','Orks army');
  const changed=updateProfile(b,'second',{army:newSelection('Orks'),completed:['orks-waaagh']});
  expect(changed.profiles[0].army.faction).toBe('Necrons');
  expect(changed.profiles[0].completed).toEqual([]);
  expect(changed.profiles[1].army.faction).toBe('Orks');
  expect(validateStore(changed)).toBe(true);
  expect(deleteProfile(changed,'second').activeId).toBe('default');
 });
});

describe('opening a faction or imported roster',()=>{
 it('reuses an unused, named draft and keeps its name, including at capacity',()=>{
  const draft=updateProfile(initialStore(),'default',{name:'Tournament list'});
  const orks=openProfileRoster(draft,newSelection('Orks'),'unused',99);
  expect(orks.activeId).toBe('default');
  expect(orks.profiles).toHaveLength(1);
  expect(orks.profiles[0]).toMatchObject({name:'Tournament list',army:{faction:'Orks'}});
 });
 it('retains each configured roster and opens differently named copies of the same faction',()=>{
  const first=updateProfile(initialStore(),'default',{name:'Tournament list',army:setEquipment(addSelectionUnit(newSelection(),'Immortals'),'Immortals','Tesla carbine'),completed:['tesla']});
  const secondArmy=addSelectionUnit(newSelection(),'Overlord');
  const second=openProfileRoster(first,secondArmy,'next');
  const checked=updateProfile(second,'next',{completed:['resurrection']});
  expect(openProfileRoster(checked,structuredClone(secondArmy),'another')).toBe(checked);
  const third=openProfileRoster(checked,addSelectionUnit(newSelection(),'Technomancer'),'third');
  expect(third.profiles.map(p=>p.name)).toEqual(['Tournament list','Necrons army','Necrons army (2)']);
  expect(third.profiles[0]).toEqual(first.profiles[0]);
  expect(third.profiles[1]).toEqual(checked.profiles[1]);
  expect(third.profiles[2].completed).toEqual([]);
  expect(validateStore(third)).toBe(true);
 });
 it('keeps a detachment, battle size, retired squad identity or legacy notes without requiring units',()=>{
  const base=initialStore();
  const profile=base.profiles[0];
  const drafts=[
    {...profile,army:{...profile.army,detachments2026:['Awakened Dynasty']}},
    {...profile,army:{...profile.army,battleSize2026:'Incursion' as const}},
    {...profile,army:{...profile.army,retiredSquadNumbers:{Immortals:1}}},
    {...profile,battle:{...profile.battle,round:2}},
    {...profile,completed:['old-reminder']}
  ];
  for(const draft of drafts){
   const stored={...base,profiles:[draft]};
   const opened=openProfileRoster(stored,newSelection('Orks'),'new');
   expect(opened.activeId).toBe('new');
   expect(opened.profiles[0]).toBe(draft);
  }
 });
 it('leaves configured armies intact when editable or retained profiles fill every slot',()=>{
  const first=initialStore(addSelectionUnit(newSelection(),'Immortals'));
  const profiles=Array.from({length:100},(_,index)=>({...first.profiles[0],id:String(index)}));
  for(const editable of [1,100]){
   const full={activeId:'0',profiles:profiles.slice(0,editable)};
   expect(()=>openProfileRoster(full,newSelection('Orks'),'new',100-editable)).toThrow(/Saved armies are full/);
   expect(full.profiles[0].army.units).toEqual({Immortals:1});
   expect(full.profiles).toHaveLength(editable);
  }
 });
});
