import {ASTRA_MILITARUM_KITS} from './astra-militarum-loadouts.generated';
import {ASTRA_MILITARUM_NATIVE_ONLY_KITS} from './astra-militarum-native-loadouts.generated';
import {equippedItems,slot,type KnightEquipment} from './knight-gear-options';
import type {RosterInstance} from './roster-instances';

export type {ModelEquipmentTable as GuardKit} from './model-equipment-slots';
import {resolveModelEquipment,resizeModelEquipment,validModelEquipment,type Gear,type ResolvedKit} from './model-equipment-slots';
const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const broodNames=new Set(ASTRA_MILITARUM_KITS.map(r=>norm(r.unit)));
const kits=new Map([...ASTRA_MILITARUM_KITS,...ASTRA_MILITARUM_NATIVE_ONLY_KITS].map(r=>[norm(r.unit),r]));
const cache=new Map<string,ResolvedKit>();

function reconKit():ResolvedKit{
 // The second long-las competes with a two-model team. Keeping their weapons
 // in one choice prevents a lone loader or a third sniper on the sheet.
 const gun='Lasgun',ccw='Close combat weapon';
 const fixed=[...Array<string>(10).fill(ccw),gun,gun,gun,gun];
 const slots=[
  slot('Autostubber trooper',gun,'Autostubber'),
  slot('Special weapon trooper',gun,'Plasma gun','Meltagun'),
  slot('Marksman',gun,'Long-las'),
  slot('Signals trooper',gun,[gun,'Vox-caster','Vox-relay beacon']),
  slot('Two remaining specialists',[gun,gun],[gun,'Long-las'],['Laspistol','Laspistol','Missile launcher']),
 ];
 return {equipment:{fixed,slots},models:[],limits:[]};
}
function resolve(unit:string,models?:number):ResolvedKit|undefined {
 const kit=kits.get(norm(unit));
 if(!kit)return;
 const size=models??Number(Object.keys(kit.tiers)[0]),tier=kit.tiers[size];
 if(!tier)return;
 const key=unit+'#'+size,cached=cache.get(key);
 if(cached)return cached;
 if(unit==='Cadian Recon Squad'){
  const result=reconKit();cache.set(key,result);return result;
 }
 const result=resolveModelEquipment(kit,size)!;
 if(unit==='Ratlings'){
  if(size===10){
   result.equipment={...result.equipment,slots:[...result.equipment.slots,slot('Squad companion',[],'Ratling Battlemutt')]};
  }else{
   result.models=result.models.map(b=>({...b,fixed:equippedItems(b),slots:[]}));
   result.equipment={fixed:result.models.flatMap(b=>b.fixed),slots:[]};
  }
 }
 cache.set(key,result);
 return result;
}
export function astraMilitarumLoadout(unit:string,models?:number):KnightEquipment|undefined{
 return resolve(unit,models)?.equipment;
}
export function validAstraMilitarumGear(unit:string,gear:Gear,models?:number):boolean{
 return validModelEquipment(resolve(unit,models),gear);
}
export function resizeAstraMilitarumGear(unit:string,gear:Gear,models:number):Record<string,string>|undefined{
 return resizeModelEquipment(resolve(unit,models),gear);
}
export function astraMilitarumModelLoadouts(squad:RosterInstance):{model:string;items:readonly string[]}[]{
 const resolved=resolve(squad.unit,squad.models);
 if(!resolved)return [];
 if(squad.unit==='Cadian Recon Squad'){
  const choices=resolved.equipment.slots.map(s=>s.choices.find(c=>c.name===squad.knightGear?.[s.name])??s.choices[0]);
  const pair=choices[4].items;
  const guns=pair.includes('Missile launcher')?[['Laspistol'],['Laspistol','Missile launcher']]:[[pair[0]],[pair[1]]];
  return [
   {model:'Recon Sergeant',items:['Close combat weapon','Lasgun']},
   ...[...choices.slice(0,4).map(c=>c.items),...guns,['Lasgun'],['Lasgun'],['Lasgun']].map(items=>({model:'Recon Trooper',items:['Close combat weapon',...items]})),
  ];
 }
 if(!resolved.models.length)return [{model:squad.unit,items:[]}];
 return resolved.models.map(b=>({model:b.role.replace(/#\d+$/,''),items:equippedItems(b,squad.knightGear)}));
}
export const guardFactionUpdate='https://assets.warhammer-community.com/eng_30-09_wh40k_faction_pack_astra_militarum-1hevkhdpmv-stfkch2tsz.pdf#page=24';
export function kasrkinProfileConflict(squad:RosterInstance):boolean{
 return squad.unit==='Kasrkin'&&astraMilitarumModelLoadouts(squad).some(b=>b.model==='Kasrkin Sergeant'&&b.items.includes('Power weapon'));
}
export function astraMilitarumHasRangedWeapon(squad:RosterInstance):boolean{
 const kit=kits.get(norm(squad.unit));
 if(!kit)return false;
 const ranged=new Set(kit.ranged.map(norm));
 return equippedItems(astraMilitarumLoadout(squad.unit,squad.models),squad.knightGear).some(name=>ranged.has(norm(name)));
}
export function astraMilitarumWargearPoints(squad:RosterInstance):number{
 const costs=kits.get(norm(squad.unit))?.costs;
 if(!costs||!Object.keys(costs).length)return 0;
 const prices=new Map(Object.entries(costs).map(([name,points])=>[norm(name),points]));
 return equippedItems(astraMilitarumLoadout(squad.unit,squad.models),squad.knightGear).reduce((total,name)=>total+(prices.get(norm(name))??0),0);
}

export function astraMilitarumWeaponCount(squad:RosterInstance,name:string):number{
 const key=norm(name.split(/\s+[–—-]\s+/)[0]);
 return equippedItems(astraMilitarumLoadout(squad.unit,squad.models),squad.knightGear).filter(item=>norm(item)===key).length;
}
export const broodBrotherLoadout=(unit:string,models?:number)=>broodNames.has(norm(unit))?astraMilitarumLoadout(unit,models):undefined;
export const validBroodBrotherGear=(unit:string,gear:Gear,models?:number)=>!broodNames.has(norm(unit))||validAstraMilitarumGear(unit,gear,models);
export const resizeBroodBrotherGear=(unit:string,gear:Gear,models:number)=>broodNames.has(norm(unit))?resizeAstraMilitarumGear(unit,gear,models):undefined;
export const broodBrotherModelLoadouts=(s:RosterInstance)=>broodNames.has(norm(s.unit))?astraMilitarumModelLoadouts(s):[];
export const broodBrotherHasRangedWeapon=(s:RosterInstance)=>broodNames.has(norm(s.unit))&&astraMilitarumHasRangedWeapon(s);
export const broodBrotherWargearPoints=(s:RosterInstance)=>broodNames.has(norm(s.unit))?astraMilitarumWargearPoints(s):0;
