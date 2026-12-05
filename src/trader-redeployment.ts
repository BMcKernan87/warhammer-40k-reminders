import {redeploymentCandidates} from './redeployment';
import type {ArmySelection} from './catalog';
import type {RosterInstance} from './roster-instances';
import {knightAllyFormations} from './knight-ally-formations';
import {chapterBattleFormations,chapterFormationKeywords} from './space-marine-chapters-splits';
import {isSpaceMarineFaction} from './space-marines-factions';
import {custodesKeywords} from './adeptus-custodes-data';
import {greyKnightsKeywords} from './grey-knights-data';
import {mechanicusKeywords} from './mechanicus-keywords';
import {sororitasKeywords} from './sororitas-army-data';
import {astraMilitarumKeywords} from './astra-muster-data';
import {ASSIGNED_AGENT_SHEETS} from './assigned-agent-data';
import {IMPERIAL_KNIGHT_SHEETS,knightMusterUnits} from './imperial-knights-data';

const printed=new Map([...IMPERIAL_KNIGHT_SHEETS,...ASSIGNED_AGENT_SHEETS].map(sheet=>[sheet.unit,sheet]));
function hostKeywords(army:ArmySelection,squad:RosterInstance):Set<string>{
 switch(army.faction){
  case 'Adeptus Custodes':return custodesKeywords(army,squad);
  case 'Grey Knights':return greyKnightsKeywords(army,squad);
  case 'Adeptus Mechanicus':return mechanicusKeywords(army,squad);
  case 'Adepta Sororitas':return sororitasKeywords(army,squad);
  case 'Astra Militarum':return astraMilitarumKeywords(army,squad);
 }
 const keys=new Set(printed.get(squad.unit)?.keywords);
 if(army.faction==='Imperial Knights'){
  if(!knightMusterUnits(army).includes(squad.unit))return new Set();
  if(keys.has('ARMIGER')&&army.detachments2026?.includes('Spearhead-at-arms'))keys.add('BATTLELINE');
 }
 return keys;
}

/** Warrant of Trade resolves after deployment, when attachments and declared splits already exist. */
export function traderRedeployments(army:ArmySelection,roster:readonly RosterInstance[]){
 const onTable=redeploymentCandidates(army,roster);
 const battleline=(tags:Set<string>)=>tags.has('IMPERIUM')&&tags.has('BATTLELINE');
 if(isSpaceMarineFaction(army.faction)){
  return chapterBattleFormations(army,roster).filter(group=>onTable(group.root)&&battleline(chapterFormationKeywords(army,group,roster)));
 }
 return knightAllyFormations(army,roster).groups.filter(group=>onTable(group.root)&&battleline(new Set(group.members.flatMap(s=>[...hostKeywords(army,s)]))));
}
