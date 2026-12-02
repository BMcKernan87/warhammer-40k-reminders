import {newSelection} from '../../src/catalog';
import {individualArmy,setInstanceAttachment} from '../../src/roster-instances';

export const detachmentUnits:Record<string,string[]> = {
  'Hand of the Dynasty': ['Immortals','Necron Warriors','Doomsday Ark'],
  'Skyshroud Spearhead': ['Tomb Blades','Lokhust Heavy Destroyers','Doomsday Ark'],
  "The Phaeron's Armoury": ['Obelisk','Doomsday Ark'],
  'Annihilation Legion': ['Skorpekh Destroyers','Flayed Ones','Lokhust Heavy Destroyers','Triarch Stalker'],
  'Awakened Dynasty': ['Doomsday Ark','Necron Warriors','Lokhust Heavy Destroyers'],
  'Canoptek Court': ['Canoptek Wraiths','Canoptek Doomstalker','Canoptek Scarab Swarms'],
  'Cryptek Conclave': ['Necron Warriors','Canoptek Doomstalker'],
  'Cursed Legion': ['Lokhust Heavy Destroyers','Skorpekh Lord','Skorpekh Destroyers','Canoptek Doomstalker'],
  'Hypercrypt Legion': ['Monolith','Deathmarks','Doomsday Ark'],
  'Obeisance Phalanx': ['Lychguard','Triarch Stalker','Triarch Praetorians'],
  'Pantheon of Woe': ['C’tan Shard of the Nightbringer','Doomsday Ark'],
  'Starshatter Arsenal': ['Lokhust Heavy Destroyers','Tomb Blades','Doomsday Ark'],
};

export function necronDetachmentArmy(detachment:string){
 const names=detachmentUnits[detachment];
 if(!names)throw Error('Missing Necron detachment army for '+detachment);
 let army=individualArmy({...newSelection('Necrons'),detachments2026:[detachment],units:Object.fromEntries(
  [...new Set(['Overlord','Immortals','Technomancer',...names])].map(name=>[name,1])
 ),warlordId:'Overlord#1'});
 army=setInstanceAttachment(army,'Overlord#1','Immortals#1');
 return setInstanceAttachment(army,'Technomancer#1','Immortals#1');
}
