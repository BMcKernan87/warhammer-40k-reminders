import {describe,it,expect} from 'vitest';
import {newSelection} from '../src/catalog';
import {individualArmy,setInstanceAttachment} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';
import {stratagemWindows} from '../scripts/import-stratagem-windows.mjs';
import source from '../data/necron-stratagem-windows.json';

const detachments:Record<string,string[]> = {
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
describe('matched-play Stratagem timing on an eligible Necron roster',()=>{
  it('reads phase-specific turn ownership from the WHEN clause even if the broad turn column says either',()=>{
    const {reaction}=stratagemWindows([{id:'r',name:'Reaction',turn:'Either player’s turn',description:'<b>WHEN:</b> Your opponent’s Shooting phase or the Fight phase, just after targets are selected.<br><b>TARGET:</b> One unit.'}]);
    expect(reaction.windows).toEqual({Shooting:['opponent','during'],Fight:['either','during']});
  });
});
