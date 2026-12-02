// @vitest-environment node
import {expect,it} from 'vitest';
import {importList} from '../src/list-import';
import {rosterCost2026} from '../src/datasheets-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {tyranidKeywords} from '../src/tyranid-keywords';

it.each([
 ['C’tan Shard of the Nightbringer','Quantum Goad',45],
 ['C’tan Shard of the Void Dragon','Animus Damper',35],
 ['C’tan Shard of the Deceiver','Singularity Matrix',45],
 ['Transcendent C’tan','Reletavistic Tether',40],
] as const)('recognises the mandatory binding on %s without charging it twice', (unit,binding,cost)=>{
 const {army,skipped}=importList(['Necrons','Pantheon of Woe',unit,'  • Necrodermal Binding: '+binding,'  • Enhancement: '+binding].join('\n'));
 expect(skipped).toEqual([]);
 const price=rosterCost2026(army).entries[0];
 expect(price.bindingPoints).toBe(cost);
 expect(price.points).toBe(price.basePoints!+cost);
 expect(army.upgrades2026?.[unit+'#1']).toBeUndefined();
});

it('retains each mandatory charge on repeated Transcendent shards and rejects a binding on the wrong bearer',()=>{
 const {army,skipped}=importList('Necrons\nPantheon of Woe\nTranscendent C’tan\n  • Enhancement: Reletavistic Tether\nTranscendent C’tan\n  • Enhancement: Quantum Goad');
 expect(rosterCost2026(army).entries.map(p=>p.bindingPoints)).toEqual([40,40]);
 expect(skipped).toEqual(['Enhancement: Quantum Goad on Transcendent C’tan']);
 expect(generate11thReminders(army).some(r=>r.title.includes('Quantum Goad'))).toBe(false);
});

it.each([
 ['Callidus Assassin','Decoy Targets',15],['Culexus Assassin','Esoteric Explosives',10],
 ['Eversor Assassin','Introneural Biotech',15],['Vindicare Assassin','Micromelta Rounds',20],
] as const)('recognises the mandatory Extremis ability of %s from the printed manual', (unit,name,cost)=>{
 const {army,skipped}=importList(['Imperial Agents','Veiled Blade Elimination Force',unit,'  • Extremis ability: '+name,'Vigilant Squad'].join('\n'));
 expect(skipped).toEqual([]);
 expect(rosterCost2026(army).entries[0].extremisPoints).toBe(cost);
 expect(army.upgrades2026?.[unit+'#1']).toBeUndefined();
 expect(generate11thReminders(army).some(r=>r.title===unit+'#1 · '+name.replace('Introneural','Intraneural'))).toBe(true);
});

it('does not activate a compulsory grant from an unselected detachment named on an import row',()=>{
 const {army,skipped}=importList('Necrons\nAwakened Dynasty\nC’tan Shard of the Nightbringer\n  • Enhancement: Quantum Goad (Pantheon of Woe)');
 expect(army.detachments2026).toEqual(['Awakened Dynasty']);
 expect(rosterCost2026(army).entries[0].bindingPoints??0).toBe(0);
 expect(skipped).toHaveLength(1);
});

it('promotes only a Trygon whose own enhancement or Warlord choice needs it',()=>{
 const {army,skipped}=importList('Tyranids\nSubterranean Assault\nTrygon\n  • Enhancement: Trygon Prime\nTrygon\n  • Warlord\nTrygon');
 expect(skipped).toEqual([]);
 expect(army.instances!.map(s=>!!s.characterPromotion)).toEqual([true,true,false]);
 expect(army.warlordId).toBe('Trygon#2');
 expect(rosterCost2026(army).entries.map(e=>e.enhancementPoints??0)).toEqual([20,0,0]);
 expect(tyranidKeywords(army,army.instances![0]).has('SYNAPSE')).toBe(true);
 expect(generate11thReminders(army).some(r=>r.title==='Trygon#1 · Trygon Prime'&&r.window==='Fight')).toBe(true);
});

it('reports a third Trygon declaration when both available promotions are already used',()=>{
 const {army,skipped}=importList('Tyranids\nSubterranean Assault\nTrygon\n  • Enhancement: Trygon Prime\nTrygon\n  • Enhancement: Tremor Senses\nTrygon\n  • Warlord');
 expect(army.instances!.map(s=>!!s.characterPromotion)).toEqual([true,true,false]);
 expect(skipped).toContain('Warlord Trygon#3');
});

it('promotes the eligible Steel Hammer tank but leaves a rejected transport enhancement off a Baneblade',()=>{
 const {army,skipped}=importList('Astra Militarum\nSteel Hammer\nStormlord\n  • Enhancement: Assault Hatches\n  • Warlord\nBaneblade\n  • Enhancement: Assault Hatches');
 expect(army.instances!.map(s=>!!s.characterPromotion)).toEqual([true,false]);
 expect(army.warlordId).toBe('Stormlord#1');
 expect(rosterCost2026(army).entries.map(e=>e.enhancementPoints??0)).toEqual([25,0]);
 expect(skipped).toEqual(['Enhancement: Assault Hatches on Baneblade']);
});
