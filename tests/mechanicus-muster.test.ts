// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {rosterCost2026,verifiedUnitSizes2026} from '../src/datasheets-2026';
import {MECHANICUS_SHEETS} from '../src/mechanicus-data';
import {mechanicusMusterUnits} from '../src/mechanicus-army-data';
import {mechanicusKeywords} from '../src/mechanicus-keywords';
import {mechanicusCargoFits,mechanicusCargoFormations,mechanicusFormations} from '../src/mechanicus-transports';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {assignedAgentReminders} from '../src/assigned-agent-reminders';
import {instanceBodyguards,rosterAttachmentRole} from '../src/leader-eligibility';
import {detachmentBudget} from '../src/edition-2026';
import {initialStore} from '../src/profiles';
import {openSavedArmies} from '../src/saved-armies';
import {generate11thReminders} from '../src/reminders-11th';

const id=(unit:string,n=1)=>unit+'#'+n;
function build(units:string[],size:ArmySelection['battleSize2026']='Strike Force',detachments=['Rad-Zone Corps']){
 let army=individualArmy({...newSelection('Adeptus Mechanicus'),detachments2026:detachments,battleSize2026:size});
 for(const unit of units)army=addSelectionUnit(army,unit);
 return army;
}
const squad=(army:ArmySelection,unit:string,n=1)=>army.instances!.find(s=>s.id===id(unit,n))!;
const join=(army:ArmySelection,leader:string,body:string)=>setInstanceAttachment(army,id(leader),id(body));

it.each(MECHANICUS_SHEETS.map(s=>[s.unit,s] as const))('%s resolves every legal model count through the native roster and published point bracket',(unit,sheet)=>{
 const army=build([unit]);
 for(const models of verifiedUnitSizes2026(army,unit)!){
  const selected=setInstanceModelCount(army,id(unit),models);
  expect(validateSelection(selected)).toBe(true);
  const entry=rosterCost2026(selected).entries[0];
  expect(entry.points!-(entry.wargearPoints??0)).toBe(sheet.pointsBySize![sheet.sizes.find(n=>n>=models)!]);
 }
});
it('counts every attached model against the Dunerider twelve and Transvector eleven seats',()=>{
 let army=build(['Tech-priest Dominus','Skitarii Marshal','Skitarii Rangers','Skorpius Dunerider','Archaeopter Transvector','Inquisitor']);
 army=join(join(army,'Tech-priest Dominus','Skitarii Rangers'),'Skitarii Marshal','Skitarii Rangers');
 const dunerider=squad(army,'Skorpius Dunerider'),transvector=squad(army,'Archaeopter Transvector');
 expect(mechanicusCargoFormations(army,dunerider).find(g=>g.root.unit==='Skitarii Rangers')?.spaces).toBe(12);
 expect(mechanicusCargoFormations(army,transvector).map(g=>g.root.unit)).not.toContain('Skitarii Rangers');
 expect(mechanicusCargoFits(army,dunerider,[id('Skitarii Rangers')])).toBe(true);
 expect(mechanicusCargoFits(army,dunerider,[id('Skitarii Rangers'),id('Skitarii Rangers')])).toBe(false);
 army=setInstanceAttachment(army,id('Tech-priest Dominus'),null);army=setInstanceAttachment(army,id('Skitarii Marshal'),null);
 army=join(army,'Inquisitor','Skitarii Rangers');
 expect(mechanicusCargoFormations(army,transvector).find(g=>g.root.unit==='Skitarii Rangers')?.spaces).toBe(11);
});
it('applies the actual Amplificator grant to its whole formation without granting it to a duplicate squad',()=>{
 let army=join(build(['Tech-priest Dominus','Fulgurite Electro-priests','Fulgurite Electro-priests','Archaeopter Transvector'],'Strike Force',['Eradication Cohort']),'Tech-priest Dominus','Fulgurite Electro-priests');
 army=selectUpgrade2026(army,id('Tech-priest Dominus'),'Martial Signatum Amplificator');
 expect(mechanicusKeywords(army,squad(army,'Fulgurite Electro-priests'),'Fulgurite Electro-Priest')).toContain('SKITARII');
 expect(mechanicusKeywords(army,squad(army,'Fulgurite Electro-priests',2))).not.toContain('SKITARII');
 const ids=mechanicusCargoFormations(army,squad(army,'Archaeopter Transvector')).map(g=>g.root.id);
 expect(ids).toContain(id('Fulgurite Electro-priests'));expect(ids).not.toContain(id('Fulgurite Electro-priests',2));
 const legacy={...army,upgrades2026:undefined,instances:army.instances!.map(s=>s.unit==='Tech-priest Dominus'?{...s,enhancement:'Martial Signatum Amplificator'}:s)};
 expect(mechanicusKeywords(legacy,squad(legacy,'Fulgurite Electro-priests'))).toContain('SKITARII');
 army=setInstanceAttachment(army,id('Tech-priest Dominus'),null);
 expect(mechanicusKeywords(army,squad(army,'Fulgurite Electro-priests'))).not.toContain('SKITARII');
});
it('keeps DATA-PSALM combinations exclusive and names actual Recon recipients',()=>{
 expect(detachmentBudget('Adeptus Mechanicus',['Data-Psalm Conclave','Luminen Auto-choir'],'Strike Force').valid).toBe(false);
 const army=build(['Skitarii Rangers','Skitarii Vanguard'],'Strike Force',['Cohort Acquisitus']);
 expect(mechanicusKeywords(army,squad(army,'Skitarii Rangers'))).toContain('RECON AUGURY');
 expect(mechanicusKeywords(army,squad(army,'Skitarii Vanguard'))).not.toContain('RECON AUGURY');
});
it('deducts compulsory Aircraft from optional starting reserves while keeping Transvector optional',()=>{
 const army=build(['Tech-priest Dominus','Archaeopter Fusilave','Archaeopter Transvector'],'Incursion');
 const reserve=generate11thReminders(army).find(r=>r.title==='Declare Strategic Reserves')!;
 expect(reserve.summary).toContain('After compulsory Aircraft, 340 points remain');
 expect(reserve.units).not.toContain(id('Archaeopter Fusilave'));
 expect(reserve.units).toContain(id('Archaeopter Transvector'));
});
it('includes native Battleline in an allied Rogue Trader redeployment reminder',()=>{
 const army=build(['Tech-priest Dominus','Skitarii Rangers','Rogue Trader Entourage']);
 expect(assignedAgentReminders(army).find(r=>r.title.endsWith('Warrant of Trade'))?.units).toContain(id('Skitarii Rangers'));
});
it('retains allied weapon and Hit effects only during a permitted normal return-fire reaction',()=>{
 const army=join(build(['Inquisitor Greyfax','Skitarii Rangers'],'Strike Force',['Eradication Cohort']),'Inquisitor Greyfax','Skitarii Rangers');
 const rows=assignedAgentReminders(army);
 expect(rows.find(r=>r.title.endsWith('No Mercy')&&r.window==='Shooting'&&r.turn==='opponent')?.summary).toContain('Analytic Reprisals');
 expect(rows.some(r=>r.title.endsWith('No Mercy')&&r.window==='Movement')).toBe(false);
 expect(rows.find(r=>r.id.endsWith('weapons-Shooting-mechanicus-reaction'))?.summary).toContain('surviving models');
 expect(assignedAgentReminders({...army,detachments2026:['Rad-Zone Corps']}).some(r=>r.id.endsWith('mechanicus-reaction'))).toBe(false);
});
