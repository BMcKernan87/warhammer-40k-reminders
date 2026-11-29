// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {astraMusterUnits,astraMilitarumKeywords,astraWarlordCandidates,resolvedAstraWarlord} from '../src/astra-muster-data';
import {astraProtectorHosts,setAstraProtector} from '../src/astra-protectors';
import {astraFormationGroups,astraCargoFormations,astraEmbarkationReminders} from '../src/astra-transports';
import {ASTRA_SHEETS} from '../src/astra-militarum-data';
import {rosterCost2026,verifiedUnitSizes2026} from '../src/datasheets-2026';
import {knightJoinedBodyguard} from '../src/leader-eligibility';
import {autoAttachUnambiguousInstances,individualArmy,removeRosterInstance,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {availableUpgrades2026,selectUpgrade2026} from '../src/upgrades-2026';

const build=(units:string[],detachment='Combined Arms',size:ArmySelection['battleSize2026']='Strike Force')=>{
 let army=individualArmy({...newSelection('Astra Militarum'),battleSize2026:size,detachments2026:[detachment]});
 for(const unit of units)army=addSelectionUnit(army,unit);
 return army;
};
const id=(unit:string)=>unit+'#1';
const find=(a:ArmySelection,unit:string)=>a.instances!.find(s=>s.unit===unit)!;
const eligible=(a:ArmySelection,carrier:string)=>astraCargoFormations(a,find(a,carrier)).map(g=>g.root.unit);

it('musters and calculates every verified size at the printed next points bracket for each of the 72 current sheets',()=>{
 expect(ASTRA_SHEETS).toHaveLength(72);
 for(const sheet of ASTRA_SHEETS){
  const a=build([sheet.unit]),sizes=verifiedUnitSizes2026(a,sheet.unit)!;
  for(const size of sizes){
   const configured=setInstanceModelCount(a,id(sheet.unit),size);
   expect(validateSelection(configured)).toBe(true);
   const entry=rosterCost2026(configured).entries[0],bracket=sheet.sizes.find(n=>n>=size)!;
   expect(entry.points).toBe(sheet.pointsBySize![bracket]+(entry.wargearPoints??0));
  }
 }
});
it('permits two Leaders on the four specified bodyguards, never two command squads or a second Leader on Kasrkin',()=>{
 for(const [body,command] of [['Cadian Shock Troops','Cadian Command Squad'],['Death Korps Of Krieg','Krieg Command Squad'],['Catachan Jungle Fighters','Catachan Command Squad'],['Tempestus Scions','Militarum Tempestus Command Squad']]){
  let a=build([body,command,command,'Commissar','Primaris Psyker']);
  a=setInstanceAttachment(a,id(command),id(body));a=setInstanceAttachment(a,id('Commissar'),id(body));
  expect(knightJoinedBodyguard(a,find(a,command))?.unit).toBe(body);
  expect(()=>setInstanceAttachment(a,id('Primaris Psyker'),id(body))).toThrow();
  a=setInstanceAttachment(a,id('Commissar'),null);
  expect(()=>setInstanceAttachment(a,command+'#2',id(body))).toThrow();
  a=setInstanceAttachment(a,id(command),null);a=setInstanceAttachment(a,id('Primaris Psyker'),id(body));a=setInstanceAttachment(a,id('Commissar'),id(body));
  expect(astraFormationGroups(a).find(g=>g.root.unit===body)?.members).toHaveLength(3);
 }
 let kas=build(['Kasrkin','Commissar','Cadian Castellan']);
 kas=setInstanceAttachment(kas,id('Commissar'),id('Kasrkin'));
 expect(()=>setInstanceAttachment(kas,id('Cadian Castellan'),id('Kasrkin'))).toThrow();
});
it('requires the correct seats and model faction for every passenger and transfers the Protector transport exception',()=>{
 let a=build(['Taurox Prime','Chimera','Stormlord','Militarum Tempestus Command Squad','Tempestus Scions','Ogryn Bodyguard','Ogryn Squad','Cyclops Demolition Vehicle','Cadian Command Squad','Commissar']);
 a=setAstraProtector(a,id('Ogryn Bodyguard'),id('Militarum Tempestus Command Squad'));
 expect(eligible(a,'Taurox Prime')).toEqual(expect.arrayContaining(['Militarum Tempestus Command Squad','Tempestus Scions','Commissar']));
 expect(eligible(a,'Taurox Prime')).not.toEqual(expect.arrayContaining(['Cadian Command Squad']));
 expect(eligible(a,'Chimera')).toContain('Cyclops Demolition Vehicle');
 a=setInstanceAttachment(a,id('Militarum Tempestus Command Squad'),id('Tempestus Scions'));
 expect(eligible(a,'Taurox Prime')).not.toContain('Tempestus Scions');
 expect(eligible(a,'Stormlord')).toContain('Tempestus Scions');
 a=setInstanceModelCount(a,id('Ogryn Squad'),6);
 expect(eligible(a,'Chimera')).not.toContain('Ogryn Squad');
 expect(eligible(a,'Stormlord')).toContain('Ogryn Squad');
 expect(astraEmbarkationReminders(a).find(r=>r.title==='Taurox Prime#1 · Declare passengers')?.summary).not.toContain('Tempestus Scions#1');
});
