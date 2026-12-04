import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type Faction} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {individualArmy} from '../src/roster-instances';
import {NATIVE_AGENT_SHEETS} from '../src/assigned-agent-data';

function build(faction:Faction,unit:string,detachments:string[]=[]){
 return individualArmy(addSelectionUnit({...newSelection(faction),detachments2026:detachments},unit));
}

describe('current source profiles with special bearers or firing conditions',()=>{
 it('limits the missile to its designated Shooting window in native and allied Guard',()=>{
  for(const faction of ['Astra Militarum','Genestealer Cults'] as const){
   const rows=generate11thReminders(build(faction,'Deathstrike',faction==='Genestealer Cults'?['Brood Brother Auxilia']:[]));
   const missile=rows.filter(r=>r.summary.includes('A 2D6, BS 2+, S 16, AP -4, D 1'));
   expect(missile).toHaveLength(1);
   expect(missile[0]).toMatchObject({window:'Shooting',turn:'own',units:['Deathstrike#1']});
   expect(missile[0].summary).toMatch(/stationary.*marker.*every unit within 6″/i);
   expect(rows.some(r=>r.window==='Movement'&&r.summary.includes('36″, A 3, BS 4+, S 5, AP -1, D 2'))).toBe(true);
  }
 });

 it('keeps Split weapons conditional, with distinct Blue and Brimstone profiles in Fight',()=>{
  const rows=generate11thReminders(build('Chaos Daemons','Pink Horrors'));
  const special=rows.filter(r=>r.title.endsWith('Split models · weapons'));
  expect(special.map(r=>[r.window,r.turn,r.timing])).toEqual(expect.arrayContaining([
   ['Shooting','own','during'],['Movement','opponent','end'],['Fight','either','during'],
  ]));
  expect(special).toHaveLength(3);
  expect(special.find(r=>r.window==='Fight')?.summary).toMatch(/Blue Horror — Blue claws \(A 1, WS 5\+, S 3, AP 0, D 1\).*Brimstone Horror — Yellow claws \(A 2, WS 5\+, S 2, AP 0, D 1\)/);
  expect(rows.find(r=>r.title.endsWith('Melee weapon profiles'))?.summary).not.toMatch(/Blue claws|Yellow claws/);
 });

 it('assigns the Subductor save to the actual shield bearers',()=>{
  const profiles=NATIVE_AGENT_SHEETS.find(s=>s.unit==='Subductor Squad')!.modelProfiles!;
  expect(profiles.Subductors.invulnerableSave).toBe(4);
  expect(profiles['Proctor-Subductor'].invulnerableSave).toBe(4);
  expect(profiles['Cyber-mastiff'].invulnerableSave).toBeUndefined();
 });

 it('reads both words of the Visarch’s Anti-Epic Hero target and its actual critical threshold',()=>{
  const rows=generate11thReminders(build('Aeldari','The Visarch',['Devoted of Ynnead']));
  const sword=rows.find(r=>r.window==='Fight'&&r.title.endsWith('Melee weapon profiles'));
  expect(sword?.summary).toMatch(/Anti-Epic Hero 2\+ \(an unmodified Wound roll of 2\+ scores a critical wound against Epic Hero units\)/i);
 });
});
