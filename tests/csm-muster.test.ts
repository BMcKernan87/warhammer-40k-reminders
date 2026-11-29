// @vitest-environment node
import {expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection,type ArmySelection} from '../src/catalog';
import {rosterCost2026,verifiedUnitSizes2026} from '../src/datasheets-2026';
import {CSM_SHEETS} from '../src/csm-data';
import {CSM_CULT_SHEETS,csmMusterUnits} from '../src/csm-army-data';
import {csmArmyLoadout,csmArmyModelLoadouts,csmArmyWeaponCount} from '../src/csm-army-loadouts';
import {csmKeywords} from '../src/csm-keywords';
import {CSM_MARKS,csmMarkChoices,csmChosenMark} from '../src/csm-muster-data';
import {csmFormations,csmCargoFits,csmCargoFormations} from '../src/csm-transports';
import {individualArmy,setInstanceAttachment,setInstanceModelCount,autoAttachUnambiguousInstances,validateRosterInstances,reconcileInstanceAttachments,removeRosterInstance} from '../src/roster-instances';
import {knightLoadoutFor,setKnightGear} from '../src/knight-loadouts';
import {selectUpgrade2026,eligibleUpgrades2026} from '../src/upgrades-2026';
import {instanceBodyguards,rosterAttachmentRole,knightJoinedBodyguard} from '../src/leader-eligibility';
import {detachmentBudget} from '../src/edition-2026';
import {initialStore} from '../src/profiles';
import {openSavedArmies} from '../src/saved-armies';

const id=(unit:string,n=1)=>unit+'#'+n;
function build(units:string[],detachments=['Veterans of the Long War'],size:ArmySelection['battleSize2026']='Strike Force'){
 let a=individualArmy({...newSelection('Chaos Space Marines'),detachments2026:detachments,battleSize2026:size});
 for(const unit of units)a=addSelectionUnit(a,unit);
 return a;
}
const squad=(army:ArmySelection,unit:string,n=1)=>army.instances!.find(s=>s.id===id(unit,n))!;
const join=(army:ArmySelection,leader:string,body:string,leaderCopy=1,bodyCopy=1)=>setInstanceAttachment(army,id(leader,leaderCopy),id(body,bodyCopy));
const cargo=(army:ArmySelection,carrier:string,n=1)=>csmCargoFormations(army,squad(army,carrier,n));
const prince='Heretic Astartes Daemon Prince With Wings',masters='Masters of the Maelstrom';

it.each(CSM_SHEETS.map(s=>[s.unit,s] as const))('%s can be selected, resized and priced at every legal starting strength',(unit,sheet)=>{
 const a=build([unit]);
 for(const models of verifiedUnitSizes2026(a,unit)!){
  const changed=setInstanceModelCount(a,id(unit),models),entry=rosterCost2026(changed).entries[0];
  expect(validateSelection(changed)).toBe(true);
  expect(csmArmyModelLoadouts(squad(changed,unit))).toHaveLength(models);
  expect(entry.points!-(entry.wargearPoints??0)).toBe(sheet.pointsBySize![sheet.sizes.find(n=>n>=models)!]);
 }
});
it('preserves actual equipment and Accursed compositions through the editor resize mutation',()=>{
 let a=setInstanceModelCount(build(['Accursed Cultists','Forgefiend','Forgefiend','Forgefiend']),id('Accursed Cultists'),11);
 a=setKnightGear(a,id('Accursed Cultists'),'Composition','6 Torments + 5 Mutants');
 a=setInstanceModelCount(a,id('Accursed Cultists'),16);
 expect(csmArmyWeaponCount(squad(a,'Accursed Cultists'),'Hideous mutations')).toBe(6);
 a=setInstanceModelCount(a,id('Accursed Cultists'),10);
 expect(csmArmyWeaponCount(squad(a,'Accursed Cultists'),'Hideous mutations')).toBe(5);
 for(const field of csmArmyLoadout('Forgefiend')!.slots){
  const choice=field.choices.find(c=>c.items.includes('Ectoplasma cannon'))!;
  a=setKnightGear(a,id('Forgefiend',3),field.name,choice.name);
 }
 const costs=rosterCost2026(a).entries;
 expect(costs.find(e=>e.id===id('Forgefiend'))).toMatchObject({points:155});
 expect(costs.find(e=>e.id===id('Forgefiend',3))).toMatchObject({points:180,basePoints:165,wargearPoints:15});
 expect(validateSelection(a)).toBe(true);
});
it('counts all actual passenger models and rejects an overfull Apostle formation',()=>{
 let a=build(['Chaos Rhino','Chaos Land Raider','Dark Apostle','Legionaries','Chaos Lord',masters,'Chosen']);
 a=setInstanceModelCount(a,id('Legionaries'),10);a=join(a,'Dark Apostle','Legionaries');a=join(a,'Chaos Lord','Chosen');a=join(a,masters,'Chosen');
 expect(cargo(a,'Chaos Rhino').map(g=>g.root.unit)).not.toContain('Legionaries');
 expect(cargo(a,'Chaos Land Raider').map(g=>g.root.unit)).not.toContain('Legionaries');
 expect(cargo(a,'Chaos Rhino').find(g=>g.root.unit==='Chosen')).toMatchObject({models:11,spaces:11});
 a=setInstanceModelCount(a,id('Legionaries'),9);
 expect(cargo(a,'Chaos Rhino').find(g=>g.root.unit==='Legionaries')).toMatchObject({models:12,spaces:12});
 expect(csmCargoFits(a,squad(a,'Chaos Rhino'),[id('Legionaries'),id('Chosen')])).toBe(false);
 expect(csmCargoFits(a,squad(a,'Chaos Rhino'),[id('Chosen'),id('Chosen')])).toBe(false);
});
it('weights Terminators, Mutilators and Possessed while rejecting Jump Packs and both spellings of Obliterator',()=>{
 let a=build(['Chaos Rhino','Chaos Land Raider','Chaos Lord In Terminator Armour','Chaos Terminator Squad','Possessed','Mutilators','Obliterators','Raptors']);
 a=join(a,'Chaos Lord In Terminator Armour','Chaos Terminator Squad');
 expect(cargo(a,'Chaos Rhino')).toEqual([]);
 expect(cargo(a,'Chaos Land Raider').find(g=>g.root.unit==='Chaos Terminator Squad')).toMatchObject({models:6,spaces:12});
 expect(cargo(a,'Chaos Land Raider').find(g=>g.root.unit==='Possessed')).toMatchObject({models:5,spaces:10});
 expect(cargo(a,'Chaos Land Raider').find(g=>g.root.unit==='Mutilators')).toMatchObject({models:3,spaces:6});
 for(const name of ['Obliterators','Raptors'])expect(cargo(a,'Chaos Land Raider').map(g=>g.root.unit)).not.toContain(name);
 expect(csmKeywords(a,squad(a,'Obliterators'))).toContain('OBLITERATOR');
 a=setInstanceModelCount(a,id('Chaos Terminator Squad'),6);expect(cargo(a,'Chaos Land Raider').map(g=>g.root.unit)).not.toContain('Chaos Terminator Squad');
});
it('keeps surviving original Leaders and Supports together for cargo and Font, but rejects invented missing-body attachments',()=>{
 let a=build(['Chaos Rhino','Chaos Lord',masters,'Legionaries'],['Cult of the Arkifane']);
 a=join(a,'Chaos Lord','Legionaries');a=join(a,masters,'Legionaries');a=selectUpgrade2026(a,id('Chaos Lord'),'Cybinfernal Font');
 const survivors=a.instances!.filter(s=>s.unit!=='Legionaries');
 const formed=csmFormations(a,survivors).find(g=>g.root.unit==='Chaos Lord')!;
 expect(formed.members.map(s=>s.unit)).toEqual(['Chaos Lord',masters]);
 expect(csmCargoFormations(a,squad(a,'Chaos Rhino'),survivors).find(g=>g.root.unit==='Chaos Lord')).toMatchObject({models:6,spaces:6});
 expect(csmKeywords(a,squad(a,masters),'Garreon the Corpsemaster',survivors)).toContain('SOUL FORGE');
 const withoutFont=survivors.filter(s=>s.unit!=='Chaos Lord');
 expect(csmKeywords(a,squad(a,masters),undefined,withoutFont)).not.toContain('SOUL FORGE');
 const invented=build(['Chaos Rhino','Chaos Lord']);invented.instances=invented.instances!.map(s=>s.unit==='Chaos Lord'?{...s,attachedTo:'Absent#1'}:s);
 expect(csmCargoFormations(invented,squad(invented,'Chaos Rhino'))).toEqual([]);
});
it('scopes Font to its actual formation, Touched to the Character model, and Pinions to its own Jump Lord',()=>{
 let a=build(['Chaos Lord',masters,'Legionaries','Dark Apostle','Chosen','Chaos Rhino'],['Cult of the Arkifane','Cabal of Chaos']);
 a=join(a,'Chaos Lord','Legionaries');a=join(a,masters,'Legionaries');a=join(a,'Dark Apostle','Chosen');
 a=selectUpgrade2026(a,id('Chaos Lord'),'Cybinfernal Font');a=selectUpgrade2026(a,id('Dark Apostle'),'Touched by the Warp');
 for(const unit of ['Chaos Lord',masters,'Legionaries'])for(const model of csmArmyModelLoadouts(squad(a,unit)))expect(csmKeywords(a,squad(a,unit),model.model)).toContain('SOUL FORGE');
 expect(csmKeywords(a,squad(a,'Chosen'))).not.toContain('SOUL FORGE');
 expect(csmKeywords(a,squad(a,'Dark Apostle'),'Dark Apostle')).toContain('PSYKER');
 expect(csmKeywords(a,squad(a,'Dark Apostle'),'Dark Disciple')).not.toContain('PSYKER');
 for(const tag of ['SOUL FORGE','DAEMON'])expect(csmKeywords(a,squad(a,'Chaos Rhino'))).toContain(tag);
 let b=build(['Chaos Lord with Jump Pack','Raptors'],['Murdertalon Raiders']);b=join(b,'Chaos Lord with Jump Pack','Raptors');
 b=selectUpgrade2026(b,id('Chaos Lord with Jump Pack'),'Pact of Cursed Pinions');
 expect(csmKeywords(b,squad(b,'Chaos Lord with Jump Pack'))).toContain('DAEMON');expect(csmKeywords(b,squad(b,'Raptors'))).not.toContain('DAEMON');
});
it('grants only the selected Sorrowscent bearer the extra Warp Talon attachment and removes it with the enhancement',()=>{
 let a=build(['Chaos Lord with Jump Pack','Chaos Lord with Jump Pack','Warp Talons'],['Nightmare Hunt']);
 expect(instanceBodyguards(a,squad(a,'Chaos Lord with Jump Pack'))).not.toContain('Warp Talons');
 a=selectUpgrade2026(a,id('Chaos Lord with Jump Pack'),'Sorrowscent Vulture');
 expect(instanceBodyguards(a,squad(a,'Chaos Lord with Jump Pack'))).toContain('Warp Talons');
 expect(instanceBodyguards(a,squad(a,'Chaos Lord with Jump Pack',2))).not.toContain('Warp Talons');
 a=join(a,'Chaos Lord with Jump Pack','Warp Talons');a=selectUpgrade2026(a,id('Chaos Lord with Jump Pack'),null);
 expect(squad(a,'Chaos Lord with Jump Pack').attachedTo).toBeUndefined();
});
it('migrates historical Abaddon and detachment spellings while preserving saved IDs and references',()=>{
 const a=build(['Abaddon The Despoiler','Chosen'],["Huron's Marauders"]);
 const historical={...a,units:{'Abaddon the Despoiler':1,Chosen:1},instances:a.instances!.map(s=>s.unit==='Abaddon The Despoiler'?{...s,unit:'Abaddon the Despoiler'}:s),warlordId:id('Abaddon The Despoiler')};
 const opened=openSavedArmies(JSON.parse(JSON.stringify(initialStore(historical))));
 expect(opened.retained).toEqual([]);
 const saved=opened.store.profiles[0].army;expect(saved.units).toEqual(a.units);expect(saved.instances).toEqual(a.instances);
 expect(saved.detachments2026).toEqual(['Huron’s Marauders']);expect(saved.warlordId).toBe(historical.warlordId);
 expect(validateSelection(saved)).toBe(true);
});
