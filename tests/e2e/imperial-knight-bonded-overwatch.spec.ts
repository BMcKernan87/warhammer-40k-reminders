import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('the saved Warden and Helverin print only the applicable Bondsman effects for snap shooting',async({page},info)=>{
 test.setTimeout(75000);
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Imperial Knights');
 await page.getByRole('checkbox',{name:/Throne-Bonded Outriders/}).check();
 for(const unit of ['Knight Warden','Armiger Helverin']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.reload();
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Movement');
 const bond=sheet.locator('.check').filter({has:page.getByText('Knight Warden#1 · Warden’s Duty (Bondsman) · Fire Overwatch',{exact:true})});
 await expect(bond).toContainText('Ignores Cover');
 await expect(bond.locator('.rule-subjects')).toHaveText('Roster: Armiger Helverin#1');
 await expect(bond).toContainText('Snap shots cannot score Critical Hits');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const fight=print.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('Armiger Helverin#1 OC 8, Ld 6+');
 await verifyPrint(page,info);
});
