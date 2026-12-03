import type {ArmySelection} from './catalog';
import type {ArmyFormation} from './core-stratagems-11th';
import type {RosterInstance} from './roster-instances';
import {astraTransportOptions} from './astra-transports';
import {aeldariCargoFormations,aeldariCarrierCapacity,aeldariSplitCargoFormations} from './aeldari-transports';
import {csmCargoFormations} from './csm-transports';
import {eligibleCustodesPassengers,SISTERS_RHINO} from './custodes-transports';
import {deathGuardCargoFormations} from './death-guard-transports';
import {drukhariCargoFormations,drukhariCarrierCapacity,drukhariSplitCargoFormations} from './drukhari-transports';
import {emperorsChildrenCargoFormations} from './emperors-children-transports';
import {gscTransportOptions} from './gsc-army-transports';
import {greyKnightsCargoFormations,greyKnightsCarrierCapacity} from './grey-knights-transports';
import {mechanicusCargoFormations,mechanicusCarrierCapacity} from './mechanicus-transports';
import {sororitasCargoFormations,sororitasCarrierCapacity,sororitasSplitCargoFormations} from './sororitas-transports';
import {tauCargoFormations,tauTransportCapacity} from './tau-transports';
import {thousandSonsCargoFormations} from './thousand-sons-transports';
import {worldEatersCargoFormations} from './world-eaters-muster';
import {votannCargoOption,votannSplitCargoFormations} from './votann-transports';
import type {AgentReserveSplit} from './agent-reserve-passengers';

type Cargo=(army:ArmySelection,carrier:RosterInstance,roster:readonly RosterInstance[])=>{root:RosterInstance}[];
const rhinos:Partial<Record<ArmySelection['faction'],Cargo>>={
 'Chaos Space Marines':csmCargoFormations,'Death Guard':deathGuardCargoFormations,
 'Emperor’s Children':emperorsChildrenCargoFormations,'Thousand Sons':thousandSonsCargoFormations,
};

function bothPartsFit(halves:readonly [number,number],anchor:number,companion:number):boolean{
 return halves[0]<=Math.min(anchor,companion)&&halves[1]<=Math.max(anchor,companion);
}

/** Use each faction's existing physical-model seat and attachment checks. A
 * known empty passenger list is distinct from an unsupported carrier. */
export function dedicatedReservePassengers(army:ArmySelection,formations:ArmyFormation[],roster:RosterInstance[]){
 const occupants=new Map<string,string[]>();
 const reserveSplits:AgentReserveSplit[]=[];
 const addSplit=(body:string,anchor:string,companions:readonly string[])=>{
  reserveSplits.push({body,anchor,aboard:[],other:[]});
  for(const companion of companions)if(companion!==anchor)reserveSplits.push({body,anchor,companion,aboard:[],other:[]});
 };
 if(army.faction==='Astra Militarum'){
  for(const option of astraTransportOptions(army,roster))if(option.dedicated)occupants.set(option.transport.id,option.passengers);
  return {occupants,reserveSplits};
 }
 if(army.faction==='Genestealer Cults'){
  for(const option of gscTransportOptions(army,roster))if(option.dedicated)occupants.set(option.transport.id,option.passengers);
  return {occupants,reserveSplits};
 }
 if(army.faction==='Adepta Sororitas'){
  const vehicles=formations.filter(f=>sororitasCarrierCapacity[f.body.unit]?.dedicated);
  for(const vehicle of vehicles){
   occupants.set(vehicle.id,sororitasCargoFormations(army,vehicle.body,roster).map(g=>g.root.id));
   for(const group of sororitasSplitCargoFormations(army,vehicle.body,roster)){
    const companions=vehicles.filter(other=>other.id!==vehicle.id&&bothPartsFit(group.halves,
     sororitasCarrierCapacity[vehicle.body.unit].spaces,sororitasCarrierCapacity[other.body.unit].spaces)).map(other=>other.id);
    addSplit(group.root.id,vehicle.id,companions);
   }
  }
  return {occupants,reserveSplits};
 }
 if(army.faction==='Drukhari'){
  const vehicles=formations.filter(f=>drukhariCarrierCapacity[f.body.unit]?.dedicated);
  for(const vehicle of vehicles){
   occupants.set(vehicle.id,drukhariCargoFormations(army,vehicle.body,roster).map(g=>g.root.id));
   for(const group of drukhariSplitCargoFormations(army,vehicle.body,roster)){
    const companions=vehicles.filter(other=>{
     const capacity=drukhariCarrierCapacity[other.body.unit];
     return other.id!==vehicle.id&&capacity.kind===group.kind&&bothPartsFit(group.halves,drukhariCarrierCapacity[vehicle.body.unit].spaces,capacity.spaces);
    }).map(other=>other.id);
    addSplit(group.root.id,vehicle.id,companions);
   }
  }
  return {occupants,reserveSplits};
 }
 if(army.faction==='Aeldari'){
  const vehicles=formations.filter(f=>aeldariCarrierCapacity[f.body.unit]?.dedicated);
  for(const vehicle of vehicles){
   occupants.set(vehicle.id,aeldariCargoFormations(army,vehicle.body,roster).map(g=>g.root.id));
   for(const group of aeldariSplitCargoFormations(army,vehicle.body,roster)){
    const companions=vehicles.filter(other=>{
     const capacity=aeldariCarrierCapacity[other.body.unit];
     return other.id!==vehicle.id&&group.kinds.includes(capacity.kind)&&bothPartsFit(group.halves,aeldariCarrierCapacity[vehicle.body.unit].spaces,capacity.spaces);
    }).map(other=>other.id);
    addSplit(group.root.id,vehicle.id,companions);
   }
  }
  return {occupants,reserveSplits};
 }
 if(army.faction==='Leagues of Votann'){
  const vehicles=formations.filter(f=>f.body.unit==='Sagitaur'||f.body.unit==='Kapricus Carrier');
  for(const vehicle of vehicles){
   const choices=formations.flatMap(group=>{const choice=votannCargoOption(army,vehicle.body,group.body);return choice?[{group,choice}]:[];});
   occupants.set(vehicle.id,choices.filter(({choice})=>!choice.split).map(({group})=>group.id));
   for(const split of votannSplitCargoFormations(army,vehicle.body,roster))addSplit(split.root.id,vehicle.id,split.companions);
  }
  return {occupants,reserveSplits};
 }
 const rhinoCargo=rhinos[army.faction];
 for(const f of formations){
  const unit=f.body.unit;
  let cargo:Cargo|undefined;
  if(rhinoCargo&&unit==='Chaos Rhino')cargo=rhinoCargo;
  else if(army.faction==='T’au Empire'&&tauTransportCapacity(f.body)?.dedicated)cargo=tauCargoFormations;
  else if(army.faction==='Grey Knights'&&greyKnightsCarrierCapacity[unit]?.dedicated)cargo=greyKnightsCargoFormations;
  else if(army.faction==='Adeptus Mechanicus'&&mechanicusCarrierCapacity[unit]?.dedicated)cargo=mechanicusCargoFormations;
  else if(army.faction==='Adeptus Custodes'&&unit===SISTERS_RHINO)
   occupants.set(f.id,eligibleCustodesPassengers(army,f.body,roster).map(s=>s.id));
  else if(army.faction==='World Eaters'&&unit==='Chaos Rhino')
   occupants.set(f.id,worldEatersCargoFormations(army,f.body,roster).map(g=>g.body.id));
  if(cargo)occupants.set(f.id,cargo(army,f.body,roster).map(g=>g.root.id));
 }
 return {occupants,reserveSplits};
}
