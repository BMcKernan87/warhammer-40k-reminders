import type {ArmySelection} from './catalog';
import {astraCanPromote} from './astra-muster-data';
import {setAstraCharacter} from './astra-muster';
import {tyranidCanPromote} from './tyranid-muster-data';
import {setTyranidCharacter} from './tyranid-muster';
import {agentExtremisUpgrade} from './imperial-agent-detachments';
import {PANTHEON_BINDINGS} from './necron-enhancement-points';
import {expandRoster} from './roster-instances';
import {csmChosenMark,CSM_MARKS} from './csm-muster-data';
import {setCsmMark} from './csm-muster';
import {normalize} from './list-import-models';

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

const markField=/^(?:mark of chaos|chaos mark|daemonic allegiance)\s*:\s*/i;
export function isImportedMarkField(text:string):boolean{return markField.test(text);}

export function importCsmMarks(army:ArmySelection,ids:readonly string[],details:readonly string[],skipped:string[]):ArmySelection{
 if(army.faction!=='Chaos Space Marines')return army;
 const names=new Set<string>();
 for(const detail of details){
  const value=normalize(detail.replace(markField,'').replace(/^mark of\s+/i,''));
  const mark=CSM_MARKS.find(m=>normalize(m)===value||(m==='Chaos Undivided'&&value==='undivided'));
  if(mark)names.add(mark);
  else if(markField.test(detail))skipped.push(detail+' on '+ids.join(', '));
 }
 if(names.size>1){
  skipped.push('Conflicting Marks of Chaos on '+ids.join(', ')+': '+[...names].join(', '));
  return army;
 }
 const mark=CSM_MARKS.find(m=>names.has(m));
 if(!mark)return army;
 for(const id of ids){
  const squad=expandRoster(army).find(s=>s.id===id);
  if(!squad||csmChosenMark(army,squad)===mark)continue;
  try { army=setCsmMark(army,id,mark); }
  catch { skipped.push('Mark of '+mark+' on '+id); }
 }
 return army;
}
