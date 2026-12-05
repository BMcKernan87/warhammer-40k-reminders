// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection} from '../src/catalog';
import {gscCultAmbushReminders,gscResurgenceCost} from '../src/gsc-cult-ambush';
import {individualArmy,setInstanceAttachment,type RosterInstance} from '../src/roster-instances';
import {grouped11thReminders} from '../src/reminders-11th';
const model=(unit:string,models?:number):RosterInstance=>({unit,id:unit+'#1',models});
const army=(...instances:RosterInstance[]):ArmySelection=>({...newSelection('Genestealer Cults'),instances,battleSize2026:'Incursion'});
const rules=(a:ArmySelection)=>gscCultAmbushReminders(a,a.instances!);
it.each([
 ['Aberrants',5,4,10,8],['Acolyte Hybrids With Autopistols',5,2,10,4],
 ['Acolyte Hybrids With Hand Flamers',5,2,10,4],['Hybrid Metamorphs',5,2,10,4],
 ['Atalan Jackals',5,2,10,6],['Purestrain Genestealers',5,2,10,6],['Neophyte Hybrids',10,3,20,6],
] as const)('%s generates its two published Resurgence costs independently of Characters and army points',(unit,n1,c1,n2,c2)=>{
 const a=model(unit,n1),b={...model(unit,n2),id:unit+'#2'};
 const list=rules({...army(a,b,{...model(unit==='Aberrants'?'Abominant':'Primus'),attachedTo:b.id}),battleSize2026:'Strike Force'});
 const row=list.find(r=>r.window==='Fight'&&r.title==='Cult Ambush · replaced units')!;
 expect(row.units).toEqual([a.id,b.id]);
 expect(row.summary).toContain(a.id+' ('+c1+' Resurgence points)');
 expect(row.summary).toContain(b.id+' ('+c2+' Resurgence points)');
 expect(row.summary).toMatch(/excluding Characters.*unused One Shot weapons/);
 expect(gscResurgenceCost(model(unit))).toBe(c1);
});
it('discloses the missing printed cost separately for each legal intermediate Jackal size',()=>{
 for(const n of [6,7,8,9]){
  const jackals=model('Atalan Jackals',n);
  expect(gscResurgenceCost(jackals)).toBeUndefined();
  const row=rules(army(jackals)).find(r=>r.window==='Pre-battle')!;
  expect(row.summary).toContain('no published Resurgence cost at '+n+' models');
  expect(row.summary).not.toMatch(/Jackals#1 \(6 Resurgence/);
  expect(rules(army(jackals)).some(r=>r.title==='Cult Ambush · replaced units')).toBe(false);
 }
});
it('filters replacements, marker moves and available marker Stratagems against the maximum muster pool',()=>{
 const big=model('Aberrants',10),small={...model('Aberrants',5),id:'Aberrants#2'},nexos=model('Nexos'),primus=model('Primus');
 let a:ArmySelection={...army(big,nexos,primus),detachments2026:['Xenocreed Congregation']};
 const sheet=(list:ArmySelection)=>grouped11thReminders(list).flatMap(g=>g.reminders);
 const replacement=(list:ArmySelection)=>sheet(list).filter(r=>r.window==='Fight'&&r.title==='Cult Ambush · replaced units');
 expect(rules(a).find(r=>r.window==='Pre-battle')?.summary).toContain('8 Resurgence points, above the starting pool');
 expect(replacement(a)).toEqual([]);
 expect(sheet(a).some(r=>r.sourceRuleId==='Cult Infiltration')).toBe(false);
 const brood={...a,detachments2026:['Biosanctic Broodsurge']};
 expect(sheet(brood).some(r=>r.sourceRuleId==='000009076002')).toBe(false);
 expect(sheet({...brood,battleSize2026:'Strike Force'}).some(r=>r.sourceRuleId==='000009076002')).toBe(true);
 const both={...a,instances:[big,small,nexos,primus]};
 expect(replacement(both)[0]).toMatchObject({units:[small.id],previousSheetEntry:{window:'Fight',units:[big.id,small.id]}});
 expect(replacement(both)[0].summary).not.toContain(big.id);
 a={...a,upgrades2026:{[primus.id]:'Deeds That Speak to the Masses'}};
 expect(replacement(a)[0]).toMatchObject({units:[big.id],summary:expect.stringContaining('8 Resurgence points')});
 expect(sheet(a).some(r=>r.sourceRuleId==='Cult Infiltration')).toBe(true);
 const withoutBearer=a.instances!.filter(s=>s.id!==primus.id);
 expect(gscCultAmbushReminders(a,withoutBearer).find(r=>r.window==='Pre-battle')?.summary).toContain('8 Resurgence points including 2');
 expect(gscCultAmbushReminders(both,[{...big,models:5}]).some(r=>r.title==='Cult Ambush · replaced units')).toBe(false);
});
it('distinguishes an unled Regiment from one that must first lose its Character keyword',()=>{
 let a=individualArmy({...newSelection('Genestealer Cults'),detachments2026:['Brood Brothers Auxilia']});
 for(const name of ['Cadian Shock Troops','Cadian Shock Troops','Cadian Castellan','Rogal Dorn Battle Tank'])a=addSelectionUnit(a,name);
 a=setInstanceAttachment(a,'Cadian Castellan#1','Cadian Shock Troops#2');
 const rows=grouped11thReminders(a).flatMap(g=>g.reminders);
 const strat=rows.find(r=>r.sourceRuleId==='000009085003'&&r.window==='Shooting');
 expect(strat?.units).toEqual(['Cadian Shock Troops#1','Cadian Shock Troops#2']);
 expect(strat?.summary).toMatch(/Cadian Shock Troops#2 qualifies only if it has lost its Character keyword/);
 expect(strat?.summary).not.toContain('Cadian Shock Troops#1 qualifies only');
 expect(rows.find(r=>r.title==='Cult Ambush · arrive at a marker')?.summary).toMatch(/Cadian Shock Troops#2.*has lost its Character keyword/);
 expect(rows.some(r=>r.title==='Cult Ambush · replaced units')).toBe(false);
});
it('counts only a legitimate Xenocreed Deeds bearer once when calculating starting Resurgence',()=>{
 const units=army(model('Primus'),model('Neophyte Hybrids'));
 units.upgrades2026={'Primus#1':'Deeds That Speak to the Masses'};
 const budget=(a:ArmySelection)=>rules(a).find(r=>r.window==='Pre-battle')?.summary;
 expect(budget(units)).toContain('6 Resurgence points');
 expect(budget({...units,detachments2026:['Xenocreed Congregation']})).toContain('8 Resurgence points');
 expect(budget({...units,detachments2026:['Xenocreed Congregation'],battleSize2026:'Strike Force'})).toContain('12 Resurgence points');
 expect(budget({...units,detachments2026:['Xenocreed Congregation'],upgrades2026:{'Neophyte Hybrids#1':'Deeds That Speak to the Masses'}})).toContain('6 Resurgence points');
});
it('applies the 32 mm marker, enemy denial, subsequent turn, round-one ingress and round-three exemption on the correct turns',()=>{
 const a=army(model('Atalan Jackals'),model('Neophyte Hybrids'));
 const rows=rules(a);
 const entry=rows.find(r=>r.title==='Cult Ambush · arrive at a marker')!;
 expect(entry).toMatchObject({window:'Movement',turn:'opponent',timing:'end'});
 expect(entry.summary).toMatch(/round one.*one model in base contact.*wholly within 3″.*reserve-denial/);
 expect(rows.find(r=>r.title==='Cult Ambush · reserve arrival')).toMatchObject({turn:'own',summary:expect.stringMatching(/subsequent turn.*Rapid Ingress cannot.*Jackals still need a marker/)});
 expect(rows.find(r=>r.title==='Cult Ambush · threatened markers')!.summary).toMatch(/other than an Aircraft.*within 8″.*Unused markers remain/);
 expect(rows.find(r=>r.window==='End of battle round')).toBeDefined();
 expect(rules(army(model('Magus'),model('Goliath Truck')))).toEqual([]);
 expect(rules({...a,faction:'Tyranids'})).toEqual([]);
});

it('offers marker ingress to a qualifying Brood Brothers Regiment through Regimental Reinforcements without granting Cult Ambush or Resurgence prices to its allies',()=>{
 const guards=model('Cadian Shock Troops'),tank=model('Rogal Dorn Battle Tank'),artillery=model('Artillery Team');
 const a=army(guards,tank,artillery);
 expect(rules(a)).toHaveLength(0);
 const rows=rules({...a,detachments2026:['Brood Brothers Auxilia']});
 expect(rows.find(r=>r.title==='Cult Ambush · arrive at a marker')?.units).toEqual([guards.id]);
 expect(rows.find(r=>r.title==='Cult Ambush · Resurgence points')).toBeUndefined();
 expect(rows.find(r=>r.title==='Cult Ambush · replaced units')).toBeUndefined();
});
