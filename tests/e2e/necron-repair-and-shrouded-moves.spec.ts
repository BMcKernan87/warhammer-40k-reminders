import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('model repairs and the shrouded Chronometron move survive a saved mobile roster and print',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 const units=['Necron Warriors','Overlord with translocation shroud','Chronomancer','Immortals','Technomancer','Cryptothralls'];
 for(const unit of units){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 for(const actor of ['Overlord with translocation shroud','Chronomancer']){
  await page.getByLabel('Attach squad '+actor+'#1',{exact:true}).selectOption('Necron Warriors#1');
 }
 await page.getByLabel('Attach squad Technomancer#1',{exact:true}).selectOption('Immortals#1');
 await page.getByLabel('Retinue for Cryptothralls#1',{exact:true}).selectOption('Immortals#1');
 await page.reload();
 await expect(page.getByLabel('Retinue for Cryptothralls#1',{exact:true})).toHaveValue('Immortals#1');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders',exact:true});
 await sheet.getByLabel('Show phase').selectOption('Movement');
 const repair=sheet.locator('.check').filter({has:page.getByText('Technomancer#1 · Technomancer',{exact:true})});
 await expect(repair).toContainText('one surviving friendly Necron model');
 await expect(repair).toContainText('Cryptothralls#1');
 await expect(repair).not.toContainText('Immortals#1');
 await expect(repair).not.toContainText('Necron Warriors#1');
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const chrono=sheet.locator('.check').filter({has:page.getByText('Chronomancer#1 · Chronometron → Necron Warriors#1',{exact:true})});
 await expect(chrono).toContainText('Translocation Shroud');
 await expect(chrono).toContainText('Keep the 5″ limit');
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 const move=printed.locator('section').filter({has:page.getByRole('heading',{name:'Movement',exact:true})});
 await expect(move).toContainText('Each model can be selected only once per turn across all Technomancers');
 const shoot=printed.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(shoot).toContainText('Keep the 5″ limit');
 await verifyPrint(page,info);
});
