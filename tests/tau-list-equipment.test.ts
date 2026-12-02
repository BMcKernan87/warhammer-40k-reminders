// @vitest-environment node
import {expect,it} from 'vitest';
import {importList} from '../src/list-import';
import {rosterCost2026} from '../src/datasheets-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {tauModelLoadouts,tauWeaponCount} from '../src/tau-loadouts';

const coldstar='Commander In Coldstar Battlesuit';
const prototype='Experimental Prototype Cadre';
const paste=(...lines:string[])=>importList(['T’au Empire',prototype,...lines].join('\n'));

it.each([
 ['Thermoneutronic Projector','T’au flamer','000009983002',2,15],
 ['Plasma Accelerator Rifle','Plasma rifle','000009983003',2,20],
 ['Supernova Launcher','Airbursting fragmentation projector','000009983004',1,15],
] as const)('imports the fitted weapon before assigning %s and uses only its actual bearer', (upgrade,weapon,rule,count,points)=>{
 const {army,skipped}=paste(coldstar,'  • Enhancement: '+upgrade,'  • '+count+'x '+weapon,
   '  • 1x Shield generator','  • 1x Gun drone','Crisis Fireknife Battlesuits');
 expect(skipped).toEqual([]);
 const bearer=army.instances![0];
 expect(tauWeaponCount(bearer,weapon)).toBe(count);
 expect(tauWeaponCount(bearer,'Twin pulse carbine')).toBe(1);
 expect(army.upgrades2026?.[bearer.id]).toBe(upgrade);
 expect(rosterCost2026(army).entries[0]).toMatchObject({points:95+points,enhancementPoints:points});
 const sheet=generate11thReminders(army).filter(r=>r.sourceRuleId===rule);
 expect(sheet.map(r=>[r.window,r.turn])).toEqual([['Pre-battle','either'],['Shooting','own'],['Movement','opponent']]);
 expect(sheet.every(r=>r.units?.[0]===bearer.id&&r.summary.includes(count+' eligible '+weapon)&&r.summary.includes('one physical'))).toBe(true);
});

it('keeps the prototype off a Commander whose bodyguard or other copy supplied the weapon',()=>{
 const {army,skipped}=paste(coldstar,'  • Enhancement: Plasma Accelerator Rifle','  • 1x Fusion blaster',
   coldstar,'  • 1x Plasma rifle','Crisis Fireknife Battlesuits');
 expect(tauWeaponCount(army.instances![0],'Plasma rifle')).toBe(0);
 expect(tauWeaponCount(army.instances![1],'Plasma rifle')).toBe(1);
 expect(skipped).toContain('Enhancement: Plasma Accelerator Rifle on '+coldstar);
 expect(army.upgrades2026?.[army.instances![0].id]).toBeUndefined();
 expect(generate11thReminders(army).some(r=>r.sourceRuleId==='000009983003')).toBe(false);
});

it('assigns missiles and drones to their named Broadside models, preserving points and the unused options',()=>{
 const {army,skipped}=paste('Broadside Battlesuits (155 pts)',
   '  • 1x Broadside Shas’ui','    ◦ 1x High-yield missile pods','    ◦ 1x Seeker missile',
   '  • 1x Broadside Shas’vre','    ◦ 1x Heavy rail rifle','    ◦ 1x Missile Drone');
 expect(skipped).toEqual([]);
 const team=army.instances![0],models=tauModelLoadouts(team);
 expect(models.find(m=>m.model==='Broadside Shas’ui')?.items).toEqual(expect.arrayContaining(['High-yield missile pods','Seeker missile']));
 expect(models.find(m=>m.model==='Broadside Shas’vre')?.items).toEqual(expect.arrayContaining(['Heavy rail rifle','Missile Drone','Missile pod']));
 for(const item of ['Twin plasma rifle','Twin smart missile system','Weapon support system'])expect(tauWeaponCount(team,item)).toBe(0);
 expect(rosterCost2026(army).entries[0]).toMatchObject({models:2,points:155,wargearPoints:5});
});

it('reports an illegal duplicate unique hardpoint and leaves its prototype unassigned',()=>{
 const {army,skipped}=paste(coldstar,'  • Enhancement: Supernova Launcher','  • 2x Airbursting fragmentation projector');
 expect(skipped).toContain('Weapon quantities or bearers for '+coldstar+'#1');
 expect(skipped).toContain('Enhancement: Supernova Launcher on '+coldstar);
 expect(tauWeaponCount(army.instances![0],'Airbursting fragmentation projector')).toBe(0);
 expect(rosterCost2026(army).total).toBe(95);
});

it('keeps a repeated declaration once and reports two distinct legal prototypes on one model',()=>{
 const {army,skipped}=paste(coldstar,'  • Enhancement: Plasma Accelerator Rifle',
   '  • 1x Plasma rifle','  • Enhancement: Plasma Accelerator Rifle',
   '  • 1x T’au flamer','  • Enhancement: Thermoneutronic Projector');
 expect(skipped).toEqual(['Thermoneutronic Projector on '+coldstar+'#1 already carrying Plasma Accelerator Rifle']);
 expect(rosterCost2026(army).total).toBe(115);
 expect(army.upgrades2026).toEqual({[coldstar+'#1']:'Plasma Accelerator Rifle'});
});
