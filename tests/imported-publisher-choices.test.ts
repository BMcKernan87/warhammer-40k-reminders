// @vitest-environment node
import {expect,it} from 'vitest';
import {importList} from '../src/list-import';
import {rosterCost2026} from '../src/datasheets-2026';
import {generate11thReminders} from '../src/reminders-11th';
import type {Faction} from '../src/catalog';

it.each([
 ['Grey Knights','Banishers','Brotherhood Librarian','Ephemeral Tome','The Ephemeral Tome',15],
 ['Grey Knights','Banishers','Brotherhood Librarian','Sixty-sixth Seal','The Sixty-sixth Seal',25],
 ['Thousand Sons','Rubricae Phalanx','Sorcerer','Stave Abominus','The Stave Abominus',20],
 ['Thousand Sons','Warpforged Cabal','Sorcerer','Perplexing Cloak','The Perplexing Cloak',20],
 ['Imperial Agents','Ordo Malleus, Daemon Hunters','Inquisitor','Grimoire of True Names','Grimoire of True Names (Aura)',10],
 ['Imperial Agents','Ordo Hereticus, Purgation Force','Inquisitor','No Escape','No Escape (Aura)',25],
 ['Dark Angels','Darkflight Pursuit','Land Speeder Vengeance','Nightforged Battery (Upgarde)','Nightforged Battery',10],
] as const)('prices the printed %s / %s label %s / %s on its actual bearer',(faction,detachment,unit,printed,canonical,cost)=>{
 const {army,skipped}=importList([faction,detachment,unit,'  • Enhancement: '+printed].join('\n'),faction as Faction);
 expect(skipped).toEqual([]);
 expect(army.upgrades2026?.[unit+'#1']).toBe(canonical);
 expect(rosterCost2026(army).entries[0].enhancementPoints).toBe(cost);
});

it('fits explicit Pactbound allegiances before attachment and enhancement eligibility, independently by copy',()=>{
 const {army,skipped}=importList(['Chaos Space Marines','Pactbound Zealots','Chaos Lord','  • Enhancement: Eye of Tzeentch',
 '  • Mark of Chaos: Tzeentch','Legionaries','  • Mark of Tzeentch','Legionaries','  • Mark of Chaos: Khorne'].join('\n'));
 expect(skipped).toEqual([]);
 expect(army.instances!.map(s=>s.csmMark)).toEqual(['Tzeentch','Tzeentch','Khorne']);
 expect(army.instances![0].attachedTo).toBe('Legionaries#1');
 expect(rosterCost2026(army).entries[0].enhancementPoints).toBe(15);
 const eye=generate11thReminders(army).filter(r=>r.sourceRuleId==='000008357002'&&r.window==='Fight');
 expect(eye).toHaveLength(1);
 expect(eye[0].units).toEqual(['Legionaries#1']);
 expect(eye[0].summary).toContain('8+');
});

it('flags an impossible Psyker allegiance and conflicting marks on another copy without assigning either',()=>{
 const {army,skipped}=importList('Chaos Space Marines\nPactbound Zealots\nSorcerer\n  • Mark of Khorne\nChaos Lord\n  • Mark of Chaos: Tzeentch\n  • Mark of Nurgle\n  • Enhancement: Eye of Tzeentch');
 expect(army.instances!.every(s=>!s.csmMark)).toBe(true);
 expect(skipped).toEqual(expect.arrayContaining(['Mark of Khorne on Sorcerer#1','Conflicting Marks of Chaos on Chaos Lord#1: Tzeentch, Nurgle','Enhancement: Eye of Tzeentch on Chaos Lord']));
 expect(generate11thReminders(army).some(r=>r.sourceRuleId==='000008357002')).toBe(false);
});

it('accepts the manual’s plural Panoply label on one of the three promoted Houndpack War Dogs',()=>{
 const {army,skipped}=importList('Chaos Knights\nHoundpack Lance\nWar Dog Brigand\n  • Enhancement: Panoply of the Cursed Knights\nWar Dog Karnivore\nWar Dog Stalker');
 expect(skipped).toEqual([]);
 expect(army.upgrades2026?.['War Dog Brigand#1']).toBe('Panoply of the Cursed Knight');
 expect(rosterCost2026(army).entries.map(e=>e.enhancementPoints??0)).toEqual([15,0,0]);
 expect(generate11thReminders(army).some(r=>r.title.includes('Panoply of the Cursed Knight')&&r.units?.includes('War Dog Brigand#1'))).toBe(true);
});

it.each([
 ['Final Howl (Aura)','opponent','Wound rolls of 1'],['Loping Predator','own','Advance'],['Panoply of the Cursed Knight','either','enemy Fire Overwatch'],
] as const)('places %s in the applicable Movement turn for these War Dogs', (upgrade,turn,trigger)=>{
 const {army}=importList('Chaos Knights\nHoundpack Lance\nWar Dog Brigand\n  • Enhancement: '+upgrade+'\nWar Dog Karnivore\nWar Dog Stalker');
 const movement=generate11thReminders(army).filter(r=>r.title==='War Dog Brigand#1 · '+upgrade&&r.window==='Movement');
 expect(movement).toHaveLength(1);
 expect(movement[0].turn).toBe(turn);
 expect(movement[0].summary).toContain(trigger);
 expect(movement[0].units).toEqual(upgrade==='Final Howl (Aura)'?['War Dog Brigand#1','War Dog Karnivore#1','War Dog Stalker#1']:['War Dog Brigand#1']);
});
