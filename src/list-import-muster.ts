import type {ArmySelection} from './catalog';
import {astraCanPromote} from './astra-muster-data';
import {setAstraCharacter} from './astra-muster';
import {tyranidCanPromote} from './tyranid-muster-data';
import {setTyranidCharacter} from './tyranid-muster';
import {agentExtremisUpgrade} from './imperial-agent-detachments';
import {PANTHEON_BINDINGS} from './necron-enhancement-points';
import {expandRoster} from './roster-instances';

export const UPGRADE_FIELD=/^(?:enhancements?|upgrades?|necrodermal bindings?|extremis(?: abilit(?:y|ies))?)\s*:\s*/i;

export function importedMandatoryAbility(army:ArmySelection,unit:string){
 if(army.faction==='Necrons'&&army.detachments2026?.includes('Pantheon of Woe')){
  const binding=PANTHEON_BINDINGS[unit];
  if(binding)return {names:[binding.name],detachment:'Pantheon of Woe'};
 }
 const extremis=agentExtremisUpgrade(army,unit);
 if(extremis){
  // The October manual prints Introneural. The faction pack prints Intraneural.
  const names=extremis.name==='Intraneural Biotech'?[extremis.name,'Introneural Biotech']:[extremis.name];
  return {names,detachment:extremis.detachment};
 }
}

export function importedCharacterPromotion(army:ArmySelection,id:string):ArmySelection|undefined{
 if(army.faction!=='Astra Militarum'&&army.faction!=='Tyranids')return;
 const roster=expandRoster(army),squad=roster.find(s=>s.id===id);
 if(!squad||squad.characterPromotion)return;
 if(astraCanPromote(army,squad))return setAstraCharacter(army,id,true);
 if(tyranidCanPromote(army,squad)&&roster.filter(s=>s.characterPromotion).length<2)return setTyranidCharacter(army,id,true);
}
