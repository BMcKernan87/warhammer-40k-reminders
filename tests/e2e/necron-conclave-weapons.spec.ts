import {expect,test} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('mobile Cryptek Conclave preserves Orikan’s formation and shows its weapon choice before the shooting type',async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./');
  await page.getByLabel('2026 battle size').selectOption('Strike Force');
  await page.getByRole('checkbox',{name:/Cryptek Conclave/}).check();
  for(const unit of ['Orikan the Diviner','Immortals','Immortals','Doomsday Ark']){
    await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
    await page.getByRole('button',{name:'Add',exact:true}).click();
  }
  const joined='Immortals#2',attach=page.getByLabel('Attach squad Orikan the Diviner#1',{exact:true});
  await attach.selectOption(joined);
  await page.reload();
  await expect(attach).toHaveValue(joined);
  await page.getByRole('button',{name:'Play reminders',exact:true}).click();
  const sheet=page.getByRole('region',{name:'Phase reminders'}),phase=sheet.getByLabel('Show phase'),turn=sheet.getByLabel('Show turn');
  await turn.selectOption('own');
  await phase.selectOption('Movement');
  const move=sheet.locator('.check').filter({has:page.getByText(joined+' · Movement and weapon choices',{exact:true})});
  await expect(move).toContainText('before choosing its shooting type');
  await expect(move).not.toContainText('already have Assault from Cryptek Conclave');
  await phase.selectOption('Shooting');
  const guns=(id:string)=>sheet.locator('.check').filter({has:page.getByText(new RegExp('^'+id+' · Ranged weapon (profiles|abilities)$'))});
  await expect(guns(joined)).toContainText('choose one Technosorcerous Augmentation');
  await expect(guns(joined)).not.toContainText('If a model in this formation gained Cryptek');
  await expect(guns('Immortals#1')).toContainText('If a model in this formation gained Cryptek');
  await expect(guns('Doomsday Ark#1')).not.toContainText('Technosorcerous');
  await turn.selectOption('opponent');
  await expect(sheet.getByText('Cryptek Conclave · Technosorcerous Augmentations',{exact:true})).toHaveCount(0);
  await page.emulateMedia({media:'print'});
  const print=page.getByRole('region',{name:'Printable army reminders'});
  const section=(name:string)=>print.locator('section').filter({has:page.getByRole('heading',{name,exact:true})});
  await expect(section('Movement')).toContainText('before choosing its shooting type');
  await expect(section('Shooting')).toContainText('Anti-Mounted 4+');
  await verifyPrint(page,info);
});
