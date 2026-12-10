export const CHAOS_KNIGHT_FACTION_PACK='https://assets.warhammer-community.com/eng_09-12_warhammer_40000_faction_pack_chaos_knights-bhrr78q4tc-a8ipwgohad.pdf';

const overrides={
 'Chaos Cerastus Knight Acheron':{
  'Acheron flame cannon':{abilities:['torrent'],statline:'18″, A D6+6, BS –, S 10, AP -2, D 2'},
  'Reaper chainfist – strike':{statline:'A 5, WS 3+, S 14, AP -4, D 6'},
  'Reaper chainfist – sweep':{statline:'A 15, WS 3+, S 9, AP -3, D 2'}
 },
 'Chaos Cerastus Knight Castigator':{
  'Castigator bolt cannon':{abilities:['ignores cover','twin-linked'],statline:'36″, A 18, BS 3+, S 6, AP -2, D 2'},
  'Tempest warblade – strike':{statline:'A 5, WS 3+, S 14, AP -4, D 6'},
  'Tempest warblade – sweep':{statline:'A 15, WS 3+, S 9, AP -3, D 2'}
 },
 'Knight Desecrator':{
  'Reaper chainsword – strike':{statline:'A 5, WS 3+, S 14, AP -4, D 6'},
  'Reaper chainsword – sweep':{statline:'A 15, WS 3+, S 9, AP -3, D 2'},
  'Warpstrike claw – strike':{statline:'A 5, WS 3+, S 20, AP -3, D 8'},
  'Warpstrike claw – sweep':{statline:'A 10, WS 3+, S 10, AP -2, D 3'}
 },
 'Knight Despoiler':{
  'Reaper chainsword – strike':{statline:'A 5, WS 3+, S 14, AP -4, D 6'},
  'Reaper chainsword – sweep':{statline:'A 15, WS 3+, S 9, AP -3, D 2'},
  'Warpstrike claw – strike':{statline:'A 5, WS 3+, S 20, AP -3, D 8'},
  'Warpstrike claw – sweep':{statline:'A 10, WS 3+, S 10, AP -2, D 3'}
 },
 'Knight Ruinator':{
  'Darkflame lance':{abilities:['torrent'],statline:'18″, A D6+6, BS –, S 8, AP -2, D 2'},
  'Terrorpulse missiles':{statline:'18″, A D6+6, BS 3+, S 10, AP -2, D 2'},
  'Fellbore – strike':{statline:'A 5, WS 3+, S 14, AP -3, D 6'},
  'Fellbore – sweep':{statline:'A 10, WS 3+, S 10, AP -2, D 2'}
 },
 'Knight Tyrant':{
  'Darkflame cannon':{abilities:['torrent'],statline:'18″, A D6+6, BS –, S 10, AP -2, D 2'},
  'Ectoplasma decimator – standard':{statline:'36″, A D6+3, BS 3+, S 9, AP -3, D 2'},
  'Ectoplasma decimator – supercharge':{statline:'36″, A D6+3, BS 3+, S 10, AP -4, D 3'}
 }
};

export function hasChaosKnightOfficialWeaponOverride(unit,name){
 return !!overrides[unit]?.[name];
}

export function applyChaosKnightOfficialOverrides(cards){
 for(const [unit,weaponOverrides] of Object.entries(overrides)){
  const card=cards[unit];
  if(!card)throw Error('Missing official Chaos Knight card '+unit);
  card.weaponSource=CHAOS_KNIGHT_FACTION_PACK;
  for(const [name,override] of Object.entries(weaponOverrides)){
   const weapon=card.weapons.find(candidate=>candidate.name===name);
   if(!weapon)throw Error('Missing official Chaos Knight weapon '+unit+' · '+name);
   Object.assign(weapon,override);
  }
 }
 return cards;
}
