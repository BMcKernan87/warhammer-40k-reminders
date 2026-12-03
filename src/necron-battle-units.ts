import {canDeclareCharge,type ArmyFormation} from './core-stratagems-11th';
import {eligibleUpgrades2026,upgradeName2026} from './upgrades-2026';
import {hasNecronRangedWeapon,necronKeywords} from './necron-wargear';
import type {ArmySelection} from './catalog';
import {necronFormationRoots, type NecronFormation} from './necron-retinues';
import {expandRoster, type RosterInstance} from './roster-instances';

export const CONVERGENCE_OF_DOMINION='Convergence Of Dominion';

// App Necrons v1.2, Deployment:
// https://wahapedia.ru/wh40k11ed/factions/necrons/Convergence-Of-Dominion
// The 1–3 model purchase becomes separate one-model units after initial setup.
// This projection is only for the reminder sheet: never save it or use it to
// count purchases, calculate points, or declare the original deployment.
export function necronBattleRoster(army:ArmySelection,roster:readonly RosterInstance[]=expandRoster(army)):RosterInstance[]{
  if(army.faction!=='Necrons')return [...roster];
  const original=new Map(expandRoster(army).map(s=>[s.id,s]));
  return roster.flatMap(s=>{
    if(s.unit!==CONVERGENCE_OF_DOMINION)return [s];
    const models=s.models??1;
    if(!Number.isInteger(models)||models<1||models>3)return [s];
    const start=original.get(s.id);
    const startingModels=start?.unit===s.unit?(start.models??1):models;
    // Preserve the identity of an already individual purchase or projection.
    if(models===1&&startingModels===1)return [{...s,models:1}];
    // Ordinals identify the static sheet's models, not tracked casualties.
    return Array.from({length:models},(_,i)=>({...s,id:s.id+' · Starstele '+(i+1),models:1}));
  });
}

export function necronBattleFormations(army:ArmySelection,roster:readonly RosterInstance[]=expandRoster(army)):NecronFormation[]{
  // Synthetic Starstele IDs have their own one-model originalBody. Other
  // formations keep the existing validated attachment and retinue lifetimes.
  return necronFormationRoots(army,necronBattleRoster(army,roster));
}

export function canUseUnnaturalAggression(army:ArmySelection,formation:ArmyFormation):boolean{
 if(army.faction!=='Necrons'||!army.detachments2026?.includes('Cursed Legion'))return false;
 const has=(keyword:string)=>formation.members.some(m=>necronKeywords[keyword]?.has(m.unit));
 return !has('MONSTER')&&!has('VEHICLE')&&canDeclareCharge(has);
}

// Hand of the Dynasty can be paired with a two-point detachment. Nanosaturation
// gives the targeted Warriors or Immortals formation snap shots, including its attached models.
export function handRetaliation(army:ArmySelection,formation:ArmyFormation):boolean{
 return army.detachments2026?.includes('Hand of the Dynasty')===true&&formation.members.some(m=>m.unit==='Immortals'||m.unit==='Necron Warriors');
}

/** Vengeful Stars measures from a different unit's last model when it dies (Core 19.02, Appendix 05.04.06). */
export function vengefulStarsRecipients(army:ArmySelection,formations:readonly NecronFormation[],original=necronBattleFormations(army)):string[]{
 if(!army.detachments2026?.includes('Awakened Dynasty')||original.length<2)return [];
 return formations.filter(f=>f.members.some(m=>(m.models??1)>0&&necronKeywords.CHARACTER.has(m.unit))
  &&f.members.some(m=>(m.models??1)>0&&hasNecronRangedWeapon(m))
  &&original.some(start=>start.originalBody.id===f.originalBody.id&&start.members.every(m=>
    (!m.attachedTo||start.leading.some(l=>l.id===m.id))&&(!m.retinueTo||m.retinueTo===start.originalBody.id))
    &&f.members.every(m=>start.members.some(s=>s.id===m.id&&s.unit===m.unit&&s.attachedTo===m.attachedTo&&s.retinueTo===m.retinueTo)))).map(f=>f.id);
}

/** Amount and modifiers for one activation, using only the formations and equipment on this sheet. */
export function necronReanimationModifiers(army:ArmySelection,formations:readonly NecronFormation[],recipients:readonly string[],kind:'normal'|'orb'|'undying'|'syphon'|'reserves'):string{
 const targetIds=new Set(recipients);
 const targets=formations.filter(f=>targetIds.has(f.id));
 if(!targets.length)return '';
 const retained=targets.filter(f=>f.members.some(m=>m.unit==='Tomb Blades'&&(m.models??1)>0&&upgradeName2026(army,m)==='Recursive Reanimation'&&eligibleUpgrades2026(army,m.unit).some(u=>u.name==='Recursive Reanimation'))).map(f=>f.id);
 const members=formations.flatMap(f=>f.members).filter(m=>(m.models??1)>0);
 const beams=members.filter(m=>m.unit==='Canoptek Reanimator').map(m=>m.id);
 const projector='Atomiser beam and nanoscarab projector';
 const projectors=members.filter(m=>m.unit==='Canoptek Macrocytes'&&(m.wargear?.[projector]??0)>0).map(m=>{
  const assigned=m.modelLoadouts?.findIndex(row=>row.primary===projector)??-1;
  return m.id+(assigned>=0?' model '+(assigned+1):'');
 });
 const warriors=targets.filter(f=>f.originalBody.unit==='Necron Warriors'&&f.members.some(m=>
  (m.models??1)>0&&(m.id===f.originalBody.id||m.retinueTo===f.originalBody.id))).map(f=>f.id);
 const notes:string[]=[];
 if(kind==='undying'||kind==='syphon'){
  const qualifies=(f:NecronFormation)=>kind==='undying'
   ?f.leading.some(m=>(m.models??1)>0&&necronKeywords.CHARACTER.has(m.unit))
   :f.members.some(m=>(m.models??1)>0&&necronKeywords.CRYPTEK.has(m.unit));
  for(const extra of [true,false]){
   const group=targets.filter(f=>qualifies(f)===extra);
   if(!group.length)continue;
   const subject=group.map(f=>f.id).join(', ');
   notes.push(subject+(group.length===1?' heals ':' each heal ')+(extra?'D3+1':'D3')+' wounds'+(beams.length?' ('+(extra?'2D3+1':'2D3')+' in beam range)':'')+'.');
  }
 }
 if(kind==='reserves'){
  const subjectIds=new Set(targets.flatMap(f=>f.members.map(m=>m.id)));
  const selfBeams=beams.filter(id=>subjectIds.has(id));
  if(selfBeams.length)notes.push('A Reanimator in Reserves is in range of its own beam and heals 2D3 wounds ('+selfBeams.join(', ')+'). It cannot project the beam to another unit in Reserves.');
  if(projectors.length)notes.push('An equipped Macrocyte’s own formation in Reserves may use its surviving projector for 1 extra wound once per battle round ('+projectors.join(', ')+'). Other formations in Reserves are outside its range.');
 }else if(beams.length){
  const roll=kind==='orb'?'heal D6+D3 wounds':kind==='normal'?'heal 2D3 wounds':'include only one extra D3 in the amounts above';
  notes.push('If the target is within 3″ of a surviving '+beams.join(' or ')+', '+roll+' for this activation. Overlapping beams apply once.');
 }
 if(kind!=='reserves'&&projectors.length)notes.push('If the unit is within 3″ of a surviving projector bearer ('+projectors.join(', ')+'), that bearer may add 1 wound to this activation with its once-per-battle-round use.');
 if(retained.length)notes.push('Recursive Reanimation adds 1 to the roll for '+retained.join(', ')+', including this activation.');
 if(warriors.length)notes.push('Their Number is Legion lets '+warriors.join(', ')+' re-roll the dice that determine the wounds healed.');
 return notes.join(' ');
}
