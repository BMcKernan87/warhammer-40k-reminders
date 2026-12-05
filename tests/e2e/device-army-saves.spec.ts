import {expect,test,type Page} from '@playwright/test';

const key='w40k-reminders-profiles-v1';
async function add(page:Page,name:string){
 await page.getByLabel('Select unit',{exact:true}).selectOption(name);
 await page.getByRole('button',{name:'Add',exact:true}).click();
}
test('mobile can keep editing and printing after a failed save, retry and reopen both units',async({page})=>{
 await page.addInitScript(()=>{
  const put=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k.startsWith('w40k-')&&sessionStorage.getItem('block-army-write'))throw new DOMException('No space','QuotaExceededError');
   put.call(this,k,v);
  };
 });
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await add(page,'Overlord');
 await expect.poll(()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).profiles[0].army.units.Overlord,key)).toBe(1);
 const prior=await page.evaluate(k=>localStorage.getItem(k),key);
 await page.evaluate(()=>sessionStorage.setItem('block-army-write','1'));
 await add(page,'Immortals');
 await expect(page.getByRole('button',{name:'Retry saving'})).toBeVisible();
 expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(prior);
 await page.getByRole('button',{name:'Play reminders'}).click();
 await expect(page.getByRole('region',{name:'Phase reminders'})).toBeVisible();
 await page.emulateMedia({media:'print'});
 await expect(page.getByRole('region',{name:'Printable army reminders'})).toContainText('Immortals#1');
 await page.emulateMedia({media:'screen'});
 await page.evaluate(()=>sessionStorage.removeItem('block-army-write'));
 await page.getByRole('button',{name:'Retry saving'}).click();
 await expect(page.getByRole('button',{name:'Retry saving'})).toHaveCount(0);
 await page.reload();
 expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).profiles[0].army.units,key)).toMatchObject({Overlord:1,Immortals:1});
});
test('two open tabs preserve both rosters when they change the same army',async({page,context})=>{
 await page.goto('./');
 await add(page,'Overlord');
 await expect.poll(()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).profiles[0].army.units.Overlord,key)).toBe(1);
 const other=await context.newPage();
 await other.goto(page.url());
 await expect(other.getByLabel('Saved army')).toBeVisible();
 await add(page,'Immortals');
 await expect.poll(()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).profiles[0].army.units.Immortals,key)).toBe(1);
 await add(other,'Necron Warriors');
 await expect(other.getByLabel('Saved army').locator('option')).toHaveCount(2);
 await other.reload();
 const opened=await other.evaluate(k=>{
  const store=JSON.parse(localStorage.getItem(k)!);
  return {all:store.profiles.map((p:{army:{units:unknown}})=>p.army.units),active:store.profiles.find((p:{id:string})=>p.id===store.activeId).army.units};
 },key);
 expect(opened.all).toEqual([{Overlord:1,Immortals:1},{Overlord:1,'Necron Warriors':1}]);
 expect(opened.active).toEqual({Overlord:1,'Necron Warriors':1});
});

test('an immediate reload saves the last roster edit even while an earlier tab holds the write lock',async({page,context})=>{
 await page.goto('./');
 await add(page,'Overlord');
 await expect.poll(()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).profiles[0].army.units.Overlord,key)).toBe(1);
 const holder=await context.newPage();
 await holder.goto(page.url());
 const held=await holder.evaluateHandle(async k=>{
  let release!:()=>void;
  const unlocked=new Promise<void>(resolve=>{release=resolve;});
  await new Promise<void>(ready=>{void navigator.locks.request(k,()=>{ready();return unlocked;});});
  return release;
 },key);
 await add(page,'Immortals');
 await page.reload();
 expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).profiles[0].army.units,key)).toEqual({Overlord:1,Immortals:1});
 await held.evaluate(release=>release());
 await expect(page.getByRole('region',{name:'Squad Immortals#1'})).toBeVisible();
});
test('opening with storage access blocked keeps a new draft usable and restores the previous army on retry',async({page})=>{
 await page.goto('./');
 await add(page,'Immortals');
 await expect.poll(()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).profiles[0].army.units.Immortals,key)).toBe(1);
 await page.addInitScript(()=>{
  const get=Storage.prototype.getItem;
  Storage.prototype.getItem=function(k){
   if(k.startsWith('w40k-')&&get.call(sessionStorage,'block-army-read')){
    if(k==='w40k-reminders-profiles-v1')sessionStorage.setItem('blocked-profile-reads',String(Number(get.call(sessionStorage,'blocked-profile-reads'))+1));
    throw new DOMException('Access denied','SecurityError');
   }
   return get.call(this,k);
  };
 });
 await page.evaluate(()=>sessionStorage.setItem('block-army-read','1'));
 await page.reload();
 await expect(page.getByRole('button',{name:'Retry saving'})).toBeVisible();
 const failures=()=>page.evaluate(()=>Number(sessionStorage.getItem('blocked-profile-reads')));
 const before=await failures();
 await add(page,'Deathmarks');
 await expect.poll(failures).toBeGreaterThan(before);
 await page.evaluate(()=>sessionStorage.removeItem('block-army-read'));
 await page.getByRole('button',{name:'Retry saving'}).click();
 await expect(page.getByLabel('Saved army').locator('option')).toHaveCount(2);
 const armies=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).profiles.map((p:{army:{units:unknown}})=>p.army.units),key);
 expect(armies).toEqual([{Immortals:1},{Deathmarks:1}]);
});

test('a printed Custodes defense covers return fire and survives reopening on a phone',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 await page.getByLabel('Army faction').selectOption('Adeptus Custodes');
 await add(page,'Telemon Heavy Dreadnought');
 await page.reload();
 await page.getByRole('button',{name:'Play reminders'}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders',exact:true});
 const title='Telemon Heavy Dreadnought#1 · Guardian Eternal';
 for(const phase of ['Movement','Shooting']){
  await sheet.getByLabel('Show phase').selectOption(phase);
  for(const turn of ['own','opponent']){
   await sheet.getByLabel('Show turn').selectOption(turn);
   await expect(sheet.getByText(title,{exact:true})).toHaveCount(1);
  }
 }
 await sheet.getByLabel('Show phase').selectOption('Fight');
 await expect(sheet.getByText(title,{exact:true})).toHaveCount(0);
 await page.emulateMedia({media:'print'});
 const all=page.getByRole('region',{name:'Printable army reminders'});
 await expect(all.locator('h3')).toHaveCount(11);
 await expect(all.getByText(title,{exact:true})).toHaveCount(4);
});

test('a prior Autarch checkmark carries to one shared Path of Command card and its printed bearer list',async({page})=>{
 await page.goto('./');
 await page.getByLabel('Army faction',{exact:true}).selectOption('Aeldari');
 await add(page,'Autarch');await add(page,'Autarch Wayleaper');
 const legacyId='11e-aeldari-native:Autarch Wayleaper#1:Path of Command:Command:either:during';
 await page.evaluate(({key,legacyId})=>{
  const saved=JSON.parse(localStorage.getItem(key)!);
  saved.profiles[0].completed=['sheet:'+JSON.stringify(['Command',legacyId,['Autarch Wayleaper#1']])];
  localStorage.setItem(key,JSON.stringify(saved));
 },{key,legacyId});
 await page.reload();await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 const sheet=page.getByRole('region',{name:'Phase reminders'});
 await sheet.getByLabel('Show phase').selectOption('Command');
 const shared=sheet.locator('.check').filter({has:page.getByText('Path of Command',{exact:true})});
 await expect(shared).toHaveCount(0);
 await sheet.getByLabel('Show completed reminders').check();
 await expect(shared).toHaveCount(1);await expect(shared.getByRole('checkbox')).toBeChecked();
 await expect(shared).toContainText('Autarch#1');await expect(shared).toContainText('Autarch Wayleaper#1');
 await shared.getByRole('checkbox').uncheck();await page.reload();
 await page.getByRole('button',{name:'Play reminders',exact:true}).click();
 await sheet.getByLabel('Show phase').selectOption('Command');await expect(shared).toHaveCount(1);
 await page.emulateMedia({media:'print'});
 const printed=page.getByRole('region',{name:'Printable army reminders'});
 await expect(printed.getByText('Path of Command',{exact:true})).toHaveCount(5);
});

test('the completed-reminder filter fits on one line and works on small phones',async({page})=>{
 await page.goto('./');
 await add(page,'Overlord');
 await page.getByRole('button',{name:'Play reminders'}).click();
 const filter=page.getByLabel('Show completed reminders');
 for(const width of [390,320]){
  await page.setViewportSize({width,height:844});
  const layout=await filter.evaluate(input=>{
   const label=input.closest('label')!;
   const text=Array.from(label.childNodes).find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent?.trim())!;
   const range=document.createRange();
   range.selectNodeContents(text);
   return {lines:range.getClientRects().length,checkWidth:input.getBoundingClientRect().width,right:label.getBoundingClientRect().right};
  });
  expect(layout.lines).toBe(1);
  expect(layout.checkWidth).toBeLessThan(32);
  expect(layout.right).toBeLessThanOrEqual(width);
 }
 await page.getByText('Show completed reminders',{exact:true}).click();
 await expect(filter).toBeChecked();
});
