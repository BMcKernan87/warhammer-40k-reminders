import {AELDARI_INTRINSIC_INVENTORY as EXPORTED_INVENTORY} from './aeldari-intrinsic.generated';
import {AELDARI_PACK} from './aeldari-current-rules';

type Entry={name:string;type:string;source:string;sourceHash:string};
const tacticalHash='65db4f32a0118ec18f46cbc2e9523388e549508360e5c524ecd8a9a499d68ad8';
const strategicHash='515ee551611099e3843b7f4d9f67b07826476149f6ea4f5a14cb746d585301b2';
const fusilladeHash='58a04bed5ed391de0f23b1b4d45f7b0423f6864cbdb6bcda80c297bab9f9965e';
const replacements:Readonly<Record<string,Readonly<Record<string,{name:string;sourceHash:string}>>>>={
 Autarch:{'Path of Command':{name:'Tactical Leader',sourceHash:tacticalHash}},
 'Autarch Wayleaper':{'Path of Command':{name:'Tactical Leader',sourceHash:tacticalHash}},
 'Eldrad Ulthran':{'Diviner of Futures':{name:'Tactical Leader',sourceHash:tacticalHash}},
 Wraithknight:{'Point-blank Devastation':{name:'Relentless Fusillade',sourceHash:fusilladeHash}},
 'Ynnari Archon':{'Reborn Mastermind':{name:'Tactical Leader',sourceHash:tacticalHash}},
};
const strategic=new Set(['Autarch','Autarch Wayleaper','Eldrad Ulthran','Prince Yriel']);

function currentInventory():Record<string,readonly Entry[]>{
 return Object.fromEntries(Object.entries(EXPORTED_INVENTORY).map(([unit,entries])=>{
  const changed=entries.map(entry=>{
   const replacement=replacements[unit]?.[entry.name];
   return replacement?{...entry,...replacement,source:AELDARI_PACK}:entry;
  });
  if(strategic.has(unit))changed.push({name:'Strategic Commander',type:'Faction',source:AELDARI_PACK,sourceHash:strategicHash});
  return [unit,changed];
 }));
}

/** Named-field inventory after the 9 December 2026 publisher replacements. */
export const AELDARI_INTRINSIC_INVENTORY:Readonly<Record<string,readonly Entry[]>>=currentInventory();
