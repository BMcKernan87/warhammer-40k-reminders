import {canDeclareCharge} from './core-stratagems-11th';
import type {ArmySelection} from './catalog';
import {necronBattleFormations,necronReanimationModifiers} from './necron-battle-units';
import {resolvedWarlord} from './necron-muster-legality';
import {expandRoster, type RosterInstance} from './roster-instances';
import type {GeneratedReminder,ReminderWindow} from './generated-reminders';
import {hasNecronRangedWeapon,necronKeywords as k} from './necron-wargear';

// Current 11e faction reference, including the published FAQ/errata.
export const COURT_HYPERCRYPT_SOURCE='https://wahapedia.ru/wh40k11ed/factions/necrons/';
export const COURT_BEARERS=['Chronomancer','Geomancer','Plasmancer','Psychomancer','Technomancer'] as const;
export const HYPERCRYPT_BEARERS=[...COURT_BEARERS,'Overlord','Overlord with translocation shroud','Royal Warden','Skorpekh Lord','Lokhust Lord','Hexmark Destroyer','Catacomb Command Barge'] as const;
const canoptek=k.CANOPTEK;
export function canoptekHypercryptReminders(army:ArmySelection,roster:readonly RosterInstance[]):GeneratedReminder[]{
 if(army.faction!=='Necrons')return [];
 const observed=roster;
 roster=roster.filter(s=>(s.models??1)>0);
 if(!roster.length)return [];
 const result:GeneratedReminder[]=[];
 const selected=army.detachments2026??[];
 const upgrade=(s:RosterInstance)=>army.upgrades2026?.[s.id]??army.upgrades2026?.[s.unit];
 const formations=necronBattleFormations(army,roster);
 const originalRoster=expandRoster(army),originalFormations=necronBattleFormations(army);
 const sameMember=(start:RosterInstance,current:RosterInstance)=>start.id===current.id&&start.unit===current.unit&&start.attachedTo===current.attachedTo&&start.retinueTo===current.retinueTo;
 const unchangedOriginal=originalRoster.filter(start=>{const seen=observed.filter(s=>s.id===start.id);return !seen.length||seen.length===1&&sameMember(start,seen[0]);});
 const root=(s:RosterInstance)=>formations.find(f=>f.members.some(m=>m.id===s.id));
 const attached=(s:RosterInstance)=>!!root(s)?.leading.some(m=>m.id===s.id);
 const matching=(predicate:(unit:string)=>boolean)=>formations.filter(f=>f.members.some(s=>predicate(s.unit))).map(f=>f.id);
 const cryptekModels=roster.filter(s=>k.CRYPTEK.has(s.unit)).map(s=>s.id);
 const crypteks=matching(u=>k.CRYPTEK.has(u)),constructs=matching(u=>canoptek.has(u));
 const courtUnits=[...new Set([...crypteks,...constructs])];
 const armedFormations=new Set(formations.filter(f=>f.members.some(hasNecronRangedWeapon)).map(f=>f.id));
 const armedCourtModels = formations.filter(f=>f.members.some(s=>(k.CRYPTEK.has(s.unit)||canoptek.has(s.unit))&&hasNecronRangedWeapon(s))).map(f=>f.id);
 const emit=(id:string,title:string,window:ReminderWindow,summary:string,timing:'start'|'during'|'end'='during',units?:string[],turn?:GeneratedReminder['turn'])=>result.push({id:'11e-necron-'+id,title,window,timing,summary,source:COURT_HYPERCRYPT_SOURCE,origin:'detachment',units,...(turn?{turn}:{})});
 const bearer=(s:RosterInstance,id:string,title:string,window:ReminderWindow,summary:string,timing:'start'|'during'|'end'='during',turn?:GeneratedReminder['turn'])=>emit(id+'-'+s.id,s.id+' · '+title,window,summary,timing,[...new Set([s.id,...(attached(s)?[root(s)!.id]:[])])],turn);
 if(selected.includes('Canoptek Court')){
  if(courtUnits.length){
   for(const phase of ['Command','Movement','Shooting','Charge','Fight'] as const)
    emit('court-matrix-'+phase,'Power Matrix · area control',phase,'Either turn, at phase start: your deployment zone always qualifies. No Man’s Land and the enemy deployment zone each qualify for this phase if they contain objectives and you control at least half of them.','start');
   for(const phase of ['Shooting','Fight'] as const){
    const attackers=phase==='Shooting'?courtUnits.filter(id=>armedFormations.has(id)):courtUnits;
    const beneficiaries=phase==='Shooting'?armedCourtModels:courtUnits;
    if(attackers.length)emit(phase==='Shooting'?'canoptek-power-matrix':'canoptek-power-matrix-fight','Canoptek Court · Power Matrix',phase,'Cryptek or Canoptek formations re-roll Hit rolls of 1; if the whole formation is inside the matrix, re-roll all Hit rolls. Applies to every model in the qualifying unit when making a Hit roll. Snap shooting forbids Hit re-rolls.','during',attackers);
    if(beneficiaries.length)emit('court-cynosure-'+phase,'Cynosure of Eradication · 2CP',phase,(phase==='Shooting'?'Your Shooting phase: ':'Either Fight phase: ')+'Choose a qualifying unit wholly inside the matrix. Only its Cryptek or Canoptek models gain Devastating Wounds for this phase.','start',beneficiaries);
    if(crypteks.length&&constructs.length)emit('court-curse-'+phase,'Curse of the Cryptek · 1CP',phase,(phase==='Shooting'?'Opponent’s Shooting phase: ':'Either Fight phase: ')+'After the attacker resolves attacks that destroyed a friendly Cryptek model, target that destroyed model and mark the attacker. Friendly Canoptek models gain +1 to Hit and Wound against it for the rest of the battle.','during',cryptekModels);
   }
  }
  // Spending CP marks the attacker for the whole battle. Its later effect is
  // distinct from the activation and no longer needs a living Cryptek source.
  if(unchangedOriginal.some(s=>k.CRYPTEK.has(s.unit)))for(const phase of ['Movement','Shooting','Fight'] as const){
   const recipients=formations.filter(f=>f.members.some(s=>canoptek.has(s.unit)&&(phase==='Fight'||hasNecronRangedWeapon(s)))).map(f=>f.id);
   if(recipients.length)emit('court-marked-attacker-'+phase,'Curse of the Cryptek · marked attacker',phase,
    'Only if Curse of the Cryptek was previously used after an enemy destroyed a Cryptek model: for the rest of the battle, only Canoptek models gain +1 to Hit and +1 to Wound when attacking that marked enemy. Attached non-Canoptek models do not gain this bonus. Losing the Cryptek does not end the mark or grant a new activation.'+(phase==='Fight'?'':' During permitted snap shooting, including Fire Overwatch, ignore the Hit modifier but retain the Wound modifier. This effect does not itself permit shooting.'),
    'during',recipients,'either');
  }
  if(crypteks.length)emit('court-solar','Solar Pulse · 1CP','Shooting','Start of your Shooting phase: target a surviving Cryptek model and choose an objective within 18″ of it. Necron ranged attacks against units in range of that objective gain Ignores Cover for the phase.','start',cryptekModels);
  if(constructs.length){
   emit('court-reactive','Reactive Subroutines · 1CP','Movement','Opponent’s turn: after an enemy finishes a Normal, Advance or Fall Back move within 8″, the Canoptek unit may make a Normal move up to 6″ if eligible to make a Normal move.','during',constructs);
   emit('court-shift','Countertemporal Shift · 1CP','Shooting','Opponent’s turn: after enemy target selection, protect the targeted Canoptek unit; only attackers within 18″ may select it for ranged attacks for the phase.','during',constructs);
   const modifiers=necronReanimationModifiers(army,formations,constructs,'normal');
   emit('court-facade','Suboptimal Facade · 1CP','Charge','Just after the opponent declares a charge, choose a targeted Canoptek unit wholly inside the matrix. Activate its Reanimation Protocols for D3 wounds. '+modifiers,'during',constructs,'opponent');
  }
  for(const s of roster.filter(s=>COURT_BEARERS.some(u=>u===s.unit))){
   switch(upgrade(s)){
    case 'Dimensional Sanctum':bearer(s,'court-sanctum','Dimensional Sanctum','Pre-battle','The bearer’s formation gains Infiltrators.','start');break;
    case 'Hyperphasic Fulcrum':if(attached(s))for(const phase of ['Movement','Shooting','Fight'] as const)if(phase==='Fight'||armedFormations.has(root(s)!.id))bearer(s,'court-fulcrum-'+phase,'Hyperphasic Fulcrum',phase,(phase==='Movement'?'When making permitted Movement-phase attacks, including Fire Overwatch: ':'')+'while leading a unit wholly inside the matrix, its models re-roll Wound rolls of 1.');break;
    case 'Autodivinator':for(const phase of ['Command','Movement','Shooting','Charge','Fight'] as const)bearer(s,'court-autodivinator-'+phase,'Autodivinator',phase,'Whenever the opponent gains CP from an ability (not an army rule or discarded mission card), roll a D6; on 2+ gain 1 CP, subject to the core CP limit.');break;
    case 'Metalodermal Tesla Weave':bearer(s,'court-weave','Metalodermal Tesla Weave','Charge','Once per phase when an enemy declares a charge targeting this formation, roll D6: 2–5 deals D3 mortal wounds; 6 deals 3.');break;
   }
  }
 }
 if(selected.includes('Hypercrypt Legion')){
  const infantry=matching(u=>k.INFANTRY.has(u)),vehicles=matching(u=>k.VEHICLE.has(u)),titanic=matching(u=>k.TITANIC.has(u)),nonmonsters=formations.filter(f=>!f.members.some(s=>k.MONSTER.has(s.unit))).map(f=>f.id),monolith=roster.some(s=>s.unit==='Monolith');
  const size=army.battleSize2026??'Strike Force';
  const limit=size==='Incursion'?1:2;
  const monoliths=roster.filter(s=>s.unit==='Monolith').map(s=>s.id);
  emit('hypercrypt-hyperphasing','Hypercrypt Legion · Hyperphasing','End of opponent turn','Remove up to '+limit+' unengaged Necron units from the battlefield into Strategic Reserves. Even with Deep Strike, a unit removed by Hyperphasing cannot arrive in the first battle round (FAQ).','end',formations.map(f=>f.id));
  for(const phase of ['Shooting','Fight'] as const){
   const enemy=phase==='Shooting'?'Opponent’s Shooting phase: ':'Either Fight phase: ';
   if(monolith&&infantry.length)emit('hypercrypt-recall-'+phase,'Hyperphasic Recall · 2CP',phase,enemy+'After enemy attacks destroy at least one model in a friendly Infantry unit, target that surviving unit and a friendly Monolith model. Remove the Infantry unit, then set it up wholly within 6″ of that Monolith, unengaged.','during',[...infantry,...monoliths]);
   if(vehicles.length)emit('hypercrypt-deflection-'+phase,'Quantum Deflection · 1CP',phase,enemy+'After enemy target selection, a targeted Vehicle unit gains a 4+ invulnerable save until phase end.','during',vehicles);
  }
  const warlord=resolvedWarlord(army);
  if(warlord&&roster.some(s=>sameMember(warlord,s)))emit('hypercrypt-crypts','Reanimation Crypts · 1CP','Command','Your Command phase: target your surviving Necron Warlord; activate Reanimation Protocols for each friendly Necron unit in Reserves, applying applicable modifiers and surviving Bodyguard requirements. '+necronReanimationModifiers(army,formations,formations.map(f=>f.id),'reserves'),'during',[warlord.id]);
  if(nonmonsters.length)emit('hypercrypt-precision','Cosmic Precision · 1CP','Movement','Your turn: a non-Monster unit arriving by an ingress move (including ordinary Strategic Reserves) may set up anywhere more than 6″ horizontally from enemy models. It cannot charge this turn. This stratagem does not require Deep Strike or prior Hyperphasing. Apply the large-model setup rule if the base cannot fit within the required distance of the edge. A non-Aircraft unit using that edge exception must touch an edge and cannot shoot ranged weapons or make a Normal, Advance, Fall Back or Charge move this turn.','during',nonmonsters,'own');
  const chargeCandidates=formations.filter(f=>canDeclareCharge(key=>f.members.some(m=>k[key]?.has(m.unit)))&&originalFormations.some(start=>
   start.originalBody.id===f.originalBody.id&&!start.members.some(m=>k.MONSTER.has(m.unit))&&f.members.every(m=>start.members.some(o=>sameMember(o,m)))
  )).map(f=>f.id);
  if(chargeCandidates.length)emit('hypercrypt-precision-charge','Cosmic Precision · charge restriction','Charge','If you selected one of these formations for Cosmic Precision in your Movement phase, that formation cannot declare a charge this turn, including when the chosen placement was more than 8″ away. Other formations keep their own charge eligibility.','during',chargeCandidates,'own');
  const gateRecipients=originalFormations.filter(f=>f.members.some(s=>k.INFANTRY.has(s.unit))).flatMap(start=>{
   const current=formations.find(f=>f.originalBody.id===start.originalBody.id&&f.members.every(s=>start.members.some(original=>sameMember(original,s))));
   return current?[current.id]:[];
  });
  if(unchangedOriginal.some(s=>s.unit==='Monolith')&&gateRecipients.length)emit('hypercrypt-corridor','Dimensional Corridor · 2CP','Charge','Your Charge phase: select only the original formation that used a Monolith’s Eternity Gate this turn, and only if that Monolith began the turn on the battlefield. That formation may charge this phase even if the Monolith was subsequently destroyed or the formation lost its Infantry keyword. This does not grant another ingress move; other charge restrictions still apply.','during',gateRecipients);
  if(titanic.length)emit('hypercrypt-damping','Entropic Damping · 1CP','Shooting','Opponent’s turn: after target selection, if a targeted Titanic model is within 18″ of the attacker, that attacking unit’s weapons gain Hazardous for this phase.','during',titanic);
  for(const s of roster.filter(s=>HYPERCRYPT_BEARERS.some(u=>u===s.unit))){
   switch(upgrade(s)){
    case 'Dimensional Overseer':bearer(s,'hypercrypt-overseer','Dimensional Overseer','End of opponent turn','While this bearer is on the battlefield or in Strategic Reserves, increase your Hyperphasing selection limit by one (to '+(limit+1)+').','end');break;
    case 'Arisen Tyrant':{
     const rerolls='Models in this bearer’s formation re-roll Hit rolls of 1. If this formation was set up on the battlefield this turn, they may re-roll any Hit roll instead.';
     if(armedFormations.has(root(s)?.id??s.id))bearer(s,'hypercrypt-tyrant-Shooting','Arisen Tyrant','Shooting',rerolls,'during','own');
     bearer(s,'hypercrypt-tyrant-Fight','Arisen Tyrant','Fight',rerolls,'during','either');
     if(s.unit==='Hexmark Destroyer')bearer(s,'hypercrypt-tyrant-return','Arisen Tyrant · Multi-threat Eliminator','Shooting','When this Hexmark makes permitted Multi-threat Eliminator return fire in the opponent’s Shooting phase, re-roll Hit rolls of 1. If this Hexmark arrived this turn, including by Rapid Ingress in the preceding enemy Movement phase, it may re-roll any Hit roll against that attacker instead. Fire Overwatch uses snap shooting and cannot re-roll hits.','during','opponent');
     break;
    }
    case 'Hyperspatial Transfer Node':bearer(s,'hypercrypt-node','Hyperspatial Transfer Node','Movement','When this formation Advances, add 6″ to Move for the phase instead of rolling.');break;
    case 'Osteoclave Fulcrum':
     // A lone Hexmark already receives all three native Deep Strike prompts.
     if(s.unit==='Hexmark Destroyer')break;
     bearer(s,'hypercrypt-osteoclave','Osteoclave Fulcrum','Pre-battle','All models in the bearer’s formation have Deep Strike. Declare the whole formation if selecting it for starting reserves.','start','either');
     bearer(s,'hypercrypt-osteoclave-ingress','Osteoclave Fulcrum · arrival','Movement','When this formation makes an ingress move, every model can use Deep Strike to set up anywhere more than 8″ horizontally from all enemies, including inside the enemy deployment zone. Normal round restrictions apply.','during','own');
     bearer(s,'hypercrypt-osteoclave-rapid','Osteoclave Fulcrum · Rapid Ingress','Movement','At the end of the opponent’s Movement phase in round two or later, if this formation uses Rapid Ingress it can set up using Deep Strike more than 8″ horizontally from every enemy unit, including inside the enemy deployment zone.','end','opponent');
     break;
   }
  }
 }
 return result;
}
