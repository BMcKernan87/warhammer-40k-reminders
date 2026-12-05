import {expect, test} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('imported Marine specialists retain their printed reminder and paid weapon after reopening',async({page},info)=>{
  await page.goto('./');
  await page.getByLabel('Army list').fill(`Space Marines
Gladius Task Force
Captain
Victrix Honour Guard
  • 1x Chapter Ancient
  • 2x Victrix Honour Guard
Desolation Squad
  • 1x Desolation Sergeant
    ◦ 1x Vengor launcher
  • 4x Desolation Marine
    ◦ 4x Superkrak rocket launcher`);
  await page.getByRole('button',{name:'Import list',exact:true}).click();
  const model=page.getByLabel('Victrix Honour Guard 1 · Model for Victrix Honour Guard#1',{exact:true});
  await expect(model).toHaveValue('Chapter Ancient');
  await page.reload();
  await expect(model).toHaveValue('Chapter Ancient');
  await page.getByRole('button',{name:'Play reminders',exact:true}).click();
  await page.emulateMedia({media:'print'});
  const printed=page.getByRole('region',{name:'Printable army reminders'});
  await expect(printed.getByText('Secured objective · banner',{exact:true})).toHaveCount(5);
  const gun=printed.getByText('Desolation Squad#1 · Ranged weapon profiles',{exact:true}).locator('..').filter({hasText:'Your turn'});
  await expect(gun).toContainText('4 × Superkrak Rocket Launcher');
  await expect(gun).toContainText('1 × Vengor Launcher');
  await verifyPrint(page,info);
});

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

test('imports a Warlord and paired Tomb Blade equipment into a saved mobile army and its printed sheet',async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./');
  await page.getByLabel('Army list').fill(`Necrons
Awakened Dynasty
Overlord
  • Warlord
  • 1x Voidscythe
  • 1x Resurrection orb
Technomancer
Tomb Blades
  • 1x Tomb Blade
    ◦ 1x Particle beamer
    ◦ 1x Nebuloscope
  • 2x Tomb Blade
    ◦ 2x Twin gauss blasters
    ◦ 2x Shadowlooms`);
  await page.getByRole('button',{name:'Import list',exact:true}).click();
  await expect(page.getByLabel('Warlord',{exact:true})).toHaveValue('Overlord#1');
  await page.reload();
  await expect(page.getByLabel('Warlord',{exact:true})).toHaveValue('Overlord#1');
  await page.getByRole('button',{name:'Edit equipment by model'}).click();
  for(const [model,weapon,optic] of [[1,'Particle beamer','Nebuloscope'],[2,'Twin gauss blaster','Shadowloom'],[3,'Twin gauss blaster','Shadowloom']] as const){
    await expect(page.getByLabel('Primary weapon for model '+model+' in Tomb Blades#1')).toHaveValue(weapon);
    await expect(page.getByLabel('Nebuloscope / Shadowloom for model '+model+' in Tomb Blades#1')).toHaveValue(optic);
  }
  await page.getByRole('button',{name:'Play reminders',exact:true}).click();
  await page.emulateMedia({media:'print'});
  const printed=page.getByRole('region',{name:'Printable army reminders'});
  await expect(printed.getByText(/Weapons on those bearers: Particle beamer/).first()).toBeVisible();
  await expect(printed.getByText(/Resurrection orb/i).first()).toBeVisible();
  await verifyPrint(page,info);
});

const ORK_LIST = `Da Import Mob (1000 Points)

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

test('imported list shows phase reminders and survives a reload', async ({page}) => {
  await page.goto('./');
  await page.getByLabel('Army list').fill(LIST);
  await page.getByRole('button', {name: 'Import list'}).click();
  await expect(page.getByRole('status').filter({hasText: 'Imported 4 units for Necrons'})).toBeVisible();
  const army = page.getByRole('heading', {name:'Build your army'}).locator('..');
  await expect(army.locator('.squad-heading strong')).toHaveText(['Imotekh the Stormlord#1', 'Overlord#1', 'Necron Warriors#1', 'Necron Warriors#2']);
  await expect(army.getByLabel('11th upgrade for squad Overlord#1')).toHaveValue('Veil of Darkness');
  await expect(army.getByText('Recorded 11th-edition total: 380 points')).toBeVisible();
  await page.getByRole('button', {name:'Play reminders'}).click();
  const reminders = page.getByLabel('Phase reminders');
  await expect(reminders.getByRole('heading', {name: 'Shooting'})).toBeVisible();
  expect(await reminders.locator('.check').count()).toBeGreaterThan(10);
  await page.reload();
  await expect(army.locator('.squad-heading strong')).toHaveCount(4);
});

test('unmatched lines are reported instead of dropped silently', async ({page}) => {
  await page.goto('./');
  await page.getByLabel('Army list').fill('Necrons\nNecron Warriors\nGlorbo the Unreal');
  await page.getByRole('button', {name: 'Import list'}).click();
  await expect(page.getByRole('status').filter({hasText: 'Not matched: Glorbo the Unreal'})).toBeVisible();
});

test('an imported Ork list retains legal mob sizes, model wargear and matching phase profiles', async ({page}) => {
  await page.goto('./');
  await page.getByLabel('Army list').fill(ORK_LIST);
  await page.getByRole('button', {name: 'Import list'}).click();
  const status = page.getByRole('status').filter({hasText: 'Imported 2 units for Orks'});
  await expect(status).toBeVisible();
  await expect(status).not.toContainText('Not applied');
  await expect(page.getByLabel('Models for squad Boyz#1')).toHaveValue('20');
  await expect(page.getByLabel('Models for squad Mek Gunz#1')).toHaveValue('3');
  const boyFirearms = page.getByRole('region', {name: 'Squad Boyz#1'}).getByLabel(/Boy \d+ · Firearm for Boyz#1/);
  await expect(boyFirearms).toHaveCount(18);
  expect(await boyFirearms.evaluateAll(selects => selects.map(select => (select as HTMLSelectElement).value).filter(value => value === 'Big Shoota'))).toHaveLength(1);
  expect(await boyFirearms.evaluateAll(selects => selects.map(select => (select as HTMLSelectElement).value).filter(value => value === 'Rokkit Launcha'))).toHaveLength(1);
  const mekGuns = page.getByRole('region', {name: 'Squad Mek Gunz#1'}).getByLabel(/Main gun for Mek Gunz#1/);
  expect(await mekGuns.evaluateAll(selects => selects.map(select => (select as HTMLSelectElement).value).sort())).toEqual(['Bubblechukka', 'Smasha Gun', 'Traktor Kannon']);

  await page.reload();
  await expect(page.getByLabel('Models for squad Boyz#1')).toHaveValue('20');
  await page.getByRole('button', {name: 'Play reminders'}).click();
  await page.getByLabel('Show phase').selectOption('Shooting');
  const panel = page.getByRole('heading', {name: 'Phase reminders', exact: true}).locator('..');
  const boyProfiles = panel.locator('.check').filter({has: page.getByText('Boyz#1 · Ranged weapon profiles', {exact: true})});
  await expect(boyProfiles).toContainText('Big Shoota');
  await expect(boyProfiles).toContainText('Rokkit Launcha');
  const mekProfiles = panel.locator('.check').filter({has: page.getByText('Mek Gunz#1 · Ranged weapon profiles', {exact: true})});
  await expect(mekProfiles).toContainText('Bubblechukka');
  await expect(mekProfiles).toContainText('Traktor Kannon');
  await page.getByLabel('Show phase').selectOption('Charge');
  const grounded='Mek Gunz#1 · Madcap Artillery · grounded enemy';
  const groundedCard=panel.locator('.check').filter({has:page.getByText(grounded,{exact:true})});
  await expect(groundedCard).toContainText('every surviving Mek Gun equipped with Traktor Kannon');
  await expect(groundedCard).toContainText('Heroic Intervention');
  await page.emulateMedia({media:'print'});
  const print=page.getByRole('region',{name:'Printable army reminders'});
  await expect(print.getByText(grounded,{exact:true})).toHaveCount(2);
  await expect(print.getByText('Mek Gunz#1 · Madcap Artillery · zapped enemy',{exact:true})).toHaveCount(0);
});
