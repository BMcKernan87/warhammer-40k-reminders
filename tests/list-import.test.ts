import {describe, expect, it} from 'vitest';
import {importList, detectFaction} from '../src/list-import';
import {validateSelection} from '../src/catalog';
import {expandRoster} from '../src/roster-instances';
import {grouped11thReminders} from '../src/reminders-11th';
import {rosterFindings} from '../src/roster-findings';
import {rosterCost2026} from '../src/datasheets-2026';
import {knightWeaponCount} from '../src/knight-loadouts';
import {spaceMarineModelLoadouts} from '../src/space-marines-loadouts';

const GW_APP = `Dynasty Strike (2000 Points)

Necrons
Awakened Dynasty
Strike Force (2000 Points)

CHARACTERS

Imotekh the Stormlord (100 Points)
  • Warlord
  • 1x Gauntlet of Fire
  • 1x Staff of the Destroyer

Overlord (85 Points)
  • 1x Resurrection Orb
  • 1x Voidscythe
  • Enhancements: Veil of Darkness

BATTLELINE

Necron Warriors (90 Points)
  • 10x Necron Warrior
    ◦ 10x Close combat weapon
    ◦ 10x Gauss flayer

Necron Warriors (90 Points)
  • 10x Necron Warrior

OTHER DATASHEETS

Canoptek Scarab Swarms (40 Points)
  • 3x Canoptek Scarab Swarm

Immortals (70 Points)
  • 5x Immortal

Exported with App Version: v1.32.0 (1), Data Version: v640`;

const NEW_RECRUIT = `+++++++++++++++++++++++++++++++++++++++++++++++
+ FACTION KEYWORD: Xenos - Necrons
+ DETACHMENT: Awakened Dynasty
+ TOTAL ARMY POINTS: 2000pts
+
+ WARLORD: Char1: Imotekh the Stormlord
+ ENHANCEMENT: Veil of Darkness (on Char2: Overlord)
+++++++++++++++++++++++++++++++++++++++++++++++

Char1: 1x Imotekh the Stormlord (100 pts): Warlord, Gauntlet of Fire, Staff of the Destroyer
Char2: 1x Overlord (100 pts): Resurrection Orb, Voidscythe, Enhancement: Veil of Darkness (+15 pts)

Unit1: 10x Necron Warriors (90 pts): 10x Gauss flayer
Unit2: 3x Canoptek Scarab Swarms (40 pts)`;

const PLAIN = `Necrons - Awakened Dynasty
Imotekh the Stormlord
2x Necron Warriors
Immortals x2
Canoptek Scarabs
Glorbo the Unreal`;

const ORK_GW_APP = `Da Import Mob (1000 Points)

Orks
War Horde
Incursion (1000 Points)

BATTLELINE

Boyz (160 Points)
  • 2x Nob
    ◦ 1x Big Choppa
    ◦ 1x Kustom Choppa
    ◦ 1x Kombi-rokkit
  • 18x Boy
    ◦ 16x Shoota
    ◦ 1x Big Shoota
    ◦ 1x Rokkit Launcha

OTHER DATASHEETS

Mek Gunz (150 Points)
  • 3x Mek Gun
    ◦ 1x Bubblechukka
    ◦ 1x Smasha Gun
    ◦ 1x Traktor Kannon`;

const ORK_NEW_RECRUIT = `+++++++++++++++++++++++++++++++++++++++++++++++
+ FACTION KEYWORD: Xenos - Orks
+ DETACHMENT: War Horde
+ TOTAL ARMY POINTS: 1000pts
++++++++++++++++++++++++++++++++++++++++++++++

Unit1: 20x Boyz (160 pts): 16x Shoota, 1x Big Shoota, 1x Rokkit Launcha, 1x Big Choppa, 1x Kustom Choppa, 1x Kombi-rokkit`;

const count = (army: ReturnType<typeof importList>['army'], unit: string) => expandRoster(army).filter(x => x.unit === unit).length;

describe('list import', () => {
  it('reads a Warhammer 40,000 app export', () => {
    const {army, unrecognized} = importList(GW_APP);
    expect(army.faction).toBe('Necrons');
    expect(army.warlordId).toBe('Imotekh the Stormlord#1');
    expect(expandRoster(army).find(s=>s.unit==='Overlord')).toMatchObject({equipment:'Voidscythe',resurrectionOrb:true});
    expect(army.detachments2026).toEqual(['Awakened Dynasty']);
    expect(army.battleSize2026).toBe('Strike Force');
    expect(count(army, 'Necron Warriors')).toBe(2);
    expect(count(army, 'Imotekh the Stormlord')).toBe(1);
    expect(count(army, 'Canoptek Scarab Swarms')).toBe(1);
    expect(count(army, 'Immortals')).toBe(1);
    expect(Object.values(army.upgrades2026 ?? {})).toContain('Veil of Darkness');
    expect(rosterCost2026(army).total).toBe(485);
    expect(unrecognized).toEqual([]);
    expect(validateSelection(army)).toBe(true);
  });

  it('reads a New Recruit / ListForge export without counting models as units', () => {
    const {army, unrecognized} = importList(NEW_RECRUIT);
    expect(army.warlordId).toBe('Imotekh the Stormlord#1');
    expect(army.faction).toBe('Necrons');
    expect(army.detachments2026).toEqual(['Awakened Dynasty']);
    expect(count(army, 'Necron Warriors')).toBe(1);
    expect(count(army, 'Canoptek Scarab Swarms')).toBe(1);
    expect(Object.values(army.upgrades2026 ?? {})).toContain('Veil of Darkness');
    expect(unrecognized).toEqual([]);
    expect(validateSelection(army)).toBe(true);
  });

  it('keeps paired weapons and optional equipment on each exported Wraith and Spyder',()=>{
    const result=importList(`Necrons
Awakened Dynasty
Technomancer
Canoptek Wraiths (100 pts)
  • 2x Canoptek Wraith
    ◦ 2x Vicious claws
    ◦ 2x Particle casters
  • 1x Canoptek Wraith
    ◦ 1x Whip coils
    ◦ 1x Transdimensional beamer
Canoptek Spyders
  • 1x Canoptek Spyder
    ◦ 2x Particle beamers
    ◦ 1x Gloom prism
  • 1x Canoptek Spyder
    ◦ 1x Fabricator claw array`);
    expect(result.unrecognized).toEqual([]);expect(result.skipped).toEqual([]);
    expect(expandRoster(result.army).find(s=>s.unit==='Canoptek Wraiths')).toMatchObject({models:3,modelLoadouts:[
      {primary:'Vicious claws',gear:['Particle caster']},{primary:'Vicious claws',gear:['Particle caster']},{primary:'Whip coils',gear:['Transdimensional beamer']},
    ]});
    expect(expandRoster(result.army).find(s=>s.unit==='Canoptek Spyders')?.modelLoadouts?.map(m=>m.gear)).toEqual([['Pair of particle beamers','Gloom prism'],['Fabricator claw array']]);
    expect(validateSelection(result.army)).toBe(true);
  });

  it('imports intermediate squad sizes and first and later copies with distinct mixed primaries',()=>{
    const {army,skipped}=importList(`Necrons
12 Necron Warriors
  • 7x Gauss reapers
  • 5x Gauss flayers
20 Necron Warriors
  • 20x Gauss flayers
3 Lokhust Heavy Destroyers
  • 2x Gauss destructors
  • 1x Enmitic exterminator`);
    const [first,second,heavy]=expandRoster(army);
    expect(skipped).toEqual([]);
    expect(first).toMatchObject({models:12,weaponCounts:{'Gauss flayer':5,'Gauss reaper':7}});
    expect(second).toMatchObject({models:20,weaponCounts:{'Gauss flayer':20}});
    expect(heavy).toMatchObject({models:3,weaponCounts:{'Gauss destructor':2,'Enmitic exterminator':1}});
    expect(validateSelection(army)).toBe(true);
    expect(rosterCost2026(army).entries.map(e=>e.models)).toEqual([12,20,3]);
  });

  it('reports impossible or ambiguous imported selections while retaining the editable army',()=>{
    const {army,skipped}=importList(`Necrons
12 Immortals
 • Enhancements: Imaginary Crown
Canoptek Wraiths
 • 1x Whip coils
 • 1x Particle caster
Overlord
 • Resurrection orb`);
    expect(skipped.join(' | ')).toMatch(/12 models for Immortals/);
    expect(skipped.join(' | ')).toContain('Imaginary Crown');
    expect(skipped.join(' | ')).toContain('Individual bearers are ambiguous for Canoptek Wraiths');
    expect(skipped.join(' | ')).toMatch(/tachyon arrow.*Resurrection Orb/i);
    expect(expandRoster(army).find(s=>s.unit==='Canoptek Wraiths')?.modelLoadouts).toBeUndefined();
    expect(validateSelection(army)).toBe(true);
  });

  it('counts listed models without treating weapons as models and validates the designated Warlord',()=>{
    const a=importList('Space Marines\nCaptain\nLibrarian\n • Warlord\nIntercessor Squad\n • 7x Bolt rifles');
    expect(a.army.warlordId).toBe('Librarian#1');
    expect(expandRoster(a.army).find(s=>s.unit==='Intercessor Squad')?.models).toBe(5);
    const b=importList('Necrons\nOverlord\nThe Silent King\n+ WARLORD: Overlord');
    expect(b.army.warlordId).toBe('The Silent King#1');expect(b.skipped).toContain('Warlord Overlord#1');
    const c=importList('Necrons\nOverlord\n • Warlord\nTechnomancer\n • Warlord');
    expect(c.army.warlordId).toBeUndefined();expect(c.skipped.join()).toMatch(/Multiple Warlords/);
  });

  it('prices equal-sized Headtaker formations by their declared Hunting Wolves at each copy tier',()=>{
    const mixed='Wolf Guard Headtakers\n  • 3x Wolf Guard Headtaker\n  • 3x Hunting Wolf';
    const full='Wolf Guard Headtakers\n  • 6x Wolf Guard Headtaker';
    const {army,skipped}=importList(['Space Wolves',mixed,full,mixed].join('\n'));
    expect(skipped).toEqual([]);
    expect(rosterCost2026(army).entries.map(e=>[e.models,e.points])).toEqual([[6,115],[6,170],[6,125]]);
    expect(expandRoster(army).map(s=>spaceMarineModelLoadouts(s,'Space Wolves').filter(m=>m.model==='Hunting Wolf').length)).toEqual([3,0,3]);
    expect(validateSelection(army)).toBe(true);
  });

  it('selects the actual Chapter Ancient and the Sergeant’s paid launcher without changing another bearer',()=>{
    const {army,skipped}=importList(`Space Marines
Victrix Honour Guard
  • 1x Chapter Ancient
  • 2x Victrix Honour Guard
Desolation Squad
  • 1x Desolation Sergeant
    ◦ 1x Vengor launcher
  • 4x Desolation Marine
    ◦ 4x Superkrak rocket launcher`);
    expect(skipped).toEqual([]);
    const [guard,marines]=expandRoster(army).map(s=>spaceMarineModelLoadouts(s));
    expect(guard.filter(m=>m.model==='Chapter Ancient'&&m.items.includes('Banner of Macragge'))).toHaveLength(1);
    expect(marines.filter(m=>m.model==='Desolation Sergeant'&&m.items.includes('Vengor Launcher'))).toHaveLength(1);
    expect(marines.filter(m=>m.items.includes('Superkrak Rocket Launcher'))).toHaveLength(4);
    expect(rosterCost2026(army).entries[1]).toMatchObject({points:145,wargearPoints:5});
    expect(validateSelection(army)).toBe(true);
  });

  it('keeps an explicitly assigned Sergeant weapon off the ordinary Intercessors',()=>{
    const group='Space Marines\nIntercessor Squad\n  • 1x Intercessor Sergeant\n    ◦ 1x Power fist\n  • 4x Intercessor\n    ◦ 4x Bolt rifle';
    const valid=importList(group);
    expect(valid.skipped).toEqual([]);
    const physical=spaceMarineModelLoadouts(expandRoster(valid.army)[0]);
    expect(physical.find(m=>m.model==='Intercessor Sergeant')?.items).toContain('Power Fist');
    expect(physical.filter(m=>m.model==='Intercessor').every(m=>!m.items.includes('Power Fist'))).toBe(true);
    const wrong=importList(group.replace('1x Power fist','1x Bolt rifle').replace('4x Bolt rifle','1x Power fist'));
    expect(wrong.skipped).toContain('Weapon quantities or bearers for Intercessor Squad#1');
    expect(validateSelection(wrong.army)).toBe(true);
  });

  it('reads a plain pasted list and reports names it cannot match', () => {
    const {army, unrecognized} = importList(PLAIN);
    expect(count(army, 'Necron Warriors')).toBe(2);
    expect(count(army, 'Immortals')).toBe(2);
    expect(count(army, 'Imotekh the Stormlord')).toBe(1);
    expect(unrecognized).toContain('Glorbo the Unreal');
    expect(validateSelection(army)).toBe(true);
  });

  it('produces phase reminders for the imported army', () => {
    const groups = grouped11thReminders(importList(GW_APP).army);
    expect(groups.some(g => g.reminders.length > 0)).toBe(true);
  });

  it('reconstructs Ork model quantities and model-specific wargear from an app export', () => {
    const {army, unrecognized, skipped} = importList(ORK_GW_APP);
    const boyz = expandRoster(army).find(x => x.unit === 'Boyz')!;
    const guns = expandRoster(army).find(x => x.unit === 'Mek Gunz')!;
    expect(boyz.models).toBe(20);
    expect(knightWeaponCount(boyz, 'Shoota')).toBe(16);
    expect(knightWeaponCount(boyz, 'Big Shoota')).toBe(1);
    expect(knightWeaponCount(boyz, 'Rokkit Launcha')).toBe(1);
    expect(knightWeaponCount(boyz, 'Big Choppa')).toBe(1);
    expect(knightWeaponCount(boyz, 'Kombi-rokkit')).toBe(1);
    expect(guns.models).toBe(3);
    expect(knightWeaponCount(guns, 'Bubblechukka')).toBe(1);
    expect(knightWeaponCount(guns, 'Smasha Gun')).toBe(1);
    expect(knightWeaponCount(guns, 'Traktor Kannon')).toBe(1);
    expect(unrecognized).toEqual([]);
    expect(skipped).toEqual([]);
    expect(validateSelection(army)).toBe(true);
  });

  it('uses the leading New Recruit model count while retaining aggregate Ork specialist weapons', () => {
    const {army, skipped} = importList(ORK_NEW_RECRUIT);
    const boyz = expandRoster(army).find(x => x.unit === 'Boyz')!;
    expect(boyz.models).toBe(20);
    expect(knightWeaponCount(boyz, 'Shoota')).toBe(16);
    expect(knightWeaponCount(boyz, 'Big Shoota')).toBe(1);
    expect(knightWeaponCount(boyz, 'Rokkit Launcha')).toBe(1);
    expect(knightWeaponCount(boyz, 'Big Choppa')).toBe(1);
    expect(knightWeaponCount(boyz, 'Kombi-rokkit')).toBe(1);
    expect(skipped).toEqual([]);
  });

  it('preserves an editable import while identifying an illegal Detachment Point combination', () => {
    const {army} = importList('Necrons\nAwakened Dynasty\nCanoptek Court\nHypercrypt Legion\nAnnihilation Legion\nOverlord (85 Points)');
    expect(army.detachments2026!.length).toBeGreaterThan(2);
    expect(validateSelection(army)).toBe(false);
    expect(rosterFindings(army)).toContainEqual(expect.objectContaining({code:'detachment-points',severity:'error'}));
  });

  it('prefers a chapter over the generic Space Marines faction', () => {
    expect(detectFaction('Adeptus Astartes\nSpace Wolves\nGladius Task Force')).toBe('Space Wolves');
    expect(detectFaction('Space Marines\nGladius Task Force')).toBe('Space Marines');
    expect(detectFaction('T\'au Empire\nKauyon')).toBe('T’au Empire');
  });

  it('asks for a faction when none is named', () => {
    expect(() => importList('Some Guy\nAnother Guy')).toThrow('faction');
    expect(importList('Necron Warriors', 'Necrons').army.faction).toBe('Necrons');
  });
});
