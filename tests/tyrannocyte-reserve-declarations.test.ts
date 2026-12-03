// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {rosterFindings} from '../src/roster-findings';
import {tyrannocyteReserves} from '../src/tyrannocyte-reserves';

function finalDay(units:Record<string,number>){
 return individualArmy({...newSelection('Genestealer Cults'),battleSize2026:'Incursion',detachments2026:['Final Day'],units:{Magus:1,...units},warlordId:'Magus#1'});
}
const reserve=(army:ReturnType<typeof finalDay>)=>generate11thReminders(army).find(r=>r.title==='Declare Strategic Reserves')!;
it('charges later pods and their real cargo, then fits a reserved Goliath with its own Cult passengers',()=>{
 const muster=(pods:number)=>finalDay({Tyrannocyte:pods,Lictor:1,'Goliath Truck':1,'Neophyte Hybrids':1});
 const army=muster(4);
 expect(rosterFindings(army).filter(f=>f.severity==='error')).toEqual([]);
 expect(tyrannocyteReserves(army)).toMatchObject({compulsoryPoints:330,minimumCargo:60});
 const declaration=reserve(army);
 expect(declaration.units).toContain('Lictor#1');
 expect(declaration.units).not.toContain('Tyrannocyte#4');
 expect(declaration.units).not.toContain('Goliath Truck#1');
 expect(declaration.summary).toContain('minimum starting reserve cost with occupied pods is 390 points');
 expect(declaration.summary).toContain('Goliath Truck#1 (515 points)');
 expect(reserve(muster(3)).units).toContain('Goliath Truck#1');
});
it('uses physical seats and the complete attached price, and disallows empty circular declarations',()=>{
 let army=finalDay({Tyrannocyte:1,Gargoyles:1,'Winged Tyranid Prime':1});
 army=setInstanceAttachment(army,'Winged Tyranid Prime#1','Gargoyles#1');
 expect(reserve(army).summary).toContain('minimum starting reserve cost with occupied pods is 220 points');
 expect(reserve(army).units).toContain('Gargoyles#1');
 expect(reserve(army).units).not.toContain('Winged Tyranid Prime#1');
 army=setInstanceModelCount(army,'Gargoyles#1',20);
 expect(tyrannocyteReserves(army).minimumCargo).toBeNull();
 expect(rosterFindings(army).some(f=>f.code==='gsc-dedicated-passengers')).toBe(true);
 expect(reserve(army).units).toEqual([]);
 expect(reserve(finalDay({Tyrannocyte:2})).summary).toContain('No eligible passenger formation can fill the pods');
 const disabled={...army,detachments2026:['Biosanctic Broodsurge']};
 expect(reserve(disabled).summary).not.toContain('Aerial Seeding');
});
