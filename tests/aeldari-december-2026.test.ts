import {describe,expect,it} from 'vitest';
import official from '../data/aeldari-december-2026-overrides.json';
import {newSelection,type ArmySelection} from '../src/catalog';
import {individualArmy} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';
import {AELDARI_CARDS,AELDARI_PACK,AELDARI_PACK_LEGAL_FROM,AELDARI_PACK_VERSION} from '../src/aeldari-current-rules';
import {AELDARI_CURRENT_STRATAGEMS} from '../src/aeldari-detachments';
import {aeldariCargoFormations} from '../src/aeldari-transports';

const id=(unit:string)=>unit+'#1';
function army(units:string[],detachments=['Warhost'],warlord=units[0]):ArmySelection{
 return individualArmy({...newSelection('Aeldari'),units:Object.fromEntries(units.map(unit=>[unit,1])),detachments2026:detachments,warlordId:id(warlord)});
}
const reminders=(a:ArmySelection)=>generate11thReminders(a);

describe('Aeldari Faction Pack v1.5 (9 December 2026)',()=>{
 it('pins every official weapon replacement and removes the withdrawn ghostglaive modes',()=>{
  expect(AELDARI_PACK).toBe(official.source);expect(AELDARI_PACK_VERSION).toBe('1.5');expect(AELDARI_PACK_LEGAL_FROM).toBe('2026-12-09');
  const wraith=AELDARI_CARDS.Wraithknight;
  expect(wraith.weaponSource).toBe(AELDARI_PACK);
  expect(wraith.weapons.find(w=>w.name==='Heavy wraithcannon')).toMatchObject({attacks:'2',damage:'D6+4'});
  expect(wraith.weapons.find(w=>w.name==='Suncannon')).toMatchObject({attacks:'8',abilities:['blast 2']});
  const glaive=AELDARI_CARDS['Wraithknight with Ghostglaive'];
  expect(glaive.weapons.filter(w=>w.name.toLowerCase().includes('ghostglaive'))).toEqual([expect.objectContaining({name:'Titanic ghostglaive',attacks:'8',strength:14,ap:-3,damage:'5',abilities:['cleave 2','devastating wounds']})]);
  expect(AELDARI_CARDS['Ynnari Incubi'].weapons.find(w=>w.name==='Demiklaives – single blade')).toMatchObject({attacks:'4',strength:5,ap:-2,damage:'2'});
 });

 it('prints revised equipped profiles through the normal phase sheet with official provenance',()=>{
  const rows=reminders(army(['Wraithknight','Wraithknight with Ghostglaive','Ynnari Incubi'],['Devoted of Ynnead'],'Wraithknight'));
  const cannon=rows.find(r=>r.title===id('Wraithknight')+' · Ranged weapon profiles')!;
  expect(cannon.summary).toMatch(/Suncannon.*A 8.*Blast 2/i);expect(cannon.source).toBe(AELDARI_PACK);
  const glaive=rows.find(r=>r.title===id('Wraithknight with Ghostglaive')+' · Melee weapon profiles')!;
  expect(glaive.summary).toMatch(/Titanic ghostglaive.*A 8.*D 5.*S14.*Cleave 2.*Devastating Wounds/i);expect(glaive.summary).not.toMatch(/strike|sweep/i);expect(glaive.source).toBe(AELDARI_PACK);
  const incubi=rows.find(r=>r.title===id('Ynnari Incubi')+' · Melee weapon profiles')!;
  expect(incubi.summary).toMatch(/Klaive.*A 3.*S5.*AP -2/i);expect(incubi.source).toBe(AELDARI_PACK);
 });

 it('uses shared Core-only Tactical Leader and Warlord-only Strategic Commander',()=>{
  const a=army(['Autarch','Autarch Wayleaper','Eldrad Ulthran','Prince Yriel','Guardian Defenders'],['Warhost'],'Autarch');
  const rows=reminders(a),leaders=rows.filter(r=>r.title==='Tactical Leader');
  expect(leaders).toHaveLength(15);
  for(const unit of ['Autarch','Autarch Wayleaper','Eldrad Ulthran'])expect(leaders.filter(r=>r.units?.includes(id(unit)))).toHaveLength(5);
  expect(leaders.every(r=>r.summary.includes('Core Stratagem')&&r.summary.includes('one per-army use')&&r.source===AELDARI_PACK)).toBe(true);
  expect(rows.find(r=>r.title==='Strategic Commander')).toMatchObject({window:'Start of battle round',units:[id('Autarch')],source:AELDARI_PACK});
  expect(reminders({...a,warlordId:id('Guardian Defenders')}).some(r=>r.title==='Strategic Commander')).toBe(false);
  expect(rows.some(r=>['Path of Command','Diviner of Futures'].includes(r.title))).toBe(false);
 });

 it('replaces the stale Wraithknight, Vyper, Warlock and Yvraine reminders',()=>{
  const a=army(['Wraithknight','Vypers','Warlock','Yvraine','Guardian Defenders'],['Devoted of Ynnead'],'Yvraine');
  const rows=reminders(a);
  expect(rows.find(r=>r.title==='Relentless Fusillade')).toMatchObject({window:'Movement',source:AELDARI_PACK});
  expect(rows.some(r=>r.title==='Point-blank Devastation')).toBe(false);
  expect(rows.find(r=>r.title==='Harassment Fire')?.summary).toMatch(/unengaged.*Normal move.*D6.*cannot declare a charge/i);
  expect(rows.some(r=>r.title==='Harassment Fire · suppressed enemy')).toBe(false);
  expect(rows.find(r=>r.title==='Runes of Fortune (Psychic)')?.summary).toContain('subtract 1');
  expect(rows.find(r=>r.title==='Herald of Ynnead')?.summary).toMatch(/Hit rolls of 1 and Wound rolls of 1/);
 });

 it('applies the current army, detachment and transport rules in the normal builder',()=>{
  const warhost=reminders(army(['Falcon','Starweaver','Troupe'],['Warhost'],'Troupe'));
  expect(warhost.find(r=>r.title==='Star Engines')?.summary).toMatch(/Normal move.*D6\+1/);
  expect(warhost.find(r=>r.title==='Star Engines')?.summary).not.toContain('Assault');
  expect(warhost.find(r=>r.title.includes('Emergency disembarkation')&&r.title.startsWith(id('Starweaver')))?.summary).toContain('Add 1 to those hazard rolls');
  expect(AELDARI_CURRENT_STRATAGEMS.find(s=>s.id==='000009920005')).toMatchObject({name:'PARTING THE VEIL',cp:1});
  const ynnari=army(['Yvraine','Wave Serpent','Ynnari Incubi'],['Devoted of Ynnead'],'Yvraine');
  expect(aeldariCargoFormations(ynnari,ynnari.instances!.find(s=>s.unit==='Wave Serpent')!).some(g=>g.root.unit==='Yvraine')).toBe(true);
  expect(reminders(ynnari).find(r=>r.title==='Strength from Death · Lethal Intent')?.summary).toContain('up to 7″');
 });
});
