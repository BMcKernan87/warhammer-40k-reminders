import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('restores the chosen Huntsman hull weapon, its effective range and the opposing Movement reminders',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Chaos Knights');
 await page.getByRole('checkbox',{name:/Hunting Warpack/}).check();
 for(const unit of ['Knight Desecrator','War Dog Huntsman','War Dog Huntsman']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 const bearer='War Dog Huntsman#2';
 const hull=page.getByLabel('Hull weapon for '+bearer,{exact:true});
 await hull.selectOption('Daemonbreath meltagun');
 await page.getByLabel('11th upgrade for squad '+bearer,{exact:true}).selectOption('Soul-Spoor Auspicator');
 await page.reload();
 await expect(hull).toHaveValue('Daemonbreath meltagun');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Movement');
 const weapon=(id:string)=>sheet.locator('.check').filter({has:page.getByText(id+' · Ranged weapon profiles',{exact:true})});
 await expect(weapon(bearer)).toContainText('24″ (including Soul-Spoor Auspicator, half range 12″)');
 await expect(weapon(bearer)).toContainText('18″ (including Soul-Spoor Auspicator, half range 9″)');
 await expect(weapon('War Dog Huntsman#1')).toContainText('18″, A 2, BS 3+');
 await expect(sheet.getByText('Knight Desecrator#1 · Ranged weapon profiles',{exact:true})).toHaveCount(0);
 await expect(sheet.getByText('Doom · attacking a battle-shocked unit',{exact:true})).toBeVisible();
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 const move=printed.locator('section').filter({has:page.getByRole('heading',{name:'Movement',exact:true})});
 await expect(move).toContainText('Deathly Terror is not an Aura ability, so Dominion does not extend its range');
 await expect(move).toContainText('Dominion increases the aura range to 12″');
 const shoot=printed.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(shoot).toContainText('half range 9″');
 await verifyPrint(page,info);
});
