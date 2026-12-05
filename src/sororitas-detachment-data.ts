import type {ArmySelection} from './catalog';
import {expandRoster,type RosterInstance} from './roster-instances';
import {sororitasKeywords} from './sororitas-army-data';
import {sororitasFormations} from './sororitas-transports';
import {SORORITAS_UPGRADES} from './sororitas-detachments.generated';

export const righteousSkillModels=new Set(['Battle Sisters Squad','Celestian Insidiants','Celestian Sacresants','Paragon Warsuits']);

export function eligibleSororitasUpgrades(army:ArmySelection,unit:string,id?:string){
 if(army.faction!=='Adepta Sororitas')return [];
 const options=SORORITAS_UPGRADES.filter(u=>army.detachments2026?.includes(u.detachment)&&u.units.some(n=>n===unit));
 if(!options.some(u=>u.name==='Hagiomnifex'))return options;
 const roster=expandRoster(army),bearer=roster.find(s=>id?s.id===id:s.unit===unit);
 const formation=bearer&&sororitasFormations(army,roster).find(f=>f.members.some(s=>s.id===bearer.id));
 // The current pack excludes PENITENT units, including a joined unit that has
 // that keyword through one of its models. It does not merely exclude Priests.
 return options.filter(u=>u.name!=='Hagiomnifex'||!formation?.members.some(s=>sororitasKeywords(army,s).has('PENITENT')));
}

export function selectedSororitasUpgrade(army:ArmySelection,bearer:RosterInstance){
 const name=army.upgrades2026?.[bearer.id]??army.upgrades2026?.[bearer.unit]??bearer.enhancement;
 return name?eligibleSororitasUpgrades(army,bearer.unit,bearer.id).find(upgrade=>upgrade.name===name):undefined;
}
