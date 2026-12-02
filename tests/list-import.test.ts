import {describe, expect, it} from 'vitest';
import {importList, detectFaction} from '../src/list-import';
import {validateSelection} from '../src/catalog';
import {expandRoster} from '../src/roster-instances';
import {grouped11thReminders} from '../src/reminders-11th';
import {rosterFindings} from '../src/roster-findings';
import {rosterCost2026} from '../src/datasheets-2026';
import {knightWeaponCount} from '../src/knight-loadouts';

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
    expect(army.faction).toBe('Necrons');
    expect(army.detachments2026).toEqual(['Awakened Dynasty']);
    expect(count(army, 'Necron Warriors')).toBe(1);
    expect(count(army, 'Canoptek Scarab Swarms')).toBe(1);
    expect(Object.values(army.upgrades2026 ?? {})).toContain('Veil of Darkness');
    expect(unrecognized).toEqual([]);
    expect(validateSelection(army)).toBe(true);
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
