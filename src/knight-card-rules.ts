import type {RosterInstance} from './roster-instances';
import {knightWeaponCount} from './knight-loadouts';
import {weaponAbilityText} from './weapon-abilities-11th';

interface WeaponProfile {name:string; phase:'Shooting'|'Fight'; abilities:readonly string[]; mode?:boolean; strength?:number; ap?:number; printedAp?:'–'; statline?:string}
type PassengerWeapon=Pick<WeaponProfile,'name'|'strength'|'ap'|'printedAp'|'statline'>&{
  abilities:readonly string[]|string;range?:string;attacks?:string;skill?:string;damage?:string;
};
export function firingDeckWeaponText(weapon:PassengerWeapon):string{
  const abilities=typeof weapon.abilities==='string'?weapon.abilities:weapon.abilities.join(', ');
  let stats=weapon.statline;
  if(!stats&&weapon.range&&weapon.attacks&&weapon.skill&&weapon.strength!==undefined&&weapon.ap!==undefined&&weapon.damage){
    const bs=weapon.skill==='-'?'–':weapon.skill+'+';
    stats=weapon.range+'″, A '+weapon.attacks+', BS '+bs+', S '+weapon.strength+', AP '+(weapon.printedAp??weapon.ap)+', D '+weapon.damage;
  }
  return weapon.name+(abilities?' ['+abilities+']':'')+(stats?' ('+stats+')':'');
}
export interface KnightCardStats {
  source:string; save:number|null; rangedSave:boolean; saveBearer?:string; demise:string|null;
  core?:readonly string[]; damage:{threshold:number;oc:number;slaughterAttacks?:number}|null; conversion:number|null; conversionRequiresHit?:boolean; weapons:readonly WeaponProfile[];
}
function keywordTitle(value:string):string{
  return value.split(/( |[-])/).map(word=>/^d\d/i.test(word)?word.toUpperCase():word.charAt(0).toUpperCase()+word.slice(1).toLowerCase()).join('');
}

function profileText(profile:WeaponProfile,stats:KnightCardStats,snap:boolean,reaction=false):string[]{
  return profile.abilities.flatMap(value=>{
    const title=keywordTitle(value);
    if(reaction&&['Heavy','Assault','Indirect Fire'].includes(title))return [];
    if(title==='Reverberating Summons')return []; // Resolver needs friendly Plaguebearers and the equipped bell.
    if(title==='Conversion')return snap||!stats.conversion?[]:['Conversion (at more than '+stats.conversion+'″, '+(stats.conversionRequiresHit===false?'an unmodified':'a successful unmodified')+' 4+ to Hit is critical)'];
    const effect=weaponAbilityText(title,snap||(reaction&&(title==='Pistol'||title==='Close-Quarters')));
    return effect?[effect]:[];
  });
}

interface WeaponBonuses {meleeAttackBonuses?:readonly {name:string;amount:number}[];improvesMeleeSkill?:boolean;rangeBonus?:{name:string;inches:number};ignoresCover?:boolean;lethalHits?:boolean;assault?:boolean;reaction?:boolean;conditionalProfile?:(profile:WeaponProfile)=>string}
export function equippedWeaponText(s:RosterInstance,stats:KnightCardStats,phase:'Fight'|'Shooting',snap:boolean,weaponCount=knightWeaponCount,bonuses:WeaponBonuses={}):string {
  const descriptions:string[]=[];
  for(const profile of stats.weapons){
    if(profile.phase!==phase)continue;
    const count=weaponCount(s,profile.name);
    if(!count)continue;
    const abilities=profileText(profile,stats,snap,bonuses.reaction);
    if(profile.strength!==undefined)abilities.unshift('S'+profile.strength+(profile.ap===undefined?'':', AP '+(profile.printedAp??profile.ap)));
    const has=(ability:string)=>profile.abilities.some(a=>a.toLowerCase()===ability);
    if(bonuses.lethalHits&&!snap&&!has('lethal hits')){
      const effect=has('torrent')?'Lethal Hits cannot trigger on automatic hits':weaponAbilityText('Lethal Hits',false)!;
      abilities.push(effect);
    }
    if(phase==='Shooting'){
      if(bonuses.ignoresCover&&!has('ignores cover'))abilities.push(weaponAbilityText('Ignores Cover',snap)!);
      if(bonuses.assault&&!snap&&!bonuses.reaction&&!has('assault'))abilities.push(weaponAbilityText('Assault',false)!);
    }
    const conditional=bonuses.conditionalProfile?.(profile);
    if(conditional)abilities.push(conditional);
    if(profile.statline){
      let line=profile.statline;
      if(phase==='Fight'&&bonuses.meleeAttackBonuses?.length){
        const increases=bonuses.meleeAttackBonuses;
        line=line.replace(/^A (\d+),/,(_,printed:string)=>{
          const total=increases.reduce((attacks,bonus)=>attacks+bonus.amount,Number(printed));
          return 'A '+total+' ('+increases.map(b=>b.name).join(' + ')+', printed '+[printed,...increases.map(b=>b.amount)].join(' + ')+'),';
        });
      }
      if(phase==='Fight'&&bonuses.improvesMeleeSkill)line=line.replace(/\bWS (\d)\+/,(_,value:string)=>
        'WS '+Math.max(2,Number(value)-1)+'+ (Knight Diabolus, printed '+value+'+)');
      const bonus=bonuses.rangeBonus;
      if(phase==='Shooting'&&bonus)line=line.replace(/^(\d+)″/,(_,base:string)=>{
        const range=Number(base)+bonus.inches;
        const half=profile.abilities.some(k=>/^(rapid fire|melta)\b/i.test(k))?', half range '+range/2+'″':'';
        return range+'″ (including '+bonus.name+half+')';
      });
      abilities.push(line);
    }
    if(!abilities.length&&!profile.mode)continue;
    descriptions.push(count+' × '+profile.name+(profile.mode?' (choose one profile per weapon)':'')+(abilities.length?' — '+abilities.join(', '):'')+'.');
  }
  return descriptions.join(' ');
}
