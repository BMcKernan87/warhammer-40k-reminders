// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {individualArmy,setInstanceAttachment} from '../src/roster-instances';
import {rosterFindings} from '../src/roster-findings';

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

it('requires room for both parts of a thirteen-model Sisters formation across two distinct vehicles',()=>{
 const leader='Aestred Thurga And Agathae Dolan',body='Battle Sisters Squad';
 function sisters(second:string){
  let army=build('Adepta Sororitas','Hallowed Martyrs',['Immolator',second,body,leader,'Dialogus']);
  army=setInstanceAttachment(setInstanceAttachment(army,id(leader),id(body)),id('Dialogus'),id(body));
  return {...army,warlordId:id(leader)};
 }
 const tooSmall=sisters('Immolator');
 expect(rosterFindings(tooSmall).some(f=>f.code==='dedicated-transport-passengers')).toBe(true);
 expect(reserve(tooSmall).units).toEqual([]);
 const withRhino=sisters('Sororitas Rhino');
 expect(rosterFindings(withRhino).filter(f=>f.severity==='error')).toEqual([]);
 expect(reserve(withRhino).units).toEqual(expect.arrayContaining([id('Immolator'),id('Sororitas Rhino'),id(body)]));
});

it('requires a separate Kapricus to initiate each Yaegir split and accepts a Sagitaur for the other half',()=>{
 const scout='Hernkyn Yaegirs',carrier='Kapricus Carrier',sag='Sagitaur',champ='Einhyr Champion';
 const kin=(carriers:number)=>({...build('Leagues of Votann','Dêlve Assault Shift',[champ,scout,scout,sag,sag,...Array<string>(carriers).fill(carrier)]),warlordId:id(champ)});
 const one=kin(1);
 expect(rosterFindings(one).some(f=>f.code==='sagitaur-passengers')).toBe(true);
 expect(reserve(one).units).toEqual([]);
 const two=kin(2);
 expect(rosterFindings(two).filter(f=>f.severity==='error')).toEqual([]);
 expect(reserve(two).units).toEqual(expect.arrayContaining([id(sag),id(sag,2),id(carrier),id(carrier,2)]));
 expect(generate11thReminders(two).find(r=>r.id==='11e-votann-cargo-'+id(sag))?.summary).toContain('after a Kapricus Carrier takes the first half');
});

it('fits both parts of thirteen Hearthkyn and attached Grimnyr models in two Sagitaurs when their two CORVs use no seats',()=>{
 const sag='Sagitaur',body='Hearthkyn Warriors',leader='Grimnyr';
 const army={...setInstanceAttachment(build('Leagues of Votann','Dêlve Assault Shift',[body,leader,sag,sag]),id(leader),id(body)),warlordId:id(leader)};
 expect(rosterFindings(army).filter(f=>f.severity==='error')).toEqual([]);
 expect(reserve(army).units).toEqual(expect.arrayContaining([id(sag),id(sag,2),id(body)]));
 const extra=addSelectionUnit(army,sag);
 expect(rosterFindings(extra).some(f=>f.code==='sagitaur-passengers')).toBe(true);
 expect(reserve(extra).units).toEqual([]);
});

it('lets a Ynnari Raider carry the other six models from a Venom even though the twelve-model formation cannot embark intact',()=>{
 const body='Ynnari Kabalite Warriors',venom='Ynnari Venom',raider='Ynnari Raider';
 function host(second:string){
  let army=build('Aeldari','Devoted of Ynnead',[body,'Yvraine','The Visarch',venom,second]);
  for(const leader of ['Yvraine','The Visarch'])army=setInstanceAttachment(army,id(leader),id(body));
  return {...army,warlordId:id('Yvraine')};
 }
 const legal=host(raider);
 expect(rosterFindings(legal).filter(f=>f.severity==='error')).toEqual([]);
 expect(reserve(legal).units).toEqual(expect.arrayContaining([id(venom),id(raider),id(body)]));
 expect(reserve(host('Starweaver')).units).toEqual([]);
});

it('shows a conditional declaration instead of inventing a one-half reserve price',()=>{
 const aircraft='Razorwing Jetfighter';
 const army=setInstanceAttachment(build('Drukhari','Realspace Raiders',[aircraft,aircraft,'Venom','Kabalite Warriors','Archon']),id('Archon'),id('Kabalite Warriors'));
 const row=reserve(army);
 expect(row.summary).toContain('only one part of a legally split unit aboard');
 expect(row.summary).toContain('Confirm the cost of that part');
 expect(row.summary).not.toMatch(/half costs|points per half/);
});
