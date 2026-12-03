import type {ArmySelection} from './catalog';
import type {ArmyFormation} from './core-stratagems-11th';
import type {RosterInstance} from './roster-instances';
import {astraTransportOptions} from './astra-transports';
import {csmCargoFormations} from './csm-transports';
import {eligibleCustodesPassengers,SISTERS_RHINO} from './custodes-transports';
import {deathGuardCargoFormations} from './death-guard-transports';
import {emperorsChildrenCargoFormations} from './emperors-children-transports';
import {greyKnightsCargoFormations,greyKnightsCarrierCapacity} from './grey-knights-transports';
import {mechanicusCargoFormations,mechanicusCarrierCapacity} from './mechanicus-transports';
import {tauCargoFormations,tauTransportCapacity} from './tau-transports';
import {thousandSonsCargoFormations} from './thousand-sons-transports';
import {worldEatersCargoFormations} from './world-eaters-muster';

type Cargo=(army:ArmySelection,carrier:RosterInstance,roster:readonly RosterInstance[])=>{root:RosterInstance}[];
const rhinos:Partial<Record<ArmySelection['faction'],Cargo>>={
 'Chaos Space Marines':csmCargoFormations,'Death Guard':deathGuardCargoFormations,
 'Emperor’s Children':emperorsChildrenCargoFormations,'Thousand Sons':thousandSonsCargoFormations,
};

/** Use each faction's existing physical-model seat and attachment checks. A
 * known empty passenger list is distinct from an unsupported carrier. */
export function dedicatedReservePassengers(army:ArmySelection,formations:ArmyFormation[],roster:RosterInstance[]){
 const occupants=new Map<string,string[]>();
 if(army.faction==='Astra Militarum'){
  for(const option of astraTransportOptions(army,roster))if(option.dedicated)occupants.set(option.transport.id,option.passengers);
  return occupants;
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
 return occupants;
}
