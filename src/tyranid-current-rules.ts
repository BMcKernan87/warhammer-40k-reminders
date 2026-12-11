import official from '../data/tyranid-december-2026-overrides.json' with {type:'json'};
import {TYRANID_CARDS as EXPORTED_CARDS,type TyranidCardStats} from './tyranid-card-profiles.generated';

type Weapon=TyranidCardStats['weapons'][number];
type WeaponOverride=Partial<Pick<Weapon,'attacks'|'skill'|'strength'|'ap'|'damage'|'abilities'>>;

export const TYRANID_PACK=official.source;
export const TYRANID_PACK_VERSION=official.version;
export const TYRANID_PACK_LEGAL_FROM=official.legalFrom;

function currentCards():Record<string,TyranidCardStats>{
 const cards=Object.fromEntries(Object.entries(EXPORTED_CARDS).map(([unit,card])=>[unit,{...card,weapons:card.weapons.map(weapon=>({...weapon}))}])) as Record<string,TyranidCardStats>;
 for(const [unit,overrides] of Object.entries(official.weapons)){
  const card=cards[unit];
  if(!card)throw Error('Missing official Tyranid card '+unit);
  const weapons=card.weapons.map(weapon=>{
   const override=(overrides as Record<string,WeaponOverride>)[weapon.name];
   return override?{...weapon,...override}:weapon;
  });
  for(const name of Object.keys(overrides))if(!card.weapons.some(weapon=>weapon.name===name))throw Error('Missing official Tyranid weapon '+unit+' · '+name);
  cards[unit]={...card,weapons,weaponSource:TYRANID_PACK};
 }
 return cards;
}

/** December 9 publisher changes take precedence over the later machine export. */
export const TYRANID_CARDS:Readonly<Record<string,TyranidCardStats>>=currentCards();
export type {TyranidCardStats};
