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

test('reopens and prints the Starshatter aura, paid objective attacks and normal Hexmark return fire',async({page},info)=>{
 test.setTimeout(90000);await page.setViewportSize({width:390,height:844});await page.goto('./');
 const awakened=page.getByRole('checkbox',{name:/Awakened Dynasty/});
 if(await awakened.isChecked())await awakened.uncheck();
 await page.getByRole('checkbox',{name:/Starshatter Arsenal/}).check();
 for(const unit of ['Overlord','Immortals','Deathmarks','Hexmark Destroyer']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Overlord#1',{exact:true}).selectOption('Immortals#1');
 const upgrade=page.getByLabel('11th upgrade for squad Overlord#1',{exact:true});
 await upgrade.selectOption('Dread Majesty');
 await page.reload();await expect(upgrade).toHaveValue('Dread Majesty');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'}),phase=sheet.getByLabel('Show phase');
 const card=(name:string)=>sheet.locator('.check').filter({has:page.getByText(name,{exact:true})});
 await phase.selectOption('Shooting');
 const reply=card('Hexmark Destroyer#1 · Multi-threat Eliminator');
 await expect(reply).toContainText('18″, A 6, BS 2+');
 await expect(reply).toContainText('Dread Majesty lets this formation re-roll Hit and Wound rolls of 1');
 await expect(reply).not.toContainText('Merciless Reclamation');
 await phase.selectOption('Movement');
 const hunters=card('Deathmarks#1 · Hyperspace Hunters');
 await expect(hunters).toContainText('Relentless Onslaught adds 1 to the Hit roll');
 const snap=sheet.locator('.check').filter({has:page.getByText(/^Deathmarks#1 · Ranged weapon (abilities|profiles)$/)});
 await expect(snap).toContainText('Dread Majesty lets this formation re-roll Wound rolls of 1');
 await expect(snap).not.toContainText('Merciless Reclamation');
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'}),fight=printed.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('fights in either Fight phase');
 await expect(fight).toContainText('within 6″ of Overlord#1');await verifyPrint(page,info);
});
