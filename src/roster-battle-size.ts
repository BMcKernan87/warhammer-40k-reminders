import type {ArmySelection} from './catalog';
import {detachmentBudget, type BattleSize2026} from './edition-2026';
import {eligibleUpgrades2026,upgradeError2026} from './upgrades-2026';

import {reconcileInstanceAttachments} from './roster-instances';

export function changeDetachments(army: ArmySelection, selected: string[]): ArmySelection {
  const budget = detachmentBudget(army.faction, selected, army.battleSize2026 ?? 'Strike Force');
  if (selected.length && !budget.valid) throw Error(budget.reason);
  const next = {...army, detachments2026: selected};
  const upgrades2026: Record<string,string> = {};
  for (const [key, name] of Object.entries(army.upgrades2026 ?? {})) {
    const bearer = army.instances?.find(s => s.id === key);
    const unit = bearer?.unit ?? key;
    const previous = eligibleUpgrades2026(army, unit, bearer?.id).find(u => u.name === name);
    if (!previous) continue;
    const current = eligibleUpgrades2026(next, unit, bearer?.id).find(u =>
      u.detachment === previous.detachment && (u.baseName ?? u.name) === (previous.baseName ?? previous.name));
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
