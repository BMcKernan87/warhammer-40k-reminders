import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('saves and prints a legal 1,000-point Cursed Legion with joined Destroyers and charge reactions',async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('2026 battle size').selectOption('Incursion');
 const awakened=page.getByRole('checkbox',{name:/Awakened Dynasty/});
 if(await awakened.isChecked())await awakened.uncheck();
 await page.getByRole('checkbox',{name:/Cursed Legion/}).check();
 for(const unit of ['Overlord','Immortals','Triarch Praetorians','Skorpekh Destroyers','Skorpekh Lord','Lokhust Heavy Destroyers','Doomsday Ark','Canoptek Reanimator','Canoptek Scarab Swarms']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 for(const [unit,count] of [['Immortals',10],['Skorpekh Destroyers',6],['Lokhust Heavy Destroyers',2]] as const){
  await page.getByLabel('Models for squad '+unit+'#1',{exact:true}).selectOption(String(count));
 }
 await page.getByLabel('11th upgrade for squad Overlord#1',{exact:true}).selectOption('Destroyer Ankh');
 await page.getByLabel('Attach squad Overlord#1',{exact:true}).selectOption('Immortals#1');
 await page.getByLabel('Attach squad Skorpekh Lord#1',{exact:true}).selectOption('Skorpekh Destroyers#1');
 await page.getByLabel('Warlord',{exact:true}).selectOption('Overlord#1');
 await page.reload();
 await expect(page.getByText('Recorded 11th-edition total: 1000 points',{exact:true})).toBeVisible();
 await expect(page.getByRole('region',{name:'Roster validation findings'}).getByText('ERROR',{exact:true})).toHaveCount(0);
 await expect(page.getByLabel('11th upgrade for squad Overlord#1',{exact:true})).toHaveValue('Destroyer Ankh');
 await expect(page.getByLabel('Attach squad Overlord#1',{exact:true})).toHaveValue('Immortals#1');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders',exact:true});
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const cold=sheet.locator('.check').filter({has:page.getByText('Cursed Legion · Cold Fervour',{exact:true})});
 await expect(cold).toHaveCount(1);
 await expect(cold).toContainText(/Always add 2 to the Strength of ranged weapons equipped by [^.]*Overlord#1/);
 await expect(cold).toContainText('Then add 2 to the Strength of ranged weapons equipped by Immortals#1');
 const guns=sheet.locator('.check').filter({has:page.getByText(/^Immortals#1 · Ranged weapon (abilities|profiles)$/)});
 await expect(guns).toContainText('Cold Fervour gives this model S 7 (printed 5)');
 await expect(guns).toContainText('only after a Destroyer Cult unit has finished attacks');
 await expect(guns).toContainText('Methodical Murder (1CP)');
 await sheet.getByLabel('Show phase').selectOption('Charge');
 await expect(sheet.getByText(/no further CP/)).toBeVisible();
 await sheet.getByLabel('Show turn').selectOption('opponent');
 await expect(sheet.locator('.check').filter({has:page.getByText('Triarch Praetorians#1 · Relentless Combatants',{exact:true})})).toContainText('Heroic Intervention or Unnatural Aggression');
 await expect(sheet.locator('.check').filter({has:page.getByText('Skorpekh Lord#1 · Crimson Harvest',{exact:true})})).toContainText('Heroic Intervention or Unnatural Aggression');
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 const charge=printed.locator('section').filter({has:page.getByRole('heading',{name:'Charge',exact:true})});
 await expect(charge).toContainText('before rolling an Unnatural Aggression charge');
 await expect(charge).toContainText('no further CP');
 const fight=printed.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText(/Always add 2 to the Strength of melee weapons equipped by [^.]*Skorpekh Destroyers#1/);
 await expect(fight).toContainText('each model has Fights First until turn end');
 await expect(fight).toContainText('Cold Fervour gives this Destroyer Cult model');
 await verifyPrint(page,info);
});
