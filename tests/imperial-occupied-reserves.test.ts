// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection} from '../src/catalog';
import {rosterCost2026} from '../src/datasheets-2026';
import {selectCustodesWarlord} from '../src/custodes-muster';
import {selectGreyKnightsWarlord} from '../src/grey-knights-muster';
import {selectMechanicusWarlord} from '../src/mechanicus-muster';
import {generate11thReminders} from '../src/reminders-11th';
import {rosterFindings} from '../src/roster-findings';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {agentTransports} from '../src/agent-transports';

const id=(unit:string)=>unit+'#1';
const row=(army:ArmySelection)=>generate11thReminders(army).find(r=>r.title==='Declare Strategic Reserves')!;
function build(faction:ArmySelection['faction'],detachment:string,size:ArmySelection['battleSize2026'],units:string[]){
 return units.reduce((a,u)=>addSelectionUnit(a,u),individualArmy({...newSelection(faction),battleSize2026:size,detachments2026:[detachment]}));
}
function legal(army:ArmySelection,points:number){
 expect(rosterCost2026(army).total).toBe(points);
 expect(rosterFindings(army).filter(f=>f.severity==='error')).toEqual([]);
}

it('uses distinct seated formations and paid aircraft in a legal 1,000-point Grey Knights army',()=>{
 const hawk='Stormhawk Interceptor',strike='Strike Squad',purgation='Purgation Squad',grand='Grand Master',chaplain='Brotherhood Chaplain';
 let a=build('Grey Knights','Brotherhood Strike','Incursion',[hawk,hawk,'Rhino','Razorback',strike,purgation,grand,chaplain]);
 a=selectGreyKnightsWarlord(setInstanceModelCount(a,id(strike),10),id(grand));
 legal(a,1000);
 const r=row(a);
 expect(r.units?.slice().sort()).toEqual([id(chaplain),id(grand)].sort());
 for(const entry of ['180 points remain','Rhino#1 (640 points)','Razorback#1 (510 points)','Strike Squad#1 (640 points)','Purgation Squad#1 (510 points)'])expect(r.summary).toContain(entry);
 const reversed={...a,instances:a.instances!.slice().reverse()};
 expect(row(reversed).units?.slice().sort()).toEqual(r.units?.slice().sort());
 const smaller=setInstanceModelCount(a,id(strike),5),atTwoThousand=row({...a,battleSize2026:'Strike Force'});
 expect(row(smaller).summary).toContain('Rhino#1 (505 points)');
 for(const unit of ['Rhino','Razorback',strike,purgation])expect(atTwoThousand.units).toContain(id(unit));
 expect(atTwoThousand.units).not.toContain(id(hawk));
});

it('counts the joined Marshal and excludes a cheap Skatros from a legal 1,000-point Dunerider declaration',()=>{
 const jet='Archaeopter Stratoraptor',boat='Skorpius Dunerider',rangers='Skitarii Rangers',marshal='Skitarii Marshal',sniper='Sydonian Skatros',cawl='Belisarius Cawl',dragoons='Sydonian Dragoons With Taser Lances';
 let a=build('Adeptus Mechanicus','Skitarii Hunter Cohort','Incursion',[jet,jet,boat,rangers,marshal,sniper,cawl,dragoons]);
 a=setInstanceModelCount(a,id(dragoons),3);
 a=selectMechanicusWarlord(setInstanceAttachment(a,id(marshal),id(rangers)),id(cawl));
 legal(a,1000);
 const r=row(a);
 expect(r.summary).toContain('130 points remain');
 expect(r.summary).toContain('Skorpius Dunerider#1 (565 points)');
 expect(r.summary).toContain('Skitarii Rangers#1 (565 points)');
 expect(r.units).toEqual([id(sniper)]);
 expect(row({...a,battleSize2026:'Strike Force'}).units).toEqual(expect.arrayContaining([id(boat),id(rangers)]));
});

it('uses one Sisters formation for its Rhino and the actual Aircraft keyword in a legal 2,000-point Custodes army',()=>{
 const ares='Ares Gunship',orion='Orion Assault Dropship',rhino='Anathema Psykana Rhino',centura='Knight-Centura',sisters='Prosecutor Squad',trajann='Trajann Valoris',wardens='Custodian Wardens';
 let a=build('Adeptus Custodes','Null Maiden Vigil','Strike Force',[ares,orion,rhino,centura,sisters,trajann,wardens]);
 a=setInstanceModelCount(a,id(wardens),3);
 a=setInstanceAttachment(setInstanceAttachment(a,id(centura),id(sisters)),id(trajann),id(wardens));
 a=selectCustodesWarlord(a,id(trajann));
 legal(a,2000);
 expect(row(a)).toMatchObject({units:[id(rhino),id(sisters)],summary:expect.stringContaining('420 points remain')});
 const second=addSelectionUnit(a,rhino);
 expect(row(second).units).toEqual([]);
 expect(rosterFindings(second).some(f=>f.severity==='error')).toBe(true);
});

it('matches native and assigned transports on the same sheet without lending a faction passenger to an allied vehicle',()=>{
 const jet='Stormhawk Interceptor',squad='Strike Squad',agents='Inquisitorial Agents',ally='Imperial Rhino';
 const a=build('Grey Knights','Brotherhood Strike','Incursion',[jet,jet,'Rhino',ally,squad,agents,'Grand Master']);
 const r=row(a);
 expect(r.units).toEqual(expect.arrayContaining([id(ally),id(agents),id('Grand Master')]));
 expect(r.units).not.toContain(id('Rhino'));
 expect(r.summary).toContain('Rhino#1 (515 points)');
 expect(r.summary).toContain('Strike Squad#1 (515 points)');
});

it('prices both halves once and withholds an exact value for only one part of an assigned Sisters formation',()=>{
 const imm='Sisters of Battle Immolator',sisters='Sisters of Battle Squad',rhino='Imperial Rhino',jet='Stormhawk Interceptor';
 const a=build('Grey Knights','Brotherhood Strike','Incursion',[jet,jet,imm,rhino,sisters,'Grand Master']);
 const r=row(a);
 expect(r.units).toEqual([id('Grand Master')]);
 expect(r.summary).toContain('They may fit with one part of a Sisters squad aboard');
 expect(r.summary).toContain('before reserving '+id(imm)+', '+id(rhino));
 expect(r.summary).toContain(id(sisters)+' (600 points)');
 expect(r.summary).not.toMatch(/55 points per half|half costs 55/);
 const larger=row({...a,battleSize2026:'Strike Force'});
 for(const unit of [imm,rhino,sisters])expect(larger.units).toContain(id(unit));
 const native=build('Imperial Agents','Imperialis Fleet','Incursion',[imm,rhino,sisters,'Inquisitor']);
 const joined=setInstanceAttachment(native,id('Inquisitor'),id(sisters));
 expect(agentTransports(joined).reserveSplits.some(s=>s.anchor===id(imm)&&s.companion===id(rhino)&&s.aboard.includes(id('Inquisitor')))).toBe(true);
 expect(row(joined).units).toEqual(expect.arrayContaining([id(imm),id(rhino),id(sisters)]));
});
