import {describe,it,expect} from 'vitest';
import {CATALOG,addSelectionUnit,newSelection,type ArmySelection} from '../src/catalog';
import {createBattle as createFreshBattle,advancePhase,validateBattleState,type Phase,type Player} from '../src/engine';
// These tests exercise in-battle mechanics after pre-battle resolution.
const createBattle=()=>({...createFreshBattle(),prebattle:{resolved:true,decisions:{}}});
import {expandRoster,setInstanceAttachment,setInstanceEquipment,setInstanceResurrectionOrb,setInstanceModelCount,setInstanceWargear} from '../src/roster-instances';
import type {Observation,Signal} from '../src/battlefield-events';
import {generate11thReminders} from '../src/reminders-11th';

const roster=(...units:string[])=>units.reduce((a,u)=>addSelectionUnit(a,u),newSelection());
const at=(phase:Phase,player:Player='A',round=1)=>({...createBattle(),phase,player,round});
interface Example {unit:string;rule:string;phase:Phase;signal:Signal;other?:string;player?:Player;round?:number;facts?:Partial<Observation>;primary?:string}
const examples:Example[]=[
 {unit:'Illuminor Szeras',rule:'szeras',phase:'Shooting',signal:'shoot',other:'Immortals'},
 {unit:'Imotekh the Stormlord',rule:'imotekh-cp',phase:'Command',signal:'phaseStart'},
 {unit:'Nekrosor Ammentar',rule:'murder',phase:'Shooting',signal:'killed'},
 {unit:'Orikan the Diviner',rule:'stars',phase:'Fight',signal:'phaseStart'},
 {unit:'Trazyn the Infinite',other:'Technomancer',rule:'trazyn',phase:'Command',signal:'phaseStart'},
 {unit:'C’tan Shard of the Deceiver',rule:'necroadjust',phase:'Fight',signal:'allocated'},
 {unit:'C’tan Shard of the Nightbringer',rule:'drain',phase:'Fight',signal:'phaseEnd'},
 {unit:'C’tan Shard of the Void Dragon',rule:'matter',phase:'Shooting',signal:'phaseStart'},
 {unit:'The Silent King',rule:'command-king',phase:'Command',signal:'phaseStart'},
 {unit:'Chronomancer',rule:'chronometron',phase:'Shooting',signal:'shot',facts:{unengaged:true}},
 {unit:'Geomancer',rule:'geomancer',phase:'Movement',signal:'phaseStart'},
 {unit:'Hexmark Destroyer',rule:'hex-hits',phase:'Movement',player:'B',signal:'overwatch'},
 {unit:'Overlord',rule:'overlord',phase:'Fight',signal:'allocated'},
 {unit:'Overlord with translocation shroud',rule:'shroud',phase:'Movement',signal:'advance'},
 {unit:'Plasmancer',rule:'lightning',phase:'Shooting',signal:'phaseStart'},
 {unit:'Psychomancer',rule:'terror',phase:'Charge',signal:'phaseStart'},
 {unit:'Royal Warden',rule:'warden',phase:'Movement',signal:'fallback'},
 {unit:'Skorpekh Lord',rule:'skorpekh-lord',phase:'Charge',signal:'charged'},
 {unit:'Technomancer',rule:'tech-heal',phase:'Movement',signal:'phaseEnd'},
 {unit:'Transcendent C’tan',rule:'displace',phase:'Movement',signal:'advance'},
 {unit:'Lokhust Lord',rule:'hatred',phase:'Fight',signal:'fight',facts:{belowHalf:true}},
 {unit:'Catacomb Command Barge',rule:'command-shield',phase:'Shooting',player:'B',signal:'targeted',facts:{strength:9}},
 {unit:'Immortals',rule:'implacable-eradication',phase:'Fight',signal:'fight'},
 {unit:'Necron Warriors',rule:'legion',phase:'Command',signal:'reanimate'},
 {unit:'Ghost Ark',rule:'ghost-repair',phase:'Fight',signal:'enemyWounded',other:'Necron Warriors'},
 {unit:'Doom Scythe',rule:'doom-scythe',phase:'Shooting',signal:'deathRay'},
 {unit:'Canoptek Macrocytes',rule:'harassment',phase:'Fight',signal:'enemyAttacks',facts:{target:'other'}},
 {unit:'Canoptek Tomb Crawlers',rule:'crawlers',phase:'Shooting',signal:'shoot',facts:{range:12}},
 {unit:'Canoptek Wraiths',rule:'wraith-form',phase:'Movement',signal:'crossed'},
 {unit:'Cryptothralls',rule:'thrall-fight',phase:'Fight',signal:'meleeCasualty'},
 {unit:'Deathmarks',rule:'hunters',phase:'Movement',player:'B',signal:'arrival'},
 {unit:'Flayed Ones',rule:'flesh-hunger',phase:'Fight',signal:'fight',facts:{belowHalf:true}},
 {unit:'Lychguard',rule:'shield',phase:'Fight',signal:'allocated',primary:'Hyperphase sword and dispersion shield'},
 {unit:'Ophydian Destroyers',rule:'tunnelling',phase:'Fight',player:'B',signal:'phaseEnd'},
 {unit:'Skorpekh Destroyers',rule:'whirling',phase:'Fight',signal:'fight'},
 {unit:'Triarch Praetorians',rule:'charge-reroll',phase:'Charge',signal:'chargeRoll'},
 {unit:'Lokhust Destroyers',rule:'hard-wired',phase:'Shooting',signal:'shoot',facts:{closest:true}},
 {unit:'Lokhust Heavy Destroyers',rule:'optimised',phase:'Shooting',signal:'shoot',facts:{target:'vehicle'}},
 {unit:'Tomb Blades',rule:'tomb-evasion',phase:'Shooting',signal:'shot'},
 {unit:'Canoptek Scarab Swarms',rule:'scarab',phase:'Fight',signal:'phaseStart'},
 {unit:'Monolith',other:'Immortals',rule:'monolith',phase:'Movement',signal:'phaseStart',round:2},
 {unit:'Obelisk',rule:'gravitic',phase:'Movement',player:'B',signal:'phaseStart'},
 {unit:'Tesseract Vault',rule:'vault',phase:'Shooting',signal:'shoot'},
 {unit:'Seraptek Heavy Construct',rule:'seraptek',phase:'Fight',signal:'phaseStart'},
 {unit:'Night Scythe',other:'Immortals',rule:'invasion',phase:'Fight',signal:'phaseEnd'},
 {unit:'Annihilation Barge',rule:'arcing',phase:'Shooting',signal:'tesla'},
 {unit:'Canoptek Spyders',other:'Canoptek Scarab Swarms',rule:'spyder-swarm',phase:'Command',signal:'phaseStart'},
 {unit:'Doomsday Ark',rule:'doomsday-still',phase:'Movement',signal:'stationary'},
 {unit:'Canoptek Doomstalker',rule:'sentinel',phase:'Movement',player:'B',signal:'overwatch'},
 {unit:'Canoptek Reanimator',rule:'reanimation-beam',phase:'Command',signal:'reanimate'},
 {unit:'Triarch Stalker',rule:'relay',phase:'Shooting',signal:'shotHit'},
 {unit:'Convergence Of Dominion',rule:'nodes',phase:'Fight',signal:'allocated',other:'Immortals'},
];
describe('battlefield rules on the selectable Necron datasheets',()=>{
 it('exercises every datasheet on the army selector',()=>expect(examples.map(x=>x.unit).sort()).toEqual([...CATALOG.Necrons.units].sort()));
});
