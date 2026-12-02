import {isSpaceMarineFaction,SPACE_MARINE_FACTIONS} from './space-marines-factions';
import {SM_ARMY_SHEETS,spaceMarineSheets} from './space-marines-data';
import {spaceMarineAttachmentRole,spaceMarineBodyguards} from './space-marines-attachments';
import {aeldariJoinedBodyguard} from './aeldari-attachments';
import {AELDARI_SHEETS} from './aeldari-data';
import {aeldariMusterUnits} from './aeldari-muster-data';
import {DRUKHARI_SHEETS} from './drukhari-data';
import {drukhariMusterUnits} from './drukhari-muster-data';
import {CSM_ARMY_SHEETS,csmMusterUnits} from './csm-army-data';
import {csmAdditionalBodyguards,csmMarksCompatible} from './csm-muster-data';
import {TYRANID_SHEETS} from './tyranid-data';
import {TAU_SHEETS} from './tau-data';
import {tauAdditionalLeaderPair} from './tau-muster-data';
import {MECHANICUS_ARMY_SHEETS} from './mechanicus-army-data';
import {MECHANICUS_SHEETS} from './mechanicus-data';
import {SORORITAS_ARMY_SHEETS} from './sororitas-army-data';
import {hasSororitasCatechism,SORORITAS_SHEETS} from './sororitas-data';
import {GREY_KNIGHTS_ARMY_SHEETS,GREY_KNIGHTS_SHEETS} from './grey-knights-data';
import {DEATH_GUARD_SHEETS,deathGuardAdditionalLeaderPair} from './death-guard-data';
import {THOUSAND_SONS_SHEETS,thousandSonsMusterUnits,thousandSonsAdditionalBodyguards} from './thousand-sons-data';
import {EMPERORS_CHILDREN_SHEETS,emperorsChildrenMusterUnits,emperorsChildrenAdditionalBodyguards} from './emperors-children-data';
import {ASTRA_ARMY_SHEETS,astraSheets} from './astra-army-data';
import {astraAdditionalBodyguards,astraAttachmentSlots,usesAstraAttachmentSlots} from './astra-muster-data';
import {GSC_SHEETS,GSC_UNITS} from './gsc-data';
import {GSC_ALLIED_SHEETS} from './gsc-allies-data.generated';
import {gscAlliedMusterUnits} from './gsc-allies';
import {WORLD_EATERS_SHEETS,worldEatersAdditionalBodyguards,worldEatersMusterUnits} from './world-eaters-data';
import {VOTANN_SHEETS} from './votann-data.generated';
import {DAEMON_SHEETS,daemonMusterUnits} from './chaos-daemons-data';
import {isDaemonicPactUnit} from './daemonic-pact';
import {CUSTODES_ARMY_SHEETS,CUSTODES_SHEETS,custodesKeywords} from './adeptus-custodes-data';
import {ORK_SHEETS,orkAdditionalBodyguards} from './ork-data';
import {CHAOS_KNIGHT_SHEETS} from './chaos-knights-data';
import {IMPERIAL_KNIGHT_SHEETS,knightMusterUnits} from './imperial-knights-data';
import {ASSIGNED_AGENT_SHEETS,BATTLELINE_INQUISITORS,NATIVE_AGENT_SHEETS} from './assigned-agent-data';
const gscSheets=[...GSC_SHEETS,...GSC_ALLIED_SHEETS];
const knightSheets=[...IMPERIAL_KNIGHT_SHEETS,...ASSIGNED_AGENT_SHEETS];
import {expandRoster,type RosterInstance} from './roster-instances';
import type {ArmySelection} from './catalog';
import {NECRON_LEADERS,necronAttachmentRole} from './attachments';
/** Explicitly modeled Leader -> Bodyguard compatibility. Unlisted Leaders remain unsupported. */
export const LEADER_BODYGUARDS:Partial<Record<ArmySelection['faction'],Record<string,readonly string[]>>>={
 Aeldari:Object.fromEntries(AELDARI_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 Drukhari:Object.fromEntries(DRUKHARI_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Chaos Space Marines':Object.fromEntries(CSM_ARMY_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 Necrons:NECRON_LEADERS,
 'T’au Empire':Object.fromEntries(TAU_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Adeptus Mechanicus':Object.fromEntries(MECHANICUS_ARMY_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Adepta Sororitas':Object.fromEntries(SORORITAS_ARMY_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Grey Knights':Object.fromEntries(GREY_KNIGHTS_ARMY_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Astra Militarum':Object.fromEntries(ASTRA_ARMY_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Genestealer Cults':Object.fromEntries(gscSheets.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Death Guard':Object.fromEntries(DEATH_GUARD_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Thousand Sons':Object.fromEntries(THOUSAND_SONS_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Emperor’s Children':Object.fromEntries(EMPERORS_CHILDREN_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'World Eaters':Object.fromEntries(WORLD_EATERS_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Leagues of Votann':Object.fromEntries(VOTANN_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Imperial Agents':Object.fromEntries(NATIVE_AGENT_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Chaos Daemons':Object.fromEntries(DAEMON_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Adeptus Custodes':Object.fromEntries(CUSTODES_ARMY_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Chaos Knights':Object.fromEntries(CHAOS_KNIGHT_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Imperial Knights':Object.fromEntries(knightSheets.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 Orks:Object.fromEntries(ORK_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 Tyranids:Object.fromEntries(TYRANID_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]])),
 'Space Marines':Object.fromEntries(SM_ARMY_SHEETS.filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]]))
};
for(const faction of SPACE_MARINE_FACTIONS)LEADER_BODYGUARDS[faction]=Object.fromEntries(spaceMarineSheets(faction).filter(s=>s.attachmentRole).map(s=>[s.unit,s.bodyguards??[]]));
export function leaderBodyguards(faction:ArmySelection['faction'],leader:string):readonly string[]{
 return LEADER_BODYGUARDS[faction]?.[leader]||[];
}
export function isModeledLeader(faction:ArmySelection['faction'],unit:string):boolean{
 return Object.prototype.hasOwnProperty.call(LEADER_BODYGUARDS[faction]||{},unit);
}

/** Cursed Legion grants a specific additional attachment route, not blanket eligibility. */
export const MURDERMIND_BODYGUARDS=['Lokhust Destroyers','Lokhust Heavy Destroyers','Ophydian Destroyers','Skorpekh Destroyers'] as const;
const MURDERMIND_BEARERS=['Chronomancer','Geomancer','Plasmancer','Psychomancer','Technomancer'];
export function hasMurdermind(army:ArmySelection,leader:{id:string;unit:string}):boolean{
 return army.faction==='Necrons'&&!!army.detachments2026?.includes('Cursed Legion')&&MURDERMIND_BEARERS.includes(leader.unit)&&(army.upgrades2026?.[leader.id]??army.upgrades2026?.[leader.unit])==='Murdermind';
}
export function instanceBodyguards(army:ArmySelection,leader:{id:string;unit:string}):readonly string[]{
 if(isSpaceMarineFaction(army.faction))return spaceMarineBodyguards(army,leader);
 if(army.faction==='Chaos Daemons'&&!daemonMusterUnits(army).includes(leader.unit))return [];
 if(army.faction==='Chaos Knights'&&!isDaemonicPactUnit(leader.unit)&&!army.detachments2026?.includes('Iconoclast Fiefdom'))return [];
 const base=leaderBodyguards(army.faction,leader.unit);
 if(army.faction==='Thousand Sons'){
  const available=thousandSonsMusterUnits(army);
  return available.includes(leader.unit)?[...new Set([...base,...thousandSonsAdditionalBodyguards(army,leader)])].filter(u=>available.includes(u)):[];
 }
 if(army.faction==='Emperor’s Children'){
  const available=emperorsChildrenMusterUnits(army);
  return available.includes(leader.unit)?[...new Set([...base,...emperorsChildrenAdditionalBodyguards(army,leader)])].filter(u=>available.includes(u)):[];
 }
 if(army.faction==='Astra Militarum')return [...new Set([...base,...astraAdditionalBodyguards(army,leader)])];
 if(army.faction==='Genestealer Cults'){
  const available=[...GSC_UNITS,...gscAlliedMusterUnits(army)];
  return available.includes(leader.unit)?base.filter(u=>available.includes(u)):[];
 }
 if(army.faction==='Adeptus Mechanicus'){
  const targets=new Set(base);
  if(BATTLELINE_INQUISITORS.has(leader.unit)){
   for(const sheet of MECHANICUS_SHEETS){
    if(['IMPERIUM','INFANTRY','BATTLELINE'].every(tag=>sheet.keywords?.includes(tag)))targets.add(sheet.unit);
   }
  }
  const character=MECHANICUS_ARMY_SHEETS.find(s=>s.unit===leader.unit);
  // Faction Pack v1.4, pp. 12–15. Test the permission, irrespective of
  // whether Rangers or Breachers are actually present in the roster.
  if(character?.keywords?.includes('CHARACTER')){
   if(targets.has('Skitarii Rangers')){
    targets.add('Hastarii Exterminators');
    targets.add('Hastarii Fusiliers');
   }
   if(character.attachmentRole==='leader'&&targets.has('Kataphron Breachers'))targets.add('Servitor Battleclade');
  }
  return [...targets];
 }
 // The October Field Manual lists this extra Bodyguard on the enhancement itself.
 if(hasSororitasCatechism(army,leader))return [...base,'Repentia Squad'];
 if(army.faction==='Adepta Sororitas'&&BATTLELINE_INQUISITORS.has(leader.unit)){
  const infantry=SORORITAS_SHEETS.filter(s=>['IMPERIUM','INFANTRY','BATTLELINE'].every(tag=>s.keywords?.includes(tag)));
  return [...new Set([...base,...infantry.map(s=>s.unit)])];
 }
 if(army.faction==='Grey Knights'&&BATTLELINE_INQUISITORS.has(leader.unit)){
  const infantry=GREY_KNIGHTS_SHEETS.filter(s=>['IMPERIUM','INFANTRY','BATTLELINE'].every(tag=>s.keywords?.includes(tag)));
  return [...new Set([...base,...infantry.map(s=>s.unit)])];
 }
 if(army.faction==='Adeptus Custodes'&&BATTLELINE_INQUISITORS.has(leader.unit)){
  // MFM v1.6 lists 'Battleline Imperium Infantry' for these four allied Leaders.
  const native=CUSTODES_SHEETS.filter(s=>{
   const keywords=custodesKeywords(army,{unit:s.unit,id:''});
   return ['BATTLELINE','IMPERIUM','INFANTRY'].every(tag=>keywords.has(tag));
  });
  return [...new Set([...base,...native.map(s=>s.unit)])];
 }
 if(army.faction==='World Eaters'){
  const allowed=worldEatersMusterUnits(army);
  return [...new Set([...base,...worldEatersAdditionalBodyguards(army,leader)])].filter(unit=>allowed.includes(unit));
 }
 if(army.faction==='Aeldari'){const allowed=aeldariMusterUnits(army);return allowed.includes(leader.unit)?base.filter(unit=>allowed.includes(unit)):[];}
 if(army.faction==='Drukhari'){const allowed=drukhariMusterUnits(army);return allowed.includes(leader.unit)?base.filter(unit=>allowed.includes(unit)):[];}
 if(army.faction==='Chaos Space Marines'){const allowed=csmMusterUnits(army);return [...new Set([...base,...csmAdditionalBodyguards(army,leader)])].filter(unit=>allowed.includes(unit));}
 if(army.faction==='Orks')return [...new Set([...base,...orkAdditionalBodyguards(army,leader)])];
 if(army.faction==='Imperial Knights'){
  const eligible=knightMusterUnits(army);
  return eligible.includes(leader.unit)?base.filter(unit=>eligible.includes(unit)):[];
 }
 return hasMurdermind(army,leader)?[...new Set([...base,...MURDERMIND_BODYGUARDS])]:base;
}

// October MFM 1.6 gives the Marshal Support for Rangers and Vanguard. The
// Tech-Priests use the separate Leader slot on those Forgepact allies.
export function rosterAttachmentRole(faction:ArmySelection['faction'],unit:string,army?:ArmySelection):'leader'|'support'|null {
 if(isSpaceMarineFaction(faction))return spaceMarineAttachmentRole(unit,army,faction);
 if(faction==='Aeldari')return AELDARI_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Drukhari')return DRUKHARI_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Chaos Space Marines')return CSM_ARMY_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Tyranids')return TYRANID_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='T’au Empire')return TAU_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Adeptus Mechanicus')return MECHANICUS_ARMY_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Adepta Sororitas')return SORORITAS_ARMY_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Grey Knights')return GREY_KNIGHTS_ARMY_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Astra Militarum')return astraSheets.get(unit)?.attachmentRole??null;
 if(faction==='Imperial Agents')return NATIVE_AGENT_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Necrons')return necronAttachmentRole(unit);
 if(faction==='Chaos Daemons')return DAEMON_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Orks')return ORK_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Genestealer Cults')return gscSheets.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Death Guard')return DEATH_GUARD_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Thousand Sons')return THOUSAND_SONS_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Emperor’s Children')return EMPERORS_CHILDREN_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='World Eaters')return WORLD_EATERS_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Leagues of Votann')return VOTANN_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Adeptus Custodes')return CUSTODES_ARMY_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 if(faction==='Chaos Knights')return CHAOS_KNIGHT_SHEETS.find(s=>s.unit===unit)?.attachmentRole??null;
 return faction==='Imperial Knights'?knightSheets.find(s=>s.unit===unit)?.attachmentRole??null:null;
}

export function knightJoinedBodyguard(army:ArmySelection,leader:RosterInstance):RosterInstance|undefined {
 if(army.faction==='Aeldari')return aeldariJoinedBodyguard(army,leader);
 if(!['Blood Angels','Dark Angels','Black Templars','Space Wolves','Space Marines','Astra Militarum','Imperial Knights','Chaos Knights','Chaos Daemons','Imperial Agents','Adeptus Custodes','Orks','Leagues of Votann','Genestealer Cults','World Eaters','Emperor’s Children','Thousand Sons','Death Guard','Grey Knights','Adepta Sororitas','Adeptus Mechanicus','T’au Empire','Tyranids','Chaos Space Marines','Drukhari','Aeldari'].includes(army.faction)||!leader.attachedTo)return undefined;
 const roster=expandRoster(army),body=roster.find(s=>s.id===leader.attachedTo);
 if(!body||body.attachedTo||body.retinueTo||!instanceBodyguards(army,leader).includes(body.unit))return undefined;
 if(!csmMarksCompatible(army,leader,body))return undefined;
 const members=roster.filter(s=>s.attachedTo===body.id);
 if(!members.some(m=>m.id===leader.id)||members.some(m=>!instanceBodyguards(army,m).includes(body.unit)||!csmMarksCompatible(army,m,body)))return undefined;
 if(army.faction==='T’au Empire'&&members.length===2&&tauAdditionalLeaderPair(body,members[0].unit,members[1].unit))return body;
 if(army.faction==='Death Guard'&&members.length===2&&deathGuardAdditionalLeaderPair(body.unit,members[0].unit,members[1].unit))return body;
 if(usesAstraAttachmentSlots(army,body))return astraAttachmentSlots(body,members)?body:undefined;
 const roles=members.map(m=>rosterAttachmentRole(army.faction,m.unit,army));
 return roles.length<=2&&roles.every(Boolean)&&new Set(roles).size===roles.length?body:undefined;
}
