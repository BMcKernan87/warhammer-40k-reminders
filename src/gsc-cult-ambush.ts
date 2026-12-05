import type {ArmySelection} from './catalog';
import {PHASES} from './engine';
import type {GeneratedReminder,ReminderWindow} from './generated-reminders';
import {expandRoster,type RosterInstance} from './roster-instances';
import {gscAlliedKeywords,gscAlliedMusterUnits} from './gsc-allies';
import {currentGscDetachment} from './gsc-detachment-data';
import {gscFormations} from './gsc-transports';

const source='https://assets.warhammer-community.com/eng_22-07_warhammer_40,000_faction_pack_genestealer_cults-vmkwgeydbr-sh7picbeqo.pdf';
const cost:Readonly<Record<string,Readonly<Record<number,number>>>>={
 'Aberrants':{5:4,10:8},'Acolyte Hybrids With Autopistols':{5:2,10:4},'Acolyte Hybrids With Hand Flamers':{5:2,10:4},
 'Hybrid Metamorphs':{5:2,10:4},'Atalan Jackals':{5:2,10:6},'Neophyte Hybrids':{10:3,20:6},'Purestrain Genestealers':{5:2,10:6},
};
export function gscResurgenceCost(squad:RosterInstance):number|undefined{
 const tiers=cost[squad.unit];
 if(!tiers)return undefined;
 return tiers[squad.models??Math.min(...Object.keys(tiers).map(Number))];
}

function ambushOptions(army:ArmySelection,roster:readonly RosterInstance[]){
 const battle=army.battleSize2026??'Strike Force',declared=expandRoster(army);
 const deeds=army.detachments2026?.map(currentGscDetachment).includes('Xenocreed Congregation')&&declared.some(s=>
  ['Magus','Primus','Acolyte Iconward'].includes(s.unit)&&(army.upgrades2026?.[s.id]??army.upgrades2026?.[s.unit]??s.enhancement)==='Deeds That Speak to the Masses');
 const budget={Incursion:6,'Strike Force':10,Onslaught:14}[battle]+(deeds?2:0);
 const original=new Map(declared.map(s=>[s.id,s]));
 const priced=roster.filter(s=>cost[s.unit]).map(s=>{
  const initial=original.get(s.id);
  const body=initial?.unit===s.unit?initial:s;
  return {s,models:body.models,price:gscResurgenceCost(body)};
 });
 const funded=priced.filter(({price})=>price!==undefined&&price<=budget);
 const allies=new Set(gscAlliedMusterUnits(army));
 const guard=roster.filter(s=>{
  if(!allies.has(s.unit))return false;
  const tags=gscAlliedKeywords(s);
  return ['ASTRA MILITARUM','INFANTRY','REGIMENT'].every(k=>tags.has(k))&&!tags.has('ARTILLERY')&&!tags.has('CHARACTER');
 });
 const possible=new Set([...funded.map(({s})=>s.id),...guard.map(s=>s.id)]);
 return {battle,deeds,budget,priced,funded,guard,candidates:roster.filter(s=>possible.has(s.id))};
}
export function gscAmbushCandidates(army:ArmySelection,roster:readonly RosterInstance[]):RosterInstance[]{
 return army.faction==='Genestealer Cults'?ambushOptions(army,roster).candidates:[];
}

export function gscCultAmbushReminders(army:ArmySelection,roster:readonly RosterInstance[]):GeneratedReminder[]{
 if(army.faction!=='Genestealer Cults')return [];
 const {battle,deeds,budget,priced,funded,guard,candidates}=ambushOptions(army,roster);
 if(!priced.length&&!candidates.length)return [];
 const replaceable=funded.map(({s})=>s);
 const originalNative=priced.map(({s})=>s);
 const originalIds=new Set([...originalNative,...guard].map(s=>s.id));
 const formerCandidates=roster.filter(s=>originalIds.has(s.id));
 const rows:GeneratedReminder[]=[];
 function emit(key:string,title:string,window:ReminderWindow,turn:NonNullable<GeneratedReminder['turn']>,timing:GeneratedReminder['timing'],summary:string,units:readonly RosterInstance[]){
  if(!units.length)return;
  const former=key==='replace'?originalNative:units===candidates?formerCandidates:units;
  const previousSheetEntry=former.length!==units.length?{window,units:former.map(s=>s.id)}:undefined;
  rows.push({id:'11e-gsc-ambush-'+key+'-'+window,sourceRuleId:'cult-ambush',title,summary,source,origin:'army',window,turn,timing,units:units.map(s=>s.id),previousSheetEntry});
 }
 const prices=priced.map(({s,models,price})=>s.id+' ('+(price===undefined?'no published Resurgence cost at '+models+' models':price+' Resurgence points'+(price>budget?', above the starting pool':''))+')').join(', ');
 const affordable=funded.map(({s,price})=>s.id+' ('+price+' Resurgence points)').join(', ');
 const guardIds=new Set(guard.map(s=>s.id));
 const joinedGuard=guard.length?gscFormations(army,roster).filter(f=>guardIds.has(f.body.id)&&f.members.some(m=>gscAlliedKeywords(m).has('CHARACTER'))).map(f=>f.body.id):[];
 const guardCondition=joinedGuard.length?' '+joinedGuard.join(', ')+' can enter this way through Regimental Reinforcements only if the destroyed Regiment has lost its Character keyword.':'';
 emit('budget','Cult Ambush · Resurgence points','Pre-battle','either','during','Begin this '+battle+' battle with '+budget+' Resurgence points'+(deeds?' including 2 from Deeds That Speak to the Masses':'')+'. Use the original bodyguard strength, excluding attached Characters. '+prices+'.',originalNative);
 for(const phase of PHASES){
  emit('replace','Cult Ambush · replaced units',phase,'either','during','When the last model of a qualifying formation is destroyed, including its attached Characters, you may spend its listed cost if that many Resurgence points remain. Create an identical full-strength unit in Cult Ambush, excluding Characters, with all wounds and unused One Shot weapons. Place a 32 mm marker more than 8″ horizontally from enemies if possible. '+affordable+'.',replaceable);
 }
 for(const phase of PHASES)emit('marker','Cult Ambush · threatened markers',phase,'either','during','Remove one of your markers when an enemy model other than an Aircraft ends any kind of move within 8″ of it. Unused markers remain even if there are no units waiting in Cult Ambush.',candidates);
 emit('marker-arrival','Cult Ambush · arrive at a marker','Movement','opponent','end','At the end of the opponent’s next Movement phase, choose up to one unit in Cult Ambush for each remaining marker, including in round one. Put one model in base contact and every other model wholly within 3″ of the marker, respecting enemy reserve-denial abilities. Remove each used marker.'+guardCondition,candidates);
 emit('reserve-arrival','Cult Ambush · reserve arrival','Movement','own','during','In a subsequent turn units in Cult Ambush may use normal Strategic Reserves ingress. Rapid Ingress cannot target units in Cult Ambush; they also survive the end of round three. '+(candidates.some(s=>s.unit==='Atalan Jackals')?'Atalan Jackals still need a marker and must follow their Outrider Gangs restrictions.':''),candidates);
 emit('round-three','Cult Ambush · round three','End of battle round','either','end','At the end of battle round three, units still in Cult Ambush are exempt from the normal deadline to enter the battlefield.',candidates);
 return rows;
}
