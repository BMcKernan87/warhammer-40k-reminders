import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('reopens a Pantheon army and prints the shard range and each eligible attacking unit',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 const awakened=page.getByRole('checkbox',{name:/Awakened Dynasty/});
 if(await awakened.isChecked())await awakened.uncheck();
 await page.getByRole('checkbox',{name:/Pantheon of Woe/}).check();
 for(const unit of ['C’tan Shard of the Nightbringer','Doomsday Ark','Lychguard','Hexmark Destroyer']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.reload();
 await expect(page.getByRole('checkbox',{name:/Pantheon of Woe/})).toBeChecked();
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const cards=sheet.locator('.check').filter({has:page.getByText('Attacks against unravelling units',{exact:true})});
 await expect(cards).toHaveCount(2);
 const own=cards.filter({hasText:'When a friendly model makes a ranged attack'});
 await expect(own).toContainText('Doomsday Ark#1');
 await expect(own).not.toContainText('Lychguard#1');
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
