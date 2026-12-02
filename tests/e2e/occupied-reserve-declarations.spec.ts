import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('reserve declarations change when the actual Ark passenger and battle size change',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 const size=page.getByLabel('2026 battle size',{exact:true});
 await size.selectOption('Incursion');
 await page.getByRole('checkbox',{name:/Hand of the Dynasty/}).check();
 for(const unit of ['Doom Scythe','Doom Scythe','Ghost Ark','Royal Warden','Necron Warriors']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Royal Warden#1',{exact:true}).selectOption('Necron Warriors#1');
 await page.reload();
 const phases=page.getByRole('button',{name:'Play reminders',exact:true});
 await phases.click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Pre-battle');
 const row=sheet.locator('.check').filter({has:page.getByText('Declare Strategic Reserves',{exact:true})});
 await expect(row).toContainText('Ghost Ark#1 (635 points)');
 await expect(row).toContainText('No additional formation');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 await expect(print).toContainText('Ghost Ark#1 (635 points)');
 await verifyPrint(page,info);
 await page.emulateMedia({media:'screen'});
 await page.reload();
 await size.selectOption('Strike Force');
 await phases.click();
 await sheet.getByLabel('Show phase').selectOption('Pre-battle');
 await expect(row).toContainText('Roster: Ghost Ark#1, Necron Warriors#1');
 await expect(row).not.toContainText('No additional formation');
});
