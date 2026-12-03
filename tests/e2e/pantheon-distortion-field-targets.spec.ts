import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('reopens a legal 2,000-point Pantheon with two bound shards and prints their distinct weapon fields',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('2026 battle size').selectOption('Strike Force');
 const awakened=page.getByRole('checkbox',{name:/Awakened Dynasty/});
 if(await awakened.isChecked())await awakened.uncheck();
 await page.getByRole('checkbox',{name:/Pantheon of Woe/}).check();
 for(const unit of ['C’tan Shard of the Nightbringer','Doomsday Ark','Lychguard','Hexmark Destroyer','C’tan Shard of the Void Dragon','Imotekh the Stormlord','Immortals','Canoptek Wraiths','Technomancer','Plasmancer','Lokhust Destroyers']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 for(const [unit,count] of [['Lychguard',10],['Immortals',10],['Canoptek Wraiths',6],['Lokhust Destroyers',6]] as const){
  await page.getByLabel('Models for squad '+unit+'#1',{exact:true}).selectOption(String(count));
 }
 for(const [leader,bodyguard] of [['Imotekh the Stormlord','Lychguard'],['Technomancer','Canoptek Wraiths'],['Plasmancer','Immortals']]){
  await page.getByLabel('Attach squad '+leader+'#1',{exact:true}).selectOption(bodyguard+'#1');
 }
 await page.getByLabel('Warlord',{exact:true}).selectOption('Imotekh the Stormlord#1');
 await page.reload();
 await expect(page.getByText('Recorded 11th-edition total: 2000 points',{exact:true})).toBeVisible();
 await expect(page.getByRole('region',{name:'Roster validation findings'}).getByText('ERROR',{exact:true})).toHaveCount(0);
 await expect(page.getByRole('checkbox',{name:/Pantheon of Woe/})).toBeChecked();
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const cards=sheet.locator('.check').filter({has:page.getByText('Attacks against unravelling units',{exact:true})});
 await expect(cards).toHaveCount(2);
 const own=cards.filter({hasText:'When a friendly model makes a ranged attack'});
 await expect(own).toContainText('Doomsday Ark#1');
 await expect(own).toContainText('Lychguard#1');
 await expect(sheet.getByText(/^Lychguard#1 · Ranged weapon (abilities|profiles)$/)).toHaveCount(0);
 await expect(sheet.getByText(/^Imotekh the Stormlord#1 · Ranged weapon (abilities|profiles)$/)).toBeVisible();
 await expect(own).toContainText('attacker can be outside every field');
 const reaction=cards.filter({hasText:'During Multi-threat Eliminator return fire'});
 await expect(reaction).toContainText('Hexmark Destroyer#1');
 await expect(reaction).not.toContainText('Doomsday Ark#1');
 await sheet.getByLabel('Show turn').selectOption('own');
 const gaze=sheet.locator('.check').filter({has:page.getByText(/^C’tan Shard of the Nightbringer#1 · Ranged weapon (abilities|profiles)$/)});
 await expect(gaze).toContainText('Gaze of death');
 await expect(gaze).toContainText('this weapon’s printed AP to -4');
 await expect(gaze).not.toContainText('Entrophasic Aura Targeting');
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 const fight=printed.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('When a friendly model makes a melee attack');
 await expect(fight).toContainText('Lychguard#1');
 await expect(fight).toContainText('enemy can have left its original field');
 await expect(fight).toContainText('this weapon’s printed AP to -5');
 await expect(fight).toContainText('this weapon’s printed AP to -3');
 await verifyPrint(page,info);
});
