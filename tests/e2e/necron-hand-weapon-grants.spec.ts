import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('restores the upgraded Immortals copy and prints its Nanosaturation weapon thresholds',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 const initial=page.getByRole('checkbox',{name:/Awakened Dynasty/});
 if(await initial.isChecked())await initial.uncheck();
 await page.getByRole('checkbox',{name:/Hand of the Dynasty/}).check();
 for(const unit of ['Immortals','Immortals','Technomancer']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Technomancer#1',{exact:true}).selectOption('Immortals#1');
 const upgrade=page.getByLabel('11th upgrade for squad Immortals#1',{exact:true});
 await upgrade.selectOption('Tools of Dominion');
 await page.reload();
 await expect(upgrade).toHaveValue('Tools of Dominion');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const reaction=(id:string)=>sheet.locator('.check').filter({has:page.getByText(id+' · Nanosaturation · weapon profiles',{exact:true})});
 await expect(reaction('Technomancer#1')).toContainText('half range 9″');
 await expect(reaction('Immortals#1')).toContainText('half range 12″');
 await expect(reaction('Immortals#2')).not.toContainText('Rapid Fire');
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 const move=printed.locator('section').filter({has:page.getByRole('heading',{name:'Movement',exact:true})});
 await expect(move).toContainText('half range 12″');
 const shoot=printed.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(shoot).toContainText('visible attacker within 24″');
 await expect(shoot).toContainText('cannot then start an action for the rest of this phase');
 await verifyPrint(page,info);
});
