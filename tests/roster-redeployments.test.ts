// @vitest-environment node
// Checked December 5, 2026 against 11e core 03.02.03, 19, 20.01 and 23.01.
// https://wahapedia.ru/wh40k11ed/the-rules/core-rules/
// https://wahapedia.ru/wh40k11ed/factions/necrons/C-tan-Shard-of-the-Deceiver
// https://wahapedia.ru/wh40k11ed/factions/thousand-sons/Ahriman
// https://wahapedia.ru/wh40k11ed/factions/tyranids/Tyrannocyte
// An Orion Assault Dropship and a Heldrake have Fly and Hover. Only the Ares
// Gunship in this Custodes fixture actually has the Aircraft keyword.
import {expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {setKnightGear} from '../src/knight-loadouts';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {generate11thReminders} from '../src/reminders-11th';

const id=(name:string)=>name+'#1';
function army(faction:ArmySelection['faction'],names:string[],detachments2026:string[]=[]){
 const units:Record<string,number>={};
 for(const unit of names)units[unit]=(units[unit]??0)+1;
 return individualArmy({...newSelection(faction),battleSize2026:'Strike Force',units,detachments2026});
}
function deploy(a:ArmySelection,title:string){
 const matches=generate11thReminders(a).filter(row=>row.window==='Pre-battle'&&row.title.toLowerCase().includes(title.toLowerCase()));
 expect(matches).toHaveLength(1);
 expect(matches[0].summary).toContain('already on the battlefield');
 return matches[0];
}
it('Grand Illusion offers actual Starsteles and an errata-grounded Night Scythe but excludes compulsory Aircraft and the only available embarked formation',()=>{
 const shard='C’tan Shard of the Deceiver',warriors='Necron Warriors';
 let a=army('Necrons',[shard,'Night Scythe','Doom Scythe','Ghost Ark',warriors,'Overlord','Convergence Of Dominion']);
 a=setInstanceModelCount(a,id('Convergence Of Dominion'),2);
 a=setInstanceAttachment(a,id('Overlord'),id(warriors));
 const choice=deploy(a,'Grand Illusion');
 for(const allowed of [id('Night Scythe'),id('Ghost Ark'),id(shard),id('Convergence Of Dominion')+' · Starstele 1',id('Convergence Of Dominion')+' · Starstele 2'])expect(choice.units).toContain(allowed);
 for(const excluded of [id('Doom Scythe'),id(warriors),id('Overlord')])expect(choice.units).not.toContain(excluded);
 const alternate=army('Necrons',[shard,'Ghost Ark',warriors,warriors]);
 expect(deploy(alternate,'Grand Illusion').units).toEqual(expect.arrayContaining([id(warriors),warriors+'#2']));
});
it('excludes an aircraft in both Aeldari and native Drukhari redeployments and keeps the different source conditions',()=>{
 const a=army('Drukhari',['Prince Yriel','Lady Malys','Archon','Razorwing Jetfighter','Corsair Voidscarred','Mandrakes']);
 const prince=deploy(a,'Prince of Corsairs'),lady=deploy(a,'Precognisant');
 expect(prince.summary).toContain('Yriel’s unit is on the battlefield');
 expect(lady.summary).not.toContain('Yriel’s unit is on the battlefield');
 expect(prince.units).toContain(id('Corsair Voidscarred'));
 expect(lady.units).not.toContain(id('Corsair Voidscarred'));
 for(const card of [prince,lady])expect(card.units).not.toContain(id('Razorwing Jetfighter'));
});
it('identifies a required embarked half and leaves its independently deployed peer eligible',()=>{
 let a=army('Space Wolves',['Rogue Trader Entourage','Grey Hunters','Impulsor']);
 a=setInstanceModelCount(a,id('Grey Hunters'),10);
 a=setKnightGear(a,id('Grey Hunters'),'Battle formation','Split unit');
 // Each five-model part can be left on the field by embarking its peer.
 expect(deploy(a,'Warrant of Trade').units).toEqual(['Rogue Trader Entourage#1',id('Grey Hunters')+' · Group 1',id('Grey Hunters')+' · Group 2']);
 a=army('Space Wolves',['Rogue Trader Entourage','Grey Hunters','Drop Pod']);
 expect(generate11thReminders(a).some(r=>r.title.endsWith(' · Warrant of Trade'))).toBe(false);
});
it('lets Yriel select the deployed half of Kabalite Warriors when their Venom must carry the other half',()=>{
 const a=army('Drukhari',['Prince Yriel','Venom','Kabalite Warriors','Voidraven Bomber']);
 const row=deploy(a,'Prince of Corsairs');
 expect(row.units).toContain(id('Kabalite Warriors'));
 expect(row.summary).toContain('each part on the battlefield is a separate choice');
 expect(row.units).not.toContain(id('Voidraven Bomber'));
});
it('retains Ahriman before the first turn and includes the ground-deployable Heldrake, and excludes allies and the only Rhino occupant',()=>{
 let a=army('Thousand Sons',['Ahriman','Rubric Marines','Chaos Rhino','Heldrake','Screamers'],['Changehost of Deceit']);
 a=setInstanceAttachment(a,id('Ahriman'),id('Rubric Marines'));
 const row=deploy(a,'Scryer of Fates');
 expect(row.turn).toBe('either');
 expect(row.summary).toContain('Eligible formations: Chaos Rhino#1; Heldrake#1.');
 expect(row.mergedSheetEntries?.[0]).toMatchObject({id:'11e-ts-card:Ahriman#1:Scryer of Fates:Pre-battle:own:end',units:expect.arrayContaining([id('Rubric Marines')])});
 expect(row.summary).not.toContain(id('Screamers'));
 expect(row.summary).not.toContain('Rubric Marines#1');
});
it.each([['Invasion Fleet','Alien Cunning'],['Subterranean Assault','Tremor Senses']])('%s excludes a Tyrannocyte and its forced terminal passenger', (detachment,upgrade)=>{
 let a=army('Tyranids',['Tervigon','Tyrannocyte','Tyrannocyte','Termagants'],[detachment]);
 // A 20-model brood can be the terminal passenger in a chain of two pods.
 a=setInstanceModelCount(a,id('Termagants'),20);
 a=selectUpgrade2026(a,id('Tervigon'),upgrade);
 const row=deploy(a,upgrade);
 expect(row.summary).not.toContain('Tyrannocyte#');
 expect(row.summary).toContain('Eligible formations: Tervigon#1.');
});
it('keeps printed T’au and Custodes aircraft off paid redeployments',()=>{
 const cases=[
  ['T’au Empire','Kauyon','Cadre Fireblade','Solid-image Projection Unit','Pathfinder Team','Tiger Shark'],
  ['Adeptus Custodes','Guardians of the Throne','Shield-Captain',"Castellan's Mark",'Orion Assault Dropship','Ares Gunship'],
 ] as const;
 for(const [faction,detachment,bearer,upgrade,ground,flyer] of cases){
  const a=selectUpgrade2026(army(faction,[bearer,ground,flyer],[detachment]),id(bearer),upgrade);
  const card=deploy(a,upgrade);
  expect(card.summary).toContain(id(ground));
  expect(card.summary).not.toContain(id(flyer));
  expect(card.units).not.toContain(id(flyer));
 }
});

it('withholds only the Battleline passenger needed to keep two occupied Drop Pods within the opening points allowance',()=>{
 let a=army('Space Marines',['Rogue Trader Entourage','Drop Pod','Drop Pod','Intercessor Squad','Heavy Intercessor Squad','Hellblaster Squad','Hellblaster Squad']);
 a=setInstanceModelCount(a,'Hellblaster Squad#1',10);
 a=setInstanceModelCount(a,'Hellblaster Squad#2',10);
 const incursion=deploy({...a,battleSize2026:'Incursion'},'Warrant of Trade');
 expect(incursion.units).toContain('Heavy Intercessor Squad#1');
 expect(incursion.units).not.toContain('Intercessor Squad#1');
 expect(deploy(a,'Warrant of Trade').units).toContain('Intercessor Squad#1');
});

it('withholds both declared Space Wolves parts when both are needed to occupy separate Impulsors',()=>{
 let a=army('Space Wolves',['Rogue Trader Entourage','Grey Hunters','Impulsor','Impulsor']);
 a=setInstanceModelCount(a,id('Grey Hunters'),10);
 a=setKnightGear(a,id('Grey Hunters'),'Battle formation','Split unit');
 expect(generate11thReminders(a).some(row=>row.title.endsWith(' · Warrant of Trade'))).toBe(false);
});
