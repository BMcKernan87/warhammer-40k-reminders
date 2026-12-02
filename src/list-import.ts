import {CATALOG,newSelection,addSelectionUnit,type ArmySelection,type Faction} from './catalog';
import {DETACHMENTS_2026,type BattleSize2026} from './edition-2026';
import {eligibleUpgrades2026,selectUpgrade2026} from './upgrades-2026';
import {equipmentOption} from './equipment';
import {verifiedUnitSizes2026} from './datasheets-2026';
import {legalUnitSizes} from './unit-sizes';
import {knightLoadoutFor,validKnightGear} from './knight-loadouts';
import {equippedItems} from './knight-gear-options';
import {validOrkGear} from './ork-loadouts';
import {individualArmy,expandRoster,autoAttachUnambiguousInstances,setInstanceEquipment,setInstanceModelCount} from './roster-instances';

// Reads army lists exported from the Warhammer 40,000 app, New Recruit / ListForge,
// or a plain pasted unit list, and turns them into an army for the reminder sheet.
// Parsing preserves recognized list contents. The normal roster validator then
// reports points, Detachment Point, composition and attachment problems.

export interface ImportResult {
  army: ArmySelection;
  /** Lines that looked like units but did not match a datasheet for the faction. */
  unrecognized: string[];
  /** Enhancements or wargear that were named but could not be applied. */
  skipped: string[];
}

export function normalize(text: string): string {
  return text.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[’‘`´]/g, "'").toLowerCase()
    .replace(/'/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
const contains = (haystack: string, needle: string) => needle.length > 0 && (' ' + haystack + ' ').includes(' ' + needle + ' ');
const singular = (name: string) => name.split(' ').map(word => word.length > 3 ? word.replace(/(es|s)$/, '') : word).join(' ');

const FACTION_ALIASES: Partial<Record<Faction, string[]>> = {
  'T’au Empire': ['tau empire', 'tau'],
  'Adepta Sororitas': ['sisters of battle', 'adepta sororitas'],
  'Adeptus Mechanicus': ['adeptus mechanicus', 'admech', 'ad mech'],
  'Adeptus Custodes': ['adeptus custodes', 'custodes'],
  'Leagues of Votann': ['leagues of votann', 'votann'],
  'Imperial Agents': ['imperial agents', 'agents of the imperium'],
  'Chaos Daemons': ['chaos daemons', 'legiones daemonica'],
  'Genestealer Cults': ['genestealer cults', 'genestealer cult'],
  'Space Marines': ['space marines', 'adeptus astartes'],
  'Emperor’s Children': ['emperors children'],
};
// Chapters and other sub-factions win over the generic faction they are listed under.
const GENERIC_FACTIONS = new Set<Faction>(['Space Marines']);

export function detectFaction(text: string): Faction | undefined {
  const lines = text.split(/\r?\n/).map(normalize);
  let best: {faction: Faction; index: number} | undefined;
  for (const faction of Object.keys(CATALOG) as Faction[]) {
    const names = [normalize(faction), ...(FACTION_ALIASES[faction] ?? [])];
    const index = lines.findIndex(line => names.some(name => contains(line, name)));
    if (index < 0) continue;
    const better = !best || (GENERIC_FACTIONS.has(best.faction) && !GENERIC_FACTIONS.has(faction))
      || (GENERIC_FACTIONS.has(best.faction) === GENERIC_FACTIONS.has(faction) && index < best.index);
    if (better) best = {faction, index};
  }
  return best?.faction;
}

const POINTS = /[([]\s*\+?\s*\d+\s*(?:pts?|points?)\s*[)\]]|[-–]\s*\d+\s*(?:pts?|points?)\b|\b\d+\s*(?:pts|points)\b/gi;
const BULLET = /^[\s•◦▪●·*+\-–>]+/;

// Section headings and list metadata that appear as bare lines in exports.
const STRUCTURE_WORDS = ['character', 'characters', 'battleline', 'dedicated transport', 'dedicated transports', 'other datasheets',
  'allied units', 'epic hero', 'epic heroes', 'fortification', 'fortifications', 'warlord', 'strike force', 'incursion', 'onslaught',
  'list', 'army', 'roster', 'total', 'points', 'pts', 'detachment', 'detachments', 'faction', 'enhancement', 'enhancements',
  'battle size', 'exported', 'new recruit', 'listforge'];

interface Parsed { header: boolean; name: string; copies: number; models?: number; extras: string[] }
function parseLine(raw: string): Parsed {
  const bulleted = BULLET.test(raw) && !/^\s*\++\s*$/.test(raw);
  let line = raw.replace(BULLET, '').trim();
  // New Recruit / WTC exports: "Char1: 1x Overlord (85 pts): Resurrection Orb, Voidscythe"
  line = line.replace(/^(?:char|unit|ldr|bl|ft|dt|other)?\s*\d+\s*:\s*/i, '');
  const hasPoints = POINTS.test(line); POINTS.lastIndex = 0;
  let extras: string[] = [];
  const split = line.match(/^(.*?[)\]])\s*:\s*(.+)$/) ?? (hasPoints ? null : line.match(/^([^:]+?)\s*:\s*(.+)$/));
  if (split && hasPoints) { line = split[1]; extras = split[2].split(/,\s*/); }
  line = line.replace(POINTS, ' ').trim();
  let copies = 1, models: number | undefined;
  const lead = line.match(/^(\d+)\s*x\s*(.+)$/i), trail = line.match(/^(.+?)\s*x\s*(\d+)$/i);
  // With points shown, each line is one unit and "3x" counts models; in a plain list it counts units.
  if (lead) { line = lead[2]; if (hasPoints) models = Number(lead[1]); else copies = Number(lead[1]); }
  else if (trail && !hasPoints) { line = trail[1]; copies = Number(trail[2]); }
  return {header: hasPoints || !bulleted, name: line.trim(), copies: Math.min(Math.max(copies, 1), 30), models, extras};
}

interface Detail { text: string; indent: number }
const countedDetail = (text: string) => {
  const hit = text.trim().match(/^(\d+)\s*x\s*(.+)$/i);
  return hit ? {count: Number(hit[1]), name: hit[2].trim()} : {count: 1, name: text.trim()};
};
const bulletIndent = (raw: string) => raw.match(/^(\s*)[•◦▪●·*+\-–>]/)?.[1].length ?? 1000;

function importedModelCount(army: ArmySelection, unit: string, stated: number | undefined, details: readonly Detail[]): number | undefined {
  const legal = verifiedUnitSizes2026(army, unit) ?? legalUnitSizes(army.faction, unit);
  if (!legal?.length) return;
  if (stated !== undefined && legal.includes(stated)) return stated;
  const counted = details.filter(detail => /^\d+\s*x/i.test(detail.text))
    .map(detail => ({...countedDetail(detail.text), indent: detail.indent}));
  if (!counted.length) return;
  const indent = Math.min(...counted.map(detail => detail.indent));
  const total = counted.filter(detail => detail.indent === indent).reduce((sum, detail) => sum + detail.count, 0);
  return legal.includes(total) ? total : undefined;
}

function importedOrkGear(unit: string, models: number | undefined, details: readonly Detail[]): {gear?: Record<string,string>; unmatched: string[]} {
  const sheet = knightLoadoutFor('Orks', unit, models);
  if (!sheet?.slots.length) return {unmatched: []};
  const mutable = new Map<string,string>();
  for (const item of sheet.slots.flatMap(slot => slot.choices.flatMap(choice => choice.items))) {
    mutable.set(normalize(item), item);
    mutable.set(singular(normalize(item)), item);
  }
  const target = new Map<string,number>();
  for (const detail of details) {
    const parsed = countedDetail(detail.text);
    for (const part of parsed.name.split(/\s*(?:\+|,|\band\b)\s*/i).filter(Boolean)) {
      const n = singular(normalize(part.replace(/^enhancements?\s*:\s*/i, '')));
      const item = mutable.get(n);
      if (!item) continue;
      target.set(item, (target.get(item) ?? 0) + parsed.count);
    }
  }
  if (!target.size) return {unmatched: []};
  const mutableItems = [...new Set(mutable.values())];
  const score = (gear: Record<string,string>) => {
    const actual = equippedItems(sheet, gear).reduce((counts, item) => counts.set(item, (counts.get(item) ?? 0) + 1), new Map<string,number>());
    return mutableItems.reduce((sum, item) => sum + Math.abs((actual.get(item) ?? 0) - (target.get(item) ?? 0)), 0);
  };
  let gear: Record<string,string> = {}, current = score(gear);
  // Each move changes one printed model slot. Repeating the best improving move
  // reconstructs aggregate exports while retaining legal model-specific choices.
  for (let pass = 0; pass < sheet.slots.length; pass++) {
    let best: {gear: Record<string,string>; score: number} | undefined;
    for (const slot of sheet.slots) for (const choice of slot.choices) {
      const proposed = {...gear};
      if (choice.name === slot.choices[0].name) delete proposed[slot.name]; else proposed[slot.name] = choice.name;
      if (!validOrkGear(unit, proposed, models) || !validKnightGear({id: unit + '#import', unit, models, knightGear: proposed}, 'Orks')) continue;
      const next = score(proposed);
      if (next < current && (!best || next < best.score)) best = {gear: proposed, score: next};
    }
    if (!best) break;
    gear = best.gear; current = best.score;
  }
  const actual = equippedItems(sheet, gear).reduce((counts, item) => counts.set(item, (counts.get(item) ?? 0) + 1), new Map<string,number>());
  const unmatched = [...target].filter(([item, count]) => (actual.get(item) ?? 0) !== count)
    .map(([item, count]) => count + ' × ' + item);
  return {gear: Object.keys(gear).length ? gear : undefined, unmatched};
}

function unitMatcher(faction: Faction) {
  const exact = new Map<string, string>(), loose = new Map<string, string>();
  for (const unit of CATALOG[faction].units) { exact.set(normalize(unit), unit); loose.set(singular(normalize(unit)), unit); }
  return (name: string) => {
    const n = normalize(name);
    const hit = exact.get(n) ?? loose.get(singular(n));
    if (hit || n.split(' ').length < 2) return hit;
    // Shortened names such as "Canoptek Scarabs" match when exactly one datasheet starts with them.
    const prefix = [...loose].filter(([key]) => key.startsWith(singular(n) + ' ')).map(([, unit]) => unit);
    return prefix.length === 1 ? prefix[0] : undefined;
  };
}

function detectDetachments(faction: Faction, text: string): string[] {
  const lines = text.split(/\r?\n/).map(normalize);
  const found: string[] = [];
  for (const det of DETACHMENTS_2026[faction] ?? []) {
    const names = [normalize(det.name), ...(det.name === 'Skysword Spearhead' ? ['skyshroud spearhead'] : [])];
    if (lines.some(line => names.some(name => contains(line, name)))) found.push(det.name);
  }
  return found;
}

export function importList(text: string, factionOverride?: Faction): ImportResult {
  const faction = factionOverride ?? detectFaction(text);
  if (!faction) throw Error('Could not tell which faction this list is for. Pick the faction, then import again.');
  const normalized = normalize(text);
  const battleSize: BattleSize2026 | undefined = contains(normalized, 'incursion') ? 'Incursion' : contains(normalized, 'strike force') ? 'Strike Force' : undefined;
  const detachments = detectDetachments(faction, text);
  let army: ArmySelection = individualArmy({...newSelection(faction), ...(battleSize ? {battleSize2026: battleSize} : {}), ...(detachments.length ? {detachments2026: detachments} : {})});
  const match = unitMatcher(faction);
  const unrecognized: string[] = [], skipped: string[] = [];
  const factionNames = new Set([normalize(faction), ...(FACTION_ALIASES[faction] ?? [])]);
  const detachmentNames = new Set(detachments.map(normalize));
  const pending: {ids: string[]; unit: string; models?: number; details: Detail[]}[] = [];
  let current: (typeof pending)[number] | undefined;

  const allLines = text.split(/\r?\n/);
  const pointsMode = allLines.some(line => { const hit = POINTS.test(line); POINTS.lastIndex = 0; return hit; });
  // Anything up to the line naming the faction is the list title and battle size, never a unit.
  const named = allLines.findIndex(line => [...factionNames].some(f => contains(normalize(line), f)));
  const factionLine = named >= 0 && named < 12 ? named : -1;
  for (const [index, raw] of allLines.entries()) {
    if (!raw.trim() || /^\s*\++\s*$/.test(raw)) continue;
    const parsed = parseLine(raw);
    const unit = parsed.header ? match(parsed.name) : undefined;
    if (unit) {
      const before = new Set(expandRoster(army).map(x => x.id));
      try { army = addSelectionUnit(army, unit, parsed.copies); }
      catch { unrecognized.push(parsed.name); current = undefined; continue; }
      const ids = expandRoster(army).filter(x => !before.has(x.id)).map(x => x.id);
      current = {ids, unit, models: parsed.models, details: parsed.extras.map(text => ({text, indent: 1000}))};
      pending.push(current);
      continue;
    }
    if (parsed.header && index <= factionLine) continue;
    if (parsed.header) {
      const n = normalize(parsed.name);
      const known = !n || factionNames.has(n) || detachmentNames.has(n) || [...factionNames].some(f => contains(n, f))
        || STRUCTURE_WORDS.some(word => contains(n, word));
      const looksLikeUnit = !known && !raw.includes(':') && parsed.name.split(' ').length <= 6 && /[a-z]/i.test(parsed.name);
      // In a points-annotated export, unmatched headers are units; elsewhere only bare names count.
      const withPoints = POINTS.test(raw); POINTS.lastIndex = 0;
      if (looksLikeUnit && (withPoints || !pointsMode || !current)) { unrecognized.push(parsed.name); current = undefined; continue; }
      if (!looksLikeUnit) continue;
    }
    // Keep the printed count on detail lines; parseLine treats a bare "10x"
    // prefix as copy count because that is correct for top-level plain lists.
    current?.details.push({text: raw.replace(BULLET, '').trim(), indent: bulletIndent(raw)});
  }

  army = autoAttachUnambiguousInstances(army);
  for (const entry of pending) {
    const desiredModels = importedModelCount(army, entry.unit, entry.models, entry.details);
    if (desiredModels !== undefined) for (const sid of entry.ids) {
      try { army = setInstanceModelCount(army, sid, desiredModels); }
      catch { skipped.push(desiredModels + ' models for ' + entry.unit); }
    }
    const details = entry.details.map(({text}) => text.replace(/^enhancements?\s*:\s*/i, '').replace(POINTS, '').trim()).filter(Boolean);
    const id = entry.ids[0];
    if (!id) continue;
    const upgrades = eligibleUpgrades2026(army, entry.unit, id);
    for (const detail of details) {
      const n = normalize(detail);
      const upgrade = upgrades.find(u => n === normalize(u.name) || contains(n, normalize(u.name)));
      if (upgrade) {
        try { army = selectUpgrade2026(army, id, upgrade.name); } catch { skipped.push(upgrade.name + ' on ' + entry.unit); }
        continue;
      }
      if (/enhancement/i.test(detail)) skipped.push(detail + ' on ' + entry.unit);
    }
    const option = equipmentOption(army, entry.unit);
    const choice = option?.choices.find(c => details.some(d => contains(normalize(d), normalize(c))));
    if (option && choice && choice !== option.defaultChoice) {
      for (const sid of entry.ids) { try { army = setInstanceEquipment(army, sid, choice); } catch { /* keep the printed default */ } }
    }
    if (faction === 'Orks') for (const sid of entry.ids) {
      const squad = expandRoster(army).find(x => x.id === sid);
      if (!squad) continue;
      const imported = importedOrkGear(entry.unit, squad.models, entry.details);
      if (imported.gear) army = {...army, instances: expandRoster(army).map(x => x.id === sid ? {...x, knightGear: imported.gear} : x)};
      if (imported.unmatched.length) skipped.push(imported.unmatched.join(', ') + ' on ' + entry.unit);
    }
  }
  return {army, unrecognized: [...new Set(unrecognized)], skipped};
}
