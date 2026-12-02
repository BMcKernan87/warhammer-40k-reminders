import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('reopens two Conclave bearers and prints effective weapon range and the pinned charge',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 const awakened=page.getByRole('checkbox',{name:/Awakened Dynasty/});
 if(await awakened.isChecked())await awakened.uncheck();
 await page.getByRole('checkbox',{name:/Cryptek Conclave/}).check();
 for(const unit of ['Necron Warriors','Necron Warriors','Technomancer','Plasmancer']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Technomancer#1',{exact:true}).selectOption('Necron Warriors#1');
 await page.getByLabel('Attach squad Plasmancer#1',{exact:true}).selectOption('Necron Warriors#2');
 await page.getByLabel('11th upgrade for squad Technomancer#1',{exact:true}).selectOption('Gauntlet of Compression');
 await page.getByLabel('11th upgrade for squad Plasmancer#1',{exact:true}).selectOption('Gravitic Bolas');
 await page.reload();
 await expect(page.getByLabel('11th upgrade for squad Plasmancer#1',{exact:true})).toHaveValue('Gravitic Bolas');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const weapon=(id:string)=>sheet.locator('.check').filter({has:page.getByText(id+' · Ranged weapon abilities',{exact:true})});
 await expect(weapon('Necron Warriors#1')).toContainText('30″ (including Gauntlet of Compression, half range 15″)');
 await expect(weapon('Necron Warriors#2')).toContainText('24″, A 1');
 await expect(weapon('Necron Warriors#2')).not.toContainText('including Gauntlet');
 await sheet.getByLabel('Show phase').selectOption('Charge');
 await expect(sheet.getByText(/enemy’s reactive charges in your turn/)).toBeVisible();
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 const move=printed.locator('section').filter({has:page.getByRole('heading',{name:'Movement',exact:true})});
 await expect(move).toContainText('subtract 2″ from that enemy unit’s Move characteristic');
 await expect(move).toContainText('within 24″ of the unit');
 const shoot=printed.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(shoot).toContainText('half range 15″');
 await verifyPrint(page,info);
});
