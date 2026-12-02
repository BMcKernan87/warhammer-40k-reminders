// @vitest-environment node
import {expect,it} from 'vitest';
import {importList} from '../src/list-import';
import {changeDetachments} from '../src/roster-battle-size';
import {availableUpgrades2026} from '../src/upgrades-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {rosterCost2026} from '../src/datasheets-2026';

const chapter='Wrath of the Rock',tacticus='Tacticus Firestorm Force',upgrade='Tempered in Battle';
const paste=(dets:string[],unit:string,source:string)=>importList(['Dark Angels',...dets,unit,'  • Enhancement: '+upgrade+' ('+source+')'].join('\n'));

it.each([chapter,tacticus])('accepts the qualified %s source and displays a single legal upgrade and aura',source=>{
 const {army,skipped}=paste([chapter,tacticus],'Captain',source);
 expect(skipped).toEqual([]);
 expect(availableUpgrades2026(army,army.instances![0]).filter(row=>row.name===upgrade)).toHaveLength(1);
 expect(rosterCost2026(army).entries[0].enhancementPoints).toBe(10);
 const aura=generate11thReminders(army).filter(r=>r.window==='Command'&&r.title===upgrade+' · Captain#1');
 expect(aura).toHaveLength(1);
 expect(aura[0].summary).toMatch(/within 6″.*re-roll Leadership rolls, including Battle-shock rolls/);
});

it('keeps a saved Chapter purchase when adding the shared source and later removing the Chapter detachment',()=>{
 const {army}=paste([chapter],'Captain',chapter);
 const combined=changeDetachments(army,[chapter,tacticus]);
 const remaining=changeDetachments(combined,[tacticus]);
 for(const selection of [army,combined,remaining]){
  expect(selection.upgrades2026?.['Captain#1']).toBe(upgrade);
  expect(rosterCost2026(selection).entries[0].enhancementPoints).toBe(10);
  expect(selection.units).toEqual(army.units);
 }
});
it('removes the aura when a Terminator loses its only legal source, and rejects an ineligible source in a pasted list',()=>{
 const unit='Captain In Terminator Armour',both=[chapter,tacticus];
 const {army}=paste(both,unit,chapter);
 expect(army.upgrades2026?.[unit+'#1']).toBe(upgrade);
 const removed=changeDetachments(army,[tacticus]);
 expect(removed.upgrades2026?.[unit+'#1']).toBeUndefined();
 expect(rosterCost2026(removed).entries[0].enhancementPoints??0).toBe(0);
 expect(generate11thReminders(removed).some(r=>r.title===upgrade+' · '+unit+'#1')).toBe(false);
 const wrong=paste(both,unit,tacticus);
 expect(wrong.skipped).toHaveLength(1);
 expect(wrong.army.upgrades2026?.[unit+'#1']).toBeUndefined();
});
