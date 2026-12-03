// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {orkDetachmentReminders} from '../src/ork-detachments';
import {expandRoster,individualArmy,setInstanceAttachment} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {setKnightGear} from '../src/knight-loadouts';

function army(detachment:string,...units:string[]){
 return individualArmy({...units.reduce((a,u)=>addSelectionUnit(a,u),newSelection('Orks')),battleSize2026:'Strike Force',detachments2026:[detachment]});
}
const weapon=(a:ReturnType<typeof army>,id:string,window:string,turn?:string)=>generate11thReminders(a).filter(r=>r.window===window&&(!turn||r.turn===turn)&&r.title.startsWith(id+' · ')&&/weapon profiles$/.test(r.title)).map(r=>r.summary).join(' ');
it('recalculates Ferocious Show-off and the Warboss charge attacks at the eleven-survivor threshold',()=>{
 const boss='Warboss#1',boyz='Boyz#1';
 const a=selectUpgrade2026(setInstanceAttachment(army('Green Tide','Warboss','Boyz','Boyz'),boss,boyz),boss,'Ferocious Show-off');
 expect(weapon(a,boss,'Fight')).toContain('Ferocious Show-off gives this bearer A 8 with 11+ surviving models or 7 below 11');
 expect(weapon(a,boss,'Fight')).toContain('Unbridled Carnage (1CP) gives this weapon A 12 with 11+ surviving models or 11 below 11 including Might Is Right');
 for(const other of [boyz,'Boyz#2'])expect(weapon(a,other,'Fight')).not.toContain('Ferocious Show-off');
 const alone=setInstanceAttachment(a,boss,null);
 expect(weapon(alone,boss,'Fight')).toContain('Ferocious Show-off gives this bearer A 7');
 expect(weapon(alone,boss,'Fight')).not.toContain('11+ surviving');
});
it('keeps increased Damage, charged Warbiker characteristics and rerolls with their legal models',()=>{
 const bike='Warbikers#1',boss='Deffkilla Wartrike#1';
 const base=setInstanceAttachment(army('Brute Bosses','Warboss','Deffkilla Wartrike','Warbikers'),boss,bike);
 const boosted=selectUpgrade2026(base,boss,"Brutal But Kunnin'");
 const profiles=weapon(boosted,boss,'Fight');
 expect(profiles).toContain('D D6+3 (Brutal But Kunnin’, printed D6+2)');
 expect(profiles).toContain('High-speed Carnage gives S 11 and D D6+4');
 expect(weapon(boosted,bike,'Fight')).not.toContain('Brutal But Kunnin’');
 const rerolls=selectUpgrade2026(base,boss,'Proper Killy');
 expect(weapon(rerolls,boss,'Fight')).toContain('Proper Killy allows this bearer');
 expect(weapon(rerolls,boss,'Shooting','own')).toContain('Proper Killy allows this bearer');
 expect(weapon(rerolls,boss,'Movement','opponent')).not.toContain('Proper Killy');
});
it('adds the bearer’s Supa-glowy Fing to the actual ranged profiles, including Overwatch and an already Hazardous weapon',()=>{
 const mek='Big Mek With Shokk Attack Gun#1',body='Boyz#1';
 const a=selectUpgrade2026(setInstanceAttachment(army('Shoota Boyz','Warboss','Big Mek With Shokk Attack Gun','Boyz'),mek,body),mek,'Supa-glowy Fing');
 for(const [phase,turn] of [['Shooting','own'],['Movement','opponent']]){
  expect(weapon(a,mek,phase,turn)).toContain('Anti-Infantry 4+');
  expect(weapon(a,mek,phase,turn)).toContain('Devastating Wounds');
  expect(weapon(a,mek,phase,turn)).toContain('two hazard rolls per selected Supa-Hazardous weapon');
  expect(weapon(a,body,phase,turn)).not.toContain('Supa-Hazardous');
 }
 const mega='Big Mek In Mega Armour#1';
 let big=army('Shoota Boyz','Warboss','Big Mek In Mega Armour','Meganobz');
 big=setInstanceAttachment(big,mega,'Meganobz#1');
 big=setKnightGear(big,mega,'Firearm','Kustom Mega-blasta');
 const up=selectUpgrade2026(big,mega,'Supa-glowy Fing');
 expect(weapon(up,mega,'Shooting','own')).toContain('make three for this weapon');
 expect(weapon(up,mega,'Fight')).not.toContain('Supa-Hazardous');
});
it('gates Dreadherder on a different non-Big Mek Walker and retains the selected effect after source loss',()=>{
 const id='Big Mek Dakkarig#1';
 const only=selectUpgrade2026(army('Dread Mob','Warboss','Big Mek Dakkarig'),id,'Dreadherder');
 expect(orkDetachmentReminders(only).some(r=>r.title.includes('Dreadherder'))).toBe(false);
 const a=selectUpgrade2026(army('Dread Mob','Warboss','Big Mek Dakkarig','Deff Dread'),id,'Dreadherder');
 const before=orkDetachmentReminders(a);
 expect(before.find(r=>r.title.endsWith('Dreadherder · select Walker'))).toMatchObject({window:'Shooting',turn:'own',units:expect.arrayContaining([id,'Deff Dread#1'])});
 const defence=before.filter(r=>r.title.endsWith('Dreadherder')&&r.summary.includes('Lone Operative'));
 expect(defence.map(r=>r.window)).toEqual(['Movement','Shooting']);
 const dead=orkDetachmentReminders(a,expandRoster(a).filter(s=>s.id!==id));
 expect(dead.some(r=>r.title.endsWith('Dreadherder · select Walker'))).toBe(false);
 expect(dead.find(r=>r.title.endsWith('Dreadherder')&&r.window==='Fight')).toMatchObject({turn:'own',units:['Deff Dread#1']});
});
it('carries Fall Back permissions and the selected infested enemy to the remaining windows',()=>{
 const boss='Warboss#1',mek='Big Mek With Shokk Attack Gun#1';
 const a=selectUpgrade2026(setInstanceAttachment(army('War Horde','Warboss','Boyz'),boss,'Boyz#1'),boss,"Kunnin' But Brutal");
 expect(orkDetachmentReminders(a).filter(r=>r.title.includes("Kunnin' But Brutal")).map(r=>[r.window,r.turn,r.units])).toEqual(['Movement','Shooting','Charge'].map(p=>[p,'own',['Boyz#1']]));
 const infested=selectUpgrade2026(army('Madcap Meks','Warboss','Big Mek With Shokk Attack Gun'),mek,'Enhanced Runt-maw');
 const result=orkDetachmentReminders(infested);
 expect(result.find(r=>r.title.endsWith('Enhanced Runt-maw')&&r.window==='Movement')).toMatchObject({turn:'opponent',timing:'end'});
 const after=orkDetachmentReminders(infested,expandRoster(infested).filter(s=>s.id!==mek));
 expect(after.find(r=>r.title.endsWith('Enhanced Runt-maw')&&r.window==='Command')?.summary).toContain('until the start of your next turn');
 expect(after.some(r=>r.title.endsWith('Enhanced Runt-maw')&&r.window==='Movement')).toBe(false);
});
