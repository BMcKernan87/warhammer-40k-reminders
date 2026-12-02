import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('the Geomancer’s saved retinue changes its pre-battle options on mobile and in the PDF',async({page},info)=>{
 test.setTimeout(60000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 for(const unit of ['Canoptek Macrocytes','Geomancer','Canoptek Tomb Crawlers','Hexmark Destroyer']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Geomancer#1',{exact:true}).selectOption('Canoptek Macrocytes#1');
 await page.getByLabel('Retinue for Canoptek Tomb Crawlers#1',{exact:true}).selectOption('Canoptek Macrocytes#1');
 await page.reload();
 await expect(page.getByLabel('Retinue for Canoptek Tomb Crawlers#1',{exact:true})).toHaveValue('Canoptek Macrocytes#1');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders',exact:true});
 await sheet.getByLabel('Show phase').selectOption('Pre-battle');
 const blocked=sheet.locator('.check').filter({has:page.getByText('Geomancer#1 · Vanguard Protocols',{exact:true})});
 await expect(blocked).toContainText('Canoptek Tomb Crawlers#1 lacks Scouts');
 await expect(sheet.getByText('Canoptek Macrocytes#1 · Scouts 8″',{exact:true})).toHaveCount(0);
 await sheet.getByLabel('Show phase').selectOption('Fight');
 await expect(sheet.getByText('Hexmark Destroyer#1 · Lone Operative',{exact:true})).toBeVisible();
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 await expect(printed).toContainText('cannot use either Scouts deployment option');
 for(const phase of ['Command','Movement','Shooting','Charge','Fight']){
  const section=printed.locator('section').filter({has:page.getByRole('heading',{name:phase,exact:true})});
  await expect(section.getByText('Hexmark Destroyer#1 · Lone Operative',{exact:true})).toHaveCount(1);
 }
 await verifyPrint(page,info);
});
