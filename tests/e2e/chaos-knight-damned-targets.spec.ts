import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('a saved Iconoclast army shows the legal Dark Sacrifice formation and the marked target in print',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Chaos Knights');
 await page.getByRole('checkbox',{name:/Iconoclast Fiefdom/}).check();
 for(const unit of ['Knight Tyrant','Cultist Mob','Accursed Cultists','Cultist Firebrand','Dark Commune']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Cultist Firebrand#1',{exact:true}).selectOption('Cultist Mob#1');
 await page.getByLabel('Attach squad Dark Commune#1',{exact:true}).selectOption('Accursed Cultists#1');
 await page.reload();
 await expect(page.getByLabel('Attach squad Dark Commune#1',{exact:true})).toHaveValue('Accursed Cultists#1');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Command');
 const sacrifice=sheet.locator('.check').filter({has:page.getByText('Dark Sacrifice · 1CP',{exact:true})});
 await expect(sacrifice.locator('.rule-subjects')).toHaveText('Roster: Cultist Mob#1');
 await expect(sacrifice).toContainText('Eligible Knights: Knight Tyrant#1');
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 const fight=printed.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('The mark remains after the last friendly Knight is destroyed');
 await verifyPrint(page,info);
});
