import {expect,it} from 'vitest';
import {generate11thReminders} from '../src/reminders-11th';
import {setKnightGear} from '../src/knight-loadouts';
import {rosterCost2026} from '../src/datasheets-2026';
import {addSelectionUnit,newSelection,type ArmySelection} from '../src/catalog';
import {custodesCargoFits,eligibleCustodesPassengers} from '../src/custodes-transports';
import {instanceBodyguards} from '../src/leader-eligibility';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';

const build=(units:string[],detachment='Guardians of the Throne')=>individualArmy(units.reduce((a,u)=>addSelectionUnit(a,u),{...newSelection('Adeptus Custodes'),detachments2026:[detachment]} as ArmySelection));
const id=(unit:string)=>unit+'#1';
const withLeader=(army:ArmySelection,leader:string,body:string)=>setInstanceAttachment(army,id(leader),id(body));

// Core 20.01/23.01 and the current printed Aircraft keyword:
// https://wahapedia.ru/wh40k11ed/factions/adeptus-custodes/Ares-Gunship
// https://wahapedia.ru/wh40k11ed/factions/adeptus-custodes/Orion-Assault-Dropship
it('counts Ares compulsory reserves while keeping the non-Aircraft Orion optional when its cost fits',()=>{
 const ares=build(['Ares Gunship','Orion Assault Dropship','Shield-Captain']);
 const reserve=(a:ArmySelection)=>generate11thReminders(a).find(r=>r.title==='Declare Strategic Reserves');
 expect(rosterCost2026(ares).entries.find(e=>e.unit==='Ares Gunship')?.points).toBe(580);
 expect(reserve(ares)).toMatchObject({units:[id('Shield-Captain')],summary:expect.stringContaining('After compulsory Aircraft, 420 points remain')});
 const orion=reserve(build(['Orion Assault Dropship','Shield-Captain']))!;
 expect(orion.units).toEqual(['Orion Assault Dropship','Shield-Captain'].map(id));
 expect(orion.summary).not.toContain('After compulsory Aircraft');
});

it('resolves Orion mixed cargo and Coronus Jump Pack exclusions from unsplit legal formations',()=>{
 const orion='Orion Assault Dropship',coronus='Coronus Grav-Carrier',dread='Telemon Heavy Dreadnought',second='Contemptor-Galatus Dreadnought',body='Custodian Wardens',jump='Venatari with Kinetic Destroyers';
 const army=setInstanceModelCount(withLeader(build([orion,coronus,dread,second,'Trajann Valoris',body,jump,'Witchseeker Squad']),'Trajann Valoris',body),id(body),3);
 const [ship,grav]=expandRoster(army);
 expect(eligibleCustodesPassengers(army,ship).map(s=>s.id)).toEqual([dread,second,body,jump].map(id));
 expect(eligibleCustodesPassengers(army,grav).map(s=>s.id)).toEqual([id(body)]);
 for(const passenger of [body,jump])expect(custodesCargoFits(army,ship,[id(dread),id(passenger)])).toBe(true);
 expect(custodesCargoFits(army,ship,[id(dread),id(body),id(jump)])).toBe(false);
 expect(custodesCargoFits(army,ship,[id(body),id(jump)])).toBe(true);
 for(const ids of [[dread,second],[body,body],[body,'Trajann Valoris'],[dread,'Witchseeker Squad']])expect(custodesCargoFits(army,ship,ids.map(id))).toBe(false);
});

it('distinguishes the Sentinel formation shield from the Captain’s bearer-only damage reduction during allocation',()=>{
 const army=withLeader(build(['Sentinel Guard Sodality','Shield-Captain']),'Shield-Captain','Sentinel Guard Sodality');
 const cues=(a:ArmySelection)=>generate11thReminders(a).filter(r=>r.title==='Saving throws for attached formations');
 expect(cues(army).map(r=>r.window)).toEqual(['Movement','Shooting','Fight']);
 for(const r of cues(army)){
  expect(r.units).toEqual([id('Sentinel Guard Sodality')]);
  expect(r.summary).toMatch(/Precision.+visible Character group/);
  expect(r.summary).toMatch(/−1 Damage only to attacks allocated to the Captain/);
 }
 const axe=setKnightGear(army,id('Shield-Captain'),'Weapons','Castellan Axe');
 expect(cues(axe).every(r=>!r.summary.includes('−1 Damage'))).toBe(true);
 expect(cues(setInstanceAttachment(army,id('Shield-Captain'),null))).toEqual([]);
});

it('transfers Scouts to the Dedicated Rhino only with an entire eligible passenger formation',()=>{
 const units=['Anathema Psykana Rhino','Knight-Centura','Witchseeker Squad','Vigilator Squad'];
 const start=build(units), title='Anathema Psykana Rhino#1 · Scouts 7″';
 const mixed=withLeader(start,'Knight-Centura','Vigilator Squad');
 const onlyMixed={...mixed,instances:mixed.instances!.filter(s=>s.unit!=='Witchseeker Squad'),units:{'Anathema Psykana Rhino':1,'Knight-Centura':1,'Vigilator Squad':1}};
 expect(generate11thReminders(onlyMixed).some(r=>r.title===title)).toBe(false);
 expect(generate11thReminders(mixed).find(r=>r.title===title)?.units).toEqual([id('Anathema Psykana Rhino'),id('Witchseeker Squad')]);
 const allScouts=withLeader(start,'Knight-Centura','Witchseeker Squad');
 const scout=generate11thReminders(allScouts).find(r=>r.title===title);
 expect(scout?.units).toEqual([id('Anathema Psykana Rhino'),id('Witchseeker Squad')]);
 expect(scout?.summary).toContain('every model aboard');
});
