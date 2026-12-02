import {currentNecronDetachment} from './necron-detachment-names';
import {spaceMarineAvailableDetachments} from './space-marines-detachment-data';
import {isSpaceMarineFaction} from './space-marines-factions';
import {SM_DETACHMENTS} from './space-marines-detachments.generated';
import {currentSpaceMarineDetachment} from './space-marines-upgrades';
import {AELDARI_DETACHMENTS} from './aeldari-detachments.generated';
import {currentAeldariDetachment} from './aeldari-upgrades';
import {DRUKHARI_DETACHMENTS} from './drukhari-detachments.generated';
import {currentDrukhariDetachment} from './drukhari-upgrades';
import {CSM_DETACHMENTS} from './csm-detachments.generated';
import {currentCsmDetachment} from './csm-detachment-data';
import {TYRANID_DETACHMENTS} from './tyranid-detachments.generated';
import {currentTyranidDetachment} from './tyranid-detachment-data';
import {TAU_DETACHMENTS} from './tau-detachments.generated';
import {currentTauDetachment} from './tau-detachment-data';
import {MECHANICUS_DETACHMENTS} from './mechanicus-detachments.generated';
import {currentMechanicusDetachment} from './mechanicus-detachment-data';
import {SORORITAS_DETACHMENTS} from './sororitas-detachments.generated';
import {currentEcDetachment} from './emperors-children-detachment-data';
import {EMP_CHILDREN_DETACHMENTS} from './emperors-children-detachments.generated';
import {TS_DETACHMENTS} from './thousand-sons-detachments.generated';
import {currentDeathGuardDetachment} from './death-guard-detachment-data';
import {DG_DETACHMENTS} from './death-guard-detachments.generated';
import {ASTRA_DETACHMENTS} from './astra-detachments.generated';
import {GSC_DETACHMENTS} from './gsc-detachments.generated';
import {currentGscDetachment} from './gsc-detachment-data';
import {WORLD_EATERS_DETACHMENTS} from './world-eaters-detachments.generated';
import {VOTANN_DETACHMENTS} from './votann-detachments.generated';
import type {Faction} from './catalog';
import {DAEMON_DETACHMENTS} from './chaos-daemon-detachments.generated';
export type ForceDisposition='Take and Hold'|'Disruption'|'Purge the Foe'|'Priority Assets'|'Reconnaissance';
export interface Detachment2026 {name:string;disposition:ForceDisposition;dp:1|2|3;tag?:string;additionalDispositions?:readonly ForceDisposition[]}
export const EDITION_2026_SOURCE='https://www.warhammer-community.com/en-gb/articles/fchkklcq/new40k-download-new-xenos-faction-packs-today/';
export const DETACHMENTS_2026:Partial<Record<Faction,readonly Detachment2026[]>>={
 'Space Marines':SM_DETACHMENTS,
 'Chaos Space Marines':CSM_DETACHMENTS,
 'World Eaters':WORLD_EATERS_DETACHMENTS,
 'Emperor’s Children':EMP_CHILDREN_DETACHMENTS,
 'Death Guard':DG_DETACHMENTS,
 'Thousand Sons':TS_DETACHMENTS,
 "Chaos Knights":[
  {name:"Bastions of Tyranny",disposition:"Priority Assets",dp:1},
  {name:"Hunting Warpack",disposition:"Reconnaissance",dp:1},
  {name:"Iconoclast Fiefdom",disposition:"Take and Hold",dp:1},
  {name:"Helhunt Lance",disposition:"Disruption",dp:2},
  {name:"Houndpack Lance",disposition:"Reconnaissance",dp:2},
  {name:"Infernal Lance",disposition:"Priority Assets",additionalDispositions:["Purge the Foe"],dp:3},
  {name:"Lords of Dread",disposition:"Take and Hold",dp:2},
  {name:"Traitoris Lance",disposition:"Purge the Foe",dp:2},
 ],
 "Chaos Daemons":DAEMON_DETACHMENTS.map(det=>({
  name:det.name,dp:det.dp as 1|2|3,disposition:det.objectives[0] as ForceDisposition,
  additionalDispositions:det.objectives.slice(1) as ForceDisposition[],
 })),
 'Astra Militarum':ASTRA_DETACHMENTS,

 'Adeptus Mechanicus':MECHANICUS_DETACHMENTS,
 "Imperial Knights":[
  {name:"Dominus Foebreakers",disposition:"Priority Assets",dp:1},
  {name:"Questor Forgepact",disposition:"Disruption",dp:1},
  {name:"Throne-bonded Outriders",tag:"Armigers",disposition:"Reconnaissance",dp:1},
  {name:"Freeblade Company",disposition:"Priority Assets",additionalDispositions:["Purge the Foe"],dp:3},
  {name:"Gate Warden Lance",disposition:"Take and Hold",dp:2},
  {name:"Questoris Companions",disposition:"Take and Hold",additionalDispositions:["Reconnaissance"],dp:3},
  {name:"Spearhead-at-arms",tag:"Armigers",disposition:"Reconnaissance",dp:2},
  {name:"Valourstrike Lance",disposition:"Purge the Foe",dp:2},
 ],
 "Adeptus Custodes":[
  {name:"Aquilan Shield",tag:"Shield Host",disposition:"Take and Hold",dp:1},
  {name:"Auric Champions",disposition:"Purge the Foe",dp:1},
  {name:"Dread Host",tag:"Shield Host",disposition:"Purge the Foe",dp:1},
  {name:"Emissaries Imperatus",tag:"Shield Host",disposition:"Priority Assets",dp:1},
  {name:"Emperor’s Chosen",tag:"Shield Host",disposition:"Priority Assets",dp:1},
  {name:"Grav-Assault Force",disposition:"Reconnaissance",dp:1},
  {name:"Guardians of the Throne",disposition:"Priority Assets",additionalDispositions:["Purge the Foe"],dp:3},
  {name:"Honoured Companions",disposition:"Take and Hold",dp:1},
  {name:"Lions of the Emperor",disposition:"Disruption",dp:1},
  {name:"Might of the Moritoi",disposition:"Take and Hold",dp:1},
  {name:"Null Maiden Vigil",disposition:"Disruption",dp:1},
  {name:"Shadowkeepers",tag:"Shield Host",disposition:"Purge the Foe",dp:1},
  {name:"Solar Watch",tag:"Shield Host",disposition:"Reconnaissance",dp:1},
 ],
 "Imperial Agents":[
  {name:"Imperialis Fleet",disposition:"Reconnaissance",dp:2},
  {name:"Ordo Hereticus, Purgation Force",disposition:"Take and Hold",dp:2},
  {name:"Ordo Malleus, Daemon Hunters",disposition:"Priority Assets",dp:2},
  {name:"Ordo Xenos, Alien Hunters",disposition:"Purge the Foe",dp:2},
  {name:"Veiled Blade Elimination Force",disposition:"Disruption",dp:1},
 ],
 'Aeldari':AELDARI_DETACHMENTS,
 'Drukhari':DRUKHARI_DETACHMENTS,
 'Genestealer Cults':GSC_DETACHMENTS,
 'Leagues of Votann':VOTANN_DETACHMENTS,
 'T’au Empire':TAU_DETACHMENTS,
 'Dark Angels':spaceMarineAvailableDetachments('Dark Angels'),
 'Blood Angels':spaceMarineAvailableDetachments('Blood Angels'),
 'Space Wolves':spaceMarineAvailableDetachments('Space Wolves'),
 'Black Templars':spaceMarineAvailableDetachments('Black Templars'),
 'Adepta Sororitas':SORORITAS_DETACHMENTS,
 'Grey Knights':GK_DETACHMENTS,
 Necrons:[
 {name:'Hand of the Dynasty',tag:"Dynasty",disposition:'Take and Hold',dp:1},
 {name:'Skyshroud Spearhead',disposition:'Reconnaissance',dp:1},
 {name:"The Phaeron's Armoury",tag:"Hypercrypt",disposition:'Priority Assets',dp:1},
 {name:'Annihilation Legion',disposition:'Purge the Foe',dp:2},
 {name:'Awakened Dynasty',tag:"Dynasty",disposition:'Take and Hold',additionalDispositions:['Priority Assets'],dp:3},
 {name:'Canoptek Court',disposition:'Take and Hold',dp:2},
 {name:'Cryptek Conclave',disposition:'Priority Assets',dp:2},
 {name:'Cursed Legion',disposition:'Purge the Foe',dp:2},
 {name:'Hypercrypt Legion',tag:"Hypercrypt",disposition:'Reconnaissance',dp:2},
 {name:'Obeisance Phalanx',disposition:'Disruption',dp:2},
 {name:'Pantheon of Woe',disposition:'Disruption',dp:2},
 {name:'Starshatter Arsenal',disposition:'Priority Assets',additionalDispositions:['Purge the Foe'],dp:3}],
 Orks:[
 {name:'Blitz Brigade',disposition:'Take and Hold',dp:1},
 {name:'Brute Bosses',disposition:'Purge the Foe',dp:1},
 {name:'Bully Boyz',disposition:'Purge the Foe',dp:1},
 {name:'Da Big Hunt',disposition:'Purge the Foe',dp:1},
 {name:'Dread Mob',disposition:'Purge the Foe',dp:1},
 {name:'Flyboyz',disposition:'Reconnaissance',dp:1},
 {name:'Green Tide',disposition:'Take and Hold',dp:1},
 {name:'Kult of Speed',disposition:'Reconnaissance',dp:1},
 {name:'Madcap Meks',disposition:'Disruption',dp:1},
 {name:'Runt Swarm',disposition:'Priority Assets',dp:1},
 {name:'Shoota Boyz',disposition:'Purge the Foe',dp:1},
 {name:'Taktikal Brigade',disposition:'Take and Hold',dp:1},
 {name:'War Horde',disposition:'Take and Hold',additionalDispositions:['Purge the Foe'],dp:3},
 {name:'Wreckas',disposition:'Priority Assets',dp:1},
 {name:'Wurrband',disposition:'Disruption',dp:1}],
 Tyranids:TYRANID_DETACHMENTS
};
export type BattleSize2026='Incursion'|'Strike Force';
export const BATTLE_SIZES_2026:Record<BattleSize2026,{points:number;dp:number;enhancements:number;unitLimit:number}>={
 Incursion:{points:1000,dp:2,enhancements:2,unitLimit:2},
 'Strike Force':{points:2000,dp:3,enhancements:4,unitLimit:3}
};
export function detachmentBudget(faction:Faction,selected:readonly string[],size:BattleSize2026){
 const available=DETACHMENTS_2026[faction];
 if(!available)return {supported:false,spent:0,limit:BATTLE_SIZES_2026[size].dp,valid:false,reason:"No detachments are available for this faction.",dispositions:[] as ForceDisposition[]};
 const names=faction==='Necrons'?selected.map(currentNecronDetachment):isSpaceMarineFaction(faction)?selected.map(currentSpaceMarineDetachment):faction==='Aeldari'?selected.map(currentAeldariDetachment):faction==='Drukhari'?selected.map(currentDrukhariDetachment):faction==='Chaos Space Marines'?selected.map(currentCsmDetachment):faction==='Tyranids'?selected.map(currentTyranidDetachment):faction==='T’au Empire'?selected.map(currentTauDetachment):faction==='Adeptus Mechanicus'?selected.map(currentMechanicusDetachment):faction==='Death Guard'?selected.map(currentDeathGuardDetachment):faction==='Emperor’s Children'?selected.map(currentEcDetachment):faction==='Genestealer Cults'?selected.map(currentGscDetachment):selected;
 const entries=names.map(name=>available.find(d=>d.name===name));
 const spent=entries.reduce((sum,d)=>sum+(d?.dp||0),0);
 const limit=BATTLE_SIZES_2026[size].dp;
 const soloThreeDP=size==='Incursion'&&entries.length===1&&entries[0]?.dp===3;
 const budget=soloThreeDP?3:limit;
 const tagged=new Map<string,string>();
 let reason:string|undefined;
 for(const [i,entry] of entries.entries()){
  if(!entry){reason=names[i]+' is unavailable to '+faction+'.';break;}
  if(names.indexOf(entry.name)<i){reason='Choose '+entry.name+' only once.';break;}
  if(entry.tag){
   const other=tagged.get(entry.tag);
   if(other){reason=other+' and '+entry.name+' both have the '+entry.tag+' tag. Choose one.';break;}
   tagged.set(entry.tag,entry.name);
  }
 }
 if(!selected.length)reason='Select a detachment.';
 if(!reason&&spent>budget)reason=spent+' Detachment Points exceed the '+limit+' DP budget for '+size+'.';
 const dispositions=[...new Set(entries.flatMap(d=>d?[d.disposition,...(d.additionalDispositions??[])]:[]))];
 return {supported:true,spent,limit:budget,valid:!reason,reason,dispositions};
}
import {GK_DETACHMENTS} from './grey-knights-detachments.generated';
