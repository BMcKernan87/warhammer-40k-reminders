import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

for(const width of [390,1280])test(`joined Necron attack effects survive a builder reload and print at ${width}px`,async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width,height:844});
 await page.goto('./');
 await page.getByRole('checkbox',{name:/Awakened Dynasty/}).check();
 for(const unit of ['Overlord','Plasmancer','Immortals','Immortals']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 for(const who of ['Overlord','Plasmancer'])await page.getByLabel('Attach squad '+who+'#1',{exact:true}).selectOption('Immortals#2');
 await page.getByLabel('Equipment for squad Immortals#2',{exact:true}).selectOption('Tesla carbine');
 await page.reload();
 await expect(page.getByLabel('Attach squad Plasmancer#1',{exact:true})).toHaveValue('Immortals#2');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const name='Immortals#2 · Vengeful Stars · weapon profiles';
 const row=sheet.locator('.check').filter({has:page.getByText(name,{exact:true})});
 await expect(row).toContainText('Tesla carbine');
 await expect(row).toContainText('Sustained Hits 2');
 await expect(row).toContainText('Plasmancer#1 makes a successful unmodified 5+');
 await expect(row).not.toContainText('Assault weapons only');
 await expect(sheet.getByText('Immortals#1 · Vengeful Stars · weapon profiles',{exact:true})).toHaveCount(0);
 await sheet.getByLabel('Show phase').selectOption('Movement');
 const snap=sheet.locator('.check').filter({has:page.getByText(/^Immortals#2 · Ranged weapon (profiles|abilities)$/)});
 await expect(snap).toContainText('Fire Overwatch');
 await expect(snap).not.toContainText('successful unmodified 5+');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const printed=print.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(printed).toContainText(name);
 await expect(printed).toContainText('Plasmancer#1 makes a successful unmodified 5+');
 await verifyPrint(page,info);
});
