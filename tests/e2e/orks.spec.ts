import {expect,test,type Page} from '@playwright/test';

async function addUnits(page:Page,units:string[]){
 for(const unit of units){
  await page.getByLabel('Select unit',{exact:true}).selectOption(unit);
  await page.getByRole('button',{name:'Add',exact:true}).click();
 }
}

test('an Ork Incursion expands to a 2,000-point Waaagh! with paid weapons, separate Support formations and printable psychic powers',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Orks');
 await page.getByLabel('2026 battle size').selectOption('Incursion');
 await page.getByRole('checkbox',{name:/Green Tide/}).check();
 await page.getByRole('checkbox',{name:/Blitz Brigade/}).check();
 await addUnits(page,['Warboss','Painboy','Boyz','Trukk','Meganobz','Gunwagon','Gorkanaut','Nobz']);
 await page.getByLabel('Warlord',{exact:true}).selectOption('Warboss#1');
 await page.getByLabel('Models for squad Meganobz#1').selectOption('3');
 await page.getByLabel('Meganob 1 · Weapons for Meganobz#1',{exact:true}).selectOption('Twin Killsaws');
 await page.getByLabel('Turret for Gunwagon#1',{exact:true}).selectOption('Zzap Gun');
 await page.getByLabel('Boy 1 · Firearm for Boyz#1',{exact:true}).selectOption('Rokkit Launcha');
 const second=page.getByLabel('Boy 2 · Firearm for Boyz#1',{exact:true});
 await expect(second.locator('option').filter({hasText:'Rokkit Launcha'})).toBeDisabled();
 await second.selectOption('Burna');
 await expect(page.getByLabel('Attach squad Painboy#1')).toHaveValue('Boyz#1');
 await expect(page.getByLabel('Attach squad Warboss#1')).toHaveValue('Boyz#1');
 const findings=page.getByRole('region',{name:'Roster validation findings'});
 await expect(findings.getByText('ERROR',{exact:true})).toHaveCount(0);
 await expect(page.getByText('Recorded 11th-edition total: 1000 points',{exact:true})).toBeVisible();

 await page.setViewportSize({width:1280,height:850});
 await page.getByLabel('2026 battle size').selectOption('Strike Force');
 await page.getByRole('checkbox',{name:/Wurrband/}).check();
 await addUnits(page,['Boyz','Weirdboy','Beast Snagga Boyz','Kill Rig','Battlewagon','Flash Gitz','Kommandos','Deff Dread','Warbikers']);
 await page.getByLabel('Attach squad Weirdboy#1').selectOption('Boyz#2');
 await expect(page.getByText('Recorded 11th-edition total: 2000 points',{exact:true})).toBeVisible();
 await expect(findings.getByText('ERROR',{exact:true})).toHaveCount(0);
 await page.reload();
 await expect(page.getByLabel('Meganob 1 · Weapons for Meganobz#1',{exact:true})).toHaveValue('Twin Killsaws');
 await expect(page.getByLabel('Turret for Gunwagon#1',{exact:true})).toHaveValue('Zzap Gun');
 await expect(page.getByLabel('Attach squad Weirdboy#1')).toHaveValue('Boyz#2');
 await expect(page.getByLabel('Boy 2 · Firearm for Boyz#1',{exact:true})).toHaveValue('Burna');

 await page.getByRole('button',{name:'Play reminders'}).click();
 await page.getByLabel('Show phase').selectOption('Movement');
 const panel=page.getByRole('heading',{name:'Phase reminders',exact:true}).locator('..');
 const jump=panel.locator('.check').filter({has:page.getByText('Da Jump · Weirdboy#1',{exact:true})});
 await expect(jump).toHaveCount(1);
 await expect(jump.locator('.rule-subjects')).toHaveText(/Boyz#2/);
 await expect(jump.locator('.rule-subjects')).not.toHaveText(/Boyz#1/);
 const scent=panel.locator('.check').filter({has:page.getByText('Beastscent · Kill Rig#1',{exact:true})}).locator('.rule-subjects');
 await expect(scent).toContainText('Beast Snagga Boyz#1');
 await expect(scent).not.toContainText('Boyz#2');
 await page.getByLabel('Show phase').selectOption('Shooting');
 const boyzGuns=panel.locator('.check').filter({has:page.getByText('Boyz#1 · Ranged weapon profiles',{exact:true})});
 await expect(boyzGuns).toContainText('12″, A 3, BS –, S 4, AP 0, D 1');
 await expect(boyzGuns).toContainText(/Rokkit Launcha/i);
 const unmodified=panel.locator('.check').filter({has:page.getByText('Boyz#2 · Ranged weapon profiles',{exact:true})});
 await expect(unmodified).toHaveCount(1);
 await expect(unmodified).not.toContainText(/Rokkit Launcha/i);
 await page.getByLabel('Show phase').selectOption('Fight');
 const boss=panel.locator('.check').filter({has:page.getByText('Warboss#1 · Melee weapon profiles',{exact:true})});
 await expect(boss).toContainText('A 9 and S 9');
 await expect(boss).toContainText('Boyz#1 grants Lethal Hits');
 await expect(boss).toContainText('Sustained Hits 1 (');
 await expect(boss).toContainText('A 6, WS 2+, S 7, AP -2, D 2');
 await page.emulateMedia({media:'print'});
 const sheet=page.getByRole('region',{name:'Printable army reminders'});
 const fight=sheet.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('Might Is Right gives this Warboss A 9 and S 9');
 const shooting=sheet.locator('section').filter({has:page.getByRole('heading',{name:'Shooting',exact:true})});
 await expect(shooting).toContainText('12″, A 3, BS –, S 4, AP 0, D 1');
 for(const ability of ['Waaagh! · War Cry (once per battle)','Da Jump · Weirdboy#1','Warpath · Weirdboy#1','Beastscent · Kill Rig#1','Warpath · Kill Rig#1']){
  await expect(sheet.getByText(ability,{exact:true})).toHaveCount(1);
  await expect(sheet.getByText(ability,{exact:true})).toBeVisible();
 }
});

test('Ork shooting debuffs remain visible in every affected digital and printed phase',async({page})=>{
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Orks');
 await addUnits(page,['Mek Gunz','Rukkatrukk Squigbuggies','Wartrakks','Warbikers']);
 await page.getByLabel('Main gun for Mek Gunz#1',{exact:true}).selectOption('Bubblechukka');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const panel=page.getByRole('heading',{name:'Phase reminders',exact:true}).locator('..');
 const card=(title:string,turn:string)=>panel.locator('.check').filter({has:page.getByText(title,{exact:true})}).filter({hasText:turn});
 await panel.getByLabel('Show phase').selectOption('Shooting');
 await expect(card('Mek Gunz#1 · Madcap Artillery · Bubblechukka','Your turn')).toContainText('wobbled enemy');
 await expect(card('Mek Gunz#1 · Madcap Artillery · wobbled enemy','Opponent’s turn')).toContainText('Benefit of Cover');
 await expect(card('Rukkatrukk Squigbuggies#1 · Squig Barrage','Your turn')).toContainText('Until your next turn starts');
 await expect(card('Rukkatrukk Squigbuggies#1 · Squig Barrage · covered enemy','Opponent’s turn')).toContainText('−1 to Hit');
 await expect(card('Wartrakks#1 · Speednob Support','Your turn')).toContainText('each Wartrakk model');
 await expect(card('Wartrakks#1 · Bust ’Em · busted enemy','Your turn')).toContainText('Warbikers#1');
 for(const phase of ['Movement','Charge'] as const){
  await panel.getByLabel('Show phase').selectOption(phase);
  await expect(card('Mek Gunz#1 · Madcap Artillery · wobbled enemy','Your turn')).toContainText('start of your next turn');
  if(phase==='Movement'){
   await expect(card('Wartrakks#1 · Speednob Support','Your turn')).toContainText('Lone Operative');
   await expect(card('Wartrakks#1 · Speednob Support','Opponent’s turn')).toContainText('Lone Operative');
  }
 }
 await panel.getByLabel('Show phase').selectOption('Fight');
 await expect(card('Mek Gunz#1 · Madcap Artillery · wobbled enemy','Either turn')).toHaveCount(1);
 await expect(card('Rukkatrukk Squigbuggies#1 · Squig Barrage · covered enemy','Either turn')).toHaveCount(1);
 await expect(card('Wartrakks#1 · Bust ’Em · busted enemy','Your turn')).toContainText('Lethal Hits');
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 await expect(printed.getByText('Mek Gunz#1 · Madcap Artillery · wobbled enemy',{exact:true})).toHaveCount(4);
 await expect(printed.getByText('Rukkatrukk Squigbuggies#1 · Squig Barrage · covered enemy',{exact:true})).toHaveCount(2);
 await expect(printed.getByText('Wartrakks#1 · Speednob Support',{exact:true})).toHaveCount(4);
 await expect(printed.getByText('Wartrakks#1 · Bust ’Em · busted enemy',{exact:true})).toHaveCount(2);
});

test('a Weirdboy’s purchased weapon survives reload and prints its attached-unit Strength in both firing windows',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Orks');
 await page.getByRole('checkbox',{name:/Wurrband/}).check();
 await addUnits(page,['Boyz','Weirdboy','Trukk']);
 const bearer='Weirdboy#1';
 await page.getByLabel('Attach squad '+bearer).selectOption('Boyz#1');
 await page.getByLabel('11th upgrade for squad '+bearer,{exact:true}).selectOption('Da Krunch');
 await page.reload();
 await expect(page.getByLabel('11th upgrade for squad '+bearer,{exact:true})).toHaveValue('Da Krunch');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 const card=(region:typeof sheet)=>region.locator('.check').filter({has:page.getByText(bearer+' · Da Krunch',{exact:true})});
 await sheet.getByLabel('Show phase').selectOption('Movement');
 await expect(card(sheet)).toContainText('24″, A 3, BS 4+, S 8 (Wurrband, printed 5), AP -1, D 1');
 await expect(card(sheet)).not.toContainText('Lethal Hits');
 await sheet.getByLabel('Show phase').selectOption('Shooting');
 await expect(card(sheet)).toContainText('Lethal Hits');
 await expect(sheet.locator('.check').filter({has:page.getByText(/^Trukk#1 · Firing Deck (?:\d+)$/)})).toContainText('Da Krunch');
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 for(const phase of ['Movement','Shooting']){
  const section=printed.locator('section').filter({has:page.getByRole('heading',{name:phase,exact:true})});
  await expect(section.getByText('Weirdboy#1 · Da Krunch',{exact:true})).toHaveCount(1);
  await expect(section).toContainText('S 8 (Wurrband, printed 5)');
 }
});

test('a saved Taktikal and Wreckas roster prints the later decisions with the correct units',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Orks');
 await page.getByLabel('2026 battle size').selectOption('Strike Force');
 await page.getByRole('checkbox',{name:/Taktikal Brigade/}).check();
 await page.getByRole('checkbox',{name:/Wreckas/}).check();
 await addUnits(page,['Warboss','Boyz','Flash Gitz']);
 await page.reload();
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const region=page.getByRole('region',{name:'Phase reminders'});
 const card=(title:string)=>region.locator('.check').filter({has:page.getByText(title,{exact:true})});
 const action='Mind Mostly on the Mission · action eligibility',charge='Grab It · charge restriction';
 await region.getByLabel('Show phase').selectOption('Shooting');
 await expect(card(action)).toHaveCount(1);
 await expect(card(action).locator('.rule-subjects')).toContainText('Boyz#1');
 await expect(card(action).locator('.rule-subjects')).not.toContainText('Flash Gitz');
 await expect(card(charge)).toHaveCount(0);
 await region.getByLabel('Show phase').selectOption('Charge');
 await expect(card(charge)).toContainText('even if it stayed still');
 await expect(card(charge).locator('.rule-subjects')).toContainText('Flash Gitz#1');
 await expect(card(charge).locator('.rule-subjects')).not.toContainText('Boyz#1');
 await page.emulateMedia({media:'print'});
 const sheet=page.getByRole('region',{name:'Printable army reminders'});
 for(const [phase,title] of [['Shooting',action],['Charge',charge]]){
  const section=sheet.locator('section').filter({has:page.getByRole('heading',{name:phase,exact:true})});
  await expect(section.getByText(title,{exact:true})).toHaveCount(1);
  await expect(section.getByText(title,{exact:true})).toBeVisible();
 }
});

test('a Green Tide Warboss prints the two Ferocious Show-off model thresholds on its own weapon',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Orks');
 await page.getByLabel('2026 battle size').selectOption('Strike Force');
 await page.getByRole('checkbox',{name:/Green Tide/}).check();
 await addUnits(page,['Warboss','Boyz']);
 await page.getByLabel('Attach squad Warboss#1').selectOption('Boyz#1');
 await page.getByLabel('11th upgrade for squad Warboss#1',{exact:true}).selectOption('Ferocious Show-off');
 await page.reload();
 await expect(page.getByLabel('11th upgrade for squad Warboss#1',{exact:true})).toHaveValue('Ferocious Show-off');
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Fight');
 const row=(id:string)=>sheet.locator('.check').filter({has:page.getByText(id+' · Melee weapon profiles',{exact:true})});
 await expect(row('Warboss#1')).toContainText('A 8 with 11+ surviving models or 7 below 11');
 await expect(row('Warboss#1')).toContainText('A 12 with 11+ surviving models or 11 below 11 including Might Is Right');
 await expect(row('Boyz#1')).not.toContainText('Ferocious Show-off');
 await page.emulateMedia({media:'print'});
 const print=page.getByRole('region',{name:'Printable army reminders'});
 const fight=print.locator('section').filter({has:page.getByRole('heading',{name:'Fight',exact:true})});
 await expect(fight).toContainText('A 8 with 11+ surviving models or 7 below 11');
});
