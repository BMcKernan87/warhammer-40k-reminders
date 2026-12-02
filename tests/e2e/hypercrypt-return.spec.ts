import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('a reopened Hypercrypt army prints separate Starsteles and a returning Hexmark in their legal windows',async({page},info)=>{
 await page.setViewportSize({width:1280,height:800});
 await page.goto('./');
 await page.getByRole('checkbox',{name:/Hypercrypt Legion/}).check();
 for(const name of ['Convergence Of Dominion','Hexmark Destroyer','Doom Scythe']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(name);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Models for squad Convergence Of Dominion#1',{exact:true}).selectOption('2');
 await page.getByLabel('11th upgrade for squad Hexmark Destroyer#1',{exact:true}).selectOption('Arisen Tyrant');
 await page.reload();
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Movement');
 const rapid=sheet.locator('.check').filter({has:page.getByText('Rapid Ingress · 1CP',{exact:true})});
 await expect(rapid).toContainText('Starstele 1');
 await expect(rapid).toContainText('Starstele 2');
 await expect(rapid).not.toContainText('Doom Scythe');
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const reaction=sheet.locator('.check').filter({has:page.getByText('Hexmark Destroyer#1 · Arisen Tyrant · Multi-threat Eliminator',{exact:true})});
 await expect(reaction).toContainText('Opponent’s turn');
 await expect(reaction).toContainText('Rapid Ingress');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const charge=print.locator('section').filter({has:page.getByRole('heading',{name:'Charge',exact:true})});
 await expect(charge.getByText('Cosmic Precision · charge restriction',{exact:true})).toHaveCount(1);
 await verifyPrint(page,info);
});
