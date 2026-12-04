import {afterEach,expect,it} from 'vitest';
import {cleanup,render,screen} from '@testing-library/react';
import {addSelectionUnit,newSelection,type Faction} from '../src/catalog';
import {individualArmy,setInstanceModelCount} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';
import {RosterPoints} from '../src/RosterPoints';
import {generate11thReminders} from '../src/reminders-11th';

afterEach(cleanup);
const armyWith=(faction:Faction,unit:string)=>individualArmy(addSelectionUnit(newSelection(faction),unit));

it('shows only the selected physical Victrix models, recalculates their counts, and restores a saved composition',()=>{
 const unit='Victrix Honour Guard',id=unit+'#1',base=armyWith('Space Marines',unit);
 const view=render(<RosterPoints army={base}/>);
 expect(screen.getByText(/^3 × Victrix Honour Guard · M /)).toBeTruthy();
 expect(screen.queryByText(/Chapter Ancient · M /)).toBeNull();
 const ancient=setKnightGear(base,id,'Victrix Honour Guard 1 · Model','Chapter Ancient');
 view.rerender(<RosterPoints army={JSON.parse(JSON.stringify(ancient))}/>);
 expect(screen.getByText(/^2 × Victrix Honour Guard · M /)).toBeTruthy();
 expect(screen.getByText(/^1 × Chapter Ancient · M /)).toBeTruthy();
 expect(screen.queryByText(/Chapter Champion · M /)).toBeNull();
});
it('uses each physical Mutant or Torment in the allied starting profile at intermediate strengths',()=>{
 const unit='Accursed Cultists',id=unit+'#1';
 const base=armyWith('Chaos Knights',unit);
 const army=setInstanceModelCount({...base,detachments2026:['Iconoclast Fiefdom']},id,12);
 const chosen=setKnightGear(army,id,'Composition','6 Torments + 6 Mutants');
 render(<RosterPoints army={chosen}/>);
 expect(screen.getByText(/^6 × MUTANT · M /)).toBeTruthy();
 expect(screen.getByText(/^6 × TORMENT · M /)).toBeTruthy();
});
it('lists only mustered Pink Horrors as starting models and retains Blue and Brimstone attacks on the conditional sheet',()=>{
 const army=armyWith('Chaos Daemons','Pink Horrors');
 render(<RosterPoints army={army}/>);
 expect(screen.getByText(/^10 × PINK HORROR · M /)).toBeTruthy();
 expect(screen.queryByText(/BLUE HORROR\/BRIMSTONE HORROR · M /)).toBeNull();
 const weapons=generate11thReminders(army).filter(r=>r.title.endsWith('Split models · weapons'));
 expect(weapons.some(r=>r.window==='Fight'&&r.summary.includes('Brimstone Horror'))).toBe(true);
});
