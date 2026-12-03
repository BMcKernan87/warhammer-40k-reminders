import {expect,test} from '@playwright/test';
import {verifyPrint} from './printed-phases';

for(const width of [390,1280])test(`Obeisance target, joined weapons and printed phases at ${width}px`,async({page},info)=>{
  test.setTimeout(75000);
  await page.setViewportSize({width,height:844});
  await page.goto('./');
  await page.getByLabel('2026 battle size').selectOption('Strike Force');
  await page.getByRole('checkbox',{name:/Obeisance Phalanx/}).check();
  for(const unit of ['Overlord','Immortals','Immortals']){
    await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
    await page.getByRole('button',{name:'Add',exact:true}).click();
  }
  const joined='Immortals#2';
  await page.getByLabel('Attach squad Overlord#1',{exact:true}).selectOption(joined);
  await page.getByLabel('11th upgrade for squad Overlord#1',{exact:true}).selectOption('Eternal Conqueror');
  await page.getByLabel('Equipment for squad '+joined,{exact:true}).selectOption('Tesla carbine');
  await page.reload();
  await expect(page.getByLabel('Attach squad Overlord#1',{exact:true})).toHaveValue(joined);
  await expect(page.getByLabel('11th upgrade for squad Overlord#1',{exact:true})).toHaveValue('Eternal Conqueror');
  await page.getByRole('button',{name:'Play reminders',exact:true}).click();
  const sheet=page.getByRole('region',{name:'Phase reminders'});
  const phase=sheet.getByLabel('Show phase'),turn=sheet.getByLabel('Show turn');
  await phase.selectOption('Command');
  await turn.selectOption('opponent');
  await expect(sheet.getByText('Worthy Foes',{exact:true})).toHaveCount(0);
  await turn.selectOption('own');
  await expect(sheet.getByText('Worthy Foes',{exact:true})).toBeVisible();
  await phase.selectOption('Shooting');
  const weapons=(id:string)=>sheet.locator('.check').filter({has:page.getByText(new RegExp('^'+id+' · Ranged weapon (profiles|abilities)$'))});
  await expect(weapons(joined)).toContainText('Tesla carbine');
  await expect(weapons(joined)).toContainText('Eternal Conqueror lets these models re-roll Hit rolls');
  await expect(weapons(joined)).toContainText('Enslaved Artifice (1CP)');
  await expect(weapons('Immortals#1')).not.toContainText('Worthy Foes');
  await expect(weapons('Immortals#1')).not.toContainText('Eternal Conqueror');
  await phase.selectOption('Movement');
  await turn.selectOption('opponent');
  await expect(weapons(joined)).toContainText('Fire Overwatch');
  await expect(weapons(joined)).toContainText('Worthy Foes adds 1 to Wound');
  await expect(weapons(joined)).not.toContainText('Eternal Conqueror');
  await expect(weapons(joined)).not.toContainText('Enslaved Artifice');
  await page.emulateMedia({media:'print'});
  const print=page.getByRole('region',{name:'Printable army reminders'});
  const section=(name:string)=>print.locator('section').filter({has:page.getByRole('heading',{name,exact:true})});
  await expect(section('Command')).toContainText('Mark one enemy unit');
  await expect(section('Shooting')).toContainText('Eternal Conqueror lets these models re-roll Hit rolls');
  await expect(section('Fight')).toContainText('Worthy Foes adds 1 to Wound');
  await verifyPrint(page,info);
});
