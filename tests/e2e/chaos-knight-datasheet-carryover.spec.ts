import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('prints the Styrix pin and the Castigator suppression with their different source conditions',async({page},info)=>{
 test.setTimeout(75000);
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Chaos Knights');
 await page.getByRole('checkbox',{name:/Traitoris Lance/}).check();
 for(const unit of ['Chaos Cerastus Knight Castigator','Chaos Questoris Knight Styrix']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.reload();
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Movement');
 await expect(sheet.getByText('Chaos Questoris Knight Styrix#1 · Grav-pinned · enemy movement',{exact:true})).toBeVisible();
 await expect(sheet.getByText('Chaos Cerastus Knight Castigator#1 · Storm of Bolts · suppressed attacks',{exact:true})).toBeVisible();
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const charge=print.locator('section').filter({has:page.getByRole('heading',{name:'Charge',exact:true})});
 await expect(charge).toContainText('subtract 2 from its Charge rolls');
 await expect(charge).toContainText('continues if the Styrix is destroyed');
 await verifyPrint(page,info);
});
