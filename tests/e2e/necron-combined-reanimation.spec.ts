import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('a saved Warriors formation prints the actual Orb and other Reanimation amounts',async({page},info)=>{
 test.setTimeout(75000);
 await page.goto('./');
 await page.getByRole('checkbox',{name:/Awakened Dynasty/}).check();
 for(const unit of ['Necron Warriors','Overlord with translocation shroud','Canoptek Reanimator','Ghost Ark']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Overlord with translocation shroud#1',{exact:true}).selectOption('Necron Warriors#1');
 await page.reload();
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Fight');
 const orb=sheet.locator('.check').filter({has:page.getByText(/Overlord with translocation shroud#1 · Resurrection Orb/)});
 await expect(orb).toContainText('heal D6+D3 wounds');
 await expect(orb).toContainText('Their Number is Legion lets Necron Warriors#1 re-roll');
 const undying=sheet.locator('.check').filter({has:page.getByText('Protocol of the Undying Legions · 1CP',{exact:true})});
 await expect(undying).toContainText('Necron Warriors#1 heals D3+1 wounds (2D3+1 in beam range)');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const command=print.locator('section').filter({has:page.getByRole('heading',{name:'Command',exact:true})});
 await expect(command).toContainText('heal 2D3 wounds');
 await verifyPrint(page,info);
});
