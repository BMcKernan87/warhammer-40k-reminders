import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('a saved Warriors formation prints the actual Orb and other Reanimation amounts',async({page},info)=>{
 test.setTimeout(75000);
 await page.goto('./');
 await page.getByRole('checkbox',{name:/Awakened Dynasty/}).check();
 for(const unit of ['Necron Warriors','Overlord with translocation shroud','Canoptek Reanimator','Ghost Ark','Illuminor Szeras']){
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
 await expect(sheet.getByText('Necron Warriors#1 · Their Number is Legion',{exact:true})).toHaveCount(0);
 await expect(sheet.getByText('Canoptek Reanimator#1 · Nanoscarab Reanimation Beam',{exact:true})).toHaveCount(0);
 const undying=sheet.locator('.check').filter({has:page.getByText('Protocol of the Undying Legions · 1CP',{exact:true})});
 await expect(undying).toContainText('Necron Warriors#1 heals D3+1 wounds (2D3+1 in beam range)');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 await expect(print.getByText('Canoptek Reanimator#1 · Nanoscarab Reanimation Beam',{exact:true})).toHaveCount(1);
 const command=print.locator('section').filter({has:page.getByRole('heading',{name:'Command',exact:true})});
 await expect(command).toContainText('heal 2D3 wounds');
 const shooting=print.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(shooting).toContainText('current Mechanical Augmentation range, improve printed AP 0 to AP -1');
 await verifyPrint(page,info);
});

test('the Canoptek Court sheet keeps model-specific effects with the Cryptek and prints the charge reaction',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('2026 battle size').selectOption('Strike Force');
 await page.getByRole('checkbox',{name:/Canoptek Court/}).check();
 for(const unit of ['Immortals','Immortals','Technomancer','Canoptek Reanimator']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Technomancer#1',{exact:true}).selectOption('Immortals#2');
 await page.getByLabel('11th upgrade for squad Technomancer#1',{exact:true}).selectOption('Hyperphasic Fulcrum');
 await page.reload();
 await page.getByRole('button',{name:'Play reminders'}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 const weapon=(id:string)=>sheet.locator('.check').filter({has:page.getByText(new RegExp('^'+id+' · Ranged weapon (?:profiles|abilities)$'))});
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 await expect(weapon('Immortals#2')).toContainText('Hyperphasic Fulcrum');
 await expect(weapon('Immortals#2')).not.toContainText('Cynosure');
 await expect(weapon('Technomancer#1')).toContainText('Devastating Wounds applies to Staff of light');
 await expect(weapon('Immortals#1')).not.toContainText('Power Matrix');
 await expect(weapon('Immortals#1')).toContainText('Solar Pulse');
 await sheet.getByLabel('Show phase').selectOption('Charge');
 const facade=sheet.locator('.check').filter({has:page.getByText('Suboptimal Facade · 1CP',{exact:true})});
 await expect(facade).toContainText('heal 2D3 wounds');
 await page.emulateMedia({media:'print'});
 await expect(page.getByRole('region',{name:'Printable army reminders'}).getByText('Suboptimal Facade · 1CP',{exact:true}).locator('..')).toContainText('Canoptek Reanimator#1');
});
