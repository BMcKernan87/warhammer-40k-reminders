import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('saves and prints Cursed Legion bearers, advance permission and opponent charge reactions',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 const awakened=page.getByRole('checkbox',{name:/Awakened Dynasty/});
 if(await awakened.isChecked())await awakened.uncheck();
 await page.getByRole('checkbox',{name:/Cursed Legion/}).check();
 for(const unit of ['Overlord','Immortals','Triarch Praetorians']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('11th upgrade for squad Overlord#1',{exact:true}).selectOption('Destroyer Ankh');
 await page.getByLabel('Attach squad Overlord#1',{exact:true}).selectOption('Immortals#1');
 await page.reload();
 await expect(page.getByLabel('11th upgrade for squad Overlord#1',{exact:true})).toHaveValue('Destroyer Ankh');
 await expect(page.getByLabel('Attach squad Overlord#1',{exact:true})).toHaveValue('Immortals#1');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders',exact:true});
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const cold=sheet.locator('.check').filter({has:page.getByText('Cursed Legion · Cold Fervour',{exact:true})});
 await expect(cold).toHaveCount(1);
 await expect(cold).toContainText('Always add 2 to the Strength of ranged weapons equipped by Overlord#1.');
 await expect(cold).toContainText('Then add 2 to the Strength of ranged weapons equipped by Immortals#1');
 const guns=sheet.locator('.check').filter({has:page.getByText(/^Immortals#1 · Ranged weapon (abilities|profiles)$/)});
 await expect(guns).toContainText('Cold Fervour gives this model S 7 (printed 5)');
 await expect(guns).toContainText('only after a Destroyer Cult unit has finished attacks');
 await expect(guns).toContainText('Methodical Murder (1CP)');
 await sheet.getByLabel('Show phase').selectOption('Charge');
 await expect(sheet.getByText(/Heroic Intervention or Unnatural Aggression/)).toBeVisible();
 await expect(sheet.getByText(/no further CP/)).toBeVisible();
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 const charge=printed.locator('section').filter({has:page.getByRole('heading',{name:'Charge',exact:true})});
 await expect(charge).toContainText('before rolling an Unnatural Aggression charge');
 await expect(charge).toContainText('no further CP');
 const fight=printed.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('melee weapons equipped by Overlord#1.');
 await expect(fight).toContainText('each model has Fights First until turn end');
 await expect(fight).toContainText('Cold Fervour gives this Destroyer Cult model');
 await verifyPrint(page,info);
});
