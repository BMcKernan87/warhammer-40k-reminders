import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('a saved Forgepact shares the chosen Omnispex with its attached characters on screen and in print',async({page},info)=>{
 test.setTimeout(75000);
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Imperial Knights');
 await page.getByRole('checkbox',{name:/Questor Forgepact/}).check();
 for(const unit of ['Knight Paladin','Skitarii Rangers','Skitarii Rangers','Tech-priest Manipulus','Skitarii Marshal']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Tech-priest Manipulus#1',{exact:true}).selectOption('Skitarii Rangers#1');
 await page.getByLabel('Attach squad Skitarii Marshal#1',{exact:true}).selectOption('Skitarii Rangers#1');
 await page.getByLabel('Standard rifle bearer equipment for Skitarii Rangers#1',{exact:true}).selectOption('Omnispex');
 await page.reload();
 await expect(page.getByLabel('Standard rifle bearer equipment for Skitarii Rangers#1')).toHaveValue('Omnispex');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Movement');
 const card=(name:string)=>sheet.locator('.check').filter({has:page.getByText(name,{exact:true})});
 await expect(card('Skitarii Marshal#1 · Ranged weapon profiles')).toContainText('Ignores Cover (deny the target');
 await expect(card('Skitarii Marshal#1 · Ranged weapon profiles')).not.toContainText('Control Edict');
 await expect(card('Skitarii Rangers#2 · Ranged weapon profiles')).not.toContainText('Omnispex');
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 await expect(card('Tech-priest Manipulus#1 · Ranged weapon profiles')).toContainText('Control Edict allows re-rolling Hit rolls');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const fight=print.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('Galvanic Field grants Lethal Hits');
 await verifyPrint(page,info);
});
