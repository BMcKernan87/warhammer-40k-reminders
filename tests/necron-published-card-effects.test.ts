import {describe,expect,it} from 'vitest';
import {newSelection,addSelectionUnit} from '../src/catalog';
import {individualArmy,setInstanceAttachment} from '../src/roster-instances';
import {setRetinue} from '../src/necron-retinues';
import {generate11thReminders} from '../src/reminders-11th';

const army=(...names:string[])=>individualArmy(names.reduce((a,n)=>addSelectionUnit(a,n),newSelection('Necrons')));
const phases=['Command','Movement','Shooting','Charge','Fight'];
const macro='Canoptek Macrocytes#1',geo='Geomancer#1';

describe('published Necron formation abilities in the played and printed sheet',()=>{
 it.each(['Canoptek Tomb Crawlers','Cryptothralls'])('retains the Geomancer grant but withholds both Scout choices when %s joins',retinue=>{
  const a=army('Canoptek Macrocytes','Geomancer',retinue);
  const scout=(s:typeof a)=>generate11thReminders(s).filter(r=>r.id==='11e-scout-'+macro||r.id==='11e-vanguard-'+geo);
  expect(scout(a)).toMatchObject([{id:'11e-scout-'+macro}]);
  expect(scout(a)[0].summary).not.toContain('Vanguard Protocols');
  const joined=setInstanceAttachment(a,geo,macro),eligible=scout(joined);
  expect(eligible).toHaveLength(1);
  expect(eligible[0]).toMatchObject({id:'11e-scout-'+macro,window:'Pre-battle',units:[macro]});
  expect(eligible[0].summary).toMatch(/Vanguard Protocols grants Geomancer#1 Scouts 8″.*Declare Battle Formations.*Strategic Reserves.*more than 8″/);
  const blocked=setRetinue(joined,retinue+'#1',macro);
  expect(scout(blocked)).toMatchObject([{id:'11e-vanguard-'+geo,units:[macro]}]);
  expect(scout(blocked)[0].summary).toContain(retinue+'#1 lacks Scouts');
  expect(scout(blocked)[0].summary).toContain('cannot use either Scouts deployment option');
  expect(scout(setRetinue(blocked,retinue+'#1',null))).toEqual(eligible);
  expect(scout(setInstanceAttachment(blocked,geo,null))[0].summary).not.toContain('Vanguard Protocols');
 });
 it('keeps conditional Lone Operative on the protected model across either player’s five phases',()=>{
  const selected=army('Hexmark Destroyer','Illuminor Szeras','Nekrosor Ammentar','Skorpekh Destroyers');
  const all=generate11thReminders(selected);
  for(const [unit,name] of [['Hexmark Destroyer','Lone Operative'],['Illuminor Szeras','Illuminor'],['Nekrosor Ammentar','Protective Disciples']]){
   const rows=all.filter(r=>r.title===unit+'#1 · '+name);
   expect(rows.map(r=>r.window)).toEqual(phases);
   for(const r of rows){
    expect(r).toMatchObject({units:[unit+'#1'],turn:'either'});
    expect(r.summary).toMatch(/12″ visibility limit.*requires an enemy model to see it.*outside 12″.*indirect fire/);
   }
  }
  expect(generate11thReminders(army('Illuminor Szeras')).some(r=>r.title.endsWith(' · Illuminor'))).toBe(false);
  expect(generate11thReminders(army('Nekrosor Ammentar','Immortals')).some(r=>r.title.endsWith(' · Protective Disciples'))).toBe(false);
 });
 it('shows the full charge distance once and excludes the ingress-only aircraft',()=>{
  const a=army('Night Scythe','Doom Scythe','Nekrosor Ammentar');
  const all=generate11thReminders(a);
  const hover=all.filter(r=>r.window==='Charge'&&r.title.endsWith(' · Hover'));
  expect(hover).toMatchObject([{units:['Night Scythe#1'],turn:'own',timing:'during'}]);
  expect(hover[0].summary).toMatch(/Before rolling a charge.*Select charge targets using the rolled distance.*2″ reduction/);
  const first=all.find(r=>r.title==='Nekrosor Ammentar#1 · Fights First');
  expect(first).toMatchObject({window:'Fight',turn:'either'});
  expect(first?.summary).toMatch(/starting with the player whose turn it is.*resume Fights First/);
 });
});
