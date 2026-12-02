// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection} from '../src/catalog';
import {detachmentChoiceReason,changeDetachments} from '../src/roster-battle-size';
import {importList} from '../src/list-import';
import {rosterCost2026} from '../src/datasheets-2026';
import {rosterFindings} from '../src/roster-findings';

it('uses the actual Chapter of an existing character when adding a restricted detachment',()=>{
 const a=addSelectionUnit(newSelection('Space Marines'),'Marneus Calgar');
 expect(detachmentChoiceReason(a,['Forgefather’s Seekers'])).toMatch(/ULTRAMARINES.*SALAMANDERS/);
 expect(()=>changeDetachments(a,['Forgefather’s Seekers'])).toThrow(/one Chapter/);
 expect(changeDetachments(a,['Blade of Ultramar']).units).toEqual({'Marneus Calgar':1});
 expect(detachmentChoiceReason(a,['Assault Brethren'])).toBeUndefined();
});
it('respects the specific Deathwatch allies exception and Veteran Recruits restrictions',()=>{
 let a=changeDetachments(newSelection('Space Marines'),['Deathwatch Support']);
 a=addSelectionUnit(a,'Watch Master');
 expect(detachmentChoiceReason(a,['Deathwatch Support','Forgefather’s Seekers'])).toBeUndefined();
 expect(detachmentChoiceReason(a,['Forgefather’s Seekers'])).toMatch(/DEATHWATCH.*SALAMANDERS/);
 const scouts=addSelectionUnit(newSelection('Space Marines'),'Scout Squad');
 expect(detachmentChoiceReason(scouts,['Black Spear Task Force'])).toMatch(/Black Spear.*Scout Squad/);
 expect(detachmentChoiceReason(scouts,['Deathwatch Support'])).toBeUndefined();
});
it('can repair an illegal imported combination one removal at a time without losing units',()=>{
 const imported=importList('Necrons\nAwakened Dynasty\nHypercrypt Legion\nCanoptek Court\nAnnihilation Legion\nOverlord');
 const a=changeDetachments(imported.army,['Awakened Dynasty','Hypercrypt Legion','Canoptek Court']);
 expect(a.units).toEqual(imported.army.units);
 expect(rosterFindings(a).find(f=>f.code==='detachment-points')?.severity).toBe('error');
 expect(changeDetachments(a,['Awakened Dynasty']).units).toEqual(a.units);
});
it('leaves an enhancement from an undeclared detachment unapplied without buying the other source',()=>{
 const {army,skipped}=importList('Drukhari\nStrike Force\nSpectacle of Spite\nSuccubus\n  • Enhancement: Periapt of Torments (Exhibition of Slaughter)');
 expect(army.detachments2026).toEqual(['Spectacle of Spite']);
 expect(army.upgrades2026?.['Succubus#1']).toBeUndefined();
 expect(skipped).toContain('Enhancement: Periapt of Torments (Exhibition of Slaughter) on Succubus');
 expect(rosterCost2026(army).entries[0].enhancementPoints??0).toBe(0);
});
it('accepts explicitly named sources, including a structured detachment field after the units',()=>{
 const {army,skipped}=importList('Drukhari\nStrike Force\nSuccubus\n  • Enhancement: Periapt of Torments (Spectacle of Spite)\n+ DETACHMENT: Spectacle of Spite');
 expect(skipped).toEqual([]);
 expect(army.detachments2026).toEqual(['Spectacle of Spite']);
 expect(army.upgrades2026?.['Succubus#1']).toBe('Periapt of Torments');
 expect(rosterCost2026(army).entries[0].enhancementPoints).toBe(25);
});
