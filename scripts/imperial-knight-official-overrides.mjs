export const IMPERIAL_KNIGHT_FACTION_PACK='https://assets.warhammer-community.com/eng_09-12_warhammer_40000_faction_pack_imperial_knights-wo4czeuoum-h6blilf4a0.pdf';

const weaponOverrides={
 'Cerastus Knight Acheron':{
  'Acheron flame cannon':{abilities:['torrent'],statline:'18″, A D6+6, BS –, S 10, AP -2, D 2'},
  'Reaper chainfist – strike':{statline:'A 5, WS 3+, S 14, AP -4, D 6'},
  'Reaper chainfist – sweep':{statline:'A 15, WS 3+, S 9, AP -3, D 2'}
 },
 'Cerastus Knight Castigator':{
  'Tempest warblade – strike':{statline:'A 5, WS 3+, S 14, AP -4, D 6'},
  'Tempest warblade – sweep':{statline:'A 15, WS 3+, S 9, AP -3, D 2'}
 },
 'Knight Castellan':{
  'Plasma decimator – standard':{statline:'36″, A D6+3, BS 3+, S 9, AP -3, D 2'},
  'Plasma decimator – supercharge':{statline:'36″, A D6+3, BS 3+, S 10, AP -4, D 3'}
 },
 'Knight Defender':{
  'Plasma executor – standard':{statline:'36″, A D6+3, BS 3+, S 9, AP -2, D 2'},
  'Plasma executor – supercharge':{statline:'36″, A D6+3, BS 3+, S 10, AP -3, D 3'}
 },
 'Knight Errant':{
  'Reaper chainsword – strike':{statline:'A 5, WS 3+, S 14, AP -4, D 6'},
  'Reaper chainsword – sweep':{statline:'A 15, WS 3+, S 9, AP -3, D 2'},
  'Thunderstrike gauntlet – strike':{statline:'A 5, WS 3+, S 20, AP -3, D 8'},
  'Thunderstrike gauntlet – sweep':{statline:'A 10, WS 3+, S 10, AP -2, D 3'}
 },
 'Knight Paladin':{
  'Reaper chainsword – strike':{statline:'A 5, WS 3+, S 14, AP -4, D 6'},
  'Reaper chainsword – sweep':{statline:'A 15, WS 3+, S 9, AP -3, D 2'},
  'Thunderstrike gauntlet – strike':{statline:'A 5, WS 3+, S 20, AP -3, D 8'},
  'Thunderstrike gauntlet – sweep':{statline:'A 10, WS 3+, S 10, AP -2, D 3'}
 },
 'Knight Preceptor':{
  'Reaper chainsword – strike':{statline:'A 5, WS 3+, S 14, AP -4, D 6'},
  'Reaper chainsword – sweep':{statline:'A 15, WS 3+, S 9, AP -3, D 2'},
  'Thunderstrike gauntlet – strike':{statline:'A 5, WS 3+, S 20, AP -3, D 8'},
  'Thunderstrike gauntlet – sweep':{statline:'A 10, WS 3+, S 10, AP -2, D 3'}
 },
 'Knight Valiant':{
  'Conflagration cannon':{abilities:['torrent'],statline:'18″, A D6+6, BS –, S 10, AP -2, D 2'}
 },
 'Knight Warden':{
  'Reaper chainsword – strike':{statline:'A 5, WS 3+, S 14, AP -4, D 6'},
  'Reaper chainsword – sweep':{statline:'A 15, WS 3+, S 9, AP -3, D 2'},
  'Thunderstrike gauntlet – strike':{statline:'A 5, WS 3+, S 20, AP -3, D 8'},
  'Thunderstrike gauntlet – sweep':{statline:'A 10, WS 3+, S 10, AP -2, D 3'}
 }
};

const acastusCharacters=new Set(['Acastus Knight Asterius','Acastus Knight Porphyrion']);

export function hasImperialKnightOfficialWeaponOverride(unit,name){
 return !!weaponOverrides[unit]?.[name];
}

export function applyImperialKnightOfficialWeaponOverrides(cards){
 for(const [unit,overrides] of Object.entries(weaponOverrides)){
  const card=cards[unit];
  if(!card)throw Error('Missing official Imperial Knight card '+unit);
  card.weaponSource=IMPERIAL_KNIGHT_FACTION_PACK;
  for(const [name,override] of Object.entries(overrides)){
   const weapon=card.weapons.find(candidate=>candidate.name===name);
   if(!weapon)throw Error('Missing official Imperial Knight weapon '+unit+' · '+name);
   Object.assign(weapon,override);
  }
 }
 return cards;
}

export function applyImperialKnightOfficialDatasheetOverrides(datasheets){
 for(const sheet of datasheets){
  if(acastusCharacters.has(sheet.unit)&&!sheet.keywords.includes('CHARACTER'))sheet.keywords=[...sheet.keywords,'CHARACTER'].sort();
 }
 return datasheets;
}
