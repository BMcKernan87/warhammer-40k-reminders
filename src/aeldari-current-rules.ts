import official from '../data/aeldari-december-2026-overrides.json' with {type:'json'};
import {AELDARI_CARDS as EXPORTED_CARDS,type AeldariCardStats} from './aeldari-card-profiles.generated';

type Weapon=AeldariCardStats['weapons'][number];
type WeaponOverride=Partial<Omit<Weapon,'mode'>> & {name?:string;mode?:boolean};
const key=(name:string)=>name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');

export const AELDARI_PACK=official.source;
export const AELDARI_PACK_VERSION=official.version;
export const AELDARI_PACK_LEGAL_FROM=official.legalFrom;

function currentCards():Record<string,AeldariCardStats>{
 const cards=Object.fromEntries(Object.entries(EXPORTED_CARDS).map(([unit,card])=>[unit,{...card,weapons:card.weapons.map(weapon=>({...weapon}))}])) as Record<string,AeldariCardStats>;
 for(const [unit,raw] of Object.entries(official.weapons)){
  const card=cards[unit];if(!card)throw Error('Missing official Aeldari card '+unit);
  const overrides=raw as Record<string,WeaponOverride|null>;
  const seen=new Set<string>();
  const weapons=card.weapons.flatMap(weapon=>{
   if(!(weapon.name in overrides))return [weapon];
   seen.add(weapon.name);
   const override=overrides[weapon.name];
   if(!override)return [];
   const next={...weapon,...override} as Weapon&{mode?:boolean};
   if(override.mode===false)delete next.mode;
   return [next];
  });
  for(const [name,override] of Object.entries(overrides))if(!seen.has(name)){
   // The reproducible current export may already contain the replacement.
   if(!override)continue;
   const index=weapons.findIndex(weapon=>key(weapon.name)===key(override.name??name));
   if(index<0)throw Error('Missing official Aeldari weapon '+unit+' · '+name);
   const next={...weapons[index],...override} as Weapon&{mode?:boolean};
   if(override.mode===false)delete next.mode;
   weapons[index]=next;
  }
  cards[unit]={...card,weapons,weaponSource:AELDARI_PACK};
 }
 return cards;
}

/** The 9 December publisher pack supersedes conflicting secondary exports. */
export const AELDARI_CARDS:Readonly<Record<string,AeldariCardStats>>=currentCards();
export type {AeldariCardStats};
