import type {ArmySelection} from './catalog';
import {DATASHEETS_2026,rosterCost2026} from './datasheets-2026';
import {BATTLE_SIZES_2026} from './edition-2026';
import {chapterSplitPlans} from './space-marine-chapters-splits';
import {chapterReserveCosts} from './chapter-reserve-passengers';
import type {RosterInstance} from './roster-instances';
import {agentTransports} from './agent-transports';
import {assignedAgentHost} from './assigned-agent-data';
import {agentSplitReserveCost} from './agent-reserve-passengers';
import {dedicatedReservePassengers} from './reserve-transport-occupants';
import {ghostArkPassengers} from './necron-retinues';
import {spaceMarineCargoFormations,spaceMarineCarrierCapacity} from './space-marines-transports';
import {isSpaceMarineFaction} from './space-marines-factions';
import {orkCargoGroups,orkSplitCargo} from './ork-muster';
import {tyranidCargoFormations} from './tyranid-transports';
import {gscTransportOptions} from './gsc-army-transports';
import {additionalReserveCost,canFillTransports} from './transport-matching';

export const redeploymentCondition='Choose only units already on the battlefield. An embarked unit cannot redeploy independently of its transport. Keep attached units together. If a unit was split, each part on the battlefield is a separate choice.';

/** Core 03.02.03 and 23.01. During deployment the player can choose cargo.
 * A formation is unavailable only when every legal assignment embarks it. */
export function redeploymentCandidates(army:ArmySelection,roster:readonly RosterInstance[]){
 const sheets=DATASHEETS_2026.filter(s=>s.faction===army.faction);
 const aircraft=new Set(sheets.filter(s=>s.keywords?.includes('AIRCRAFT')).map(s=>s.unit));
 const compulsory=(s:RosterInstance)=>aircraft.has(s.unit)||s.unit==='Drop Pod'||s.unit==='Tyrannocyte';
 const dedicated=new Set(sheets.filter(s=>s.keywords?.includes('DEDICATED TRANSPORT')).map(s=>s.unit));
 const agents=assignedAgentHost(army.faction)||army.faction==='Imperial Agents'?agentTransports({...army,instances:[...roster]}):undefined;
 const carriers=roster.filter(s=>dedicated.has(s.unit)||s.unit==='Tyrannocyte'||agents?.required.includes(s.id));
 if(!carriers.length)return (s:RosterInstance)=>!compulsory(s);
 const formations=roster.filter(s=>!s.attachedTo&&!s.retinueTo).map(body=>({
  id:body.id,body,members:[body,...roster.filter(s=>s.attachedTo===body.id||s.retinueTo===body.id)],
 }));
 const {occupants,reserveSplits}=dedicatedReservePassengers(army,formations,[...roster]);
 if(agents){
  for(const id of agents.required)occupants.set(id,agents.eligible.get(id)??[]);
  reserveSplits.push(...agents.reserveSplits);
 }
 const pods=carriers.filter(s=>s.unit==='Tyrannocyte');
 if(pods.length){
  // Pods can carry one another, but the last one must carry a different unit.
  const choices=army.faction==='Tyranids'?tyranidCargoFormations(army,pods[0],roster).map(g=>g.root.id):
   gscTransportOptions(army,[...roster]).find(o=>o.transport.id===pods[0].id)?.passengers??[];
  const podIds=new Set(pods.map(s=>s.id));
  for(const id of podIds)occupants.delete(id);
  occupants.set(pods[0].id,choices.filter(id=>!podIds.has(id)));
 }
 for(const carrier of carriers){
  if(isSpaceMarineFaction(army.faction)&&spaceMarineCarrierCapacity[carrier.unit]?.dedicated){
   occupants.set(carrier.id,spaceMarineCargoFormations(army,carrier,roster).map(g=>g.root.id));
  }else if(army.faction==='Necrons'&&carrier.unit==='Ghost Ark'){
   occupants.set(carrier.id,ghostArkPassengers(army,roster).map(s=>s.id));
  }else if(army.faction==='Orks'&&carrier.unit==='Trukk'){
   occupants.set(carrier.id,orkCargoGroups(army,carrier,roster).map(g=>g.root.id));
   for(const g of orkSplitCargo(army,carrier,roster)){
    reserveSplits.push({body:g.root.id,anchor:carrier.id,aboard:[],other:[]});
    for(const other of carriers.filter(c=>c.unit==='Trukk'&&c.id!==carrier.id)){
     reserveSplits.push({body:g.root.id,anchor:carrier.id,companion:other.id,aboard:[],other:[]});
    }
   }
  }
 }
 const mandatory=new Set(roster.filter(compulsory).map(s=>s.id));
 const reservedTransport=carriers.some(s=>mandatory.has(s.id));
 const prices=new Map(reservedTransport?rosterCost2026(army).entries.map(e=>[e.id,e.points]):[]);
 const budget=BATTLE_SIZES_2026[army.battleSize2026??'Strike Force'].points/2-
  [...mandatory].reduce((sum,id)=>sum+(prices.get(id)??0),0);
 const packs=reservedTransport&&army.faction==='Space Wolves'?chapterSplitPlans(army,roster).filter(p=>p.valid):[];
 const seats=[...occupants].map(([id,choices])=>({id,passengers:new Set(choices),points:prices.get(id)??0,compulsory:mandatory.has(id)}));
 const allIds=new Set([...occupants.values()].flat().concat(reserveSplits.map(o=>o.body)));
 // A compulsory Aircraft aboard a pod has already been charged. Declared pack
 // parts are priced jointly below, including the cost of attached characters.
 const formationCosts=new Map(formations.map(f=>[f.id,f.members.reduce((sum,s)=>sum+(mandatory.has(s.id)?0:prices.get(s.id)??0),0)]));
 function canFill(excluded?:string,occupied?:string){
  const available=[...allIds].filter(id=>id!==excluded),vehicles=seats.filter(c=>c.id!==occupied);
  if(!reservedTransport&&canFillTransports(vehicles,available,(c,id)=>c.passengers.has(id)))return true;
  const splits=reserveSplits.filter(s=>s.body!==excluded&&(!occupied||(s.anchor!==occupied&&s.companion!==occupied)));
  if(!reservedTransport&&!splits.length)return false;
  const passengers=new Map(available.map(id=>[id,formationCosts.get(id)??0]));
  function assign(placement?:ReadonlyMap<string,boolean>,remaining=budget){
   const extra=additionalReserveCost(vehicles,passengers,'',placement);
   if(splits.length&&(extra===null||extra>remaining))return agentSplitReserveCost(vehicles,passengers,prices,splits,'',remaining,placement);
   return {extra,partial:null};
  }
  const result=packs.length?chapterReserveCosts(packs,vehicles,prices,'',budget,assign):assign();
  // For a single split part only the attached characters have a published
  // price. A known lower bound can rule it out, but cannot promise a price.
  return (result.extra!==null&&result.extra<=budget)||(result.partial!==null&&result.partial<=budget);
 }
 const required=new Set<string>();
 if(canFill())for(const id of allIds){
  if(canFill(id))continue;
  const halfCanDeploy=reserveSplits.some(s=>s.body===id&&!s.companion&&canFill(id,s.anchor));
  if(!halfCanDeploy)required.add(id);
 }
 return (s:RosterInstance)=>!compulsory(s)&&!required.has(s.id);
}

export function redeployableRoots(army:ArmySelection,roster:readonly RosterInstance[],formations:readonly (RosterInstance|{root:RosterInstance}|{body:RosterInstance})[]){
 const onTable=redeploymentCandidates(army,roster);
 return formations.map(f=>'root' in f?f.root:'body' in f?f.body:f).filter(onTable);
}
export function redeploymentText(rule:string,roots:readonly RosterInstance[]){
 return rule+' '+redeploymentCondition+' Eligible formations: '+roots.map(s=>s.id).join('; ')+'.';
}
