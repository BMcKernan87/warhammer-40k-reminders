import {CATALOG,newSelection,addSelectionUnit,type ArmySelection,type Faction} from './catalog';
import {DETACHMENTS_2026,type BattleSize2026} from './edition-2026';
import {importCsmMarks,importedCharacterPromotion,importedMandatoryAbility,isImportedMarkField,UPGRADE_FIELD} from './list-import-muster';
import {eligibleUpgrades2026,selectUpgrade2026} from './upgrades-2026';
import {equipmentOption} from './equipment';
import {DATASHEETS_2026} from './datasheets-2026';
import {selectRosterWarlord} from './roster-warlord';
import {NECRON_LOADOUTS,slotLimit} from './necron-wargear';
import {countedDetail,enhancementLabelKey,groupListedModels,itemKey,modelKey,normalize,singular,type Detail} from './list-import-models';
import {isSpaceMarineFaction} from './space-marines-factions';
import {importModelEquipment,marineImportRoles} from './list-import-model-equipment';
export {normalize} from './list-import-models';
import {modelLoadoutUnits,type ModelLoadout} from './necron-model-loadouts';
import {knightLoadoutFor,validKnightGear} from './knight-loadouts';
import {equippedItems} from './knight-gear-options';
import {validOrkGear} from './ork-loadouts';
import {individualArmy,expandRoster,autoAttachUnambiguousInstances,setInstanceEquipment,setInstanceModelCount,setInstanceModelLoadouts,setInstanceWeaponCounts,setInstanceWargear,setInstanceResurrectionOrb,type RosterInstance} from './roster-instances';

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

const contains = (haystack: string, needle: string) => needle.length > 0 && (' ' + haystack + ' ').includes(' ' + needle + ' ');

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
  const lead = line.match(/^(\d+)\s*[x×]\s*(.+)$/i), trail = line.match(/^(.+?)\s*[x×]\s*(\d+)$/i);
  const plainModels = line.match(/^(\d+)\s+(.+)$/);
  // With points shown, each line is one unit and "3x" counts models; in a plain list it counts units.
  if (lead) { line = lead[2]; if (hasPoints) models = Number(lead[1]); else copies = Number(lead[1]); }
  else if (trail && !hasPoints) { line = trail[1]; copies = Number(trail[2]); }
  else if (plainModels) { line = plainModels[2]; models = Number(plainModels[1]); }
  return {header: hasPoints || !bulleted, name: line.trim(), copies: Math.min(Math.max(copies, 1), 30), models, extras};
}

const bulletIndent = (raw: string) => raw.match(/^(\s*)[•◦▪●·*+\-–>]/)?.[1].length ?? 1000;

function modelRoles(army: ArmySelection, unit: string, models?:number): Set<string> {
  const card = DATASHEETS_2026.find(c => c.faction === army.faction && c.unit === unit);
  return new Set([unit, ...(card?.composition ?? []).map(row => row.model),
    ...Object.values(card?.compositionBySize ?? {}).flatMap(row => Object.keys(row)),
    ...(isSpaceMarineFaction(army.faction)?marineImportRoles(unit,army.faction,models):[])].map(modelKey));
}

function importedModelCount(roles: ReadonlySet<string>, stated: number | undefined, details: readonly Detail[]): number | undefined {
  if (stated !== undefined) return stated;
  const models = details.filter(d => /^\d+\s*[x×]/i.test(d.text)).map(d => countedDetail(d.text))
    .filter(row => roles.has(modelKey(row.name)));
  if (models.length) return models.reduce((sum, row) => sum + row.count, 0);
}

function countsForChoices(choices:readonly string[],details:readonly Detail[]):Record<string,number>{
  const listed=new Map<string,number>();
  for(const detail of details){
    const {name,count}=countedDetail(detail.text),key=itemKey(name);
    listed.set(key,(listed.get(key)??0)+count);
  }
  const result:Record<string,number>={};
  for(const choice of choices){
    let count=listed.get(itemKey(choice));
    if(count===undefined&&choice.startsWith('Pair of ')){
      const weapons=listed.get(itemKey(choice.slice('Pair of '.length)));
      if(weapons!==undefined){
        if(weapons%2)throw Error('Equip '+choice+' in complete pairs');
        count=weapons/2;
      }
    }
    if(count===undefined&&choice.includes(' and ')){
      const parts=choice.split(' and ').map(item=>listed.get(itemKey(item)));
      if(parts[0]&&parts.every(n=>n===parts[0]))count=parts[0];
    }
    if(count!==undefined)result[choice]=count;
  }
  return result;
}

function importNecronGear(army:ArmySelection,squad:RosterInstance,details:readonly Detail[],roles:ReadonlySet<string>):ArmySelection{
  const sheet=NECRON_LOADOUTS[squad.unit],models=squad.models??1;
  if(!sheet)return army;
  const primaries=sheet.primary??[],slots=sheet.slots??[];
  if(modelLoadoutUnits.has(squad.unit)){
    const {groups,loose}=groupListedModels(details,roles);
    const options=[...primaries,...slots.flatMap(slot=>slot.choices)];
    if(!Object.keys(countsForChoices(options,details)).length)return army;
    if(!groups.length)groups.push({name:squad.unit,size:models,items:loose});
    else if(Object.keys(countsForChoices(options,loose)).length){
      throw Error('Model assignments for '+squad.unit+' combine grouped and unassigned equipment');
    }
    if(groups.some(g=>g.size<1)||groups.reduce((sum,g)=>sum+g.size,0)!==models)throw Error('Model quantities for '+squad.unit+' do not match its equipment groups');
    const rows:ModelLoadout[]=[];
    for(const {size,items} of groups){
      const columns=[primaries,...slots.map(s=>s.choices)].map((choices,index)=>{
        const entries=Object.entries(countsForChoices(choices,items));
        if(entries.some(([,n])=>n<=0)||entries.reduce((n,[,count])=>n+count,0)>size)throw Error('Too many weapons or wargear items for '+squad.unit);
        const assigned:(string|undefined)[]=entries.flatMap(([name,count])=>Array<string>(count).fill(name));
        while(assigned.length<size)assigned.push(index===0?primaries[0]:undefined);
        return assigned;
      });
      if(columns.filter(column=>new Set(column).size>1).length>1)throw Error('Individual bearers are ambiguous for '+squad.unit);
      for(let i=0;i<size;i++)rows.push({primary:columns[0][i],gear:columns.slice(1).flatMap(col=>col[i]?[col[i]!]:[])});
    }
    return setInstanceModelLoadouts(army,squad.id,rows);
  }
  const counts=countsForChoices(primaries,details),names=Object.keys(counts);
  const used=Object.values(counts).reduce((n,count)=>n+count,0);
  if(used>models||Object.values(counts).includes(0))throw Error('Primary weapon counts for '+squad.unit);
  if(names.length&&sheet.mixed){
    if(used<models)counts[primaries[0]]=(counts[primaries[0]]??0)+models-used;
    army=setInstanceWeaponCounts(army,squad.id,counts);
  }else if(names.length===1){
    if(used!==models&&details.some(d=>/^\d+\s*[x×]/i.test(d.text)&&itemKey(countedDetail(d.text).name)===itemKey(names[0])))throw Error('Every model in '+squad.unit+' must take the same primary weapon');
    army=setInstanceEquipment(army,squad.id,names[0]);
  }else if(names.length>1)throw Error('Mixed primary weapons for '+squad.unit);
  for(const slot of slots){
    const optional=Object.entries(countsForChoices(slot.choices,details));
    if(optional.reduce((n,[,count])=>n+count,0)>slotLimit(slot,models))throw Error('Too many '+slot.choices.join(' / ')+' for '+squad.unit);
    for(const [item,count] of optional)army=setInstanceWargear(army,squad.id,item,count);
  }
  const orb=countsForChoices(['Resurrection orb'],details)['Resurrection orb'];
  if(squad.unit==='Overlord'&&orb!==undefined){
    if(orb!==1)throw Error('Resurrection orb count on Overlord');
    army=setInstanceResurrectionOrb(army,squad.id,true);
  }
  return army;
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

const DETACHMENT_FIELD = /^\s*[+|]*\s*detachments?\s*:/i;

function detectDetachments(faction: Faction, text: string, matchUnit: ReturnType<typeof unitMatcher>): string[] {
  const lines: string[] = [];
  let reachedRoster = false;
  for (const raw of text.split(/\r?\n/)) {
    const parsed = parseLine(raw);
    if (parsed.header && matchUnit(parsed.name)) reachedRoster = true;
    // Export metadata can follow the roster. An enhancement or equipment
    // line can name another detachment without actually selecting it.
    const field = DETACHMENT_FIELD.test(raw);
    if (field || (!reachedRoster && !/^\s*[•◦▪●·*]/.test(raw))) lines.push(normalize(raw));
  }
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
  const match = unitMatcher(faction);
  const detachments = detectDetachments(faction, text, match);
  let army: ArmySelection = individualArmy({...newSelection(faction), ...(battleSize ? {battleSize2026: battleSize} : {}), ...(detachments.length ? {detachments2026: detachments} : {})});
  const unrecognized: string[] = [], skipped: string[] = [];
  const factionNames = new Set([normalize(faction), ...(FACTION_ALIASES[faction] ?? [])]);
  const detachmentNames = new Set(detachments.map(normalize));
  const pending: {ids: string[]; unit: string; reference?:string; models?: number; details: Detail[]}[] = [];
  let current: (typeof pending)[number] | undefined;

  const allLines = text.split(/\r?\n/);
  const pointsMode = allLines.some(line => { const hit = POINTS.test(line); POINTS.lastIndex = 0; return hit; });
  // Anything up to the line naming the faction is the list title and battle size, never a unit.
  const named = allLines.findIndex(line => [...factionNames].some(f => contains(normalize(line), f)));
  const factionLine = named >= 0 && named < 12 ? named : -1;
  for (const [index, raw] of allLines.entries()) {
    if (!raw.trim() || /^\s*\++\s*$/.test(raw)) continue;
    if (DETACHMENT_FIELD.test(raw)) { current = undefined; continue; }
    const parsed = parseLine(raw);
    const unit = parsed.header ? match(parsed.name) : undefined;
    if (unit) {
      const before = new Set(expandRoster(army).map(x => x.id));
      try { army = addSelectionUnit(army, unit, parsed.copies); }
      catch { unrecognized.push(parsed.name); current = undefined; continue; }
      const ids = expandRoster(army).filter(x => !before.has(x.id)).map(x => x.id);
      current = {ids, unit, reference:raw.trim().match(/^(char\d+)\s*:/i)?.[1].toLowerCase(), models: parsed.models, details: parsed.extras.map(text => ({text, indent: 1000}))};
      pending.push(current);
      continue;
    }
    const detailText=raw.replace(BULLET, '').trim();
    if (current && (/^warlord$/i.test(detailText) || UPGRADE_FIELD.test(detailText) || isImportedMarkField(detailText))) {
      current.details.push({text:detailText,indent:bulletIndent(raw)});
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

  if(faction==='Chaos Space Marines'){
    for(const entry of pending)army=importCsmMarks(army,entry.ids,entry.details.map(d=>d.text.replace(POINTS,'').trim()),skipped);
  }
  army = autoAttachUnambiguousInstances(army);
  for (const entry of pending) {
    const roles = modelRoles(army, entry.unit, entry.models);
    const desiredModels = importedModelCount(roles, entry.models, entry.details);
    if (desiredModels !== undefined) for (const sid of entry.ids) {
      try { army = setInstanceModelCount(army, sid, desiredModels); }
      catch { skipped.push(desiredModels + ' models for ' + entry.unit); }
    }
    const details = entry.details.map(({text}) => text.replace(POINTS, '').trim()).filter(Boolean);
    if(faction==='Necrons'){
      for(const sid of entry.ids){
        const squad=expandRoster(army).find(s=>s.id===sid)!;
        try{army=importNecronGear(army,squad,entry.details,roles);}
        catch(error){skipped.push(error instanceof Error?error.message:'Equipment on '+sid);}
      }
      continue;
    }
    if(isSpaceMarineFaction(faction)||faction==='T’au Empire'){
      for(const sid of entry.ids){
        const squad=expandRoster(army).find(s=>s.id===sid)!;
        try{
          const gear=importModelEquipment(army,squad,entry.details,roles);
          if(Object.keys(gear).length)army={...army,instances:expandRoster(army).map(s=>s.id===sid?{...s,knightGear:gear}:s)};
        }catch(error){skipped.push(error instanceof Error?error.message:'Equipment on '+sid);}
      }
      continue;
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
  // Prototype weapons and other equipment-dependent upgrades must see the
  // fitted bearer, even when the export lists the enhancement before the gun.
  for(const entry of pending){
    const details=entry.details.map(({text})=>text.replace(POINTS,'').trim()).filter(Boolean);
    const id = entry.ids[0];
    if (!id) continue;
    const promoted = importedCharacterPromotion(army, id);
    const ordinary = eligibleUpgrades2026(army, entry.unit, id);
    const promotionOnly = promoted ? eligibleUpgrades2026(promoted, entry.unit, id)
      .filter(option => !ordinary.some(base => base.name === option.name && base.detachment === option.detachment)) : [];
    const upgrades = [...ordinary, ...promotionOnly];
    const mandatory = importedMandatoryAbility(army, entry.unit);
    for (const detail of details) {
      const named = detail.replace(UPGRADE_FIELD,'');
      const suffix = named.match(/\(([^()]*)\)\s*$/);
      const source = suffix && (DETACHMENTS_2026[faction] ?? []).find(d => normalize(d.name) === normalize(suffix[1]));
      const label = source && suffix ? named.slice(0, suffix.index) : named;
      const n = normalize(label),printed = enhancementLabelKey(label);
      if (mandatory && (!source || source.name === mandatory.detachment) && mandatory.names.some(name=>normalize(name)===n)) continue;
      const options = source ? upgrades.filter(u => u.detachment === source.name || u.equivalentDetachments?.includes(source.name)) : upgrades;
      const exact = options.find(u => n === normalize(u.name));
      const matches = options.filter(u => contains(n, normalize(u.name)) || printed === enhancementLabelKey(u.baseName ?? u.name));
      const upgrade = exact ?? (matches.length === 1 ? matches[0] : undefined);
      if (!upgrade && matches.length > 1) {
        skipped.push(detail + ' on ' + entry.unit + ' needs a detachment name');
        continue;
      }
      if (upgrade) {
        const assigned = army.upgrades2026?.[id];
        if (assigned && assigned !== upgrade.name) {
          skipped.push(upgrade.name+' on '+id+' already carrying '+assigned);
          continue;
        }
        if (assigned === upgrade.name) continue;
        try { army = selectUpgrade2026(promotionOnly.includes(upgrade) && promoted ? promoted : army, id, upgrade.name); } catch { skipped.push(upgrade.name + ' on ' + entry.unit); }
        continue;
      }
      if (UPGRADE_FIELD.test(detail)) skipped.push(detail + ' on ' + entry.unit);
    }
  }
  // Some enhancements grant a new attachment role. Resolve any now-unambiguous
  // formations after selecting the bearer as well as before checking upgrades.
  army=autoAttachUnambiguousInstances(army);
  const warlords = new Set(pending.filter(entry => entry.details.some(d => normalize(d.text) === 'warlord')).flatMap(entry => entry.ids));
  for (const raw of allLines) {
    const declaration=raw.trim().match(/^\+?\s*warlord\s*:\s*(?:(char\d+)\s*:\s*)?(.+)$/i);
    if(!declaration)continue;
    const unit=match(declaration[2]);
    const entries=pending.filter(p=>p.unit===unit&&(!declaration[1]||p.reference===declaration[1].toLowerCase()));
    if(entries.length)for(const entry of entries)for(const id of entry.ids)warlords.add(id);
    else skipped.push('Warlord '+declaration[2]);
  }
  if(warlords.size===1){
    const id=[...warlords][0];
    try {
      army=selectRosterWarlord(army,id);
    } catch {
      // Keep a promotion only when the Warlord declaration also succeeds.
      const promoted=importedCharacterPromotion(army,id);
      if(promoted){
        try { army=selectRosterWarlord(promoted,id); } catch { skipped.push('Warlord '+id); }
      }else skipped.push('Warlord '+id);
    }
  }else if(warlords.size>1){
    army=selectRosterWarlord(army,null);
    skipped.push('Multiple Warlords: '+[...warlords].join(', '));
  }
  return {army, unrecognized: [...new Set(unrecognized)], skipped: [...new Set(skipped)]};
}
