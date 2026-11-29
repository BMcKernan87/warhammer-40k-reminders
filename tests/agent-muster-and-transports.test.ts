import {describe,expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {agentTransports} from '../src/agent-transports';
import {rosterCost2026} from '../src/datasheets-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {availableUpgrades2026} from '../src/upgrades-2026';
import {agentExtremisPoints} from '../src/imperial-agent-detachments';

const roster=(units:Record<string,number>,det='Imperialis Fleet')=>individualArmy({...newSelection('Imperial Agents'),units,detachments2026:[det]});
describe('Imperial Agents roster constraints and formation reminders',()=>{
 it('respects the Bodyguard, Authority, capacity, prohibited models and unused ordinary transports',()=>{
  let a=roster({'Inquisitor':1,'Imperial Navy Breachers':1,'Imperial Rhino':1,'Inquisitorial Chimera':1,'Corvus Blackstar':1,'Vindicare Assassin':1});
  a=setInstanceAttachment(a,'Inquisitor#1','Imperial Navy Breachers#1');
  const transport=agentTransports(a);
  expect(transport.eligible.get('Imperial Rhino#1')).toEqual(['Imperial Navy Breachers#1']);
  expect(transport.eligible.get('Inquisitorial Chimera#1')).toEqual([]);
  expect(transport.eligible.get('Corvus Blackstar#1')).toEqual([]);
  expect(transport.dedicatedSatisfied).toBe(false);
  expect(agentTransports(roster({'Corvus Blackstar':1})).dedicatedSatisfied).toBe(true);
  expect(agentTransports(roster({'Inquisitorial Chimera':1,'Inquisitorial Agents':1})).dedicatedSatisfied).toBe(true);
 });
 it('counts both Gravis seats when a full Aquila team travels with its Inquisitor',()=>{
  let a=roster({'Aquila Kill Team':1,'Imperial Rhino':1,'Inquisitor':1});
  a=setInstanceAttachment(a,'Inquisitor#1','Aquila Kill Team#1');
  expect(agentTransports(a).dedicatedSatisfied).toBe(true);
  a=setInstanceModelCount(a,'Aquila Kill Team#1',10);
  expect(agentTransports(a).dedicatedSatisfied).toBe(false);
  a=setInstanceAttachment(a,'Inquisitor#1',null);
  expect(agentTransports(a).eligible.get('Imperial Rhino#1')).toContain('Aquila Kill Team#1');
 });
});
