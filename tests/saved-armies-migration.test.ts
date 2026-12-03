import {expect,it} from 'vitest';
import {createProfile,initialStore,PROFILE_KEY,updateProfile} from '../src/profiles';
import {openSavedArmies,readDeviceArmies,storeSavedArmies,writeDeviceArmies} from '../src/saved-armies';

it('reopens a legal army when a sibling uses retired selections and preserves the original sibling on subsequent saves',()=>{
 const both=createProfile(initialStore(),'second','Tournament');
 const old={...both.profiles[0],army:{...both.profiles[0].army,units:{'Retired datasheet':1}}};
 const raw={activeId:old.id,profiles:[old,both.profiles[1]]};
 const session=openSavedArmies(raw);
 expect(session.store.activeId).toBe('second');
 expect(session.retained).toEqual([old]);
 const serialized=storeSavedArmies(session.store,session.retained);
 expect(JSON.parse(serialized).profiles).toContainEqual(old);
 expect(openSavedArmies(JSON.parse(serialized))).toEqual(session);
});
it('opens a separate draft when every previous army needs migration',()=>{
 const old={...initialStore().profiles[0],army:{units:{}}};
 const session=openSavedArmies({activeId:'default',profiles:[old]});
 expect(session.store.activeId).not.toBe(old.id);
 expect(session.retained).toEqual([old]);
 expect(openSavedArmies(JSON.parse(storeSavedArmies(session.store,session.retained)))).toEqual(session);
});

function device(){
 const values=new Map<string,string>();
 return {values,getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value);}};
}
it('merges separate tab edits, preserves both conflicting names and keeps the active local copy',()=>{
 const disk=device(),original=createProfile(initialStore(),'orks','Green Tide');
 disk.setItem(PROFILE_KEY,storeSavedArmies(original,[]));
 const first=readDeviceArmies(()=>disk),second=readDeviceArmies(()=>disk);
 writeDeviceArmies(disk,first,updateProfile(first.store,'default',{name:'Dynasty'}));
 const joined=writeDeviceArmies(disk,second,updateProfile(second.store,'orks',{name:'Kult of Speed'}));
 expect(joined.store.profiles.map(p=>p.name)).toEqual(['Dynasty','Kult of Speed']);
 const conflict=writeDeviceArmies(disk,second,{...updateProfile(second.store,'orks',{name:'Dread Mob'}),activeId:'orks'});
 expect(conflict.store.profiles.map(p=>p.name)).toEqual(['Dynasty','Kult of Speed','Dread Mob (this tab)']);
 expect(conflict.store.profiles.find(p=>p.id===conflict.store.activeId)?.name).toBe('Dread Mob (this tab)');
 expect(readDeviceArmies(()=>disk).store).toEqual(conflict.store);
});
it('preserves each unreadable save before replacement, including when the backup write itself fails',()=>{
 const disk=device(),broken='{"profiles":[',prior='older interrupted save';
 disk.setItem(PROFILE_KEY,broken);disk.setItem(PROFILE_KEY+'-recovery',prior);
 const loaded=readDeviceArmies(()=>disk),draft=updateProfile(loaded.store,'default',{name:'Recovered'});
 expect(()=>writeDeviceArmies({...disk,setItem(){throw Error('quota');}},loaded,draft)).toThrow();
 expect(disk.getItem(PROFILE_KEY)).toBe(broken);
 const written=writeDeviceArmies(disk,loaded,draft);
 expect(disk.getItem(PROFILE_KEY+'-recovery')).toBe(prior);
 expect(disk.getItem(PROFILE_KEY+'-recovery-2')).toBe(broken);
 expect(readDeviceArmies(()=>disk).store).toEqual(written.store);
});
it('preserves another tab’s reminder checkmarks while an equipment or unit change is waiting to save',()=>{
 const disk=device(),seed=initialStore();
 disk.setItem(PROFILE_KEY,storeSavedArmies(seed,[]));
 const before=readDeviceArmies(()=>disk),id=before.store.activeId;
 const legacy='sheet:'+JSON.stringify(['Command','11e-necron-silent-king-triarch',['The Silent King#1']]);
 writeDeviceArmies(disk,before,updateProfile(before.store,id,{completed:[legacy]}));
 const army={...before.store.profiles[0].army,units:{'The Silent King':1}};
 const saved=writeDeviceArmies(disk,before,updateProfile(before.store,id,{army}));
 expect(saved.store.profiles).toHaveLength(1);
 expect(saved.store.profiles[0]).toMatchObject({army,completed:[legacy]});
});
it('reopens existing armies after an initially blocked read and preserves any edited draft',()=>{
 const disk=device(),base=readDeviceArmies(()=>{throw Error('denied');});
 const stored=updateProfile(initialStore(),'default',{name:'Prior saved army'});
 disk.setItem(PROFILE_KEY,storeSavedArmies(stored,[]));
 const untouched=writeDeviceArmies(disk,base,base.store);
 expect(untouched.store.profiles.map(p=>p.name)).toEqual(['Prior saved army']);
 const edited=updateProfile(base.store,'default',{name:'Offline roster'});
 const saved=writeDeviceArmies(disk,base,edited);
 expect(saved.store.profiles.map(p=>p.name)).toEqual(['Prior saved army','Offline roster (this tab)']);
 expect(saved.store.activeId).not.toBe('default');
});
