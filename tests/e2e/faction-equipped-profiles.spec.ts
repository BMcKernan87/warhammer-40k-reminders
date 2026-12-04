import {expect,test} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('a Grey Knight heavy gunner keeps the amended melee profile through reload and print',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Grey Knights');
 await page.getByLabel('Select unit',{exact:true}).selectOption('Strike Squad');
 await page.getByRole('button',{name:'Add',exact:true}).click();
 const gunner=page.getByLabel('Grey Knight 1 · Nemesis force weapon + Storm bolter alternatives for Strike Squad#1',{exact:true});
 await gunner.selectOption('Close combat weapon + Incinerator');
 await page.reload();
 await expect(gunner).toHaveValue('Close combat weapon + Incinerator');
 await page.getByRole('button',{name:'Play reminders'}).click();
 const digital=page.getByRole('region',{name:'Phase reminders',exact:true});
 await digital.getByLabel('Show phase').selectOption('Fight');
 const melee=digital.locator('.check').filter({has:page.getByText('Strike Squad#1 · Melee weapon profiles',{exact:true})});
 await expect(melee).toHaveCount(1);
 await expect(melee).toContainText('1 × Close combat weapon — A 3, WS 3+, S 5, AP 0, D 1');
 await expect(melee).toContainText('4 × Nemesis force weapon');
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 const shooting=printed.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(shooting).toContainText('1 × Incinerator');
 await expect(shooting).toContainText('4 × Storm bolter');
 await verifyPrint(page,info);
});

test('a fixed Imperial Agents team prints the weapons carried by its specialists',async({page})=>{
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Imperial Agents');
 await page.getByLabel('Select unit',{exact:true}).selectOption('Voidsmen-at-arms');
 await page.getByRole('button',{name:'Add',exact:true}).click();
 await page.getByRole('button',{name:'Play reminders'}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders',exact:true});
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const guns=sheet.locator('.check').filter({has:page.getByText('Voidsmen-at-arms#1 · Ranged weapons',{exact:true})});
 await expect(guns).toContainText('3 × Lasgun');
 await expect(guns).toContainText('5 × Laspistol');
 await expect(guns).toContainText('1 × Voidsman rotor cannon');
 await sheet.getByLabel('Show phase').selectOption('Fight');
 const melee=sheet.locator('.check').filter({has:page.getByText('Voidsmen-at-arms#1 · Melee weapons',{exact:true})});
 await expect(melee).toContainText('1 × Vicious bite — A 3, WS 4+, S 4, AP 0, D 1');
});
