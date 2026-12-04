import type {Datasheet2026,UnitProfile2026} from './datasheets-2026';
import type {RosterInstance} from './roster-instances';
import {isSpaceMarineFaction} from './space-marines-factions';
import {knightLoadoutFor} from './knight-loadouts';
import {equippedItems} from './knight-gear-options';
import {spaceMarineModelLoadouts} from './space-marines-loadouts';

interface ProfileRow {name:string;profile:UnitProfile2026;count?:number}
const key=(text:string)=>text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');

// These sheets give a single printed profile to several differently named
// physical models. Their other profiles are matched by their own model names.
const shared:Readonly<Record<string,string>>={
 'Kroot Farstalkers':'FARSTALKERS & KILL-BROKER',
 'Servitor Battleclade':'Combat Servitors and Gun Servitors',
 'Gaunt’s Ghosts':'TANITH GHOST',
 'Repentia Squad':'SISTERS REPENTIA',
 'Aquila Kill Team':'Kill Team Sergeant, Deathwatch Veteran',
 'Rogue Trader Entourage':'OTHER MODELS',
 'Dark Commune':'OTHER MODELS',
};

function startingModels(sheet:Datasheet2026,squad:RosterInstance):Readonly<Record<string,number>>|undefined{
 if(isSpaceMarineFaction(sheet.faction)){
  const models=spaceMarineModelLoadouts(squad,sheet.faction);
  if(models.length){
   const counts:Record<string,number>={};
   for(const {model} of models)counts[model]=(counts[model]??0)+1;
   return counts;
  }
 }
 const size=squad.models??sheet.sizes[0];
 if(sheet.unit==='Accursed Cultists'){
  const kit=knightLoadoutFor(sheet.faction,squad.unit,size,squad.knightGear);
  const items=equippedItems(kit,squad.knightGear);
  const torments=items.filter(item=>key(item)==='hideousmutations').length;
  const mutants=items.filter(item=>key(item)==='blasphemousappendages').length;
  if(torments+mutants===size)return {Torment:torments,Mutant:mutants};
 }
 const fixed=sheet.compositionBySize?.[size];
 if(fixed)return fixed;
 if(sheet.composition?.every(r=>r.min===r.max))return Object.fromEntries(sheet.composition.map(r=>[r.model,r.min]));
 return undefined;
}

export function rosterProfileRows(sheet:Datasheet2026,squad:RosterInstance):ProfileRow[]{
 const rows=Object.entries(sheet.modelProfiles??{}).map(([name,profile])=>({name,profile}));
 if(!rows.length)return [];
 const models=startingModels(sheet,squad);
 if(!models)return rows;
 const counts=new Map<string,number>();
 for(const [role,count] of Object.entries(models)){
  if(!count)continue;
  const bare=role.split(/ with | \(/i)[0],names=[key(role),key(bare)];
  const match=rows.find(r=>names.includes(key(r.name)))??
   rows.find(r=>names.some(n=>n+'s'===key(r.name)||key(r.name)+'s'===n))??
   rows.find(r=>r.name===shared[sheet.unit]);
  if(!match)return rows;
  counts.set(match.name,(counts.get(match.name)??0)+count);
 }
 return rows.filter(r=>counts.has(r.name)).map(r=>({...r,count:counts.get(r.name)!}));
}
