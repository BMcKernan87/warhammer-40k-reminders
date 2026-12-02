import {describe,it,expect} from 'vitest';
import {addSelectionUnit,newSelection} from '../src/catalog';
import {equipmentOption} from '../src/equipment';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceEquipment,setInstanceModelCount,setInstanceWargear,setInstanceWeaponCounts} from '../src/roster-instances';
import {NECRON_LOADOUTS} from '../src/necron-wargear';
import {necronWeaponProfiles} from '../src/necron-weapon-profiles.generated';
import {generate11thReminders} from '../src/reminders-11th';

const army=(...names:string[])=>individualArmy(names.reduce((a,name)=>addSelectionUnit(a,name),newSelection('Necrons')));
const clean=(s:string)=>s.toLowerCase().replace(/[‘’]/g,"'");
const resolvedKeyword=(name:string)=>{
 if(name.startsWith('Sustained Hits '))return 'each critical hit scores '+name.slice(15)+' extra hit';
 if(name.startsWith('Rapid Fire '))return '+'+name.slice(11)+' attacks within half range';
 if(name.startsWith('Melta '))return '+'+name.slice(6)+' Damage within half range';
 if(name.startsWith('Anti-')){const [target,roll]=name.slice(5).split(' ');return roll+' scores a critical wound against '+target;}
 const actions:Record<string,string>={
  'Lethal Hits':'skip the Wound roll','Twin-Linked':'re-roll the Wound roll',Blast:'attack per five models',
  Heavy:'no models moved more than 3″',Assault:'Assault weapons only','Devastating Wounds':'end this attack without a saving throw',
  Pistol:'close-quarters shooting',Precision:'visible enemy Character','Extra Attacks':'one of its other melee weapons',
  'Ignores Cover':'deny the target the Benefit of Cover',Torrent:'hits automatically','One Shot':'once per battle',
  'Indirect Fire':'indirect shooting can target unseen enemies',"C'tan Power":'until this phase ends',
 };
 if(!actions[name])throw Error('Verify the printed keyword '+name);
 return actions[name];
};

const decisions=(a:ReturnType<typeof army>)=>generate11thReminders(a).filter(r=>r.title.endsWith(' · Movement and weapon choices'));
describe('published Necron weapon profiles through the builder and sheet',()=>{
 it.each(Object.entries(necronWeaponProfiles))('%s fields every current printed weapon with its legal loadout and characteristics', (unit,profiles)=>{
  const base=army(unit),id=unit+'#1',variants=[base];
  for(const primary of equipmentOption(base,unit)?.choices??[])variants.push(setInstanceEquipment(base,id,primary));
  for(const slot of NECRON_LOADOUTS[unit].slots??[])for(const option of slot.choices){
   if(option==='Plasmacyte'&&(expandRoster(base)[0].models??1)<3)continue;
   variants.push(setInstanceWargear(base,id,option,1));
  }
  const sheets=variants.flatMap(a=>generate11thReminders(a));
  for(const profile of profiles){
   const phase=profile.phase==='Ranged'?'Shooting':'Fight';
   const title=profile.name==='Tachyon arrow'?'Tachyon Arrow':profile.abilities.includes("C'tan Power")?'Powers of the C’tan':profile.phase==='Ranged'?'Ranged weapon abilities':'Melee weapon abilities';
   const eligible=sheets.filter(r=>r.window===phase&&(r.title.endsWith(' · '+title)||r.title.endsWith(' · '+title.replace('abilities','profiles')))&&r.units?.includes(id));
   const effect=eligible.find(r=>(title==='Tachyon Arrow'||clean(r.summary).includes(clean(profile.name)))&&r.summary.includes(profile.statline));
   expect(effect,profile.name+' '+phase).toBeDefined();
   for(const keyword of profile.abilities)expect(effect!.summary,unit+' '+profile.name+' '+keyword).toContain(resolvedKeyword(keyword));
  }
 });
 it('uses actual mixed Heavy bearers and the full formation’s movement limit',()=>{
  let a=setInstanceModelCount(army('Lokhust Heavy Destroyers','Lokhust Lord'),'Lokhust Heavy Destroyers#1',2);
  a=setInstanceAttachment(a,'Lokhust Lord#1','Lokhust Heavy Destroyers#1');
  a=setInstanceWeaponCounts(a,'Lokhust Heavy Destroyers#1',{'Gauss destructor':1,'Enmitic exterminator':1});
  const rows=decisions(a);
  expect(rows).toMatchObject([{window:'Movement',turn:'own',units:['Lokhust Heavy Destroyers#1']}]);
  expect(rows[0].summary).toMatch(/no model in it may have moved more than 3″.*Enmitic exterminator \(1 equipped\), Gauss destructor \(1 equipped\)/);
  expect(rows[0].summary).not.toContain('Lokhust Lord#1 —');
  const shooting=generate11thReminders(a).find(r=>r.title==='Lokhust Heavy Destroyers#1 · Ranged weapon abilities'&&r.window==='Shooting');
  expect(shooting).toMatchObject({turn:'own'});
  expect(shooting?.summary).toContain('48″, A 1, BS 3+, S 14, AP -4, D 6');
  expect(shooting?.summary).toContain('36″, A 6, BS 3+, S 6, AP -1, D 1');
 });
 it('adds the advance decision only for a surviving bearer with an Assault weapon',()=>{
  const a=army('Immortals','Canoptek Macrocytes');
  expect(decisions(a)).toEqual([]);
  const armed=setInstanceEquipment(a,'Immortals#1','Tesla carbine');
  expect(decisions(armed)).toMatchObject([{turn:'own',units:['Immortals#1'],summary:expect.stringContaining('cannot then start an action')}]);
  expect(decisions(setInstanceEquipment(armed,'Immortals#1','Gauss blaster'))).toEqual([]);
 });
 it('keeps normal enemy arrival fire distinct from snap shooting and phase-locked Heavy',()=>{
  const a=army('Deathmarks','Tesseract Vault');
  const all=generate11thReminders(a);
  const hunter=all.find(r=>r.title.includes(' · Hyperspace Hunters'))!;
  expect(hunter).toMatchObject({window:'Movement',turn:'opponent'});
  expect(hunter.summary).toContain('36″, A 1, BS 3+, S 5, AP -2, D 2');
  expect(hunter.summary).toContain('Precision (');
  expect(hunter.summary).not.toContain('Heavy (+1');
  expect(all.filter(r=>r.title.includes(' · Powers of the C’tan'))).toMatchObject([{window:'Shooting',turn:'own',summary:expect.stringContaining('18″, A 3D6, BS –, S 6, AP -2, D 1')}]);
 });
});

// The December 1, 2026 export has 143 weapons, including 66 without weapon keywords.
// Model-specific options checked December 2 against the current printed datasheets.
describe('plain weapon profiles and their individual bearers',()=>{
 const text=(a:ReturnType<typeof army>,id:string,phase:'Movement'|'Shooting'|'Fight')=>generate11thReminders(a)
  .filter(r=>r.window===phase&&r.title.startsWith(id+' · ')&&/weapon (abilities|profiles)$/.test(r.title))
  .map(r=>r.summary).join(' ');
 it('replaces both Command Barge staff profiles and preserves its independently selected gun and orb',()=>{
  let a=army('Catacomb Command Barge','Immortals'),id='Catacomb Command Barge#1';
  a=setInstanceWargear(a,id,'Resurrection orb',1);
  expect(text(a,id,'Shooting')).toContain('Staff of light');
  expect(text(a,id,'Fight')).toContain('Staff of light');
  a=setInstanceWargear(a,id,'Overlord’s blade',1);
  expect(text(a,id,'Shooting')).toContain('Gauss cannon');
  for(const phase of ['Movement','Shooting','Fight'] as const)expect(text(a,id,phase)).not.toContain('Staff of light');
  expect(text(a,id,'Fight')).toContain('Overlord’s blade');
  expect(generate11thReminders(a).some(row=>row.title.includes('Resurrection Orb'))).toBe(true);
 });
 it('counts both Wraith gun types without equipping a third model and separates their melee choices',()=>{
  const id='Canoptek Wraiths#1';
  let a=army('Canoptek Wraiths');
  expect(text(a,id,'Shooting')).toBe('');
  a=setInstanceWeaponCounts(a,id,{'Vicious claws':1,'Whip coils':2});
  a=setInstanceWargear(a,id,'Particle caster',1);
  a=setInstanceWargear(a,id,'Transdimensional beamer',1);
  for(const phase of ['Shooting','Movement'] as const){
    expect(text(a,id,phase)).toContain('Transdimensional beamer (1 originally equipped model; apply to surviving bearers)');
    expect(text(a,id,phase)).toContain('Particle caster (1 originally equipped model; apply to surviving bearers)');
  }
  expect(text(a,id,'Fight')).toMatch(/Vicious claws \(1 originally equipped model/);
  expect(text(a,id,'Fight')).toMatch(/Whip coils \(2 originally equipped models/);
  expect(text(setInstanceWargear(a,id,'Transdimensional beamer',0),id,'Shooting')).not.toContain('Transdimensional beamer');
 });
 it('keeps one-shot arrows, chosen Vault powers and Titanic reaction restrictions intact',()=>{
  const a=army('Overlord','Tesseract Vault','Seraptek Heavy Construct');
  expect(text(a,'Overlord#1','Shooting')).not.toMatch(/Tachyon arrow|Staff of light/i);
  expect(text(a,'Tesseract Vault#1','Shooting')).not.toMatch(/Antimatter Meteor|Cosmic Fire|Time’s Arrow/);
  expect(text(a,'Tesseract Vault#1','Movement')).toBe('');
  const seraptek=setInstanceEquipment(a,'Seraptek Heavy Construct#1','Two synaptic obliterators and two transdimensional projectors');
  expect(text(seraptek,'Seraptek Heavy Construct#1','Shooting')).toMatch(/Transdimensional projector \(2 weapons per equipped model\)/);
  expect(text(seraptek,'Seraptek Heavy Construct#1','Shooting')).not.toContain('Singularity generator');
  expect(text(seraptek,'Seraptek Heavy Construct#1','Movement')).toBe('');
 });
 it('keeps Menhir weapons on their models and fixes the Chronomancer’s builder equipment',()=>{
  const a=army('The Silent King','Chronomancer','Convergence Of Dominion');
  for(const phase of ['Shooting','Movement'] as const)expect(text(a,'The Silent King#1',phase)).toMatch(/Annihilator beam.*One per surviving Triarchal Menhir.*D 6/);
  expect(text(a,'The Silent King#1','Fight')).toMatch(/Armoured bulk.*One per surviving Triarchal Menhir/);
  expect(NECRON_LOADOUTS.Chronomancer.fixed).toBe('Aeonstave');
  expect(text(a,'Chronomancer#1','Fight')).toContain('Aeonstave. A 3, WS 4+, S 5, AP -1, D 1');
  expect(text(a,'Convergence Of Dominion#1','Shooting')).toContain('Transdimensional abductor');
  expect(text(a,'Convergence Of Dominion#1','Fight')).toBe('');
 });
});