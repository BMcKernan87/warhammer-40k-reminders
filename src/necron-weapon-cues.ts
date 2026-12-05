import {precisionAllocationText,weaponAbilityText} from './weapon-abilities-11th';
import {necronWeaponProfiles,type NecronWeaponProfile} from './necron-weapon-profiles.generated';
import type {RosterInstance} from './roster-instances';
import {NECRON_LOADOUTS,currentEquipmentName} from './necron-wargear';
import type {TriggerRule} from './necron-battlefield-rules';

interface WeaponCue {weapon:string; primary?:string; optional?:string; replacedBy?:string; weaponsPerBearer?:number; note?:string}
interface WeaponPhases {shoot?:WeaponCue[]; fight?:WeaponCue[]}
// Each row maps the printed weapon to a physical loadout. Vault powers and the one-shot tachyon arrow have their own activation reminders.
const profiles:Record<string,WeaponPhases>={
  "Annihilation Barge": {
    shoot: [
      {weapon:"Gauss cannon", primary:"Gauss cannon"},
      {weapon:"Tesla cannon", primary:"Tesla cannon"},
      {weapon:"Twin tesla destructor"},
    ],
    fight: [
      {weapon:"Armoured bulk"},
    ],
  },
  "Canoptek Doomstalker": {
    shoot: [
      {weapon:"Doomsday blaster"},
      {weapon:"Twin gauss flayer"},
    ],
    fight: [
      {weapon:"Doomstalker limbs"},
    ],
  },
  "Canoptek Macrocytes": {
    shoot: [
      {weapon:"Atomiser beam", optional:"Atomiser beam and nanoscarab projector"},
      {weapon:"Gauss scalpel", primary:"Gauss scalpel"},
      {weapon:"Tesla caster", primary:"Tesla caster"},
    ],
    fight: [
      {weapon:"Claws"},
    ],
  },
  "Canoptek Reanimator": {
    shoot: [
      {weapon:"Atomiser beam", weaponsPerBearer:2},
    ],
    fight: [
      {weapon:"Reanimator’s claws"},
    ],
  },
  "Canoptek Scarab Swarms": {
    fight: [
      {weapon:"Feeder mandibles"},
    ],
  },
  "Canoptek Spyders": {
    shoot: [
      {weapon:"Particle beamer", optional:"Pair of particle beamers", weaponsPerBearer:2},
    ],
    fight: [
      {weapon:"Automaton claws"},
    ],
  },
  "Canoptek Tomb Crawlers": {
    shoot: [
      {weapon:"Transdimensional isolator", primary:"One twin gauss reaper and one transdimensional isolator", note:"One Crawler carries the isolator."},
      {weapon:"Twin gauss reaper"},
    ],
    fight: [
      {weapon:"Claws"},
    ],
  },
  "Canoptek Wraiths": {
    shoot: [
      {weapon:"Particle caster", optional:"Particle caster"},
      {weapon:"Transdimensional beamer", optional:"Transdimensional beamer"},
    ],
    fight: [
      {weapon:"Vicious claws", primary:"Vicious claws"},
      {weapon:"Whip coils", primary:"Whip coils"},
    ],
  },
  "Catacomb Command Barge": {
    shoot: [
      {weapon:"Gauss cannon", primary:"Gauss cannon"},
      {weapon:"Staff of light", replacedBy:"Overlord’s blade"},
      {weapon:"Tesla cannon", primary:"Tesla cannon"},
    ],
    fight: [
      {weapon:"Overlord’s blade", optional:"Overlord’s blade"},
      {weapon:"Staff of light", replacedBy:"Overlord’s blade"},
    ],
  },
  "Chronomancer": {
    shoot: [
      {weapon:"Aeonstave"},
    ],
    fight: [
      {weapon:"Aeonstave"},
    ],
  },
  "Convergence Of Dominion": {
    shoot: [
      {weapon:"Transdimensional abductor"},
    ],
  },
  "Cryptothralls": {
    shoot: [
      {weapon:"Scouring eye"},
    ],
    fight: [
      {weapon:"Scythed limbs"},
    ],
  },
  "C’tan Shard of the Deceiver": {
    shoot: [
      {weapon:"Cosmic insanity"},
    ],
    fight: [
      {weapon:"Golden fists"},
    ],
  },
  "C’tan Shard of the Nightbringer": {
    shoot: [
      {weapon:"Gaze of death"},
    ],
    fight: [
      {weapon:"Scythe of the Nightbringer – strike", note:"Choose strike or sweep, not both"},
      {weapon:"Scythe of the Nightbringer – sweep", note:"Choose strike or sweep, not both"},
    ],
  },
  "C’tan Shard of the Void Dragon": {
    shoot: [
      {weapon:"Spear of the Void Dragon"},
      {weapon:"Voltaic storm"},
    ],
    fight: [
      {weapon:"Spear of the Void Dragon – strike", note:"Choose strike or sweep, not both"},
      {weapon:"Spear of the Void Dragon – sweep", note:"Choose strike or sweep, not both"},
      {weapon:"Canoptek tail blades"},
    ],
  },
  "Deathmarks": {
    shoot: [
      {weapon:"Synaptic disintegrator"},
    ],
    fight: [
      {weapon:"Close combat weapon"},
    ],
  },
  "Doom Scythe": {
    shoot: [
      {weapon:"Heavy death ray"},
      {weapon:"Twin tesla destructor"},
    ],
    fight: [
      {weapon:"Armoured bulk"},
    ],
  },
  "Doomsday Ark": {
    shoot: [
      {weapon:"Doomsday cannon"},
      {weapon:"Gauss flayer array", weaponsPerBearer:2},
    ],
    fight: [
      {weapon:"Armoured bulk"},
    ],
  },
  "Flayed Ones": {
    fight: [
      {weapon:"Flayer claws"},
    ],
  },
  "Geomancer": {
    shoot: [
      {weapon:"Tremorglaive – reverberating beam", note:"Choose one Tremorglaive ranged profile per firing model"},
      {weapon:"Tremorglaive – shock wave pulse", note:"Choose one Tremorglaive ranged profile per firing model"},
    ],
    fight: [
      {weapon:"Tremorglaive"},
    ],
  },
  "Ghost Ark": {
    shoot: [
      {weapon:"Gauss flayer array", weaponsPerBearer:2},
    ],
    fight: [
      {weapon:"Armoured bulk"},
    ],
  },
  "Hexmark Destroyer": {
    shoot: [
      {weapon:"Enmitic disintegrator pistols"},
    ],
    fight: [
      {weapon:"Close combat weapon"},
    ],
  },
  "Illuminor Szeras": {
    shoot: [
      {weapon:"Eldritch lance"},
    ],
    fight: [
      {weapon:"Eldritch lance"},
      {weapon:"Impaling legs"},
    ],
  },
  "Immortals": {
    shoot: [
      {weapon:"Gauss blaster", primary:"Gauss blaster"},
      {weapon:"Tesla carbine", primary:"Tesla carbine"},
    ],
    fight: [
      {weapon:"Close combat weapon"},
    ],
  },
  "Imotekh the Stormlord": {
    shoot: [
      {weapon:"Gauntlet of Fire"},
      {weapon:"Staff of the Destroyer"},
    ],
    fight: [
      {weapon:"Staff of the Destroyer"},
    ],
  },
  "Lokhust Destroyers": {
    shoot: [
      {weapon:"Gauss cannon"},
    ],
    fight: [
      {weapon:"Close combat weapon"},
    ],
  },
  "Lokhust Heavy Destroyers": {
    shoot: [
      {weapon:"Enmitic exterminator", primary:"Enmitic exterminator"},
      {weapon:"Gauss destructor", primary:"Gauss destructor"},
    ],
    fight: [
      {weapon:"Close combat weapon"},
    ],
  },
  "Lokhust Lord": {
    shoot: [
      {weapon:"Staff of light", primary:"Staff of light"},
    ],
    fight: [
      {weapon:"Lord’s blade", primary:"Lord’s blade"},
      {weapon:"Staff of light", primary:"Staff of light"},
    ],
  },
  "Lychguard": {
    fight: [
      {weapon:"Hyperphase sword", primary:"Hyperphase sword and dispersion shield"},
      {weapon:"Warscythe", primary:"Warscythe"},
    ],
  },
  "Monolith": {
    shoot: [
      {weapon:"Death ray", primary:"Four death rays", weaponsPerBearer:4},
      {weapon:"Gauss flux arc", primary:"Four gauss flux arcs", weaponsPerBearer:4},
      {weapon:"Particle whip"},
    ],
    fight: [
      {weapon:"Portal of exile"},
    ],
  },
  "Necron Warriors": {
    shoot: [
      {weapon:"Gauss flayer", primary:"Gauss flayer"},
      {weapon:"Gauss reaper", primary:"Gauss reaper"},
    ],
    fight: [
      {weapon:"Close combat weapon"},
    ],
  },
  "Nekrosor Ammentar": {
    shoot: [
      {weapon:"Enmitic disintegrators"},
    ],
    fight: [
      {weapon:"Blade tail and whip coils"},
      {weapon:"Unmaker Gauntlet"},
    ],
  },
  "Night Scythe": {
    shoot: [
      {weapon:"Twin tesla destructor"},
    ],
    fight: [
      {weapon:"Armoured bulk"},
    ],
  },
  "Obelisk": {
    shoot: [
      {weapon:"Tesla sphere", weaponsPerBearer:4},
    ],
    fight: [
      {weapon:"Armoured bulk"},
    ],
  },
  "Ophydian Destroyers": {
    fight: [
      {weapon:"Ophydian hyperphase weapons"},
    ],
  },
  "Orikan the Diviner": {
    fight: [
      {weapon:"Staff of Tomorrow"},
    ],
  },
  "Overlord": {
    shoot: [
      {weapon:"Staff of light", primary:"Staff of light"},
    ],
    fight: [
      {weapon:"Overlord’s blade", primary:"Tachyon arrow and Overlord’s blade"},
      {weapon:"Staff of light", primary:"Staff of light"},
      {weapon:"Voidscythe", primary:"Voidscythe"},
    ],
  },
  "Overlord with translocation shroud": {
    fight: [
      {weapon:"Overlord's blade"},
    ],
  },
  "Plasmancer": {
    shoot: [
      {weapon:"Plasmic lance"},
    ],
    fight: [
      {weapon:"Plasmic lance"},
    ],
  },
  "Psychomancer": {
    shoot: [
      {weapon:"Abyssal lance"},
    ],
    fight: [
      {weapon:"Abyssal lance"},
    ],
  },
  "Royal Warden": {
    shoot: [
      {weapon:"Relic gauss blaster"},
    ],
    fight: [
      {weapon:"Close combat weapon"},
    ],
  },
  "Seraptek Heavy Construct": {
    shoot: [
      {weapon:"Singularity generator", primary:"Two singularity generators", weaponsPerBearer:2},
      {weapon:"Synaptic obliterator", primary:"Two synaptic obliterators and two transdimensional projectors", weaponsPerBearer:2},
      {weapon:"Transdimensional projector", primary:"Two synaptic obliterators and two transdimensional projectors", weaponsPerBearer:2},
    ],
    fight: [
      {weapon:"Titanic forelimbs – strike", note:"Choose one forelimbs profile"},
      {weapon:"Titanic forelimbs – sweep", note:"Choose one forelimbs profile"},
    ],
  },
  "Skorpekh Destroyers": {
    fight: [
      {weapon:"Skorpekh hyperphase weapons"},
    ],
  },
  "Skorpekh Lord": {
    shoot: [
      {weapon:"Enmitic annihilator"},
    ],
    fight: [
      {weapon:"Flensing claw"},
      {weapon:"Hyperphase harvester"},
    ],
  },
  "Technomancer": {
    shoot: [
      {weapon:"Staff of light"},
    ],
    fight: [
      {weapon:"Staff of light"},
    ],
  },
  "Tesseract Vault": {
    shoot: [
      {weapon:"Tesla spheres", weaponsPerBearer:4},
    ],
    fight: [
      {weapon:"Armoured bulk"},
    ],
  },
  "The Silent King": {
    shoot: [
      {weapon:"Annihilator beam", note:"One per surviving Triarchal Menhir, with two Menhirs at muster"},
      {weapon:"Sceptre of Eternal Glory", note:"Szarekh only; cannot fire if destroyed"},
      {weapon:"Staff of Stars", note:"Szarekh only; cannot fire if destroyed"},
    ],
    fight: [
      {weapon:"Armoured bulk", note:"One per surviving Triarchal Menhir, with two Menhirs at muster"},
      {weapon:"Weapons of the Final Triarch", note:"Szarekh only"},
    ],
  },
  "Tomb Blades": {
    shoot: [
      {weapon:"Particle beamer", primary:"Particle beamer"},
      {weapon:"Twin gauss blaster", primary:"Twin gauss blaster"},
      {weapon:"Twin tesla carbine", primary:"Twin tesla carbine"},
    ],
    fight: [
      {weapon:"Close combat weapon"},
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
  "Trazyn the Infinite": {
    fight: [
      {weapon:"Empathic Obliterator"},
    ],
  },
  "Triarch Praetorians": {
    shoot: [
      {weapon:"Particle caster", primary:"Voidblade and particle caster"},
      {weapon:"Rod of covenant", primary:"Rod of covenant"},
    ],
    fight: [
      {weapon:"Rod of covenant", primary:"Rod of covenant"},
      {weapon:"Voidblade", primary:"Voidblade and particle caster"},
    ],
  },
  "Triarch Stalker": {
    shoot: [
      {weapon:"Heat ray – dispersed", primary:"Heat ray", note:"Choose one Heat ray profile"},
      {weapon:"Heat ray – focused", primary:"Heat ray", note:"Choose one Heat ray profile"},
      {weapon:"Particle shredder", primary:"Particle shredder"},
      {weapon:"Heavy gauss cannon array", primary:"Heavy gauss cannon array"},
    ],
    fight: [
      {weapon:"Stalker’s forelimbs"},
    ],
  },
};

function equipped(squad:RosterInstance, options:WeaponCue[]):WeaponCue[]{
  if((squad.models??1)<=0)return [];
  return options.filter(p=>{
    if(p.optional)return (squad.wargear?.[p.optional]??0)>0;
    if(p.replacedBy)return !(squad.wargear?.[p.replacedBy]);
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

export function weaponStatline(profile:NecronWeaponProfile,extraRange=0,toolsOfDominion=false){
  if(profile.phase!=='Ranged'||(!extraRange&&!toolsOfDominion))return profile.statline;
  return profile.statline.replace(/^(\d+)″/,(_,value:string)=>{
    const range=Number(value)+extraRange;
    const notes:string[]=[];
    if(extraRange)notes.push('including Gauntlet of Compression');
    if(toolsOfDominion||profile.abilities.some(a=>/^(Rapid Fire|Melta)\b/i.test(a)))notes.push('half range '+range/2+'″');
    return range+'″ ('+notes.join(', ')+')';
  });
}

export interface WeaponGrants {
  unitUpgrades?:ReadonlySet<string>;
  bearerUpgrade?:string;
  assault?:boolean;
  toolsOfDominion?:boolean;
  rangedCriticalSource?:string;
  meleeLethalSource?:string;
  awakened?:'led'|'unled';
  annihilation?:boolean;
  strafe?:boolean;
  tombIngress?:boolean;
  cosmicStorm?:boolean;
  optimiser?:boolean;
  conclave?:'cryptek'|'empowered'|'other';
  animusMark?:boolean;
  coldFervour?:'model'|'triggered';
  methodical?:boolean;
  distortion?:boolean;
  augmentationSource?:string;
  entrophasic?:boolean;
  starshatter?:{objectiveHit:boolean;reclamation:boolean;majesty:string[]};
  phalanx?:{worthy:boolean;guard:boolean;artifice:boolean};
  court?:{matrix:boolean;model:boolean;fulcrum:boolean;solar:boolean;marked:boolean};
}

// Printed on the equipped weapon so that attached models, reactions and the
// one-shot arrow use the same enhancement scope and target conditions.
export function necronWeaponUpgradeText(card:NecronWeaponProfile,grants:WeaponGrants,snap=false):string[]{
  const notes:string[]=[];
  const ranged=card.phase==='Ranged';
  if(ranged&&grants.unitUpgrades?.has('Miniaturised Nebuloscope')&&!card.abilities.includes('Ignores Cover'))
    notes.push('Miniaturised Nebuloscope grants '+weaponAbilityText('Ignores Cover',snap));
  if(!ranged&&grants.bearerUpgrade==='Unflinching Will'){
    for(const keyword of ['Precision','Anti-Infantry 5+']){
      if(!card.abilities.includes(keyword))notes.push('Unflinching Will grants '+weaponAbilityText(keyword,false));
    }
  }
  if(!ranged&&grants.bearerUpgrade==='Destroyer Ankh'){
    const attacks=card.statline.match(/^A (\d+),/);
    if(attacks)notes.push('Destroyer Ankh gives this bearer A '+(Number(attacks[1])+2)+' (printed '+attacks[1]+')');
  }
  if(grants.unitUpgrades?.has('Ingrained Superiority')){
    const ap=card.statline.match(/\bAP (-?\d+),/);
    if(card.abilities.includes('Devastating Wounds'))notes.push('On a Critical Wound, Devastating Wounds ends the attack before the AP from Ingrained Superiority can affect a save');
    else if(ap){
      let text='On a Critical Wound, Ingrained Superiority improves this attack to AP '+(Number(ap[1])-1);
      if(!snap&&card.abilities.some(k=>k.startsWith('Lethal Hits')))text+='. If you use Lethal Hits to wound automatically, there is no Critical Wound';
      notes.push(text);
    }
  }
  return notes;
}

export function necronProtocolWeaponText(card:NecronWeaponProfile,grants:WeaponGrants,mode:boolean|'normal reaction',extraRange=0):string[]{
  const notes:string[]=[];
  const ranged=card.phase==='Ranged',rollsToHit=!card.abilities.includes('Torrent');
  if(grants.awakened==='led'&&mode!==true&&rollsToHit)
    notes.push('Command Protocols adds 1 to the Hit roll');
  if(grants.awakened&&ranged&&mode===false&&rollsToHit){
    const range=card.statline.match(/^(\d+)″/);
    if(range)notes.push('If you use Conquering Tyrant (1CP) before shooting, within '+((Number(range[1])+extraRange)/2)+'″ '+(grants.awakened==='led'?'re-roll any Hit roll':'re-roll Hit rolls of 1'));
  }
  const ap=card.statline.match(/\bAP (-?\d+),/);
  if(grants.augmentationSource&&ap){
    notes.push('Within '+grants.augmentationSource+'’s current Mechanical Augmentation range, improve printed AP '+ap[1]+' to AP '+(Number(ap[1])-1));
  }
  if(grants.distortion&&ap){
    let effect='Against an unravelling target, Distortion Fields improves this weapon’s printed AP to '+(Number(ap[1])-1);
    if(grants.augmentationSource)effect+=' (AP '+(Number(ap[1])-2)+' when Mechanical Augmentation also applies)';
    notes.push(effect);
  }
  if(grants.coldFervour){
    const strength=card.statline.match(/\bS (\d+),/);
    if(strength){
      const base=Number(strength[1]);
      const stat='S '+(base+2)+' (printed '+base+(card.name==='Staff of Tomorrow'?', S '+(3*base+2)+' if The Stars Are Right is active':'')+')';
      notes.push(grants.coldFervour==='model'?'Cold Fervour gives this Destroyer Cult model '+stat:
        'Cold Fervour gives this model '+stat+' once triggered');
    }
  }
  if(grants.awakened&&!ranged){
    const strength=card.statline.match(/\bS (\d+),/);
    if(strength){
      let effect='If you use Hungry Void (1CP) before fighting, S '+(Number(strength[1])+1);
      if(card.name==='Staff of Tomorrow')effect+=' (S '+(3*Number(strength[1])+1)+' if The Stars Are Right is also active)';
      if(ap&&grants.awakened==='led')effect+=' and AP '+(Number(ap[1])-1)+'; its AP improvement cannot stack';
      notes.push(effect);
    }
  }
  if(grants.annihilation&&ranged&&ap){
    const improved=Number(ap[1])-1;
    let effect='Against the closest eligible target, Annihilation Protocol gives AP '+improved;
    if(grants.unitUpgrades?.has('Ingrained Superiority')&&!card.abilities.includes('Devastating Wounds'))
      effect+=' (AP '+(improved-1)+' if you also score a Critical Wound with Ingrained Superiority)';
    notes.push(effect);
  }
  return notes;
}

/** Some Court rules use the formation keyword; others explicitly use the
 * firing model. Name only the equipped weapons which could gain the effect. */
export function necronCourtWeaponNotes(cards:readonly NecronWeaponProfile[],grants:WeaponGrants,mode:boolean|'normal reaction'):string[]{
  const court=grants.court;
  if(!court||!cards.length)return [];
  const shooting=cards[0].phase==='Ranged',snap=mode===true;
  const hitRolls=cards.some(c=>!c.abilities.includes('Torrent'));
  const notes:string[]=[];
  if(court.matrix&&!snap&&hitRolls)notes.push('Power Matrix lets this formation re-roll Hit rolls of 1. If wholly inside the matrix, it may re-roll any Hit roll instead.');
  if(court.fulcrum&&cards.some(c=>!c.abilities.includes('Twin-Linked')))
    notes.push('Hyperphasic Fulcrum lets this formation re-roll Wound rolls of 1 while wholly inside the matrix. Each die can be re-rolled only once.');
  const gain=cards.filter(c=>!c.abilities.includes('Devastating Wounds'));
  if(court.model&&mode===false&&gain.length)
    notes.push('If you used Cynosure of Eradication (2CP) on this formation wholly inside the matrix at phase start, its Devastating Wounds applies to '+gain.map(c=>c.name).join(', ')+'. On a Critical Wound, skip the save and inflict the weapon’s damage as mortal wounds on one model.');
  if(shooting&&mode===false&&court.solar&&cards.some(c=>!c.abilities.includes('Ignores Cover')&&!c.abilities.includes('Torrent')))
    notes.push('If a Cryptek used Solar Pulse (1CP) at the start of your Shooting phase, ignore cover against units within range of the objective it selected within 18″. This lasts until phase end, even if that Cryptek is lost.');
  if(court.marked)notes.push('If this enemy was marked by Curse of the Cryptek, this Canoptek model gains '+(snap||!hitRolls?'+1 to Wound.':'+1 to Hit and +1 to Wound.')+' The mark lasts for the battle.');
  return notes;
}

/** A normal reaction can benefit from an active aura or objective modifier.
 * It cannot activate a Stratagem whose window is the player's Shooting phase. */
export function necronDetachmentWeaponNotes(cards:readonly NecronWeaponProfile[],grants:WeaponGrants,mode:boolean|'normal reaction'):string[]{
  const notes=necronCourtWeaponNotes(cards,grants,mode),star=grants.starshatter;
  if(!cards.length)return notes;
  const ranged=cards[0].phase==='Ranged',hitWeapons=cards.filter(c=>!c.abilities.includes('Torrent'));
  const hitRoll=mode!==true&&hitWeapons.length>0;
  if(grants.distortion)notes.push('Check whether the target is within 6″ of a friendly Monster, or 9″ if that Monster extended its Distortion Field this phase. Overlapping fields improve AP once.');
  if(grants.coldFervour==='triggered')notes.push('Use the higher Strength only after a Destroyer Cult unit has finished attacks that destroyed an enemy or brought it below Half-strength this turn. The bonus lasts until turn end.');
  if(hitRoll&&grants.unitUpgrades?.has('Mark of the Nekrosor'))notes.push('Mark of the Nekrosor adds 1 to this formation’s Hit rolls.');
  if(grants.methodical&&mode===false){
    const gains=hitWeapons.filter(c=>!c.abilities.some(k=>/^Sustained Hits \d+$/.test(k)));
    if(gains.length)notes.push('Before selecting this formation to '+(ranged?'shoot in your Shooting phase':'fight in either Fight phase')+', Methodical Murder (1CP) grants Sustained Hits 1 to '+gains.map(c=>c.name).join(', ')+'. Each Critical Hit scores one additional hit. Choose one applicable Sustained Hits value.');
  }
  if(grants.entrophasic&&mode===false){
    const wound=grants.distortion&&cards.some(c=>!c.abilities.includes('Twin-Linked'));
    const rolls=[hitRoll?'Hit rolls of 1':'',wound?'Wound rolls of 1 against an unravelling target':''].filter(Boolean);
    if(rolls.length)notes.push('Before selecting this formation to '+(ranged?'shoot in your Shooting phase':'fight in either Fight phase')+', Entrophasic Aura Targeting (1CP) lets it re-roll '+rolls.join(' and ')+' until phase end.'+
      (hitRoll&&cards.some(c=>c.abilities.includes('Indirect Fire'))?' Indirect shooting prevents Hit re-rolls.':''));
  }
  if(grants.animusMark&&hitRoll){
    const scope=hitWeapons.length<cards.length?' with '+hitWeapons.map(c=>c.name).join(', '):'';
    notes.push('If Animus Curse previously marked this enemy for destroying a Cryptek, you may re-roll Hit rolls'+scope+' against it for the rest of the battle.'+
      (hitWeapons.some(c=>c.abilities.includes('Indirect Fire'))?' Indirect shooting prevents Hit re-rolls.':''));
  }
  if(grants.conclave&&mode===false){
    const hit=hitWeapons.some(c=>!c.abilities.includes('Psychic'));
    const wound=grants.conclave==='cryptek',temporary=ranged&&grants.conclave==='empowered';
    if(hit||wound||temporary){
      const modifiers=hit?(ranged?'Ballistic Skill':'Weapon Skill')+' and Hit roll modifiers':'';
      const ignore=[modifiers,wound?'Wound roll modifiers':''].filter(Boolean).join(', and ');
      const trigger='Before selecting this formation to '+(ranged?'shoot in your Shooting phase':'fight in either Fight phase')+', Molecular Targeting (1CP) ';
      const effect=ignore?'lets it ignore any '+ignore+' until phase end.':'can be used for its Wound rolls.';
      notes.push(trigger+effect+(temporary?' It can ignore Wound roll modifiers only if it gained the Cryptek keyword at phase start.':''));
    }
  }
  if(ranged&&mode===false){
    if(grants.conclave==='cryptek'||grants.conclave==='empowered'){
      const trigger=grants.conclave==='empowered'?'If a model in this formation gained Cryptek from Synergistic Empowerment at phase start, when':'When';
      notes.push(trigger+' you select this formation to shoot, choose one Technosorcerous Augmentation for all its ranged weapons until phase end. Anti-Infantry 3+ or Anti-Mounted 4+ scores a Critical Wound on that unmodified roll against the matching target. Assault permits assault shooting after an Advance, Heavy can improve the Hit roll, and Ignores Cover denies the target cover.'+
        (grants.unitUpgrades?.has('Atomic Disintegrators')?'':' Untapped Power (1CP), used before selecting the unit, allows one additional choice.'));
    }
    if(grants.strafe)notes.push('If you used Omnilocked Strafing when this formation Fell Back this turn, it remains eligible to shoot.');
    if(grants.tombIngress&&hitRoll)notes.push('Transdimensional Deployment adds 1 to the Hit roll if these Tomb Blades made an ingress move this turn.');
    if(grants.optimiser&&hitRoll)notes.push('If this formation used a Monolith’s Eternity Gate this turn, Prelocational Optimiser lets it choose Lethal Hits or Sustained Hits 1 when selected to shoot. A Critical Hit can then wound automatically or score one extra hit, respectively. A weapon with two Sustained Hits values uses one value.');
    if(grants.cosmicStorm)for(const card of cards.filter(c=>/^Tesla spheres?$/i.test(c.name))){
      const ap=card.statline.match(/\bAP (-?\d+)\b/);
      if(ap)notes.push('When selecting this unit to shoot, Cosmic Storm (1CP) improves '+card.name+' to AP '+(Number(ap[1])-1)+' for these attacks.');
    }
  }
  const phalanx=grants.phalanx;
  if(phalanx){
    const hitScope=hitWeapons.length<cards.length?' with '+hitWeapons.map(c=>c.name).join(', '):'';
    if(phalanx.worthy)
      notes.push('Worthy Foes adds 1 to Wound rolls against the enemy marked in your Command phase, until the start of your next Command phase.');
    if(hitRoll&&grants.unitUpgrades?.has('Eternal Conqueror'))
      notes.push('Eternal Conqueror lets these models re-roll Hit rolls'+hitScope+' against an enemy within range of an objective marker.'+
        (hitWeapons.some(c=>c.abilities.includes('Indirect Fire'))?' Indirect shooting prevents Hit re-rolls.':''));
    if(phalanx.artifice&&mode===false&&hitRoll){
      const window=ranged?'shoot in your Shooting phase':'fight in either Fight phase';
      notes.push('Before selecting this formation to '+window+', Enslaved Artifice (1CP) makes an unmodified Hit roll of 5+ a Critical Hit'+hitScope+' until phase end.'+
        (ranged&&grants.rangedCriticalSource?' '+grants.rangedCriticalSource+' already grants this on successful rolls of 5+.':''));
    }
    if(phalanx.guard&&!ranged&&mode===false&&grants.bearerUpgrade!=='Unflinching Will'&&cards.some(c=>!c.abilities.includes('Precision')))
      notes.push('Before selecting this formation to fight, Suffer No Rival (1CP) grants its melee weapons Precision until phase end. '+precisionAllocationText);
  }
  if(!star)return notes;
  if(star.objectiveHit&&hitRoll){
    const only=hitWeapons.length!==cards.length?' for '+hitWeapons.map(c=>c.name).join(', '):'';
    notes.push('Relentless Onslaught adds 1 to the Hit roll'+only+' against a target within range of an objective marker.');
  }
  if(star.reclamation&&mode===false)
    notes.push('Before this formation '+(ranged?'shoots in your Shooting phase':'fights in either Fight phase')+', Merciless Reclamation (2CP) adds 1 to its Wound rolls against targets within range of an objective marker until phase end.');
  if(star.majesty.length){
    const wound=cards.some(c=>!c.abilities.includes('Twin-Linked'));
    const rolls=[...(hitRoll?['Hit']:[]),...(wound?['Wound']:[])].join(' and ');
    if(rolls)notes.push('Dread Majesty lets this formation re-roll '+rolls+' rolls of 1 while within 6″ of '+star.majesty.join(' or ')+'. Apply each re-roll to a die only once.');
  }
  if(ranged&&mode===false&&hitRoll){
    const indirect=cards.filter(c=>c.abilities.includes('Indirect Fire')).map(c=>c.name);
    if(indirect.length&&(star.objectiveHit||star.majesty.length))notes.push('If firing '+indirect.join(', ')+' indirectly, use the unmodified indirect threshold and omit Hit re-rolls.');
  }
  return notes;
}

export function atomicDisintegratorChoice(grants:WeaponGrants):string{
  return grants.unitUpgrades?.has('Atomic Disintegrators')?'Atomic Disintegrators adds two options when this unit selects its shooting augmentation. Choose Anti-Monster 5+ or Anti-Vehicle 5+ to score Critical Wounds on unmodified Wound rolls of 5+ against that target keyword until phase end. Untapped Power (1CP), used before selecting the unit, permits one additional choice.':'';
}

function bearerCount(squad:RosterInstance,profile:WeaponCue){
  let count:number|undefined;
  if(profile.optional)count=squad.wargear?.[profile.optional];
  else if(profile.primary&&squad.weaponCounts)count=squad.weaponCounts[profile.primary];
  else if(profile.primary&&squad.unit==='Canoptek Macrocytes')count=(squad.models??5)-(squad.wargear?.['Atomiser beam and nanoscarab projector']??0)-(squad.wargear?.['Accelerator mandible']??0);
  else if(squad.unit==='Canoptek Tomb Crawlers'&&profile.weapon==='Twin gauss reaper')count=squad.equipment==='One twin gauss reaper and one transdimensional isolator'?1:2;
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

export function necronWeaponDetails(squad:RosterInstance,phase:WeaponPhase,shooting:boolean|'normal reaction'=false,extraRange=0,grants:WeaponGrants={}){
  const snap=shooting===true;
  const choices=equipped(squad,profiles[squad.unit]?.[phase]??[]);
  const descriptions:string[]=[];
  const equippedCards:NecronWeaponProfile[]=[];
  let hasAbilities=false;
  for(const profile of choices){
    const card=printedNecronWeapon(squad.unit,phase,profile.weapon);
    if(!card)continue;
    const keywords=[...card.abilities];
    const dominion=phase==='shoot'&&!!grants.toolsOfDominion;
    if(phase==='shoot'&&grants.assault&&!keywords.includes('Assault'))keywords.push('Assault');
    const printedRapid=keywords.find(k=>k.startsWith('Rapid Fire '));
    if(dominion&&!printedRapid)keywords.push('Rapid Fire 1');
    const normalReaction=shooting==='normal reaction';
    const applicable=normalReaction?keywords.filter(k=>!['Heavy','Assault','Indirect Fire'].includes(k)):keywords;
    const abilities=applicable.map(k=>weaponAbilityText(k,snap||(normalReaction&&(k==='Pistol'||k==='Close-Quarters')))).filter(Boolean);
    if(phase==='shoot'&&!snap&&grants.rangedCriticalSource&&!keywords.includes('Torrent'))
      abilities.push(grants.rangedCriticalSource+' makes a successful unmodified 5+ a Critical Hit');
    if(phase==='fight'&&grants.meleeLethalSource&&!keywords.includes('Lethal Hits'))
      abilities.push(grants.meleeLethalSource+' grants '+weaponAbilityText('Lethal Hits',false));
    if(phase==='fight'&&squad.unit==='Orikan the Diviner'&&card.name==='Staff of Tomorrow'){
      const awakened=card.statline.replace(/\b(A|S) (\d+)/g,(_,label:string,value:string)=>label+' '+(3*Number(value)));
      abilities.push('If Orikan used The Stars Are Right at the start of this Fight phase (once per battle), use '+awakened+'. Each successful Wound roll from this staff is a Critical Wound and triggers Devastating Wounds');
    }
    if(dominion&&printedRapid&&printedRapid!=='Rapid Fire 1')abilities.push('Tools of Dominion also grants Rapid Fire 1. Choose one Rapid Fire value when selecting weapons');
    abilities.push(...necronWeaponUpgradeText(card,grants,snap));
    const count=bearerCount(squad,profile);
    if(count!==undefined&&count<=0)continue;
    equippedCards.push(card);
    if(abilities.length)hasAbilities=true;
    // Detachment options do not change the printed weapon's intrinsic classification.
    abilities.push(...necronProtocolWeaponText(card,grants,shooting,extraRange));
    const bearers=count===undefined?'':' ('+count+' originally equipped model'+(count===1?'':'s')+'; apply to surviving bearers)';
    // Gun multiplicity is not the same thing as bearer count. A two-model
    // Spyder unit can carry four particle beamers, not merely two.
    const quantity=profile.weaponsPerBearer?' ('+profile.weaponsPerBearer+' weapons per equipped model)':'';
    const assigned=squad.modelLoadouts?.flatMap((model,index)=>{
      if(squad.unit==='Canoptek Tomb Crawlers'&&phase==='shoot')return model.primary===profile.weapon?[index+1]:[];
      if(squad.unit==='Canoptek Macrocytes'&&phase==='shoot')return model.primary===(profile.optional??profile.primary)?[index+1]:[];
      return (profile.optional&&model.gear.includes(profile.optional)||profile.primary&&model.primary===profile.primary)?[index+1]:[];
    });
    const individual=assigned?.length&&assigned.length<squad.modelLoadouts!.length
      ?' · '+(assigned.length===1?'model ':'models ')+assigned.join(', '):'';
    const text=[profile.weapon+bearers+quantity+individual+(abilities.length?' — '+abilities.join(', '):''),profile.note,weaponStatline(card,extraRange,dominion)];
    descriptions.push(text.filter(Boolean).join('. ')+'.');
  }
  descriptions.push(...necronDetachmentWeaponNotes(equippedCards,grants,shooting));
  if(phase==='shoot'&&shooting===false&&descriptions.length){
    const choice=atomicDisintegratorChoice(grants);
    if(choice){descriptions.push(choice);hasAbilities=true;}
  }
  return {text:descriptions.join(' '),hasAbilities};
}

export function weaponSummary(squad:RosterInstance,phase:WeaponPhase,shooting:boolean|'normal reaction'=false,extraRange=0):string{
  return necronWeaponDetails(squad,phase,shooting,extraRange).text;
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
