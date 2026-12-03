import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

for(const width of [390,1280])test(`joined Necron attack effects survive a builder reload and print at ${width}px`,async({page},info)=>{
 test.setTimeout(75000);
 await page.setViewportSize({width,height:844});
 await page.goto('./');
 await page.getByRole('checkbox',{name:/Awakened Dynasty/}).check();
 for(const unit of ['Overlord','Plasmancer','Immortals','Immortals']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 for(const who of ['Overlord','Plasmancer'])await page.getByLabel('Attach squad '+who+'#1',{exact:true}).selectOption('Immortals#2');
 await page.getByLabel('Equipment for squad Immortals#2',{exact:true}).selectOption('Tesla carbine');
 await page.reload();
 await expect(page.getByLabel('Attach squad Plasmancer#1',{exact:true})).toHaveValue('Immortals#2');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 const name='Immortals#2 · Vengeful Stars · weapon profiles';
 const row=sheet.locator('.check').filter({has:page.getByText(name,{exact:true})});
 await expect(row).toContainText('Tesla carbine');
 await expect(row).toContainText('Sustained Hits 2');
 await expect(row).toContainText('Plasmancer#1 makes a successful unmodified 5+');
 await expect(row).not.toContainText('Assault weapons only');
 await expect(row).toContainText('Command Protocols adds 1 to the Hit roll');
 await expect(row).not.toContainText('Conquering Tyrant');
 const own=(id:string)=>sheet.locator('.check').filter({has:page.getByText(new RegExp('^'+id+' · Ranged weapon (?:profiles|abilities)
 await expect(sheet.getByText('Immortals#1 · Vengeful Stars · weapon profiles',{exact:true})).toHaveCount(0);
 await sheet.getByLabel('Show phase').selectOption('Movement');
 const snap=sheet.locator('.check').filter({has:page.getByText(/^Immortals#2 · Ranged weapon (profiles|abilities)$/)});
 await expect(snap).toContainText('Fire Overwatch');
 await expect(snap).not.toContainText('successful unmodified 5+');
 await expect(snap).not.toContainText('Command Protocols adds');
 await expect(snap).not.toContainText('Conquering Tyrant');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const printed=print.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(printed).toContainText(name);
 await expect(printed).toContainText('Plasmancer#1 makes a successful unmodified 5+');
 await expect(printed).toContainText('within 12″ re-roll any Hit roll');
 await verifyPrint(page,info);
});

test('the upgraded Necron bearer and its chosen melee weapon survive save, reload and print',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('2026 battle size').selectOption('Strike Force');
 await page.getByRole('checkbox',{name:/Cursed Legion/}).check();
 for(const unit of ['Overlord','Immortals']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Overlord#1',{exact:true}).selectOption('Immortals#1');
 await page.getByLabel('Equipment for Overlord',{exact:true}).selectOption('Voidscythe');
 await page.getByLabel('11th upgrade for squad Overlord#1',{exact:true}).selectOption('Destroyer Ankh');
 await page.reload();
 await expect(page.getByLabel('11th upgrade for squad Overlord#1',{exact:true})).toHaveValue('Destroyer Ankh');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Fight');
 const row=(id:string)=>sheet.locator('.check').filter({has:page.getByText(new RegExp('^'+id+' · Melee weapon (?:abilities|profiles)$'))});
 await expect(row('Overlord#1')).toContainText('Voidscythe');
 await expect(row('Overlord#1')).toContainText('Destroyer Ankh gives this bearer A 5 (printed 3)');
 await expect(row('Immortals#1')).not.toContainText('Destroyer Ankh');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const fight=print.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('Destroyer Ankh gives this bearer A 5 (printed 3)');
});
))});
 await expect(own('Immortals#2')).toContainText('within 12″ re-roll any Hit roll');
 await expect(own('Immortals#1')).toContainText('within 12″ re-roll Hit rolls of 1');
 await expect(sheet.getByText('Immortals#1 · Vengeful Stars · weapon profiles',{exact:true})).toHaveCount(0);
 await sheet.getByLabel('Show phase').selectOption('Movement');
 const snap=sheet.locator('.check').filter({has:page.getByText(/^Immortals#2 · Ranged weapon (profiles|abilities)$/)});
 await expect(snap).toContainText('Fire Overwatch');
 await expect(snap).not.toContainText('successful unmodified 5+');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const printed=print.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(printed).toContainText(name);
 await expect(printed).toContainText('Plasmancer#1 makes a successful unmodified 5+');
 await verifyPrint(page,info);
});

test('the upgraded Necron bearer and its chosen melee weapon survive save, reload and print',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('2026 battle size').selectOption('Strike Force');
 await page.getByRole('checkbox',{name:/Cursed Legion/}).check();
 for(const unit of ['Overlord','Immortals']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByLabel('Attach squad Overlord#1',{exact:true}).selectOption('Immortals#1');
 await page.getByLabel('Equipment for Overlord',{exact:true}).selectOption('Voidscythe');
 await page.getByLabel('11th upgrade for squad Overlord#1',{exact:true}).selectOption('Destroyer Ankh');
 await page.reload();
 await expect(page.getByLabel('11th upgrade for squad Overlord#1',{exact:true})).toHaveValue('Destroyer Ankh');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Fight');
 const row=(id:string)=>sheet.locator('.check').filter({has:page.getByText(new RegExp('^'+id+' · Melee weapon (?:abilities|profiles)$'))});
 await expect(row('Overlord#1')).toContainText('Voidscythe');
 await expect(row('Overlord#1')).toContainText('Destroyer Ankh gives this bearer A 5 (printed 3)');
 await expect(row('Immortals#1')).not.toContainText('Destroyer Ankh');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const fight=print.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('Destroyer Ankh gives this bearer A 5 (printed 3)');
});
