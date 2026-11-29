// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {newSelection,addSelectionUnit,validateSelection,type ArmySelection} from '../src/catalog';
import {DETACHMENTS_2026,detachmentBudget,type BattleSize2026} from '../src/edition-2026';
import {individualArmy,expandRoster,setInstanceAttachment,setInstanceEquipment} from '../src/roster-instances';
import {selectUpgrade2026,UPGRADES_2026} from '../src/upgrades-2026';
import {NECRON_ENHANCEMENT_POINTS,PANTHEON_BINDINGS} from '../src/necron-enhancement-points';
import {generate11thReminders} from '../src/reminders-11th';
import {rosterCost2026} from '../src/datasheets-2026';
import {initialStore,createProfile} from '../src/profiles';
import {openSavedArmies,storeSavedArmies} from '../src/saved-armies';

const force=(detachment:string,...units:string[]):ArmySelection=>individualArmy({...units.reduce((a,u)=>addSelectionUnit(a,u),newSelection('Necrons')),detachments2026:[detachment]});
const id=(name:string)=>name+'#1';
const rows=(a:ArmySelection,name:string)=>generate11thReminders(a).filter(r=>name==='Enlivened Sentinels'?r.id.startsWith('11e-scout-')&&r.summary.includes(name):r.title.includes(' · '+name));
const records=Object.keys(NECRON_ENHANCEMENT_POINTS).map(name=>UPGRADES_2026.find(u=>u.faction==='Necrons'&&u.name===name)!);

describe('Necron detachment and enhancement selection-to-sheet release contract',()=>{
 it('covers all 38 ordinary enhancements plus four mandatory Pantheon bindings',()=>{
  expect(records).toHaveLength(38);
  expect(records.every(Boolean)).toBe(true);
  expect(Object.keys(PANTHEON_BINDINGS)).toHaveLength(4);
 });
});
