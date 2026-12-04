import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type Faction} from '../src/catalog';
import {individualArmy} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';
import {setKnightGear} from '../src/knight-loadouts';
import {guardFactionUpdate} from '../src/astra-militarum-loadouts';

function select(faction:Faction,...units:string[]){
 const start={...newSelection(faction),detachments2026:faction==='Genestealer Cults'?['Brood Brother Auxilia']:[]};
 return individualArmy(units.reduce((a,u)=>addSelectionUnit(a,u),start as ReturnType<typeof newSelection>));
}
it.each(['Astra Militarum','Genestealer Cults'] as const)('shows the withdrawn Kasrkin attack only for the equipped Sergeant in %s',faction=>{
 const army=select(faction,'Kasrkin','Kasrkin');
 const first='Kasrkin#1',second='Kasrkin#2';
 const chosen=setKnightGear(army,second,'Kasrkin Sergeant · Chainsword alternatives','Power weapon');
 const rows=generate11thReminders(chosen);
 expect(rows.filter(r=>r.title.endsWith('Sergeant’s power weapon'))).toMatchObject([
  {window:'Fight',turn:'either',timing:'during',source:guardFactionUpdate,units:[second],summary:expect.stringContaining('removes its attack profile')},
 ]);
 expect(rows.find(r=>r.title===first+' · Melee weapon profiles')?.summary).toContain('1 × Chainsword');
 const troops=rows.find(r=>r.title===second+' · Melee weapon profiles')!.summary;
 expect(troops).toContain('9 × Close combat weapon');
 expect(troops).not.toMatch(/Chainsword|Power weapon/i);
});
it('prints the Red Terror’s published AP dash beside the gaping maw and the independent talon profile',()=>{
 const hit=generate11thReminders(select('Tyranids','The Red Terror')).find(r=>r.title==='The Red Terror#1 · Melee weapon profiles')!;
 expect(hit.summary).toMatch(/Gaping maw.*?D D3\+2; S5, AP –/);
 expect(hit.summary).toMatch(/Scything talons.*?S7, AP -2/);
});
it('builds the Imperial Rhino deck from armed passengers that fit and excludes an ineligible Assassin',()=>{
 const empty=select('Imperial Agents','Imperial Rhino','Eversor Assassin');
 const deck=(army:ReturnType<typeof newSelection>)=>generate11thReminders(army).filter(r=>r.title==='Imperial Rhino#1 · Firing Deck 2');
 expect(deck(empty)).toHaveLength(0);
 const army=addSelectionUnit(empty,'Voidsmen-at-arms');
 const rows=deck(army);
 expect(rows).toHaveLength(1);
 expect(rows[0]).toMatchObject({window:'Shooting',turn:'own',units:['Imperial Rhino#1','Voidsmen-at-arms#1']});
 expect(rows[0].summary).toMatch(/Lasgun.*24″, A 1, BS 4\+, S 3, AP 0, D 1/i);
 expect(rows[0].summary).not.toMatch(/Vicious bite|Eversor/);
});
it('carries the Grey Knights’ chosen gunner and the remaining storm bolters onto their Rhino',()=>{
 let army=select('Grey Knights','Rhino','Strike Squad');
 const deck=(a:ReturnType<typeof newSelection>)=>generate11thReminders(a).find(r=>r.title.endsWith('Firing Deck 2'));
 expect(deck(army)?.summary).toMatch(/Storm bolter.*24″, A 2, BS 3\+, S 5, AP -1, D 1/i);
 expect(deck(army)?.summary).not.toMatch(/Incinerator/);
 army=setKnightGear(army,'Strike Squad#1','Grey Knight 1 · Nemesis force weapon + Storm bolter alternatives','Close combat weapon + Incinerator');
 expect(deck(army)?.summary).toMatch(/1 × Grey Knight — Incinerator.*12″, A D6, BS –, S 6, AP -1, D 1/i);
 expect(deck(army)?.summary).toMatch(/3 × Grey Knight — Storm bolter/);
});
