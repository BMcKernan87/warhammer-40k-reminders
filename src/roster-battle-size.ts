import type {ArmySelection} from './catalog';
import {detachmentBudget, type BattleSize2026} from './edition-2026';
import {eligibleUpgrades2026,upgradeError2026} from './upgrades-2026';
import {isSpaceMarineFaction} from './space-marines-factions';
import {spaceMarineChapterConflict,spaceMarineHasDetachment,spaceMarineMusterUnits} from './space-marines-muster-data';
import {reconcileInstanceAttachments} from './roster-instances';

export function detachmentChoiceReason(army: ArmySelection, selected: string[]): string | undefined {
  const previous = army.detachments2026 ?? [];
  // Always allow removal, including a step toward fixing an imported illegal roster.
  if (selected.length < previous.length && selected.every(name => previous.includes(name))) return;
  const budget = detachmentBudget(army.faction, selected, army.battleSize2026 ?? 'Strike Force');
  if (!budget.valid) return budget.reason;
  if (!isSpaceMarineFaction(army.faction)) return;
  const next = {...army, detachments2026: selected};
  const conflict = spaceMarineChapterConflict(next);
  if (conflict) return conflict;
  if (spaceMarineHasDetachment(next, 'Black Spear Task Force') && !spaceMarineHasDetachment(army, 'Black Spear Task Force')) {
    const allowed = new Set(spaceMarineMusterUnits(next));
    const unavailable = Object.keys(army.units).filter(unit => army.units[unit] > 0 && !allowed.has(unit));
    if (unavailable.length) return 'Black Spear Task Force cannot include '+unavailable.join(', ')+'.';
  }
}

export function changeDetachments(army: ArmySelection, selected: string[]): ArmySelection {
  const reason = detachmentChoiceReason(army, selected);
  if (selected.length && reason) throw Error(reason);
  const next = {...army, detachments2026: selected};
  const upgrades2026: Record<string,string> = {};
  for (const [key, name] of Object.entries(army.upgrades2026 ?? {})) {
    const bearer = army.instances?.find(s => s.id === key);
    const unit = bearer?.unit ?? key;
    const previous = eligibleUpgrades2026(army, unit, bearer?.id).find(u => u.name === name);
    if (!previous) continue;
    const previousSources = previous.equivalentDetachments ?? [previous.detachment];
    const current = eligibleUpgrades2026(next, unit, bearer?.id).find(u =>
      (u.baseName ?? u.name) === (previous.baseName ?? previous.name) &&
      (u.equivalentDetachments ?? [u.detachment]).some(source => previousSources.includes(source)));
    if (current) upgrades2026[key] = current.name;
  }
  return reconcileInstanceAttachments({...next, upgrades2026});
}

export function changeBattleSize(army: ArmySelection, size: BattleSize2026): ArmySelection {
  const selected = army.detachments2026 ?? [];
  const budget = detachmentBudget(army.faction, selected, size);
  if (selected.length && !budget.valid) {
    throw Error('Remove a detachment before switching to ' + size + '. ' + budget.reason);
  }
  const next = {...army, battleSize2026: size};
  const error = upgradeError2026(next);
  if (error) throw Error(error + '. Adjust the enhancements before switching battle size.');
  return next;
}
