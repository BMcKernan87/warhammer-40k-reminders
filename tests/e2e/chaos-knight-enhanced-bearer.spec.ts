import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('a saved Infernal Lance prints the effective melee skill only on the upgraded Knight',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Chaos Knights');
 await page.getByRole('checkbox',{name:/Infernal Lance/}).check();
 for(let i=0;i<2;i++){
  await page.getByLabel('Select unit',{exact:true}).selectOption('Knight Tyrant');
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 const upgrade=page.getByLabel('11th upgrade for squad Knight Tyrant#2',{exact:true});
 await upgrade.selectOption('Knight Diabolus');
 await page.reload();
 await expect(upgrade).toHaveValue('Knight Diabolus');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Fight');
 for(const [copy,stats] of [[1,'A 4, WS 4+, S 8'],[2,'A 4, WS 3+ (Knight Diabolus, printed 4+), S 8']] as const){
  const row=sheet.locator('.check').filter({has:page.getByText('Knight Tyrant#'+copy+' · Melee weapon profiles',{exact:true})});
  await expect(row).toContainText(stats);
 }
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const fight=print.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('WS 3+ (Knight Diabolus, printed 4+)');
 await expect(fight).toContainText('After it made a charge move this turn');
 await verifyPrint(page,info);
});
