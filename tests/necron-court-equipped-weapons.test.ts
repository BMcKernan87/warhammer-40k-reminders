// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceModelLoadouts} from '../src/roster-instances';
import {setRetinue} from '../src/necron-retinues';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {rosterFindings} from '../src/roster-findings';

const tech='Technomancer#1',joined='Immortals#1',second='Immortals#2',retinue='Canoptek Tomb Crawlers#1',projector='Atomiser beam and nanoscarab projector';
function muster(){
 let army=individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:['Canoptek Court'],units:{Technomancer:1,Immortals:2,'Canoptek Tomb Crawlers':1,'Canoptek Macrocytes':1,'Canoptek Reanimator':1},warlordId:tech});
 army=setRetinue(setInstanceAttachment(army,tech,joined),retinue,joined);
 army=setInstanceModelLoadouts(army,'Canoptek Macrocytes#1',Array.from({length:5},(_,i)=>({primary:i===2?projector:'Gauss scalpel',gear:[]})));
 return selectUpgrade2026(army,tech,'Hyperphasic Fulcrum');
}
const rowsFor=(rows:ReturnType<typeof generate11thReminders>,id:string,window:string,turn:string)=>rows.filter(r=>r.title.startsWith(id+' · ')&&/weapon (abilities|profiles)$/.test(r.title)&&r.window===window&&r.turn===turn).map(r=>r.summary).join(' ');
it('resolves court effects for the actual model, its formation, the marked target and the chosen objective',()=>{
 const army=muster();
 expect(rosterFindings(army).filter(f=>f.severity==='error')).toEqual([]);
 const rows=generate11thReminders(army);
 const shoot=(id:string)=>rowsFor(rows,id,'Shooting','own');
 expect(shoot(joined)).toContain('Power Matrix lets this formation re-roll Hit rolls of 1');
 expect(shoot(joined)).toContain('Hyperphasic Fulcrum');
 expect(shoot(joined)).not.toMatch(/Cynosure|marked by Curse/);
 expect(shoot(tech)).toContain('Devastating Wounds applies to Staff of light');
 expect(shoot(tech)).not.toContain('marked by Curse');
 expect(shoot(retinue)).toContain('Devastating Wounds applies to Twin gauss reaper');
 expect(shoot(retinue)).toContain('this Canoptek model gains +1 to Hit and +1 to Wound');
 expect(shoot(retinue)).not.toContain('Hyperphasic Fulcrum');
 expect(shoot(second)).toContain('Solar Pulse');
 expect(shoot(second)).not.toMatch(/Power Matrix|Hyperphasic Fulcrum|Cynosure|marked by Curse/);
 const snap=rowsFor(rows,retinue,'Movement','opponent');
 expect(snap).toContain('this Canoptek model gains +1 to Wound');
 expect(snap).not.toMatch(/Power Matrix lets|Solar Pulse|Cynosure|\+1 to Hit/);
 expect(rowsFor(rows,joined,'Movement','opponent')).toContain('Hyperphasic Fulcrum');
 expect(rowsFor(rows,retinue,'Fight','either')).toContain('Devastating Wounds applies to Claws');
 expect(rowsFor(rows,retinue,'Fight','either')).not.toContain('Solar Pulse');
 const after=necronDatasheetReminders2026(army,expandRoster(army).filter(s=>s.id!==tech));
 expect(rowsFor(after,joined,'Shooting','own')).toContain('Power Matrix');
 expect(rowsFor(after,joined,'Shooting','own')).not.toContain('Hyperphasic Fulcrum');
 expect(rowsFor(after,second,'Shooting','own')).toContain('even if that Cryptek is lost');
 expect(rowsFor(after,retinue,'Shooting','own')).toContain('marked by Curse');
 const others=necronDatasheetReminders2026(army,expandRoster(army).filter(s=>s.id!==tech&&s.id!==retinue));
 expect(rowsFor(others,joined,'Shooting','own')).not.toContain('Power Matrix');
});
it('applies the equipped projector and a single beam to the charged or victorious legal unit',()=>{
 const a=muster();
 const facade=generate11thReminders(a).find(r=>r.title.startsWith('Suboptimal Facade'));
 expect(facade).toMatchObject({window:'Charge',turn:'opponent'});
 expect(facade?.units).toContain(joined);
 expect(facade?.units).not.toContain(second);
 expect(facade?.summary).toMatch(/D3 wounds.*heal 2D3 wounds.*Canoptek Macrocytes#1 model 3/);
 let hunters=individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:['Annihilation Legion'],units:{'Skorpekh Lord':1,'Skorpekh Destroyers':1,'Flayed Ones':1,'Canoptek Reanimator':2,'Canoptek Macrocytes':1,Immortals:1},warlordId:'Skorpekh Lord#1'});
 hunters=setInstanceAttachment(hunters,'Skorpekh Lord#1','Skorpekh Destroyers#1');
 const row=(a:typeof hunters)=>generate11thReminders(a).find(r=>r.title.startsWith('Murderous Reanimation'))!;
 expect(rosterFindings(hunters).filter(f=>f.severity==='error')).toEqual([]);
 expect(row(hunters)).toMatchObject({window:'Fight',turn:'either'});
 expect(row(hunters).units).toEqual(expect.arrayContaining(['Flayed Ones#1','Skorpekh Destroyers#1']));
 expect(row(hunters).units).not.toContain(joined);
 expect(row(hunters).summary).toContain('Overlapping beams apply once');
 expect(row(hunters).summary).not.toContain('projector bearer');
});
