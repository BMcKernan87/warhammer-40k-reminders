import {test,expect} from '@playwright/test';
import {verifyPrint} from './printed-phases';

test('a saved mobile force prints physical save groups and keeps Movement and Fight checkmarks separate',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 for(const unit of ['Tomb Blades','The Silent King']){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
 await page.getByRole('button',{name:'Edit equipment by model'}).click();
 await page.getByLabel('Shieldvanes for model 2 in Tomb Blades#1').selectOption('Shieldvanes');
 await page.getByLabel('Nebuloscope / Shadowloom for model 1 in Tomb Blades#1').selectOption('Shadowloom');
 await page.getByLabel('Nebuloscope / Shadowloom for model 2 in Tomb Blades#1').selectOption('Nebuloscope');
 await page.getByLabel('Primary weapon for model 2 in Tomb Blades#1').selectOption('Particle beamer');
 await page.getByRole('button',{name:'Apply model loadouts'}).click();
 await page.reload();
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 const selector=sheet.getByLabel('Show phase');
 await selector.selectOption('Movement');
 const blades=sheet.locator('.check').filter({hasText:'Tomb Blades#1 · Save allocation'});
 await expect(blades).toContainText('2 × Tomb Blades#1 without Shieldvanes — W 2, Sv 4+');
 await expect(blades).toContainText('Tomb Blades#1 model 2 carries Shieldvanes');
 const scope=sheet.locator('.check').filter({has:page.getByText('Tomb Blades#1 · Nebuloscope',{exact:true})});
 await expect(scope).toContainText('Tomb Blades#1 model 2 carries Nebuloscope');
 await expect(scope).toContainText('Particle beamer');
 await sheet.getByLabel('Show completed reminders').check();
 await blades.getByRole('checkbox').check();
 await expect(blades.getByRole('checkbox')).toBeChecked();
 await sheet.getByLabel('Show completed reminders').uncheck();
 await selector.selectOption('Fight');
 await expect(blades.getByRole('checkbox')).not.toBeChecked();
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 for(const phase of ['Movement','Shooting','Fight']){
  const section=printed.locator('section').filter({has:page.getByRole('heading',{name:phase,exact:true})});
  await expect(section).toContainText('Tomb Blades#1 model 2 carries Shieldvanes');
  await expect(section.getByText('Tomb Blades#1 · Save allocation',{exact:true})).toHaveCount(1);
  await expect(section).toContainText('2 × Triarchal Menhirs — W 5, Sv 2+, InSv 4+ / Szarekh (Character) — W 16');
 }
 await verifyPrint(page,info);
});
