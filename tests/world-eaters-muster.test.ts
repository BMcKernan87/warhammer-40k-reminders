// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {rosterCost2026} from '../src/datasheets-2026';
import {knightJoinedBodyguard} from '../src/leader-eligibility';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {worldEatersCargoFormations,worldEatersTransportReminders,worldEatersUnitLimit,worldEatersWarlordCandidates,selectWorldEatersWarlord} from '../src/world-eaters-muster';
import {worldEatersKeywords} from '../src/world-eaters-data';
const build=(units:string[],detachment='Berzerker Warband',size:ArmySelection['battleSize2026']='Incursion')=>{
 let a:ArmySelection=individualArmy({...newSelection('World Eaters'),battleSize2026:size,detachments2026:[detachment]});
 for(const u of units)a=addSelectionUnit(a,u);
 return a;
};
const id=(unit:string)=>unit+'#1';
const find=(a:ArmySelection,unit:string)=>a.instances!.find(s=>s.unit===unit)!;
it('fits unjoined Infantry and correctly counts or excludes each heavy or mounted member of the whole selected formation',()=>{
 const a=build(['Chaos Rhino','Chaos Land Raider','Khorne Berzerkers','Khârn The Betrayer','Chaos Terminators','Eightbound','Lord Invocatus','Jakhals']);
 const kharn=setInstanceAttachment(a,id('Khârn The Betrayer'),id('Khorne Berzerkers'));
 const formed=setInstanceAttachment(kharn,id('Lord Invocatus'),id('Eightbound'));
 const rhino=find(formed,'Chaos Rhino'),land=find(formed,'Chaos Land Raider');
 const can=(army:ArmySelection,carrier:typeof rhino)=>worldEatersCargoFormations(army,carrier).map(g=>[g.body.id,g.spaces]);
 expect(can(formed,rhino)).toContainEqual([id('Khorne Berzerkers'),11]);
 expect(can(formed,rhino)).not.toContainEqual([id('Chaos Terminators'),10]);
 expect(can(formed,land)).toContainEqual([id('Chaos Terminators'),10]);
 expect(can(formed,land).some(([unit])=>unit===id('Eightbound'))).toBe(false);
 const foot=setInstanceAttachment(formed,id('Lord Invocatus'),null);
 expect(can(foot,land)).toContainEqual([id('Eightbound'),6]);
 expect(can(foot,rhino).some(([unit])=>unit===id('Eightbound'))).toBe(false);
 const large=setInstanceModelCount(foot,id('Chaos Terminators'),8);
 expect(can(large,land).some(([unit])=>unit===id('Chaos Terminators'))).toBe(false);
 const rows=worldEatersTransportReminders(formed);
 expect(rows.find(r=>r.id==='11e-world-eaters-transport-'+rhino.id)?.summary).toMatch(/must start.*12 World Eaters Infantry.*Khorne Berzerkers#1 \(11 spaces\)/);
 expect(rows.find(r=>r.id==='11e-world-eaters-disembark-'+land.id)?.units).not.toContain(id('Eightbound'));
});
it('applies the selected bearer’s Butcher Lord links, Brazen Engines Daemon keyword, and Cult of Blood Battleline limit',()=>{
 let a=build(['Master of Executions','Goremongers','Jakhals'],'Cult of Blood');
 const leader=find(a,'Master of Executions');
 expect(()=>setInstanceAttachment(a,leader.id,id('Jakhals'))).toThrow();
 a=selectUpgrade2026(a,leader.id,'Butcher Lord');
 expect(setInstanceAttachment(a,leader.id,id('Jakhals')).instances?.find(s=>s.id===leader.id)?.attachedTo).toBe(id('Jakhals'));
 expect(worldEatersUnitLimit(a,'Goremongers')).toBe(4);
 expect(worldEatersUnitLimit({...a,detachments2026:['Berzerker Warband']},'Goremongers')).toBe(2);
 const b=build(['Chaos Rhino','Jakhals','Master of Executions'],'Brazen Engines');
 expect(worldEatersKeywords(b,find(b,'Chaos Rhino'))).not.toContain('DAEMON');
 expect(worldEatersKeywords(selectUpgrade2026(b,id('Chaos Rhino'),'Murder-Forged Entity'),find(b,'Chaos Rhino'))).toContain('DAEMON');
});
