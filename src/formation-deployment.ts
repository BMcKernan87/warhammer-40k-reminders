import {chapterSplitPlans} from './space-marine-chapters-splits';
import {chapterReserveCosts} from './chapter-reserve-passengers';
import {isSpaceMarineFaction} from './space-marines-factions';
import {spaceMarineMandatoryReservePoints} from './space-marines-muster';
import {spaceMarineCargoFormations,spaceMarineCarrierCapacity,spaceMarineDedicatedSatisfied,spaceMarineMinimumPodPassengerPoints} from './space-marines-transports';
import {additionalReserveCost,type ReserveTransport} from './transport-matching';
import {ghostArkPassengers} from './necron-retinues';
import {dedicatedReservePassengers} from './reserve-transport-occupants';
import {agentTransports} from './agent-transports';
import {agentSplitReserveCost} from './agent-reserve-passengers';
import {aircraftCoreReminders} from './aircraft-core';
import {necronSaveAllocation} from './necron-save-allocation';
import {rosterCost2026} from './datasheets-2026';
import {orkCargoGroups,orkMandatoryReservePoints,orkSplitCargo} from './ork-muster';
import {orkSplitReserveCost} from './ork-reserve-passengers';
import {tyrannocyteReserves} from './tyrannocyte-reserves';
import type {ArmySelection} from './catalog';
import type {ArmyFormation} from './core-stratagems-11th';
import {BATTLE_SIZES_2026} from './edition-2026';
import type {GeneratedReminder,ReminderWindow} from './generated-reminders';

export function formationDeploymentReminders(army:ArmySelection,formations:ArmyFormation[],keywords:(unit:string)=>readonly string[],conditionalReserveUnits:readonly string[]=[]):GeneratedReminder[]{
 const out:GeneratedReminder[]=[];
 const prefix=army.faction==='Necrons'?'11e-necron-':'11e-formation-';
 const source='https://wahapedia.ru/wh40k11ed/the-rules/core-rules/';
 function add(id:string,title:string,window:ReminderWindow,timing:GeneratedReminder['timing'],summary:string,units:string[]){
  if(units.length)out.push({id:prefix+id,title,window,timing,turn:window==='Movement'||window==='End of your turn'?'own':window==='Shooting'||window==='End of opponent turn'?'opponent':'either',summary,units,source,origin:'army'});
 }
 const reserveEligible=formations.filter(f=>!keywords(f.body.unit).includes('FORTIFICATION')).map(f=>f.id);
 const packs=army.faction==='Space Wolves'?chapterSplitPlans(army).filter(p=>p.valid):[];
 const packById=new Map(packs.map(p=>[p.rootId,p]));
 const deployedUnits=reserveEligible.flatMap(id=>packById.get(id)?.parts.map(p=>p.root.id)??[id]);
 const arrivals=[...new Set([...deployedUnits,...conditionalReserveUnits])];
 const reserveBeforeBattle=conditionalReserveUnits.length>0&&!!army.units['C’tan Shard of the Deceiver'];
 const reserveLimit=BATTLE_SIZES_2026[army.battleSize2026??'Strike Force'].points/2;
 const entries=rosterCost2026(army).entries;
 const prices=new Map(entries.map(e=>[e.id,e.points]));
 const cost=(f:ArmyFormation)=>f.members.reduce((n,s)=>n+(prices.get(s.id)??0),0);
 // Core 20.01/23.01: every actual Aircraft starts in Strategic Reserves and
 // consumes the starting allowance unless a specific faction rule exempts it.
 // In particular, Necron Doom Scythes count; Night Scythes no longer have Aircraft.
 const mandatoryAircraft=formations.filter(f=>keywords(f.body.unit).includes('AIRCRAFT'));
 if(army.faction==='Orks'&&mandatoryAircraft.length)out.push(...aircraftCoreReminders('11e-orks-',mandatoryAircraft.map(f=>f.id),army.detachments2026?.includes('Flyboyz')));
 const seeding=army.faction==='Tyranids'||army.faction==='Genestealer Cults'?tyrannocyteReserves(army,entries):undefined;
 const compulsory=isSpaceMarineFaction(army.faction)?spaceMarineMandatoryReservePoints(army,entries):army.faction==='Orks'?orkMandatoryReservePoints(army,entries):seeding?.compulsoryPoints??mandatoryAircraft.reduce((points,f)=>points+cost(f),0);
 const available=Math.max(0,reserveLimit-compulsory);
 const marine=isSpaceMarineFaction(army.faction);
 const roster=formations.flatMap(f=>f.members);
 const assigned=marine||['Adeptus Custodes','Grey Knights','Adeptus Mechanicus','Astra Militarum','Imperial Agents','Imperial Knights'].includes(army.faction);
 const agency=assigned?agentTransports(army):undefined;
 const native=dedicatedReservePassengers(army,formations,roster);
 const nativeCargo=native.occupants;
 if(agency)for(const id of agency.required)nativeCargo.set(id,agency.eligible.get(id)??[]);
 const dedicated=formations.filter(f=>!seeding?.podIds.has(f.id)&&(nativeCargo.has(f.id)||(army.faction==='Necrons'?f.body.unit==='Ghost Ark':army.faction==='Orks'?f.body.unit==='Trukk':marine&&spaceMarineCarrierCapacity[f.body.unit]?.dedicated)));
 const candidates=formations.filter(f=>!(marine&&f.body.unit==='Drop Pod')&&!seeding?.podIds.has(f.id)&&reserveEligible.includes(f.id)&&!mandatoryAircraft.includes(f));
 const startingReserves:string[]=[];
 const withheld:string[]=[];
 const kommandos=army.faction==='Orks'&&dedicated.length?orkSplitCargo(army,dedicated[0].body,roster):[];
 const splitPassengers=new Set(kommandos.map(g=>g.root.id));
 const ownCarriers=(dedicated.length>0||packs.length>0)&&formations.every(f=>!keywords(f.body.unit).includes('DEDICATED TRANSPORT')||dedicated.includes(f)||seeding?.podIds.has(f.id))
  &&formations.every(f=>f.members.every(m=>prices.get(m.id)!=null));
 function occupants(f:ArmyFormation):string[]{
  const known=nativeCargo.get(f.id);
  if(known)return known;
  if(army.faction==='Necrons')return ghostArkPassengers(army,roster).map(p=>p.id);
  if(army.faction==='Orks')return [...orkCargoGroups(army,f.body,roster).map(g=>g.root.id),...splitPassengers];
  return spaceMarineCargoFormations(army,f.body,roster).map(g=>g.root.id);
 }
 const transports:ReserveTransport[]=ownCarriers?dedicated.map(f=>({
  id:f.id,points:cost(f),compulsory:f.body.unit==='Drop Pod',passengers:new Set(occupants(f)),
 })):[];
 const reserveSplits=[...(agency?.reserveSplits??[]),...native.reserveSplits];
 const splitBodies=new Set(reserveSplits.map(s=>s.body));
 const passengers=new Map(formations.filter(f=>splitBodies.has(f.id)||transports.some(c=>c.passengers.has(f.id))).map(f=>[f.id,cost(f)]));
 // Split part prices are resolved jointly. The matcher only needs their IDs.
 for(const pack of packs)for(const part of pack.parts)passengers.set(part.root.id,0);
 const minimumPodPassengers=marine?spaceMarineMinimumPodPassengerPoints(army,undefined,entries):null;
 const affordablePods=minimumPodPassengers==null||compulsory+minimumPodPassengers<=reserveLimit;
 const uncertain:string[]=[],alliedSplitChoices:string[]=[];
 const packChoices:string[]=[];
 const minimumCargo=ownCarriers&&!packs.length&&!splitPassengers.size?additionalReserveCost(transports,passengers,''):null;
 function packReserveChoice(id:string,base:number){
  const budget=reserveLimit-compulsory-base;
  const result=chapterReserveCosts(packs,transports,prices,id,budget,(placement,left)=>{
   const extra=additionalReserveCost(transports,passengers,id,placement);
   return reserveSplits.length&&(extra===null||extra>left)
    ?agentSplitReserveCost(transports,passengers,prices,reserveSplits,id,left,placement):{extra,partial:null};
  });
  if(result.extra!==null&&result.extra<=budget)startingReserves.push(id);
  else if(result.partial!==null&&result.partial<=budget)packChoices.push(id);
  else if(result.extra!==null)withheld.push(id+' ('+(compulsory+base+result.extra)+' points)');
 }
 for(const f of candidates){
  if(!affordablePods)continue;
  if(packs.length&&ownCarriers){
   packReserveChoice(f.id,cost(f));
   for(const part of packById.get(f.id)?.parts??[])packReserveChoice(part.root.id,0);
   continue;
  }
  const seededCargo=seeding?seeding.additionalCargo(f.id):0;
  if(seededCargo==null)continue;
  const remaining=reserveLimit-compulsory-cost(f)-seededCargo;
  // A passenger already exceeding the allowance still explains why its dedicated vehicle
  // cannot be reserved. Other independently unaffordable choices stay off the sheet.
  if(cost(f)>available&&!(ownCarriers&&nativeCargo.size>0&&passengers.has(f.id)))continue;
  if(!ownCarriers){if(remaining>=0)startingReserves.push(f.id);continue;}
  const needsAssignment=passengers.has(f.id)||transports.some(c=>c.id===f.id);
  const ork=splitPassengers.size?orkSplitReserveCost(transports,passengers,splitPassengers,f.id):undefined;
  const ordinary=needsAssignment?additionalReserveCost(transports,passengers,f.id):minimumCargo;
  const budget=remaining;
  const agents=reserveSplits.length&&(ordinary==null||ordinary>budget)
   ?agentSplitReserveCost(transports,passengers,prices,reserveSplits,f.id,budget):undefined;
  const extra=ork?ork.extra:agents?agents.extra:ordinary;
  if(extra!=null&&extra<=budget)startingReserves.push(f.id);
  else if(ork?.partial)uncertain.push(f.id);
  else if(agents?.partial!=null&&agents.partial<=budget)alliedSplitChoices.push(f.id);
  else if(extra!=null)withheld.push(f.id+' ('+(compulsory+cost(f)+extra+seededCargo)+' points)');

 }
 let seedingAllowance='';
 if(seeding?.podIds.size){
  const pods=[...seeding.podIds].join(', ');
  seedingAllowance=' Aerial Seeding requires '+pods+' to start in Strategic Reserves. The pods and their actual embarked passengers are exempt from unit-count limits. Count all their points once, including any Aircraft aboard.';
  seedingAllowance+=seeding.minimumCargo==null?' No eligible passenger formation can fill the pods.':
   ' The minimum starting reserve cost with occupied pods is '+(compulsory+seeding.minimumCargo)+' points. Count your actual cargo before adding other reserves.';
 }
 const aircraftAllowance=compulsory&&!seeding?.podIds.size?(isSpaceMarineFaction(army.faction)?' Compulsory Aircraft and Drop Pods themselves cost '+compulsory+' points; '+available+' points remain for their passengers and other reserves.':' After compulsory Aircraft, '+available+' points remain.'):'';
 const canSplit=packs.length>0||!!splitBodies.size||army.faction==='Orks'&&formations.some(f=>f.body.unit==='Kommandos');
 const splitReserves=canSplit?' A declared split creates separate units. Count the original roster cost once when all its parts start in reserves. The current sources do not specify how to allocate that cost when only one part starts in reserves, so no exact partial-unit reserve cost is displayed.':'';
 const podAllowance=minimumPodPassengers?' At least '+minimumPodPassengers+' points of passengers must begin aboard Drop Pods while the other Dedicated Transports are occupied, making the minimum starting reserve cost '+(compulsory+minimumPodPassengers)+' points. Declare the actual passengers before deployment and count their full costs.':'';
 const cargoNote=withheld.length?' With every Dedicated Transport occupied, these choices exceed the starting allowance: '+withheld.join(', ')+'.':'';
 const conditionalCargo=uncertain.length?' These Trukks exceed the allowance with fully priced cargo, but may fit with one Kommando part aboard: '+uncertain.join(', ')+'. The points for that part need a ruling.':'';
 const alliedNote=alliedSplitChoices.length?' These vehicles exceed the allowance with fully priced cargo. They may fit with one part of a Sisters squad aboard or, for a native split, only one part of a legally split unit aboard. Confirm the cost of that part, including its attached models, before reserving '+alliedSplitChoices.join(', ')+'.':'';
 const packNote=packChoices.length?' These choices depend on the unresolved points of an individual split part: '+packChoices.join(', ')+'. Include the full price of every attached unit assigned to the reserved part.':'';
 const packLegend=packs.some(p=>startingReserves.includes(p.rootId))?' A listed pack without a group number includes both of its declared groups.':'';
 const missingCargo=packs.length&&dedicated.length&&!startingReserves.length&&!packChoices.length&&(!spaceMarineDedicatedSatisfied(army,roster)||agency?.dedicatedSatisfied===false)
  ?' The roster cannot fill every Dedicated Transport with a distinct eligible passenger group.':'';
 const declaration='Declare whole formations in Strategic Reserves before deployment. The starting allowance is '+reserveLimit+' points, including units embarked in reserved transports. This cap ends when the battle starts.'+aircraftAllowance+podAllowance+seedingAllowance+splitReserves+packLegend+cargoNote+conditionalCargo+alliedNote+packNote+missingCargo;
 if(startingReserves.length)add('reserve-declaration','Declare Strategic Reserves','Pre-battle','start',declaration+(ownCarriers?' Each listed formation fits individually. Count the combined cost of your final declarations.':''),startingReserves);
 else if(packs.length||dedicated.length||mandatoryAircraft.length||seeding?.podIds.size)out.push({id:prefix+'reserve-declaration',title:'Declare Strategic Reserves',window:'Pre-battle',timing:'start',turn:'either',summary:declaration+(uncertain.length||alliedSplitChoices.length||packChoices.length?' No fully priced choice fits with all compulsory passengers aboard.':' No additional formation can be declared within that allowance with all compulsory passengers aboard.'),units:[],source,origin:'army'});
 add('reserve-arrival','Strategic Reserves · ingress','Movement','during',
  'In your Move Units step, select a unit in Strategic Reserves to arrive, normally from round two. Set it up wholly within 6″ of a battlefield edge and more than 8″ horizontally from enemies. Until round three, stay outside the enemy deployment zone. Apply any specific alternative placement or first-turn ability. An arriving unit normally cannot move again until the Charge phase. Embarked units arrive aboard their transport.'+(conditionalReserveUnits.length?' Each listed Starstele can return separately if a specific rule placed it in reserves after deployment.':''),arrivals);
 add('reserve-deadline','Strategic Reserves · round three deadline','End of battle round','end',
  'At the end of battle round three, destroy reserves that have never made an ingress move. Exempt repositioned units and passengers aboard a transport that made ingress.'+(reserveBeforeBattle?' A Starstele placed in reserves before battle by Grand Illusion must meet this deadline.':''),reserveBeforeBattle?arrivals:deployedUnits);
 for(const window of ['End of your turn','End of opponent turn'] as const){
  add('final-reserves-'+window,'Strategic Reserves · final turn',window,'end',
   'Only if this is the final player turn of the battle, destroy any units still in Strategic Reserves. Their destruction does not trigger rules for destroyed units.',arrivals);
 }
 const attached=formations.filter(f=>f.members.some(m=>m.attachedTo===f.id)).map(f=>f.id);
 const attackPhases=['Movement','Shooting','Fight'] as const;
 const coreDefence='https://assets.warhammer-community.com/eng_01-06_warhammer40k_new40k_core_rules-was6fbu1ix-hfewhmxyiy.pdf#page=66';
 const allocationSource='https://assets.warhammer-community.com/eng_01-06_warhammer40k_new40k_core_rules-was6fbu1ix-hfewhmxyiy.pdf#page=19';
 function defence(id:string,title:string,phase:typeof attackPhases[number],summary:string,units:string[],evidence=coreDefence){
  if(units.length)out.push({id:prefix+id+'-'+phase,title,window:phase,timing:'during',turn:'either',summary,units,source:evidence,origin:'army'});
 }
 for(const phase of attackPhases){
  const condition=phase==='Fight'?'':'When an attack is permitted in this phase, including reaction fire, apply the usual targeting and allocation rules. ';
  defence('attached-defence','Attacks against attached units',phase,condition+'Use the highest Toughness among surviving Bodyguard models, including joined retinues. Once none remain, use the highest Toughness of the remaining Leader and Support models. The unit has the keywords of its surviving component units. Each model keeps its own keywords. A unit-destroyed trigger requires the death of the last model that started in the formation.',attached);
  defence('attached-abilities','Attached abilities after casualties',phase,
   'If an attack kills the last source of a formation-wide ability, finish that attacker’s attacks with the ability. Surviving Leaders and Supports keep their own leading abilities after losing their Bodyguard if they started attached. Bearer-only benefits stay on that model. A revived source confers its ability again.',attached);
 }
 if(army.faction==='Necrons')for(const formation of formations){
  const summary=necronSaveAllocation(formation);
  if(summary)for(const phase of attackPhases)defence('save-allocation-'+formation.id,formation.id+' · Save allocation',phase,summary,[formation.id],allocationSource);
 }

 return out;
}
