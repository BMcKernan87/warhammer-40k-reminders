import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection} from '../src/catalog';
import {rosterCost2026} from '../src/datasheets-2026';
import {selectWarlord} from '../src/necron-muster-legality';
import {setRetinue} from '../src/necron-retinues';
import {generate11thReminders} from '../src/reminders-11th';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';

it('omits revival and reactive destroyed-model targets from a one-model Awakened army',()=>{
 const army={...addSelectionUnit(newSelection('Necrons'),'Overlord'),detachments2026:['Awakened Dynasty']};
 const sheet=generate11thReminders(army);
 expect(sheet.find(r=>r.id==='11e-necron-reanimation')?.summary).not.toMatch(/return a destroyed|restore its lost/);
 expect(sheet.some(r=>r.title.includes('Protocol of the Undying Legions'))).toBe(false);
});
