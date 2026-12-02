import type {ArmySelection} from './catalog';
import {equippedItems,type KnightSlot} from './knight-gear-options';
import {countedDetail,groupListedModels,itemKey,modelKey,type Detail} from './list-import-models';
import type {RosterInstance} from './roster-instances';
import {tauLoadout,tauModelLoadouts,validTauGear} from './tau-loadouts';
import {spaceMarineLoadout,spaceMarineModelLoadouts,validSpaceMarineGear} from './space-marines-loadouts';

type Gear=Record<string,string>;
const isRole=(field:KnightSlot)=>field.name==='Unit composition'||field.name.endsWith(' · Model');
const tally=(items:readonly string[])=>{
  const counts=new Map<string,number>();
  for(const item of items)counts.set(item,(counts.get(item)??0)+1);
  return counts;
};
const difference=(expected:ReadonlyMap<string,number>,actual:ReadonlyMap<string,number>)=>
  [...expected].reduce((sum,[item,count])=>sum+Math.abs(count-(actual.get(item)??0)),0);

export function marineImportRoles(unit:string,faction:string,models?:number):string[]{
  const kit=spaceMarineLoadout(unit,models,faction);
  return (kit?.slots??[]).filter(isRole).flatMap(field=>field.choices.flatMap(choice=>field.name==='Unit composition'
    ? choice.name.split(' + ').map(role=>role.replace(/^\d+ × /,'')) : [choice.name]));
}

export function importModelEquipment(army:ArmySelection,squad:RosterInstance,details:readonly Detail[],roles:ReadonlySet<string>){
  const {unit,models}=squad,faction=army.faction;
  const tau=faction==='T’au Empire';
  const kit=(gear:Gear)=>tau?tauLoadout(unit,models):spaceMarineLoadout(unit,models,faction,gear);
  const physical=(gear:Gear)=>tau?tauModelLoadouts({...squad,knightGear:gear}):spaceMarineModelLoadouts({...squad,knightGear:gear},faction);
  const legal=(gear:Gear)=>tau?validTauGear(unit,gear,models):validSpaceMarineGear(unit,gear,models,faction);
  let gear:Gear={...squad.knightGear};
  const {groups,loose}=groupListedModels(details,roles);
  if(!kit(gear))return gear;

  // Check actual model and item counts after each legal builder choice. A
  // unit-wide exchange and a Sergeant replacement can affect the same gun.
  function fit(fields:(field:KnightSlot)=>boolean,score:(g:Gear)=>number){
    let remaining=score(gear);
    while(remaining>0){
      let best=gear,bestScore=remaining,bestExtra=Infinity;
      for(const field of kit(gear)!.slots.filter(fields)){
        for(const choice of field.choices){
          if(choice.name===(gear[field.name]??field.choices[0].name))continue;
          const proposed={...gear,[field.name]:choice.name};
          if(!legal(proposed))continue;
          const error=score(proposed);
          if(error>=remaining||error>bestScore)continue;
          // A printed T’au slot can offer both a single item and a larger
          // bundle containing it. Fit the smaller bundle on an equal match.
          const extra=tau?equippedItems(kit(proposed),proposed).length:0;
          if(error<bestScore||extra<bestExtra){best=proposed;bestScore=error;bestExtra=extra;}
        }
      }
      if(best===gear)break;
      gear=best;remaining=bestScore;
    }
    return remaining;
  }

  const roleCounts=new Map<string,number>();
  for(const group of groups){
    const name=modelKey(group.name);
    roleCounts.set(name,(roleCounts.get(name)??0)+group.size);
  }
  if(!tau&&groups.length&&fit(isRole,g=>difference(roleCounts,tally(physical(g).map(m=>modelKey(m.model)))))){
    throw Error('Model composition for '+squad.id);
  }

  const bearers=physical(gear),used=new Set<number>();
  const byGroup=groups.map(group=>{
    const owners=bearers.flatMap((m,index)=>!used.has(index)&&modelKey(m.model)===modelKey(group.name)?[index]:[]).slice(0,group.size);
    if(tau&&owners.length!==group.size)throw Error('Model composition for '+squad.id);
    owners.forEach(index=>used.add(index));
    return {owners,items:group.items};
  });
  const loadout=kit(gear)!;
  const known=new Set([...bearers.flatMap(m=>m.items),...loadout.fixed,...loadout.slots.flatMap(field=>field.choices.flatMap(c=>c.items))].map(itemKey));
  const requests=[...byGroup,{owners:undefined,items:loose}].map(({owners,items})=>{
    const wanted=new Map<string,number>();
    for(const detail of items){
      const {name,count}=countedDetail(detail.text),key=itemKey(name);
      if(known.has(key))wanted.set(key,(wanted.get(key)??0)+count);
    }
    return {owners,wanted};
  }).filter(r=>r.wanted.size);
  const score=(g:Gear)=>{
    const actual=physical(g);
    return requests.reduce((total,r)=>{
      const items=r.owners&&actual.length>1?r.owners.flatMap(i=>actual[i].items):equippedItems(kit(g),g);
      return total+difference(r.wanted,tally(items.map(itemKey)));
    },0);
  };
  if(fit(field=>!isRole(field)&&field.choices.some(c=>c.items.length>0),score)){
    throw Error('Weapon quantities or bearers for '+squad.id);
  }
  return gear;
}
