import {describe,expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {expandRoster,individualArmy,setInstanceAttachment} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';
import {imperialKnightDatasheetReminders} from '../src/imperial-knight-datasheets';
import {generate11thReminders} from '../src/reminders-11th';
import {rosterFindings} from '../src/roster-findings';
import type {GeneratedReminder} from '../src/generated-reminders';

const pal='Knight Paladin',ranger='Skitarii Rangers',priest='Tech-priest Manipulus',marshal='Skitarii Marshal';
const armiger='Armiger Warglaive',helverin='Armiger Helverin',styrix='Questoris Knight Styrix',castigator='Cerastus Knight Castigator';
const forge=(units:Record<string,number>)=>individualArmy({...newSelection('Imperial Knights'),units,detachments2026:['Questor Forgepact'],warlordId:pal+'#1'});
const profile=(rows:GeneratedReminder[],id:string,phase:'Movement'|'Shooting'|'Fight')=>rows.find(r=>r.window===phase&&r.title===id+' · '+(phase==='Fight'?'Melee':'Ranged')+' weapon profiles');
const pair=()=>{
 let a=forge({[pal]:1,[ranger]:2,[priest]:1,[marshal]:1});
 a=setInstanceAttachment(a,priest+'#1',ranger+'#1');
 a=setInstanceAttachment(a,marshal+'#1',ranger+'#1');
 return setKnightGear(a,ranger+'#1','Standard rifle bearer equipment','Omnispex');
};
describe('equipped Forgepact formations through the normal reminder sheet',()=>{
 it('shares each surviving bearer’s abilities across the joined unit only, using the correct firing type',()=>{
  const a=pair();
  expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
  const sheet=generate11thReminders(JSON.parse(JSON.stringify(a)));
  for(const who of [ranger,marshal,priest]){
   const id=who+'#1';
   const ordinary=profile(sheet,id,'Shooting');
   expect(ordinary).toMatchObject({units:[id],turn:'own'});
   for(const effect of ['Control Edict','Galvanic Field','Ignores Cover (deny the target'])expect(ordinary?.summary).toContain(effect);
   const snap=profile(sheet,id,'Movement');
   expect(snap).toMatchObject({turn:'opponent',timing:'end'});
   expect(snap?.summary).toContain('Ignores Cover (deny the target');
   expect(snap?.summary).not.toMatch(/Control Edict|Galvanic Field|Lethal Hits/);
   expect(profile(sheet,id,'Fight')?.summary).toMatch(/Galvanic Field.*Control Edict/);
   expect(profile(sheet,id,'Fight')?.summary).not.toContain('Omnispex');
  }
  for(const id of [ranger+'#2',pal+'#1'])expect(profile(sheet,id,'Shooting')?.summary).not.toMatch(/Galvanic Field|Control Edict|Omnispex/);
  const tether=generate11thReminders(setKnightGear(a,ranger+'#1','Standard rifle bearer equipment','Enhanced data-tether'));
  expect(profile(tether,marshal+'#1','Movement')?.summary).not.toContain('Ignores Cover');
  expect(profile(tether,marshal+'#1','Shooting')?.summary).toContain('Galvanic Field');
 });
 it('recomputes the actual recipients when either character leaves or the bodyguard is gone',()=>{
  const a=pair(),roster=expandRoster(a);
  const without=(unit:string)=>imperialKnightDatasheetReminders(a,roster.map(s=>s.id===unit+'#1'?{...s,models:0}:s));
  const noBody=without(ranger);
  for(const unit of [priest,marshal]){
   const shot=profile(noBody,unit+'#1','Shooting')?.summary;
   expect(shot).toMatch(/Galvanic Field.*Control Edict/);
   expect(shot).not.toContain('Omnispex');
  }
  expect(noBody.find(r=>r.title===priest+'#1 · Defend the Divine Work')?.units).toEqual([priest+'#1']);
  expect(noBody.find(r=>r.title===marshal+'#1 · Servo-skull Uplink')?.units?.sort()).toEqual([priest+'#1',ranger+'#2'].sort());
  const priestAlone=imperialKnightDatasheetReminders(a,roster.filter(s=>s.unit!==marshal&&s.id!==ranger+'#1'));
  expect(profile(priestAlone,priest+'#1','Shooting')?.summary).toContain('Galvanic Field');
  expect(profile(priestAlone,priest+'#1','Shooting')?.summary).not.toMatch(/Control Edict|Omnispex/);
  const solo=generate11thReminders(forge({[pal]:1,[priest]:1}));
  expect(profile(solo,priest+'#1','Shooting')?.summary).not.toContain('Galvanic Field');
  const noPriest=without(priest),noMarshal=without(marshal);
  expect(profile(noPriest,ranger+'#1','Fight')?.summary).toContain('Control Edict');
  expect(profile(noPriest,ranger+'#1','Fight')?.summary).not.toContain('Galvanic Field');
  expect(profile(noMarshal,ranger+'#1','Fight')?.summary).toContain('Galvanic Field');
  expect(profile(noMarshal,ranger+'#1','Fight')?.summary).not.toContain('Control Edict');
  const detached=generate11thReminders(setInstanceAttachment(a,priest+'#1',null));
  expect(profile(detached,priest+'#1','Movement')?.summary).not.toContain('Omnispex');
  expect(profile(detached,ranger+'#1','Fight')?.summary).not.toContain('Galvanic Field');
 });
});

describe('Knight datasheet effects for native rosters and legal Freeblades',()=>{
 it.each(['Space Marines','Black Templars','Blood Angels','Dark Angels','Space Wolves','Grey Knights','Adepta Sororitas','Adeptus Mechanicus','Adeptus Custodes','Imperial Agents','Astra Militarum'] as const)('keeps the selected Freeblade’s revised melee profiles and personal abilities in %s',faction=>{
  const army=individualArmy({...newSelection(faction),units:{[armiger]:1}});
  const rows=generate11thReminders(army),id=armiger+'#1';
  expect(profile(rows,id,'Fight')?.summary).toMatch(/only after this model charged this turn: Reaper chain-cleaver – strike A 5 \(printed 4 \+ 1\), Reaper chain-cleaver – sweep A 10 \(printed 8 \+ 2\)/);
  expect(profile(rows,id,'Fight')?.summary).toContain('A 4, WS 3+, S 10');
  expect(profile(rows,id,'Movement')).toMatchObject({turn:'opponent',units:[id]});
  expect(rows.some(r=>r.title.includes('Code Chivalric')||r.title.endsWith('Super-heavy Walker'))).toBe(false);
  const solo=generate11thReminders(individualArmy({...newSelection(faction),units:{[pal]:1}}));
  expect(solo.find(r=>r.title===pal+'#1 · Super-heavy Walker')).toMatchObject({turn:'own',window:'Movement',summary:expect.stringContaining('4″ or less')});
  expect(solo.some(r=>r.title.includes('(Bondsman)')||r.title.includes('Code Chivalric'))).toBe(false);
 });
 it('retains Helverin suppression and the Styrix pin but drops the Castigator penalty when the source leaves',()=>{
  const a=forge({[pal]:1,[helverin]:1,[castigator]:1,[styrix]:1}),rows=generate11thReminders(a);
  expect(rows.filter(r=>r.title===castigator+'#1 · Storm of Bolts · suppressed attacks').map(r=>[r.window,r.turn])).toEqual([['Movement','either'],['Shooting','opponent'],['Fight','either']]);
  const after=imperialKnightDatasheetReminders(a,expandRoster(a).filter(s=>s.unit===pal));
  expect(after.some(r=>r.title.includes('Storm of Bolts')||r.title===helverin+'#1 · Suppression Protocols')).toBe(false);
  const suppressed=after.filter(r=>r.title===helverin+'#1 · Suppression Protocols · suppressed attacks');
  expect(suppressed).toHaveLength(3);
  expect(suppressed.every(r=>r.summary.includes('start of your next turn')&&r.summary.includes('Helverin is destroyed'))).toBe(true);
  expect(after.find(r=>r.title.includes('Grav-pinned · enemy movement'))).toMatchObject({window:'Movement',turn:'opponent',summary:expect.stringContaining('subtract 2″ from its Move')});
  expect(after.find(r=>r.title.includes('Grav-pinned · enemy charges'))).toMatchObject({window:'Charge',turn:'either',summary:expect.stringContaining('end of the opponent’s next turn')});
  expect(generate11thReminders(forge({[pal]:1})).some(r=>r.title.includes('suppressed attacks')||r.title.includes('Grav-pinned'))).toBe(false);
 });
});
