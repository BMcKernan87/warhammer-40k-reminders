// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection} from '../src/catalog';
import {rosterCost2026} from '../src/datasheets-2026';
import {drukhariDetachmentReminders} from '../src/drukhari-detachments';
import {detachmentBudget} from '../src/edition-2026';
import {importList} from '../src/list-import';
import {changeBattleSize,changeDetachments} from '../src/roster-battle-size';
import {rosterFindings} from '../src/roster-findings';
import {expandRoster,setInstanceAttachment} from '../src/roster-instances';
import {availableUpgrades2026,selectUpgrade2026} from '../src/upgrades-2026';

const pairs = [
  {unit:'Succubus',body:'Wyches',base:'Periapt of Torments',first:'Spectacle of Spite',second:'Exhibition of Slaughter',firstPrice:25,secondPrice:20,firstRule:'000010580004',secondRule:'000011032002'},
  {unit:'Archon',body:'Kabalite Warriors',base:'Towering Arrogance',first:'Kabalite Cartel',second:'Kabalite Agonysts',firstPrice:20,secondPrice:15,firstRule:'000010588005',secondRule:'000011036002'},
];
it.each(pairs)('preserves the original $base purchase and emits only the chosen version for the joined bearer',p=>{
  const id=p.unit+'#1', secondId=p.unit+'#2';
  let a=changeDetachments(newSelection('Drukhari'),[p.first]);
  for(const unit of [p.unit,p.body,p.unit])a=addSelectionUnit(a,unit);
  a=setInstanceAttachment(a,id,p.body+'#1');
  a=selectUpgrade2026(a,id,p.base);
  const initial=rosterCost2026(a).total!;
  expect(initial).toBeGreaterThan(0);
  a=changeDetachments(JSON.parse(JSON.stringify(a)),[p.first,p.second]);
  expect(validateSelection(a)).toBe(true);
  const first=p.base+' ('+p.first+')', second=p.base+' ('+p.second+')';
  expect(a.upgrades2026?.[id]).toBe(first);
  expect(rosterCost2026(a).total).toBe(initial);
  expect(availableUpgrades2026(a,expandRoster(a).find(s=>s.id===id)!).filter(u=>u.baseName===p.base).map(u=>[u.name,u.points])).toEqual(expect.arrayContaining([[first,p.firstPrice],[second,p.secondPrice]]));
  expect(()=>selectUpgrade2026(a,secondId,second)).toThrow(/allowed number of copies/);
  const checkRule=(army:typeof a,yes:string,no:string)=>{
    const rows=drukhariDetachmentReminders(army,expandRoster(army));
    const selected=rows.filter(r=>r.sourceRuleId===yes);
    expect(selected).toHaveLength(yes==='000011032002'?2:1);
    if(yes==='000011032002')expect(selected.map(r=>[r.window,r.turn,r.timing])).toEqual([['Movement','own','end'],['Shooting','own','during']]);
    if(yes==='000010580004')expect(selected[0]).toMatchObject({window:'Movement',turn:'own',timing:'end'});
    expect(selected[0].title).toContain(id);
    expect(selected[0].units).toContain(p.body+'#1');
    expect(rows.some(r=>r.sourceRuleId===no)).toBe(false);
  };
  checkRule(a,p.firstRule,p.secondRule);
  expect(()=>changeBattleSize(a,'Incursion')).toThrow(/3 Detachment Points.*2 DP/);
  a=selectUpgrade2026(a,id,second);
  expect(rosterCost2026(a).total).toBe(initial-p.firstPrice+p.secondPrice);
  checkRule(a,p.secondRule,p.firstRule);
  // Removing the purchased source must never silently switch to its namesake.
  expect(changeDetachments(a,[p.first]).upgrades2026?.[id]).toBeUndefined();
  const remaining=changeDetachments(a,[p.second]);
  expect(remaining.upgrades2026?.[id]).toBe(p.base);
  expect(rosterCost2026(remaining).total).toBe(rosterCost2026(a).total);
  checkRule(remaining,p.secondRule,p.firstRule);
});
it.each(pairs)('imports a named $base source and identifies an ambiguous external roster',p=>{
  const armyText=['Drukhari','Strike Force',p.first,p.second,p.unit,'  • Enhancement: '+p.base].join('\n');
  const ambiguous=importList(armyText);
  expect(ambiguous.skipped).toContain('Enhancement: '+p.base+' on '+p.unit+' needs a detachment name');
  expect(ambiguous.army.upgrades2026?.[p.unit+'#1']).toBeUndefined();
  const named=importList(armyText+' ('+p.second+')');
  expect(named.skipped).toEqual([]);
  expect(named.army.upgrades2026?.[p.unit+'#1']).toBe(p.base+' ('+p.second+')');
  expect(rosterCost2026(named.army).entries[0].enhancementPoints).toBe(p.secondPrice);
});
it('identifies a shared printed faction-pack tag and independently reports duplicate and over-budget choices',()=>{
  const names=['Fateful Performance','Twilight Flickers'];
  const findings=rosterFindings({...newSelection('Aeldari'),detachments2026:names});
  expect(findings.find(f=>f.code==='detachment-points')).toMatchObject({severity:'error',message:expect.stringMatching(/Fateful Performance and Twilight Flickers.*Acrobatic/)});
  expect(detachmentBudget('Aeldari',[names[0],names[0]],'Strike Force').reason).toMatch(/only once/);
  expect(detachmentBudget('Genestealer Cults',['Biosanctic Broodsurge','Purestrain Broodswarm'],'Strike Force').valid).toBe(true);
  expect(detachmentBudget('Leagues of Votann',['Hearthband','Hearthguard Covenant'],'Strike Force').reason).toMatch(/Hearthband tag/);
});
