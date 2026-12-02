// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,type ArmySelection,type Faction} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {expandRoster,setInstanceAttachment} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {custodesDetachmentReminders} from '../src/custodes-detachments';
import {spaceMarineUpgradeReminders} from '../src/space-marines-detachments';
import {setKnightGear} from '../src/knight-loadouts';

function army(faction:Faction,detachment:string,...units:string[]):ArmySelection{
 let a={...newSelection(faction),detachments2026:[detachment]} as ArmySelection;
 for(const unit of units)a=addSelectionUnit(a,unit);
 return a;
}
const by=(a:ArmySelection,title:string)=>generate11thReminders(a).filter(r=>r.title.includes(title));
const windows=(rows:ReturnType<typeof by>)=>rows.map(r=>[r.window,r.turn,r.timing]);

it.each([
 ['Adeptus Mechanicus','Luminen Auto-choir','Tech-priest Dominus','Voltagheist Reliquary'],
 ['Blood Angels','Angelic Inheritors','Captain','Blazing Icon'],
 ['Space Marines','Phobos Shock Force','Captain In Phobos Armour','Seal of Shrouding'],
 ['Emperor’s Children','Spectacle of Slaughter','Flawless Blades','Beguiling Grotesquerie'],
] as const)('%s equips %s protection and limits the printed card to actual incoming snap attacks',(faction,det,unit,enh)=>{
 const start=army(faction,det,unit);
 expect(by(start,enh)).toHaveLength(0);
 const rows=by(selectUpgrade2026(start,unit+'#1',enh),enh);
 expect(windows(rows)).toEqual(expect.arrayContaining([['Movement','own','end'],['Shooting','own','during']]));
 expect(rows).toHaveLength(2);
 expect(rows.every(r=>r.units?.includes(unit+'#1'))).toBe(true);
 expect(rows.find(r=>r.window==='Shooting')?.summary).toMatch(/Nanosaturation.*normal return fire/);
});
it('shows Shadow’s Caress after shooting only for an armed Slaanesh formation',()=>{
 const a=army('Chaos Daemons','Shadow Legion','Daemonettes','Keeper Of Secrets','Pink Horrors');
 const rows=by(a,'Shadow’s Caress');
 expect(windows(rows)).toEqual([['Movement','own','end'],['Shooting','own','during']]);
 expect(rows[0].units).toEqual(expect.arrayContaining(['Daemonettes#1','Keeper Of Secrets#1']));
 expect(rows[1].units).toEqual(['Keeper Of Secrets#1']);
});
it('only a rifle-equipped Sanctus can draw reactive snap shooting after attacking',()=>{
 let a=army('Genestealer Cults','Xenocult Masses','Sanctus','Sanctus');
 a=setKnightGear(a,'Sanctus#2','Assassin weapons','Cult sniper rifle + Close combat weapon');
 const rows=by(a,'Cloaked Assassin');
 expect(rows.filter(r=>r.window==='Movement').flatMap(r=>r.units)).toEqual(['Sanctus#1','Sanctus#2']);
 expect(rows.filter(r=>r.window==='Shooting')).toMatchObject([{turn:'own',units:['Sanctus#2']}]);
});
it('requires a fitting transport for Linebreaker and retains its condition if the bearer already disembarked',()=>{
 const noTransport=selectUpgrade2026(army('Space Marines','Gauntlet Task Force','Captain'),'Captain#1','Linebreaker Onslaught');
 expect(by(noTransport,'Linebreaker Onslaught')).toHaveLength(0);
 const a=addSelectionUnit(noTransport,'Land Raider');
 const persisted=spaceMarineUpgradeReminders(a,expandRoster(a).filter(s=>s.unit!=='Land Raider')).filter(r=>r.title.includes('Linebreaker Onslaught'));
 expect(windows(persisted)).toEqual(expect.arrayContaining([['Movement','own','end'],['Shooting','own','during'],['Charge','either','during']]));
});
it('retains a surviving passenger’s Combat Deployment protection after its Coronus is destroyed',()=>{
 const start=army('Adeptus Custodes','Grav-Assault Force','Coronus Grav-Carrier','Custodian Guard Sodality','Blade Champion','Vigilator Squad');
 const a=selectUpgrade2026(setInstanceAttachment(start,'Blade Champion#1','Custodian Guard Sodality#1'),'Coronus Grav-Carrier#1','Combat Deployment');
 const survivors=expandRoster(a).filter(s=>s.unit!=='Coronus Grav-Carrier');
 const rows=custodesDetachmentReminders(a,survivors).filter(r=>r.title.includes('Combat Deployment'));
 expect(windows(rows)).toEqual([['Movement','own','end'],['Shooting','own','during'],['Charge','either','during']]);
 expect(rows.every(r=>r.units?.join()==='Custodian Guard Sodality#1'&&r.summary.includes('Coronus Grav-Carrier#1'))).toBe(true);
});
it('keeps Golden Light on the actual ingress recipient through the opponent’s turn, with separate snap and normal effects',()=>{
 const a=army('Adeptus Custodes','Dread Host','Custodian Guard Sodality','Blade Champion');
 const rows=by(a,'Golden Light of the Moiraides · ingress protection');
 expect(rows.find(r=>r.window==='Shooting'&&r.turn==='own')).toMatchObject({units:['Custodian Guard Sodality#1'],summary:expect.stringContaining('Nanosaturation')});
 expect(rows.find(r=>r.window==='Shooting'&&r.turn==='opponent')?.summary).toMatch(/until the start of your next turn.*−1 to Hit/);
 expect(rows.find(r=>r.window==='Fight')).toMatchObject({turn:'either',units:expect.arrayContaining(['Blade Champion#1'])});
});
