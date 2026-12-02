import {describe,expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {individualArmy,expandRoster} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {rosterCost2026} from '../src/datasheets-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {chaosKnightDetachmentReminders} from '../src/chaos-knight-detachments';
import {rosterFindings} from '../src/roster-findings';

const tyrant='Knight Tyrant',abominant='Knight Abominant',dog='War Dog Huntsman';
const army=(det:string,units:Record<string,number>,warlord=tyrant)=>individualArmy({...newSelection('Chaos Knights'),units,detachments2026:[det],warlordId:warlord+'#1'});
describe('equipped Chaos Knight enhancements across turns',()=>{
 it('charges and improves only the purchased weapon skill, preserving printed values on the other copy and ranged weapons',()=>{
  const original=army('Infernal Lance',{[tyrant]:2,'Knight Rampager':1});
  const a=selectUpgrade2026(original,tyrant+'#2','Knight Diabolus');
  const list=generate11thReminders(a);
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  expect(rosterCost2026(a).total-rosterCost2026(original).total).toBe(25);
  const melee=(unit:string)=>list.find(r=>r.title===unit+' · Melee weapon profiles')?.summary;
  expect(melee(tyrant+'#2')).toContain('WS 3+ (Knight Diabolus, printed 4+)');
  expect(melee(tyrant+'#1')).toContain('A 4, WS 4+, S 8');
  expect(list.filter(r=>r.title.includes('Ranged weapon profiles')).every(r=>!r.summary.includes('Knight Diabolus'))).toBe(true);
  const capped=generate11thReminders(selectUpgrade2026(original,'Knight Rampager#1','Knight Diabolus')).find(r=>r.title==='Knight Rampager#1 · Melee weapon profiles');
  expect(capped?.summary).toContain('WS 2+ (Knight Diabolus, printed 2+)');
  expect(capped?.summary).not.toContain('WS 1+');
  expect(generate11thReminders(selectUpgrade2026(a,tyrant+'#2',null)).find(r=>r.title===tyrant+'#2 · Melee weapon profiles')?.summary).toContain('A 4, WS 4+, S 8');
 });
 it('applies Octagram to actual War Dogs after hits and to the Abominant only on eligible attacks',()=>{
  const a=selectUpgrade2026(army('Helhunt Lance',{[abominant]:1,[dog]:2},abominant),abominant+'#1','Octagram of Conjuration');
  const list=generate11thReminders(a);
  const rows=list.filter(r=>r.title===abominant+'#1 · Octagram of Conjuration');
  expect(rows.find(r=>r.window==='Movement')).toMatchObject({turn:'opponent',timing:'end',units:[dog+'#1',dog+'#2'],summary:expect.stringMatching(/fires Overwatch.*scored a hit.*12″/)});
  expect(rows.find(r=>r.window==='Shooting')?.units).toEqual([dog+'#1',dog+'#2',abominant+'#1']);
  const remaining=chaosKnightDetachmentReminders(a,expandRoster(a).filter(s=>s.id!==dog+'#2'));
  expect(remaining.find(r=>r.title.includes('Octagram')&&r.window==='Shooting')?.units).toEqual([dog+'#1']);
  expect(chaosKnightDetachmentReminders(a,expandRoster(a).filter(s=>s.unit!==abominant)).some(r=>r.title.includes('Octagram'))).toBe(false);
 });
 it('distinguishes army-wide Dreads from the bearer’s temporary choice wherever it resolves',()=>{
  const a=selectUpgrade2026(army('Helhunt Lance',{[tyrant]:2,[dog]:1}),tyrant+'#2','Aspect of the Beast');
  const list=generate11thReminders(a);
  for(const word of ['Deathly Terror and Despair','Dismay · Battle-shock step','Delirium · failed Battle-shock','Darkness · Stealth','Doom · attacking a battle-shocked unit']){
   const rows=list.filter(r=>r.title===word&&!(word.startsWith('Doom')&&r.window==='Movement'));
   expect(rows.length).toBeGreaterThan(0);
   for(const r of rows)expect(r.summary).toContain('bearer that chose it (Knight Tyrant#2) until the start of your next Command phase');
  }
  expect(list.find(r=>r.title.startsWith('Doom')&&r.window==='Movement')?.summary).not.toContain('Knight Tyrant#2');
  expect(generate11thReminders(selectUpgrade2026(a,tyrant+'#2',null)).some(r=>r.summary.includes('bearer that chose it'))).toBe(false);
 });
 it('uses the actual bearer for Wounds and Toughness and the reserves rule in both Movement phases',()=>{
  const base=army('Infernal Lance',{[tyrant]:1});
  const list=(name:string)=>generate11thReminders(selectUpgrade2026(base,tyrant+'#1',name));
  expect(list('Fleshmetal Fusion').find(r=>r.title.includes('Fleshmetal Fusion'))?.summary).toContain('T13 (printed 12 + 1)');
  expect(list('Blasphemous Engine').find(r=>r.title.includes('Blasphemous Engine')&&r.window==='Pre-battle')?.summary).toContain('30 wounds (printed 28 + 2)');
  const a=selectUpgrade2026(army('Lords of Dread',{[tyrant]:2}),tyrant+'#2','Warp-borne Stalker');
  const phases=generate11thReminders(a).filter(r=>r.title.includes('Warp-borne Stalker')&&r.window==='Movement');
  expect(phases.map(r=>r.turn).sort()).toEqual(['opponent','own']);
  expect(phases.every(r=>r.units?.join()===tyrant+'#2'&&r.summary.includes('more than 8″ horizontally'))).toBe(true);
  expect(phases.find(r=>r.turn==='opponent')).toMatchObject({timing:'end',summary:expect.stringContaining('From battle round two, spend 1CP')});
 });
 it('preserves an objective aura after losing its bearer, and limits Damned auras to the chosen recipients',()=>{
  const a=selectUpgrade2026(army('Traitoris Lance',{[tyrant]:1,[dog]:1}),tyrant+'#1','Tyrant’s Shadow');
  const after=chaosKnightDetachmentReminders(a,expandRoster(a).filter(s=>s.unit!==tyrant));
  const objectives=after.filter(r=>r.title==='Tyrant’s Shadow · secured objective');
  expect(objectives.map(r=>r.window)).toEqual(['Command','Movement','Shooting','Charge','Fight']);
  expect(objectives.every(r=>r.summary.includes('while you retain control')&&r.summary.includes('9″')&&r.units?.join()===tyrant+'#1')).toBe(true);
  const icon=army('Iconoclast Fiefdom',{[tyrant]:1,'Cultist Mob':1});
  for(const [name,window,text] of [['Iconoclast Idol (Aura)','Charge','Into the Fray costs 1CP'],['Cruel Lashmaster (Aura)','Movement','add 2″ to its Move']]){
   const row=generate11thReminders(selectUpgrade2026(icon,tyrant+'#1',name)).find(r=>r.title.includes(name));
   expect(row).toMatchObject({units:['Cultist Mob#1'],window,summary:expect.stringContaining(text)});
   expect(row?.summary).toContain('aura reaches 9″');
  }
 });
});
