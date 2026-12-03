// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {individualArmy,setInstanceAttachment} from '../src/roster-instances';

const id=(unit:string,n=1)=>unit+'#'+n;
function build(faction:ArmySelection['faction'],detachment:string,units:string[]){
 return units.reduce((army,unit)=>addSelectionUnit(army,unit),individualArmy({...newSelection(faction),battleSize2026:'Incursion',detachments2026:[detachment]}));
}
const reserve=(army:ArmySelection)=>generate11thReminders(army).find(row=>row.title==='Declare Strategic Reserves')!;

it.each([
 ['Adepta Sororitas','Hallowed Martyrs','Immolator','Battle Sisters Squad'],
 ['Drukhari','Realspace Raiders','Venom','Kabalite Warriors'],
 ['Aeldari','Devoted of Ynnead','Ynnari Venom','Ynnari Kabalite Warriors'],
 ['Leagues of Votann','Dêlve Assault Shift','Sagitaur','Hearthkyn Warriors'],
] as const)('%s counts a complete split formation once when its Dedicated Transport starts in reserves',(faction,detachment,transport,body)=>{
 const army=build(faction,detachment,[transport,body]);
 const row=reserve(army);
 expect(row.units).toEqual(expect.arrayContaining([id(transport),id(body)]));
 expect(row.summary).toContain('Count the original roster cost once when all its parts start in reserves');
 expect(row.summary).not.toMatch(/half costs|points per half/);
});

it('does not reuse one Genestealer Cults formation to occupy two Goliath Trucks',()=>{
 const acolytes='Acolyte Hybrids With Autopistols';
 const one=build('Genestealer Cults','Ascension Day',["Goliath Truck","Goliath Truck",acolytes]);
 expect(reserve(one).units).toEqual([]);
 const two=addSelectionUnit(one,acolytes);
 expect(reserve(two).units).toEqual(expect.arrayContaining([id('Goliath Truck'),id('Goliath Truck',2),id(acolytes),id(acolytes,2)]));
});

it('shows a conditional declaration instead of inventing a one-half reserve price',()=>{
 const aircraft='Razorwing Jetfighter';
 const army=setInstanceAttachment(build('Drukhari','Realspace Raiders',[aircraft,aircraft,'Venom','Kabalite Warriors','Archon']),id('Archon'),id('Kabalite Warriors'));
 const row=reserve(army);
 expect(row.summary).toContain('only one part of a legally split unit aboard');
 expect(row.summary).toContain('Confirm the cost of that part');
 expect(row.summary).not.toMatch(/half costs|points per half/);
});
