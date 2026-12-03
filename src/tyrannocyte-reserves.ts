import type {ArmySelection} from './catalog';
import {rosterCost2026} from './datasheets-2026';
import {gscAlliedKeywords,gscAlliedMusterUnits} from './gsc-allies';
import {gscTransportOptions} from './gsc-army-transports';
import {gscFormations} from './gsc-transports';
import {expandRoster} from './roster-instances';
import {tyranidKeywords} from './tyranid-keywords';
import {tyranidCargoFormations} from './tyranid-transports';

/** Aerial Seeding exempts a unit count. Core 20.01 still charges the points
 * of units in Strategic Reserves, including units embarked in a transport. */
export function tyrannocyteReserves(army:ArmySelection,entries=rosterCost2026(army).entries){
 const roster=expandRoster(army),prices=new Map(entries.map(entry=>[entry.id,entry.points]));
 const native=army.faction==='Tyranids';
 const allowed=native||gscAlliedMusterUnits(army).includes('Tyrannocyte');
 const pods=roster.filter(s=>allowed&&s.unit==='Tyrannocyte');
 const podIds=new Set(pods.map(s=>s.id));
 const aircraft=roster.filter(s=>(native?tyranidKeywords(army,s):gscAlliedKeywords(s)).has('AIRCRAFT'));
 const compulsoryIds=new Set([...podIds,...aircraft.map(s=>s.id)]);
 const compulsoryPoints=[...compulsoryIds].reduce((sum,id)=>sum+(prices.get(id)??0),0);
 const eligible=new Map<string,number>();
 if(pods.length){
  // Every pod has the same capacity and can carry one other 10-wound pod.
  // A chain must terminate in a real passenger. No point cost is paid twice.
  const alliedIds=native?[]:gscTransportOptions(army,roster).find(o=>o.transport.id===pods[0].id)?.passengers??[];
  const groups=native?tyranidCargoFormations(army,pods[0],roster).map(g=>({body:g.root,members:g.members}))
   :gscFormations(army,roster).filter(g=>alliedIds.includes(g.body.id));
  for(const group of groups){
   if(podIds.has(group.body.id)||group.members.some(s=>prices.get(s.id)==null))continue;
   eligible.set(group.body.id,group.members.reduce((sum,s)=>sum+(compulsoryIds.has(s.id)?0:prices.get(s.id)!),0));
  }
 }
 const minimumCargo=pods.length?(eligible.size?Math.min(...eligible.values()):null):0;
 return {podIds,compulsoryPoints,minimumCargo,
  // The selected formation's own roster cost is charged by its caller.
  additionalCargo:(selected:string)=>eligible.has(selected)?0:minimumCargo};
}
