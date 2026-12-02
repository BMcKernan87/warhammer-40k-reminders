import {weaponAbilityText} from './weapon-abilities-11th';
import {necronWeaponProfiles} from './necron-weapon-profiles.generated';
import type {RosterInstance} from './roster-instances';
import {NECRON_LOADOUTS,currentEquipmentName} from './necron-wargear';
import type {TriggerRule} from './necron-battlefield-rules';

interface WeaponCue {weapon:string; primary?:string; optional?:string; weaponsPerBearer?:number; note?:string}
interface WeaponPhases {shoot?:WeaponCue[]; fight?:WeaponCue[]}
// Weapon profiles with printed keywords. Battle-selected Vault powers and the expendable tachyon arrow have separate reminders.
const profiles:Record<string,WeaponPhases>={
  "Chronomancer": {
    shoot: [
      {weapon:"Aeonstave"},
    ],
  },
  "Illuminor Szeras": {
    fight: [
      {weapon:"Impaling legs"},
    ],
  },
  "Imotekh the Stormlord": {
    shoot: [
      {weapon:"Gauntlet of Fire"},
    ],
    fight: [
      {weapon:"Staff of the Destroyer"},
    ],
  },
  "Nekrosor Ammentar": {
    shoot: [
      {weapon:"Enmitic disintegrators"},
    ],
    fight: [
      {weapon:"Blade tail and whip coils"},
    ],
  },
  "Orikan the Diviner": {
    fight: [
      {weapon:"Staff of Tomorrow"},
    ],
  },
  "Trazyn the Infinite": {
    fight: [
      {weapon:"Empathic Obliterator"},
    ],
  },
  "C’tan Shard of the Deceiver": {
    shoot: [
      {weapon:"Cosmic insanity"},
    ],
  },
  "C’tan Shard of the Nightbringer": {
    fight: [
      {weapon:"Scythe of the Nightbringer – strike",note:"Choose strike or sweep, not both"},
    ],
  },
  "C’tan Shard of the Void Dragon": {
    shoot: [
      {weapon:"Spear of the Void Dragon"},
      {weapon:"Voltaic storm"},
    ],
    fight: [
      {weapon:"Spear of the Void Dragon – strike",note:"Choose strike or sweep, not both"},
      {weapon:"Canoptek tail blades"},
    ],
  },
  "The Silent King": {
    shoot: [
      {weapon:"Sceptre of Eternal Glory",note:"Szarekh only; cannot fire if destroyed"},
      {weapon:"Staff of Stars",note:"Szarekh only; cannot fire if destroyed"},
    ],
    fight: [
      {weapon:"Weapons of the Final Triarch",note:"Szarekh only"},
    ],
  },
  "Geomancer": {
    shoot: [
      {weapon:"Tremorglaive – reverberating beam", note:"Choose one Tremorglaive ranged profile per firing model"},
      {weapon:"Tremorglaive – shock wave pulse", note:"Choose one Tremorglaive ranged profile per firing model"},
    ],
  },
  "Hexmark Destroyer": {
    shoot: [
      {weapon:"Enmitic disintegrator pistols"},
    ],
  },
  "Overlord": {
    fight: [
      {weapon:"Overlord’s blade", primary:"Tachyon arrow and Overlord’s blade"},
      {weapon:"Voidscythe", primary:"Voidscythe"},
    ],
  },
  "Overlord with translocation shroud": {
    fight: [
      {weapon:"Overlord's blade"},
    ],
  },
  "Royal Warden": {
    shoot: [
      {weapon:"Relic gauss blaster"},
    ],
  },
  "Skorpekh Lord": {
    shoot: [
      {weapon:"Enmitic annihilator"},
    ],
  },
  "Transcendent C’tan": {
    shoot: [
      {weapon:"Seismic assault"},
    ],
    fight: [
      {weapon:"Crackling tendrils"},
    ],
  },
  "Lokhust Lord": {
    fight: [
      {weapon:"Lord’s blade", primary:"Lord’s blade"},
    ],
  },
  "Catacomb Command Barge": {
    shoot: [
      {weapon:"Gauss cannon", primary:"Gauss cannon"},
      {weapon:"Tesla cannon", primary:"Tesla cannon"},
    ],
    fight: [
      {weapon:"Overlord’s blade", optional:"Overlord’s blade"},
    ],
  },
  "Immortals": {
    shoot: [
      {weapon:"Gauss blaster", primary:"Gauss blaster"},
      {weapon:"Tesla carbine", primary:"Tesla carbine"},
    ],
  },
  "Necron Warriors": {
    shoot: [
      {weapon:"Gauss flayer", primary:"Gauss flayer"},
      {weapon:"Gauss reaper", primary:"Gauss reaper"},
    ],
  },
  "Ghost Ark": {
    shoot: [
      {weapon:"Gauss flayer array", weaponsPerBearer:2},
    ],
  },
  "Doom Scythe": {
    shoot: [
      {weapon:"Heavy death ray"},
      {weapon:"Twin tesla destructor"},
    ],
  },
  "Canoptek Macrocytes": {
    shoot: [
      {weapon:"Gauss scalpel", primary:"Gauss scalpel"},
      {weapon:"Tesla caster", primary:"Tesla caster"},
    ],
  },
  "Canoptek Tomb Crawlers": {
    shoot: [
      {weapon:"Twin gauss reaper"},
    ],
  },
  "Canoptek Wraiths": {
    shoot: [
      {weapon:"Particle caster", optional:"Particle caster"},
    ],
  },
  "Deathmarks": {
    shoot: [
      {weapon:"Synaptic disintegrator"},
    ],
  },
  "Flayed Ones": {
    fight: [
      {weapon:"Flayer claws"},
    ],
  },
  "Lychguard": {
    fight: [
      {weapon:"Warscythe", primary:"Warscythe"},
    ],
  },
  "Triarch Praetorians": {
    shoot: [
      {weapon:"Particle caster", primary:"Voidblade and particle caster"},
    ],
  },
  "Lokhust Destroyers": {
    shoot: [
      {weapon:"Gauss cannon"},
    ],
  },
  "Lokhust Heavy Destroyers": {
    shoot: [
      {weapon:"Enmitic exterminator", primary:"Enmitic exterminator"},
      {weapon:"Gauss destructor", primary:"Gauss destructor"},
    ],
  },
  "Tomb Blades": {
    shoot: [
      {weapon:"Particle beamer", primary:"Particle beamer"},
      {weapon:"Twin gauss blaster", primary:"Twin gauss blaster"},
      {weapon:"Twin tesla carbine", primary:"Twin tesla carbine"},
    ],
  },
  "Canoptek Scarab Swarms": {
    fight: [
      {weapon:"Feeder mandibles"},
    ],
  },
  "Monolith": {
    shoot: [
      {weapon:"Death ray", primary:"Four death rays", weaponsPerBearer:4},
      {weapon:"Gauss flux arc", primary:"Four gauss flux arcs", weaponsPerBearer:4},
      {weapon:"Particle whip"},
    ],
  },
  "Obelisk": {
    shoot: [
      {weapon:"Tesla sphere", weaponsPerBearer:4},
    ],
  },
  "Tesseract Vault": {
    shoot: [
      {weapon:"Tesla spheres", weaponsPerBearer:4},
    ],
  },
  "Seraptek Heavy Construct": {
    shoot: [
      {weapon:"Singularity generator", primary:"Two singularity generators", weaponsPerBearer:2},
      {weapon:"Synaptic obliterator", primary:"Two synaptic obliterators and two transdimensional projectors", weaponsPerBearer:2},
    ],
  },
  "Night Scythe": {
    shoot: [
      {weapon:"Twin tesla destructor"},
    ],
  },
  "Annihilation Barge": {
    shoot: [
      {weapon:"Gauss cannon", primary:"Gauss cannon"},
      {weapon:"Tesla cannon", primary:"Tesla cannon"},
      {weapon:"Twin tesla destructor"},
    ],
  },
  "Canoptek Spyders": {
    shoot: [
      {weapon:"Particle beamer", optional:"Pair of particle beamers", weaponsPerBearer:2},
    ],
  },
  "Doomsday Ark": {
    shoot: [
      {weapon:"Doomsday cannon"},
      {weapon:"Gauss flayer array", weaponsPerBearer:2},
    ],
  },
  "Canoptek Doomstalker": {
    shoot: [
      {weapon:"Doomsday blaster"},
      {weapon:"Twin gauss flayer"},
    ],
  },
  "Triarch Stalker": {
    shoot: [
      {weapon:"Heat ray – dispersed", primary:"Heat ray", note:"Choose one Heat ray profile"},
      {weapon:"Heat ray – focused", primary:"Heat ray", note:"Choose one Heat ray profile"},
      {weapon:"Particle shredder", primary:"Particle shredder"},
      {weapon:"Heavy gauss cannon array", primary:"Heavy gauss cannon array"},
    ],
  },
};

function equipped(squad:RosterInstance, options:WeaponCue[]):WeaponCue[]{
  if((squad.models??1)<=0)return [];
  return options.filter(p=>{
    if(p.optional)return (squad.wargear?.[p.optional]??0)>0;
    if(!p.primary)return true;
    if(squad.weaponCounts)return (squad.weaponCounts[p.primary]??0)>0;
    return currentEquipmentName(squad.unit,squad.equipment??NECRON_LOADOUTS[squad.unit].primary?.[0]??'')===p.primary;
  });
}

type WeaponPhase=keyof WeaponPhases;
export function printedNecronWeapon(unit:string,phase:WeaponPhase,name:string){
  const type=phase==='shoot'?'Ranged':'Melee';
  const key=(s:string)=>s.toLowerCase().replace(/[’‘]/g,"'");
  return necronWeaponProfiles[unit]?.find(p=>p.phase===type&&key(p.name)===key(name));
}

function bearerCount(squad:RosterInstance,profile:WeaponCue){
  let count:number|undefined;
  if(profile.optional)count=squad.wargear?.[profile.optional];
  else if(profile.primary&&squad.weaponCounts)count=squad.weaponCounts[profile.primary];
  else if(profile.primary&&squad.unit==='Canoptek Macrocytes')count=(squad.models??5)-(squad.wargear?.['Atomiser beam and nanoscarab projector']??0)-(squad.wargear?.['Accelerator mandible']??0);
  else if(squad.unit==='Canoptek Tomb Crawlers')count=squad.equipment==='One twin gauss reaper and one transdimensional isolator'?1:2;
  return count;
}

export function necronMovementWeapons(squad:RosterInstance){
  const assault:string[]=[],heavy:string[]=[];
  for(const cue of equipped(squad,profiles[squad.unit]?.shoot??[])){
    const modelCount=bearerCount(squad,cue);
    if(modelCount!==undefined&&modelCount<=0)continue;
    const card=printedNecronWeapon(squad.unit,'shoot',cue.weapon);
    if(!card)continue;
    const name=cue.weapon+(modelCount===undefined?'':' ('+modelCount+' equipped)');
    if(card.abilities.includes('Assault'))assault.push(name);
    if(card.abilities.includes('Heavy'))heavy.push(name);
  }
  return {assault,heavy};
}

export function weaponSummary(squad:RosterInstance,phase:WeaponPhase,shooting:boolean|'normal reaction'=false):string{
  const snap=shooting===true;
  const choices=equipped(squad,profiles[squad.unit]?.[phase]??[]);
  const descriptions:string[]=[];
  for(const profile of choices){
    const card=printedNecronWeapon(squad.unit,phase,profile.weapon);
    if(!card)continue;
    const applicable=shooting==='normal reaction'?card.abilities.filter(k=>k!=='Heavy'&&k!=='Assault'):card.abilities;
    const abilities=applicable.map(k=>weaponAbilityText(k,snap)).filter(Boolean);
    if(!abilities.length)continue;
    const count=bearerCount(squad,profile);
    if(count!==undefined&&count<=0)continue;
    const bearers=count===undefined?'':' ('+count+' originally equipped model'+(count===1?'':'s')+'; apply to surviving bearers)';
    // Gun multiplicity is not the same thing as bearer count. A two-model
    // Spyder unit can carry four particle beamers, not merely two.
    const quantity=profile.weaponsPerBearer?' ('+profile.weaponsPerBearer+' weapons per equipped model)':'';
    descriptions.push(profile.weapon+bearers+quantity+' — '+abilities.join(', ')+(profile.note?'. '+profile.note:'')+'. '+card.statline+'.');
  }
  return descriptions.join(' ');
}

export const weaponRules:TriggerRule[]=Object.entries(profiles).flatMap(([unit,phases])=>
  (['shoot','fight'] as const).flatMap(phase=>{
    const options=phases[phase];
    if(!options)return [];
    return [{
      id:'weapons-'+unit+'-'+phase,title:phase==='shoot'?'Ranged weapon abilities':'Melee weapon abilities',units:[unit],
      signal:phase==='shoot'?['shoot','overwatch'] as const:'fight',
      gear:(squad:RosterInstance)=>equipped(squad,options).length>0,
      text:({bearer,observation})=>weaponSummary(bearer,phase,observation?.action==='overwatch'),
    }];
  })
);
