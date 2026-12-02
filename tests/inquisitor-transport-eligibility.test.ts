// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type Faction} from '../src/catalog';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';

const agent='Inquisitor';
function attached(faction:Faction,body:string,...transports:string[]){
 let army=individualArmy(newSelection(faction));
 for(const unit of [agent,body,...transports])army=addSelectionUnit(army,unit);
 return setInstanceAttachment(army,agent+'#1',body+'#1');
}
function authority(army:ReturnType<typeof attached>){
 return generate11thReminders(army).filter(r=>r.title===agent+'#1 · Authority of the Inquisition');
}

it.each([
 ['Adeptus Custodes','Custodian Guard Sodality','Coronus Grav-Carrier'],
 ['Grey Knights','Strike Squad','Rhino'],
 ['Astra Militarum','Cadian Shock Troops','Chimera'],
 ['Space Marines','Intercessor Squad','Impulsor'],
] as const)('names the fitting %s transport in both embarkation windows',(faction,body,carrier)=>{
 const army=attached(faction,body,carrier);
 const rows=authority(army);
 expect(rows.map(r=>r.window)).toEqual(['Pre-battle','Movement']);
 for(const row of rows){
  expect(row.units).toEqual([body+'#1',agent+'#1']);
  expect(row.summary).toContain('whole formation fits in '+carrier+'#1');
 }
 expect(authority(setInstanceAttachment(army,agent+'#1',null))).toEqual([]);
});

it('drops a Guard Chimera when a twenty-model squad and its Inquisitor exceed the available seats',()=>{
 const body='Cadian Shock Troops',army=attached('Astra Militarum',body,'Chimera');
 expect(authority(army)).toHaveLength(2);
 expect(authority(setInstanceModelCount(army,body+'#1',20))).toEqual([]);
});

it.each([
 ['Adepta Sororitas','Battle Sisters Squad','Sororitas Rhino','Immolator'],
 ['Imperial Agents','Sisters of Battle Squad','Imperial Rhino','Sisters of Battle Immolator'],
] as const)('shows which %s vehicle needs the Inquisitor’s actual split half',(faction,body,rhino,immolator)=>{
 const rows=authority(attached(faction,body,rhino,immolator));
 expect(rows).toHaveLength(2);
 for(const row of rows){
  expect(row.summary).toContain('whole formation fits in '+rhino+'#1.');
  expect(row.summary).toContain('only with the half it joins');
  expect(row.summary).toContain(immolator+'#1');
  expect(row.summary).not.toContain('whole formation fits in '+immolator);
 }
});
