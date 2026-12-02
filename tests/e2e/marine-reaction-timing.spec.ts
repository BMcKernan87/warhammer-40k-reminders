import {expect,test} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('Marine builder saves reactive charge, defensive fire and Rhino timing on the mobile and printed sheets',async({page},info)=>{
 test.setTimeout(90_000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('Army faction',{exact:true}).selectOption('Space Marines');
 await page.getByRole('checkbox',{name:/^Gladius Task Force —/}).check();
 for(const unit of ['Captain In Terminator Armour','Redemptor Dreadnought','Victrix Honour Guard','Rhino','Scout Squad']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('heading',{name:'Phase reminders',exact:true}).locator('..');
 const selectPhase=(phase:string)=>sheet.getByLabel('Show phase').selectOption(phase);
 await selectPhase('Movement');
 await expect(sheet.getByRole('checkbox',{name:'Duty Eternal · Your turn · during',exact:true})).toBeVisible();
 await expect(sheet.getByRole('checkbox',{name:'Duty Eternal · Opponent’s turn · during',exact:true})).toBeVisible();
 await expect(sheet.getByText(/Veiling Smoke|Secured objective · banner/)).toHaveCount(0);
 await selectPhase('Charge');
 await expect(sheet.getByRole('checkbox',{name:'Unstoppable Valour · Opponent’s turn · end',exact:true})).toBeVisible();
 await selectPhase('Shooting');
 const smoke=sheet.getByRole('checkbox',{name:/^Veiling Smoke .*Opponent’s turn · start$/});
 await expect(smoke).toHaveCount(1);
 await smoke.click();
 await page.reload();
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 await selectPhase('Shooting');
 await sheet.getByLabel('Show completed reminders').check();
 await expect(smoke).toBeChecked();
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 await expect(printed.getByText(/^Veiling Smoke \(/)).toHaveCount(1);
 await expect(printed.getByText('Unstoppable Valour',{exact:true})).toHaveCount(2);
 await expect(printed.getByText('Secured objective · banner',{exact:true})).toHaveCount(0);
 await verifyPrint(page,info);
});
