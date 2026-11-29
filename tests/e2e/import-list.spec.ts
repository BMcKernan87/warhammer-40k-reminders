import {expect, test} from '@playwright/test';

const LIST = `Dynasty Strike (2000 Points)

Necrons
Awakened Dynasty
Strike Force (2000 Points)

CHARACTERS

Imotekh the Stormlord (100 Points)
  • Warlord

Overlord (85 Points)
  • 1x Resurrection Orb
  • Enhancements: Veil of Darkness

BATTLELINE

Necron Warriors (90 Points)
  • 10x Necron Warrior

Necron Warriors (90 Points)
  • 10x Necron Warrior`;

test('imported list shows phase reminders and survives a reload', async ({page}) => {
  await page.goto('./');
  await page.getByLabel('Army list').fill(LIST);
  await page.getByRole('button', {name: 'Import list'}).click();
  await expect(page.getByRole('status').filter({hasText: 'Imported 4 units for Necrons'})).toBeVisible();
  const army = page.getByLabel('Your army');
  await expect(army.locator('.unit strong')).toHaveText(['Imotekh the Stormlord', 'Overlord', 'Necron Warriors #1', 'Necron Warriors #2']);
  await expect(army.getByLabel('Enhancement for Overlord')).toHaveValue('Veil of Darkness');
  const reminders = page.getByLabel('Phase reminders');
  await expect(reminders.getByRole('heading', {name: 'Shooting'})).toBeVisible();
  expect(await reminders.locator('.check').count()).toBeGreaterThan(10);
  await page.reload();
  await expect(army.locator('.unit strong')).toHaveCount(4);
});

test('unmatched lines are reported instead of dropped silently', async ({page}) => {
  await page.goto('./');
  await page.getByLabel('Army list').fill('Necrons\nNecron Warriors\nGlorbo the Unreal');
  await page.getByRole('button', {name: 'Import list'}).click();
  await expect(page.getByRole('status').filter({hasText: 'Not matched: Glorbo the Unreal'})).toBeVisible();
});
