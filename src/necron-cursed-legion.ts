import type {ArmySelection} from './catalog';
import type {GeneratedReminder,ReminderWindow} from './generated-reminders';
import {canUseUnnaturalAggression,handRetaliation,necronBattleFormations,necronReanimationModifiers} from './necron-battle-units';
import {hasNecronRangedWeapon,necronKeywords} from './necron-wargear';
import {expandRoster,type RosterInstance} from './roster-instances';
import {eligibleUpgrades2026,upgradeName2026} from './upgrades-2026';

const pack='https://assets.warhammer-community.com/eng_30-09_wh40k_faction_pack_necrons-1urphgbmpy-wbhocjbaba.pdf';

export function isDestroyerModel(army:ArmySelection,model:RosterInstance):boolean{
 if(necronKeywords['DESTROYER CULT'].has(model.unit))return true;
 if(!army.detachments2026?.includes('Cursed Legion'))return false;
 const upgrade=upgradeName2026(army,model);
 return (upgrade==='Destroyer Ankh'||upgrade==='Murdermind')&&eligibleUpgrades2026(army,model.unit).some(option=>option.name===upgrade);
}
export function couldTriggerColdFervour(army:ArmySelection,roster:readonly RosterInstance[]):boolean{
 return expandRoster(army).some(original=>{
  if(!isDestroyerModel(army,original))return false;
  const current=roster.filter(m=>m.id===original.id);
  return !current.length||current.length===1&&current[0].unit===original.unit&&current[0].attachedTo===original.attachedTo&&current[0].retinueTo===original.retinueTo;
 });
}

export function cursedLegionReminders(army:ArmySelection,roster:readonly RosterInstance[]):GeneratedReminder[]{
 if(army.faction!=='Necrons'||!army.detachments2026?.includes('Cursed Legion'))return [];
 const formations=necronBattleFormations(army,roster);
 const nonHeavy=formations.filter(f=>!f.members.some(s=>necronKeywords.MONSTER.has(s.unit)||necronKeywords.VEHICLE.has(s.unit)));
 const chargeTargets=formations.filter(f=>canUseUnnaturalAggression(army,f)).map(f=>f.id);
 const destroyerModels=new Set(roster.filter(s=>isDestroyerModel(army,s)).map(s=>s.id));
 const priorTrigger=couldTriggerColdFervour(army,roster);
 const destroyers=formations.filter(f=>f.members.some(m=>destroyerModels.has(m.id)));
 const result:GeneratedReminder[]=[];
 const add=(id:string,title:string,window:ReminderWindow,turn:GeneratedReminder['turn'],summary:string,units:string[],timing:GeneratedReminder['timing']='during',page=10)=>{
  if(units.length)result.push({id:'11e-necron-cursed-'+id,title,window,turn,timing,summary,units,source:pack+'#page='+page,origin:'detachment'});
 };

 // An attached unit shares keywords for triggering a kill. The unconditional Strength bonus belongs to individual models.
 const cold=(id:string,window:ReminderWindow,turn:GeneratedReminder['turn'],membersOf:(f:typeof formations[number])=>RosterInstance[],trigger:string)=>{
  if(!priorTrigger)return;
  const innate:string[]=[],conditional:string[]=[],units:string[]=[];
  for(const f of formations){
   const members=membersOf(f).filter(m=>window==='Fight'||hasNecronRangedWeapon(m));
   const direct=members.filter(m=>destroyerModels.has(m.id));
   const other=members.filter(m=>!destroyerModels.has(m.id)&&!necronKeywords.MONSTER.has(m.unit)&&!necronKeywords.TITANIC.has(m.unit));
   if(direct.length||other.length)units.push(f.id);
   innate.push(...direct.map(m=>m.id));
   conditional.push(...other.map(m=>m.id));
  }
  const weapon=window==='Fight'?'melee':'ranged';
  const text=[trigger];
  if(innate.length)text.push('Always add 2 to the Strength of '+weapon+' weapons equipped by '+innate.join(', ')+'.');
  if(conditional.length){
   const trigger=destroyers.length?'When the first Destroyer Cult unit this turn destroys an enemy unit or causes it to become Below Half-strength with its attacks, finish resolving that unit’s attacks. Then':
    'Only if a Destroyer Cult unit finished resolving such attacks earlier this turn, destroying an enemy or bringing it below Half-strength before the Destroyer was lost,';
   text.push(trigger+' add 2 to the Strength of '+weapon+' weapons equipped by '+conditional.join(', ')+' until turn end. A kill by a Bodyguard model in a Destroyer Cult formation also qualifies.');
  }
  add(id,'Cursed Legion · Cold Fervour',window,turn,text.join(' '),units,'during',9);
 };
 cold('cold-fervour-shooting','Shooting','own',f=>f.members,'Your Shooting phase.');
 cold('cold-fervour','Fight','either',f=>f.members,'Either Fight phase.');
 cold('cold-fervour-movement','Movement','opponent',f=>f.members.some(m=>necronKeywords.TITANIC.has(m.unit))?[]:f.members,'During permitted Fire Overwatch or Hyperspace Hunters attacks. This effect does not grant an attack.');
 cold('cold-fervour-return','Shooting','opponent',f=>handRetaliation(army,f)?f.members:f.members.filter(m=>m.unit==='Hexmark Destroyer'),formations.some(f=>handRetaliation(army,f))?'Apply this only to return fire allowed by Nanosaturation or Multi-threat Eliminator. Nanosaturation uses snap shooting against the attacker.':'When Multi-threat Eliminator permits this Hexmark to fire at the attacking enemy.');

 for(const window of ['Shooting','Fight'] as const){
  const own=window==='Shooting'?'own':'either';
  const attacking=nonHeavy.filter(f=>window==='Fight'||f.members.some(hasNecronRangedWeapon));
  add('methodical-'+window.toLowerCase(),'Methodical Murder · 1CP',window,own,(window==='Shooting'?'Your Shooting phase. ':'Either Fight phase. ')+'Choose a unit that has not been selected to shoot or fight this phase. Its weapons gain Sustained Hits 1 until the phase ends.',attacking.map(f=>f.id));
  add('image-'+window.toLowerCase(),'Image of Death · 1CP',window,window==='Shooting'?'opponent':'either','Immediately after an enemy chooses its targets, select a targeted Destroyer Cult unit. Subtract 1 from Hit rolls against that unit for the rest of the phase.',destroyers.map(f=>f.id));
  if(destroyers.length)add('mortis-'+window.toLowerCase(),'Mortis Protocols · 1CP',window,own,'Immediately after your first enemy-unit kill by a Destroyer Cult unit this turn, activate Reanimation Protocols for one eligible non-Monster, non-Vehicle Necron unit within 9″ of the destroying unit. '+necronReanimationModifiers(army,formations,nonHeavy.map(f=>f.id),'normal'),nonHeavy.map(f=>f.id));
 }
 for(const window of ['Shooting','Charge'] as const){
  const remaining=window==='Charge'?' If used in your Shooting phase, the same unit may still charge after Advancing. It costs no further CP and you cannot use the Stratagem on a second unit this turn.':' It can be used now for the later charge even if this unit has no ranged weapon.';
  add('driven-'+window.toLowerCase(),'Driven to Butchery · 1CP',window,'own','Choose one Destroyer Cult unit. Until the end of your turn it can shoot and declare a charge after Advancing. Once per turn.'+remaining,destroyers.map(f=>f.id));
 }
 add('spreading','Spreading Madness · 1CP','Charge','own','Choose an eligible unit before it declares a charge. For the rest of the phase, add 2 to its Charge roll if at least one charge target is already within Engagement Range of another friendly unit.',formations.length>1||formations.some(f=>f.members.filter(m=>necronKeywords.CHARACTER.has(m.unit)).length>1)?chargeTargets:[]);
 add('unnatural','Unnatural Aggression · 2CP','Charge','opponent','At the end of the enemy Charge phase, choose an unengaged non-Monster, non-Vehicle Necron unit within 6″ of an enemy it could charge in your Charge phase. Declare and resolve a charge only against one or more eligible enemies within 6″. If the unit completes the Charge move, every model gains Fights First until the end of this turn.',chargeTargets,'end');
 add('reactive-charge-fight','Fight after Unnatural Aggression','Fight','opponent','Only if this formation completed its Unnatural Aggression Charge move this turn, each model has Fights First until turn end. In the Fight step the active player makes the first selection. A failed charge gives no benefit.',chargeTargets,'during');
 return result;
}
