import type {ArmySelection} from './catalog';
import type {RosterInstance} from './roster-instances';
import {orkKeywords,ORK_SHEETS} from './ork-data';
import {ORK_UPGRADES} from './ork-detachments.generated';
import {equippedWeaponText,type KnightCardStats} from './knight-card-rules';
import {knightWeaponCount} from './knight-loadouts';

type Profile=KnightCardStats['weapons'][number];
const sizes=new Map(ORK_SHEETS.map(s=>[s.unit,s.sizes[0]]));
const normalized=(s:string)=>s.toLowerCase().trim().replace(/[‑–]/g,'-').replaceAll('’',"'");

export function eligibleOrkUpgrades(army:ArmySelection,unit:string){
 if(army.faction!=='Orks')return [];
 return ORK_UPGRADES.filter(o=>army.detachments2026?.includes(o.detachment)&&o.units.some(u=>normalized(u)===normalized(unit)));
}

export function activeOrkUpgrade(army:ArmySelection,s:RosterInstance){
 const selected=army.upgrades2026?.[s.id]??army.upgrades2026?.[s.unit];
 return selected?eligibleOrkUpgrades(army,s.unit).find(u=>normalized(u.name)===normalized(selected)):undefined;
}

// The weapon tables inside the 11e Wurrband and Brute Bosses enhancements.
// The published comparison checks names, costs and all six characteristics.
const guns:Readonly<Record<string,Profile>>={
 '000011155002':{name:'Da Krunch',phase:'Shooting',abilities:['Blast 3','Hazardous','Lethal Hits','Psychic'],statline:'24″, A 3, BS 4+, S 5, AP -1, D 1'},
 '000011155003':{name:"'Eadbanger",phase:'Shooting',abilities:['Hazardous','Precision','Psychic'],statline:'24″, A 2, BS 4+, S 6, AP -3, D 3'},
 '000011148007':{name:'Da Gobshot Thunderbuss',phase:'Shooting',abilities:['Lethal Hits: Non-Monster/Vehicle','Rapid Fire 6'],statline:'24″, A 6, BS 4+, S 7, AP -2, D 2'},
};
export function orkGrantedGun(army:ArmySelection,s:RosterInstance):Profile|undefined{
 const upgrade=activeOrkUpgrade(army,s);
 return upgrade&&guns[upgrade.id];
}

export function orkWreckasReturnFire(army:ArmySelection,members:readonly RosterInstance[]):boolean{
 return !!army.detachments2026?.includes('Wreckas')&&members.some(m=>m.unit==='Flash Gitz'||m.unit==='Tankbustas');
}

function plusDamage(damage:string,amount:number){
 const dice=damage.match(/^(D[36])(?:\+(\d+))?$/);
 return dice?dice[1]+'+'+(Number(dice[2]??0)+amount):String(Number(damage)+amount);
}

export function orkWeaponText(army:ArmySelection,squad:RosterInstance,card:KnightCardStats,members:readonly RosterInstance[],phase:'Fight'|'Shooting',overwatch:boolean,granted?:Profile,returnFire=false):string {
 const dakka=members.find(m=>['Big Mek','Big Mek In Mega Armour','Big Mek With Shokk Attack Gun'].includes(m.unit));
 const ignoresCover=!!dakka||members.some(m=>m.unit==='Nazdreg'||m.unit==='Mek');
 const boyz=members.find(m=>m.unit==='Boyz');
 const detachments=army.detachments2026??[];
 const upgrades=members.map(m=>activeOrkUpgrade(army,m)?.id);
 const ownUpgrade=activeOrkUpgrade(army,squad)?.id;
 const glowy=ownUpgrade==='000011140002',showOff=ownUpgrade==='000008881002',brutal=ownUpgrade==='000011148003';
 const throat=upgrades.includes('000009795003');
 const formationSize=members.reduce((total,m)=>total+(m.models??sizes.get(m.unit)??1),0);
 const meleeAttacks=(base:number)=>!showOff?String(base):formationSize>=11
  ?(base+2)+' with 11+ surviving models or '+(base+1)+' below 11':String(base+1);
 const squigs=upgrades.includes('000011140003');
 const formationKeywords=new Set(members.flatMap(m=>[...orkKeywords(army,m)]));
 const infantry=formationKeywords.has('INFANTRY');
 const shootaBoyz=detachments.includes('Shoota Boyz')&&infantry;
 const green=detachments.includes('Green Tide');
 const horde=detachments.includes('War Horde');
 const sustainedMelee=horde||(green&&!!boyz)
  ||(detachments.includes('Bully Boyz')&&(formationKeywords.has('MEGANOBZ')||formationKeywords.has('NOBZ')));
 const hunt=detachments.includes('Da Big Hunt')&&formationKeywords.has('BEAST SNAGGA');
 const snazz=upgrades.includes('000011132003');
 const psychic=detachments.includes('Wurrband')&&orkKeywords(army,squad).has('PSYKER');
 const strength=1+Math.floor(formationSize/5);
 const profiles=(granted?[granted]:card.weapons).map(p=>{
  if(p.phase!==phase||!p.statline)return p;
  let line=p.statline;
  if(squigs&&phase==='Shooting'&&!p.abilities.some(a=>/^torrent$/i.test(a)))
   line=line.replace(/^(\d+)″/,(_,base:string)=>(Number(base)+3)+'″ (Targetin’ Squigs, printed '+base+'″)');
  if(psychic&&p.abilities.some(a=>/^psychic$/i.test(a)))
   line=line.replace(/\bS (\d+),/,(_,base:string)=>'S '+(Number(base)+strength)+' (Wurrband, printed '+base+'),');
  if(brutal&&phase==='Fight')line=line.replace(/\bD (D[36](?:\+\d+)?|\d+)$/,(_,value:string)=>
   'D '+plusDamage(value,1)+' (Brutal But Kunnin’, printed '+value+')');
  let abilities=p.abilities;
  if(glowy&&phase==='Shooting'){
   for(const gained of ['Anti-Infantry 4+','Devastating Wounds'])if(!abilities.some(a=>a.toLowerCase()===gained.toLowerCase()))abilities=[...abilities,gained];
  }
  if(throat&&phase==='Fight'&&!abilities.some(a=>/^lethal hits(?:$|: non.monster\/vehicle$)/i.test(a)))abilities=[...abilities,'Lethal Hits: Non-Monster/Vehicle'];
  if(snazz&&p.name.split(/\s+[–—-]\s+/)[0].toLowerCase()==='snazzgun'&&!abilities.some(a=>/^rapid fire/i.test(a)))abilities=[...abilities,'Rapid Fire 1'];
  if(sustainedMelee&&phase==='Fight'&&!abilities.some(a=>/^sustained hits \d+$/i.test(a)))abilities=[...abilities,'Sustained Hits 1'];
  return line===p.statline&&abilities===p.abilities?p:{...p,statline:line,abilities};
 });
 return equippedWeaponText(squad,{...card,weapons:profiles},phase,overwatch,granted?()=>1:knightWeaponCount,{ignoresCover,assault:shootaBoyz,reaction:returnFire,conditionalProfile:profile=>{
  const notes:string[]=[];
  if(hunt){
   const ap=profile.statline?.match(/\bAP (-?\d+),/);
   if(ap)notes.push('Against a Monster or Vehicle, Da Hunt is On improves this weapon to AP '+(Number(ap[1])-1));
  }
  if(ownUpgrade==='000011148005'&&!overwatch&&!profile.abilities.some(a=>/^torrent$/i.test(a)))
   notes.push('Proper Killy allows this bearer to re-roll Hit rolls of 1');
  if(phase==='Shooting'){
   if(glowy){
    const hasHazard=profile.abilities.some(a=>/^hazardous$/i.test(a));
    notes.push('Supa-glowy Fing requires two hazard rolls per selected Supa-Hazardous weapon after this unit shoots'+(hasHazard?'. With this weapon’s own Hazardous roll, make three for this weapon':''));
   }
   const range=profile.statline?.match(/^(\d+)″/);
   if(range&&profile.abilities.some(a=>/^(?:rapid fire|melta)\b/i.test(a)))notes.push('half range '+Number(range[1])/2+'″');
   if(range&&horde&&!overwatch&&!returnFire){
    const rapid=profile.abilities.map(a=>/^rapid fire (\d+)$/i.exec(a)).find(Boolean);
    const extra=1+Number(rapid?.[1]??0),half=Number(range[1])/2;
    notes.push('With Close-range Dakka (1CP), Rapid Fire '+extra+' within '+half+'″'+(shootaBoyz?' or '+(half+1.5)+'″ while riled up':''));
   }
   if(range&&shootaBoyz){
    const extra=Number(range[1])+3;
    const half=profile.abilities.some(a=>/^(?:rapid fire|melta)\b/i.test(a))?', half range '+extra/2+'″':'';
    notes.push('While riled up, Shoota Boyz range is '+extra+'″'+half);
   }
   const canGainSustained=!profile.abilities.some(a=>/^torrent$|^sustained hits \d+$/i.test(a));
   if(dakka&&!overwatch&&canGainSustained)notes.push('While riled up, '+dakka.id+' grants Sustained Hits 1. Use one applicable Sustained Hits value per Critical Hit');
  }else{
   if(boyz&&!profile.abilities.some(a=>/^lethal hits$/i.test(a)))notes.push('After this formation charges this turn, '+boyz.id+' grants Lethal Hits in the Fight phase');
   if(green&&infantry&&!boyz&&!profile.abilities.some(a=>/^lethal hits(?:$|: non.monster\/vehicle$)/i.test(a)))
    notes.push('After this Infantry formation charges this turn, Mob-handed Brutality grants Lethal Hits against targets with neither Monster nor Vehicle');
   if(sustainedMelee&&profile.abilities.some(a=>/^sustained hits \d+:/i.test(a)))
    notes.push('Use only the best applicable Sustained Hits value for this attack');
   if(horde&&formationKeywords.has('VEHICLE')&&!formationKeywords.has('WALKER')&&!formationKeywords.has('AIRCRAFT')){
    const cleave=profile.abilities.map(a=>/^cleave (\d+)$/i.exec(a)).find(Boolean);
    notes.push('After charging, Mow ’Em Down (1CP) gives Cleave '+(1+Number(cleave?.[1]??0))+'. Against one target, add that many attack dice for each five models in it');
   }
   const attack=profile.statline?.match(/^A (\d+),/);
   if(showOff&&attack)notes.push('Ferocious Show-off gives this bearer A '+meleeAttacks(Number(attack[1])));
   if(ownUpgrade==='000008367002'){
    const ap=profile.statline?.match(/\bAP (-?\d+),/);
    if(ap)notes.push('After this formation charges, Headwoppa’s Killchoppa improves this bearer’s weapon to AP '+(Number(ap[1])-1));
   }
   if(members.some(m=>m.unit==='Warbikers')){
    const values=profile.statline?.match(/\bS (\d+), AP -?\d+, D (D[36](?:\+\d+)?|\d+)/);
    if(values)notes.push('After this formation charges, High-speed Carnage gives S '+(Number(values[1])+1)+' and D '+plusDamage(values[2],1));
   }
   if(green&&boyz){
    const attacks=attack;
    if(attacks)notes.push('After charging, Unbridled Carnage (1CP) gives this weapon A '+meleeAttacks(Number(attacks[1])+1+(squad.unit==='Warboss'?3:0))+(squad.unit==='Warboss'?' including Might Is Right':''));
   }
   if(squad.unit==='Warboss'){
    const values=profile.statline?.match(/^A (\d+), WS [^,]+, S (\d+),/);
    if(values)notes.push('After this formation charges this turn, Might Is Right gives this Warboss A '+meleeAttacks(Number(values[1])+3)+' and S '+(Number(values[2])+2));
   }
  }
  if(psychic&&profile.abilities.some(a=>/^psychic$/i.test(a)))notes.push(squad.unit==='Kill Rig'?'For this Psyker transport, count models in the unit or embarked in it in groups of five for its further Strength bonus':'Recount surviving models for the additional Wurrband Strength per five');
  return notes.join('. ');
 }});
}
