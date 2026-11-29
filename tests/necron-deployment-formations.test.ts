import {describe,it,expect} from 'vitest';
import {newSelection,validateSelection} from '../src/catalog';
import {detachmentBudget} from '../src/edition-2026';
import {rosterCost2026} from '../src/datasheets-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {individualArmy,setInstanceAttachment} from '../src/roster-instances';
import {setRetinue} from '../src/necron-retinues';
import {selectWarlord} from '../src/necron-muster-legality';
import {selectUpgrade2026} from '../src/upgrades-2026';

const army=(...units:string[])=>individualArmy({...newSelection('Necrons'),units:Object.fromEntries(units.map(name=>[name,1]))});
const id=(unit:string)=>unit+'#1';
const source='https://wahapedia.ru/wh40k11ed/the-rules/core-rules/';

// Core 09.02, 18–20, 23 and 25.04; Ghost Ark and Night Scythe transport sections.
describe('11th edition formations at deployment and on arrival',()=>{
 it('distinguishes the reserve allowance, ingress step and round-three removal from the end of the opposing turn',()=>{
  const a=army('Deathmarks','Convergence Of Dominion');
  const cues=generate11thReminders(a);
  for(const key of ['reserve-declaration','reserve-arrival','reserve-deadline'])
   expect(cues.find(r=>r.id==='11e-necron-'+key)?.units).toEqual([id('Deathmarks')]);
  expect(cues.find(r=>r.id==='11e-necron-reserve-declaration')?.summary).toContain('1000 points');
  expect(cues.find(r=>r.id==='11e-necron-reserve-arrival')).toMatchObject({window:'Movement',summary:expect.stringContaining('Move Units step')});
  expect(cues.find(r=>r.id==='11e-necron-reserve-deadline')).toMatchObject({window:'End of battle round',summary:expect.stringContaining('repositioned units')});
  expect(generate11thReminders(army('Convergence Of Dominion')).some(r=>r.id.startsWith('11e-necron-reserve-'))).toBe(false);
 });
 it('applies Aircraft restrictions only to the Doom Scythe, and suppresses empty passenger instructions',()=>{
  const a=army('Night Scythe','Doom Scythe','Ghost Ark','Canoptek Wraiths','Chronomancer');
  const cues=generate11thReminders(a);
  const air=cues.filter(r=>r.id.startsWith('11e-necron-aircraft-'));
  expect(air.map(r=>r.window)).toEqual(['Pre-battle','Movement','Shooting','Charge','Fight','End of opponent turn']);
  expect(air.every(r=>r.units?.join()===id('Doom Scythe'))).toBe(true);
  expect(cues.some(r=>/night-scythe-embark|passenger-disembark|emergency-disembark/.test(r.id))).toBe(false);
  expect(cues.some(r=>r.id.startsWith('11e-necron-attached-abilities'))).toBe(false);
 });
 it('permits one three-DP detachment by itself at Incursion for every faction under core 25.04',()=>{
  const solo=detachmentBudget('Orks',['War Horde'],'Incursion');
  expect(solo).toMatchObject({valid:true,limit:3,spent:3});
  expect(detachmentBudget('Orks',['War Horde','More Dakka!'],'Incursion').valid).toBe(false);
  expect(detachmentBudget('Orks',['Bully Boyz','More Dakka!'],'Incursion').valid).toBe(false);
 });
});
