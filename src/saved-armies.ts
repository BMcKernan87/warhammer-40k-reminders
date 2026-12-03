import {migrateSavedArmy} from './migrate-saved-army';
import {initialStore, PROFILE_KEY, validateStore, type ArmyProfile, type ProfileStore} from './profiles';

export interface SavedArmies {
  store: ProfileStore;
  retained: unknown[];
}

// Keep older rosters that fail current legality checks intact beside editable armies.
export function openSavedArmies(raw: unknown, fallback: () => ProfileStore = initialStore): SavedArmies {
  if (validateStore(raw) && raw.profiles.every(entry => migrateSavedArmy(entry.army) === entry.army)) return {store: raw, retained: []};
  if (!raw || typeof raw !== 'object' || !('profiles' in raw) || !Array.isArray(raw.profiles)) {
    return {store: fallback(), retained: []};
  }
  const activeId = 'activeId' in raw ? raw.activeId : undefined;
  const profiles: ArmyProfile[] = [];
  const retained: unknown[] = [];
  for (const entry of raw.profiles) {
    const army = migrateSavedArmy(entry?.army);
    const single = {activeId: entry?.id, profiles: [army === entry?.army ? entry : {...entry,army}]};
    if (validateStore(single) && !profiles.some(profile => profile.id === entry.id)) {
      profiles.push(single.profiles[0]);
    } else {
      retained.push(entry);
    }
  }
  if (profiles.length === 0) {
    const draft = fallback().profiles[0];
    let id = draft.id;
    while (raw.profiles.some(entry => entry?.id === id)) id += '-recovered';
    profiles.push({...draft, id});
  }
  const active = profiles.find(profile => profile.id === activeId) ?? profiles[0];
  return {store: {activeId: active.id, profiles}, retained};
}

export function storeSavedArmies(store: ProfileStore, retained: unknown[]) {
  return JSON.stringify({...store, profiles: [...store.profiles, ...retained]});
}

type DeviceSave=SavedArmies & {raw:string|null|undefined; damaged:boolean};
type ArmyStorage=Pick<Storage,'getItem'|'setItem'>;

function decode(raw:string|null,fallback:()=>ProfileStore):DeviceSave{
  if(raw===null)return {store:fallback(),retained:[],raw,damaged:false};
  try{
    const value=JSON.parse(raw);
    if(value&&Array.isArray(value.profiles))return {...openSavedArmies(value,fallback),raw,damaged:false};
  }catch{/* Preserve the original bytes before replacing an unreadable save. */}
  return {store:fallback(),retained:[],raw,damaged:true};
}

export function readDeviceArmies(storage:()=>ArmyStorage,fallback=initialStore):DeviceSave{
  try{return decode(storage().getItem(PROFILE_KEY),fallback);}
  catch{return {store:fallback(),retained:[],raw:undefined,damaged:false};}
}

// Merge changes against the profile each tab opened. Keep both versions when
// the two tabs edited the same army or a remote migration retained its old ID.
function mergeEdits(base:ProfileStore,draft:ProfileStore,disk:SavedArmies):ProfileStore{
  if(draft===base)return disk.store;
  const same=(a:unknown,b:unknown)=>a===b||JSON.stringify(a)===JSON.stringify(b);
  const local=new Map(draft.profiles.map(p=>[p.id,p]));
  const prior=new Map(base.profiles.map(p=>[p.id,p]));
  const result=new Map(disk.store.profiles.map(p=>[p.id,p]));
  const reserved=new Set(disk.retained.flatMap(p=>p&&typeof p==='object'&&'id' in p?[p.id]:[]));
  let activeId=draft.activeId;
  for(const p of base.profiles){
    if(!local.has(p.id)&&same(p,result.get(p.id)))result.delete(p.id);
  }
  for(const p of draft.profiles){
    const old=prior.get(p.id),remote=result.get(p.id);
    if(same(p,old)||same(p,remote))continue;
    if(!reserved.has(p.id)&&same(old,remote))result.set(p.id,p);
    else{
      if(old&&remote&&!reserved.has(p.id)){
        const fields=(['name','army','battle','completed'] as const).filter(k=>!same(p[k],old[k]));
        const conflict=fields.some(k=>k!=='completed'&&!same(remote[k],old[k])&&!same(remote[k],p[k]));
        if(!conflict){
          let merged=remote;
          for(const k of fields){
            if(k==='completed'){
              const removed=new Set(old.completed.filter(key=>!p.completed.includes(key)));
              const added=p.completed.filter(key=>!old.completed.includes(key));
              const completed=[...new Set([...remote.completed.filter(key=>!removed.has(key)),...added])];
              merged={...merged,completed};
            }else merged={...merged,[k]:p[k]};
          }
          result.set(p.id,merged);
          continue;
        }
      }
      let id:string;
      do{id=crypto.randomUUID();}while(result.has(id)||local.has(id)||reserved.has(id));
      result.set(id,{...p,id,name:(p.name.slice(0,88)+' (this tab)')});
      if(activeId===p.id)activeId=id;
    }
  }
  const profiles=[...result.values()];
  if(!profiles.length)return disk.store;
  if(!result.has(activeId))activeId=result.has(disk.store.activeId)?disk.store.activeId:profiles[0].id;
  return {activeId,profiles};
}

export function writeDeviceArmies(storage:ArmyStorage,before:DeviceSave,draft:ProfileStore,fallback=initialStore):DeviceSave{
  const current=storage.getItem(PROFILE_KEY);
  const disk=current===before.raw?before:decode(current,fallback);
  const store=disk===before||disk.damaged?draft:mergeEdits(before.store,draft,disk);
  const retained=disk.damaged?before.retained:disk.retained;
  if(disk.damaged&&current!==null){
    const prefix=PROFILE_KEY+'-recovery';
    let key=prefix,n=1,existing=storage.getItem(key);
    while(existing!==null&&existing!==current){key=prefix+'-'+(++n);existing=storage.getItem(key);}
    if(existing===null)storage.setItem(key,current);
  }
  const raw=storeSavedArmies(store,retained);
  if(raw!==current)storage.setItem(PROFILE_KEY,raw);
  return {store,retained,raw,damaged:false};
}
