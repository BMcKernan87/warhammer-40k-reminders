import {chapterSplitPlans} from './space-marine-chapters-splits';
import {isSpaceMarineFaction} from './space-marines-factions';
import {spaceMarineMandatoryReservePoints} from './space-marines-muster';
import {spaceMarineCargoFormations,spaceMarineCarrierCapacity,spaceMarineMinimumPodPassengerPoints} from './space-marines-transports';
import {additionalReserveCost,type ReserveTransport} from './transport-matching';
import {ghostArkPassengers} from './necron-retinues';
import {SISTERS_RHINO,eligibleCustodesPassengers} from './custodes-transports';
import {greyKnightsCarrierCapacity,greyKnightsCargoFormations} from './grey-knights-transports';
import {mechanicusCarrierCapacity,mechanicusCargoFormations} from './mechanicus-transports';
import {agentTransports} from './agent-transports';
import {agentSplitReserveCost} from './agent-reserve-passengers';
import {aircraftCoreReminders} from './aircraft-core';
import {necronSaveAllocation} from './necron-save-allocation';
import {rosterCost2026} from './datasheets-2026';
import {orkCargoGroups,orkMandatoryReservePoints,orkSplitCargo} from './ork-muster';
import {orkSplitReserveCost} from './ork-reserve-passengers';
import {tyranidReserveAccounting} from './tyranid-muster';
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
 const arrivals=[...new Set([...reserveEligible,...conditionalReserveUnits])];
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
 const tyranidReserves=army.faction==='Tyranids'?tyranidReserveAccounting(army):undefined;
 const compulsory=isSpaceMarineFaction(army.faction)?spaceMarineMandatoryReservePoints(army,entries):army.faction==='Orks'?orkMandatoryReservePoints(army,entries):tyranidReserves?.minimumAircraftPoints??mandatoryAircraft.reduce((points,f)=>points+cost(f),0);
 const available=Math.max(0,reserveLimit-compulsory);
 const marine=isSpaceMarineFaction(army.faction);
 const split=marine&&chapterSplitPlans(army).some(p=>p.valid);
 const roster=formations.flatMap(f=>f.members);
 const imperium=army.faction==='Grey Knights'||army.faction==='Adeptus Custodes'||army.faction==='Adeptus Mechanicus'||army.faction==='Imperial Agents';
 const agency=imperium?agentTransports(army):undefined;
 const imperialCargo=new Map<string,string[]>();
 for(const f of imperium?formations:[]){
  const unit=f.body.unit;
  if(army.faction==='Adeptus Custodes'&&unit===SISTERS_RHINO)
   imperialCargo.set(f.id,eligibleCustodesPassengers(army,f.body,roster).map(s=>s.id));
  else if(army.faction==='Grey Knights'&&greyKnightsCarrierCapacity[unit]?.dedicated)
   imperialCargo.set(f.id,greyKnightsCargoFormations(army,f.body,roster).map(g=>g.root.id));
  else if(army.faction==='Adeptus Mechanicus'&&mechanicusCarrierCapacity[unit]?.dedicated)
   imperialCargo.set(f.id,mechanicusCargoFormations(army,f.body,roster).map(g=>g.root.id));
  else if(agency?.required.includes(f.id))imperialCargo.set(f.id,agency.eligible.get(f.id)??[]);
 }
 const dedicated=formations.filter(f=>imperialCargo.has(f.id)||(army.faction==='Necrons'?f.body.unit==='Ghost Ark':army.faction==='Orks'?f.body.unit==='Trukk':marine&&spaceMarineCarrierCapacity[f.body.unit]?.dedicated));
 const candidates=formations.filter(f=>!(marine&&f.body.unit==='Drop Pod')&&!(army.faction==='Tyranids'&&f.body.unit==='Tyrannocyte')&&reserveEligible.includes(f.id)&&!mandatoryAircraft.includes(f));
 const startingReserves:string[]=[];
 const withheld:string[]=[];
 const kommandos=army.faction==='Orks'&&dedicated.length?orkSplitCargo(army,dedicated[0].body,roster):[];
 const splitPassengers=new Set(kommandos.map(g=>g.root.id));
 const ownCarriers=dedicated.length>0&&!split&&formations.every(f=>!keywords(f.body.unit).includes('DEDICATED TRANSPORT')||dedicated.includes(f))
  &&formations.every(f=>f.members.every(m=>prices.get(m.id)!=null));
 function occupants(f:ArmyFormation):string[]{
  const imperial=imperialCargo.get(f.id);
  if(imperial)return imperial;
  if(army.faction==='Necrons')return ghostArkPassengers(army,roster).map(p=>p.id);
  if(army.faction==='Orks')return [...orkCargoGroups(army,f.body,roster).map(g=>g.root.id),...splitPassengers];
  return spaceMarineCargoFormations(army,f.body,roster).map(g=>g.root.id);
 }
 const transports:ReserveTransport[]=ownCarriers?dedicated.map(f=>({
  id:f.id,points:cost(f),compulsory:f.body.unit==='Drop Pod',passengers:new Set(occupants(f)),
 })):[];
 const sisters=new Set(agency?.reserveSplits.map(s=>s.body));
 const passengers=new Map(formations.filter(f=>sisters.has(f.id)||transports.some(c=>c.passengers.has(f.id))).map(f=>[f.id,cost(f)]));
 const minimumPodPassengers=marine?spaceMarineMinimumPodPassengerPoints(army,undefined,entries):null;
 const affordablePods=minimumPodPassengers==null||compulsory+minimumPodPassengers<=reserveLimit;
 const uncertain:string[]=[],alliedSplitChoices:string[]=[];
 const minimumCargo=ownCarriers&&!splitPassengers.size?additionalReserveCost(transports,passengers,''):null;
 for(const f of candidates){
  if(!affordablePods)continue;
  // An oversize Imperial passenger still explains why its dedicated vehicle
  // cannot be reserved. Other independently unaffordable choices stay off the sheet.
  if(cost(f)>available&&!(ownCarriers&&imperium&&passengers.has(f.id)))continue;
  if(!ownCarriers){startingReserves.push(f.id);continue;}
  const needsAssignment=passengers.has(f.id)||transports.some(c=>c.id===f.id);
  const ork=splitPassengers.size?orkSplitReserveCost(transports,passengers,splitPassengers,f.id):undefined;
  const ordinary=needsAssignment?additionalReserveCost(transports,passengers,f.id):minimumCargo;
  const budget=reserveLimit-compulsory-cost(f);
  const agents=agency?.reserveSplits.length&&(ordinary==null||ordinary>budget)
   ?agentSplitReserveCost(transports,passengers,prices,agency.reserveSplits,f.id,budget):undefined;
  const extra=ork?ork.extra:agents?agents.extra:ordinary;
  if(extra!=null&&extra<=budget)startingReserves.push(f.id);
  else if(ork?.partial)uncertain.push(f.id);
  else if(agents?.partial!=null&&agents.partial<=budget)alliedSplitChoices.push(f.id);
  else if(extra!=null)withheld.push(f.id+' ('+(compulsory+cost(f)+extra)+' points)');

 }
 const seedingAllowance=army.faction==='Tyranids'&&formations.some(f=>f.body.unit==='Tyrannocyte')?' Tyrannocytes must start in Reserves; they and their actual embarked passengers are exempt from this starting allowance.':'';
 const aircraftAllowance=tyranidReserves?.possibleExemption?' If you start '+tyranidReserves.exemptible.join(', ')+' embarked in separate Tyrannocytes, '+tyranidReserves.possibleExemption+' Aircraft points are exempt and '+available+' points remain in the allowance. Otherwise count those Aircraft normally.':compulsory?isSpaceMarineFaction(army.faction)?' Compulsory Aircraft and Drop Pods themselves cost '+compulsory+' points; '+available+' points remain for their passengers and other reserves.':' After compulsory Aircraft, '+available+' points remain.':'';
 const canSplit=split||!!sisters.size||army.faction==='Orks'&&formations.some(f=>f.body.unit==='Kommandos');
 const splitReserves=canSplit?' A declared split creates separate units. Count the original roster cost once when all its parts start in reserves. The current sources do not specify how to allocate that cost when only one part starts in reserves, so no exact partial-unit reserve cost is displayed.':'';
 const podAllowance=minimumPodPassengers?' At least '+minimumPodPassengers+' points of passengers must begin aboard Drop Pods while the other Dedicated Transports are occupied, making the minimum starting reserve cost '+(compulsory+minimumPodPassengers)+' points. Declare the actual passengers before deployment and count their full costs.':'';
 const cargoNote=withheld.length?' With every Dedicated Transport occupied, these choices exceed the starting allowance: '+withheld.join(', ')+'.':'';
 const conditionalCargo=uncertain.length?' These Trukks exceed the allowance with fully priced cargo, but may fit with one Kommando part aboard: '+uncertain.join(', ')+'. The points for that part need a ruling.':'';
 const alliedNote=alliedSplitChoices.length?' These vehicles exceed the allowance with fully priced cargo. They may fit with one part of a Sisters squad aboard. Confirm the cost of that part, including its attached models, before reserving '+alliedSplitChoices.join(', ')+'.':'';
 const declaration='Declare whole formations in Strategic Reserves before deployment. The starting allowance is '+reserveLimit+' points, including units embarked in reserved transports. This cap ends when the battle starts.'+aircraftAllowance+podAllowance+seedingAllowance+splitReserves+cargoNote+conditionalCargo+alliedNote;
 if(startingReserves.length)add('reserve-declaration','Declare Strategic Reserves','Pre-battle','start',declaration+(ownCarriers?' Each listed formation fits individually. Count the combined cost of your final declarations.':''),startingReserves);
 else if(dedicated.length||mandatoryAircraft.length)out.push({id:prefix+'reserve-declaration',title:'Declare Strategic Reserves',window:'Pre-battle',timing:'start',turn:'either',summary:declaration+(uncertain.length||alliedSplitChoices.length?' No fully priced choice fits with all compulsory passengers aboard.':' No additional formation can be declared within that allowance with all compulsory passengers aboard.'),units:[],source,origin:'army'});
 add('reserve-arrival','Strategic Reserves · ingress','Movement','during',
  'In your Move Units step, select a unit in Strategic Reserves to arrive, normally from round two. Set it up wholly within 6″ of a battlefield edge and more than 8″ horizontally from enemies. Until round three, stay outside the enemy deployment zone. Apply any specific alternative placement or first-turn ability. An arriving unit normally cannot move again until the Charge phase. Embarked units arrive aboard their transport.'+(conditionalReserveUnits.length?' Each listed Starstele can return separately if a specific rule placed it in reserves after deployment.':''),arrivals);
 add('reserve-deadline','Strategic Reserves · round three deadline','End of battle round','end',
  'At the end of battle round three, destroy reserves that have never made an ingress move. Exempt repositioned units and passengers aboard a transport that made ingress.'+(reserveBeforeBattle?' A Starstele placed in reserves before battle by Grand Illusion must meet this deadline.':''),reserveBeforeBattle?arrivals:reserveEligible);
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
