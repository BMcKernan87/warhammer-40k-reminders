import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';

const army=(detachment:string,...units:string[])=>individualArmy({...units.reduce((a,u)=>addSelectionUnit(a,u),newSelection('Necrons')),detachments2026:[detachment]});
const title=(a:ArmySelection,name:string)=>generate11thReminders(a).filter(r=>r.title===name);
const stele='Convergence Of Dominion#1';
const parts=[stele+' · Starstele 1',stele+' · Starstele 2'];

describe('Necron reserve declarations, later reserve grants and return windows',()=>{
 it.each(['Hypercrypt Legion','Awakened Dynasty'] as const)('keeps Fortifications out of initial reserves and uses individual Starsteles only with a grant (%s)',detachment=>{
  const names=['Convergence Of Dominion','Doom Scythe','Deathmarks'];
  if(detachment==='Awakened Dynasty')names.push('C’tan Shard of the Deceiver');
  const a=setInstanceModelCount(army(detachment,...names),stele,2);
  const units=(n:string)=>title(a,n)[0].units!;
  expect(units('Declare Strategic Reserves')).not.toContain(stele);
  expect(units('Declare Strategic Reserves').some(s=>s.includes('Starstele'))).toBe(false);
  expect(units('Strategic Reserves · ingress')).toEqual(expect.arrayContaining(parts));
  expect(units('Rapid Ingress · 1CP')).toEqual(expect.arrayContaining(parts));
  expect(units('Rapid Ingress · 1CP')).not.toContain('Doom Scythe#1');
  expect(units('Rapid Ingress · 1CP')).not.toContain(stele);
  expect(units('Strategic Reserves · round three deadline').includes(parts[0])).toBe(detachment==='Awakened Dynasty');
  const without=army('Hand of the Dynasty','Convergence Of Dominion');
  expect(title(without,'Rapid Ingress · 1CP')).toEqual([]);
  expect(title(without,'Strategic Reserves · ingress')).toEqual([]);
 });
 it('carries Cosmic Precision from its eligible ingress to the same formation’s Charge phase',()=>{
  let a=army('Hypercrypt Legion','Immortals','Chronomancer','C’tan Shard of the Nightbringer','Doom Scythe','Convergence Of Dominion','Monolith');
  a=setInstanceAttachment(a,'Chronomancer#1','Immortals#1');
  const activation=title(a,'Cosmic Precision · 1CP')[0],follow=title(a,'Cosmic Precision · charge restriction')[0];
  expect(activation).toMatchObject({window:'Movement',turn:'own'});
  expect(activation.summary).toContain('touch an edge');
  expect(activation.units).toContain('Doom Scythe#1');
  expect(activation.units).not.toContain('C’tan Shard of the Nightbringer#1');
  expect(follow).toMatchObject({window:'Charge',turn:'own',units:['Immortals#1','Monolith#1']});
  expect(follow.summary).toMatch(/cannot declare a charge this turn.+more than 8″/);
  expect(title({...a,detachments2026:[]},'Cosmic Precision · charge restriction')).toEqual([]);
 });
 it('applies a paid Deep Strike grant to its whole joined formation during Rapid Ingress',()=>{
  let a=army('Hypercrypt Legion','Royal Warden','Immortals','Immortals');
  a=setInstanceAttachment(a,'Royal Warden#1','Immortals#1');
  expect(title(a,'Royal Warden#1 · Osteoclave Fulcrum · Rapid Ingress')).toEqual([]);
  a=selectUpgrade2026(a,'Royal Warden#1','Osteoclave Fulcrum');
  const granted=title(a,'Royal Warden#1 · Osteoclave Fulcrum · Rapid Ingress');
  expect(granted).toMatchObject([{window:'Movement',timing:'end',turn:'opponent',units:['Royal Warden#1','Immortals#1']}]);
  expect(granted[0].summary).toContain('more than 8″ horizontally');
  expect(granted[0].summary).toContain('round two');
 });
 it('keeps native, bestowed and detachment Deep Strike prompts distinct, even for a redundant Hexmark enhancement',()=>{
  let a=army('Hypercrypt Legion','Hexmark Destroyer','Deathmarks','Tomb Blades');
  a={...a,detachments2026:['Hypercrypt Legion','Skyshroud Spearhead']};
  a=selectUpgrade2026(a,'Hexmark Destroyer#1','Osteoclave Fulcrum');
  const rapid=generate11thReminders(a).filter(r=>r.window==='Movement'&&r.timing==='end'&&r.title.includes('Rapid Ingress')&&r.summary.includes('Deep Strike'));
  expect(rapid.map(r=>r.units)).toEqual(expect.arrayContaining([['Hexmark Destroyer#1'],['Deathmarks#1'],['Tomb Blades#1']]));
  expect(rapid).toHaveLength(3);
  expect(rapid.every(r=>r.turn==='opponent')).toBe(true);
  expect(title(a,'Hexmark Destroyer#1 · Deep Strike').find(r=>r.window==='Pre-battle')?.summary).toContain('Osteoclave Fulcrum');
  expect(title(a,'Transdimensional Deployment · Tomb Blades').find(r=>r.window==='Movement')).toMatchObject({turn:'own',units:['Tomb Blades#1']});
 });
 it('applies Arisen Tyrant to the purchased Hexmark’s normal return fire, including after Rapid Ingress',()=>{
  let a=army('Hypercrypt Legion','Hexmark Destroyer','Hexmark Destroyer','Overlord');
  a=selectUpgrade2026(a,'Hexmark Destroyer#2','Arisen Tyrant');
  const row=title(a,'Hexmark Destroyer#2 · Arisen Tyrant · Multi-threat Eliminator');
  expect(row).toMatchObject([{window:'Shooting',turn:'opponent',units:['Hexmark Destroyer#2']}]);
  expect(row[0].summary).toContain('arrived this turn');
  expect(row[0].summary).toMatch(/Rapid Ingress.+re-roll any Hit roll.+Fire Overwatch.+cannot re-roll hits/);
  expect(title(a,'Hexmark Destroyer#1 · Arisen Tyrant · Multi-threat Eliminator')).toEqual([]);
  expect(generate11thReminders(a).filter(r=>r.title.includes('Arisen Tyrant')&&r.window==='Movement')).toEqual([]);
 });
 it('checks actual Pantheon bindings before an Advance and again before charge declaration',()=>{
  const a=army('Pantheon of Woe','C’tan Shard of the Nightbringer','Transcendent C’tan','C’tan Shard of the Deceiver');
  expect(title(a,'C’tan Shard of the Nightbringer#1 · Quantum Goad · Advance')).toMatchObject([{window:'Movement',turn:'own'}]);
  expect(title(a,'Transcendent C’tan#1 · Reletavistic Tether · charge restriction')).toMatchObject([{window:'Charge',turn:'own',units:['Transcendent C’tan#1'],summary:expect.stringContaining('within 8″')}]);
  expect(generate11thReminders({...a,detachments2026:['Awakened Dynasty']}).some(r=>r.title.includes('Reletavistic Tether'))).toBe(false);
 });
});
