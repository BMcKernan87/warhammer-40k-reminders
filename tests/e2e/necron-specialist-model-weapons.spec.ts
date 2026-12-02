import {expect,test} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('keeps specialist replacements on the assigned Macrocyte and Crawler through a mobile reload and print',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 for(const name of ['Canoptek Macrocytes','Canoptek Tomb Crawlers']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(name);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 const macro=page.getByRole('region',{name:'Squad Canoptek Macrocytes#1',exact:true});
 const crawlers=page.getByRole('region',{name:'Squad Canoptek Tomb Crawlers#1',exact:true});
 await macro.getByRole('button',{name:'Edit equipment by model'}).click();
 const weapon=(n:number,unit:string)=>page.getByLabel('Weapon for model '+n+' in '+unit+'#1',{exact:true});
 await weapon(4,'Canoptek Macrocytes').selectOption('Atomiser beam and nanoscarab projector');
 await weapon(2,'Canoptek Macrocytes').selectOption('Accelerator mandible');
 await expect(weapon(5,'Canoptek Macrocytes').locator('option',{hasText:'Accelerator mandible'})).toBeDisabled();
 await macro.getByRole('button',{name:'Apply model loadouts'}).click();
 await crawlers.getByRole('button',{name:'Edit equipment by model'}).click();
 await weapon(2,'Canoptek Tomb Crawlers').selectOption('Transdimensional isolator');
 await crawlers.getByRole('button',{name:'Apply model loadouts'}).click();
 await page.reload();
 await macro.getByRole('button',{name:'Edit equipment by model'}).click();
 await expect(weapon(4,'Canoptek Macrocytes')).toHaveValue('Atomiser beam and nanoscarab projector');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders',exact:true});
 await sheet.getByLabel('Show phase').selectOption('Fight');
 await expect(sheet.locator('.check').filter({has:page.getByText('Canoptek Macrocytes#1 · Accelerator Mandible',{exact:true})})).toContainText('declared bearer is model 2');
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 const command=printed.locator('section').filter({has:page.getByRole('heading',{name:'Command',exact:true})});
 await expect(command).toContainText('declared bearer is model 4 in Canoptek Macrocytes#1');
 const shooting=printed.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(shooting).toContainText('Transdimensional isolator · model 2');
 await expect(shooting).toContainText('Gauss scalpel (3 originally equipped models');
 await verifyPrint(page,info);
});
