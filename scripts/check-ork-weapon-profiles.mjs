import assert from 'node:assert/strict';
import {createServer} from 'vite';

// The preceding build step compares the complete versioned export with the
// checked-in cards. Here the expected counts come from the physical equipment.
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
const baseName=name=>name.split(/\s+[–—-]\s+/)[0].toLowerCase().replaceAll('’',"'");
try{
 const [cards,data,loadouts,gear,catalog,roster,reminders]=await Promise.all(
  ['ork-card-data.generated','ork-data','ork-loadouts','knight-loadouts','catalog','roster-instances','reminders-11th'].map(s=>app.ssrLoadModule('/src/'+s+'.ts')));
 const registry=cards.KNIGHT_CARD_STATS;
 assert.deepEqual(Object.keys(registry).sort(),data.ORK_SHEETS.map(s=>s.unit).sort());
 let positions=0,configurations=0;
 const reached=new Set();
 for(const sheet of data.ORK_SHEETS){
  const card=registry[sheet.unit],id=sheet.unit+'#1';
  const army=roster.individualArmy(catalog.addSelectionUnit(catalog.newSelection('Orks'),sheet.unit));
  for(const size of sheet.sizes){
   const sized=roster.setInstanceModelCount(army,id,size);
   const kit=loadouts.orkLoadout(sheet.unit,size);
   assert(kit,'missing equipment for '+id+' at '+size);
   const seen=new Set();
   function check(selected){
    const model=roster.expandRoster(selected).find(m=>m.id===id);
    assert(gear.validKnightGear(model,'Orks'));
    const items=[...kit.fixed,...kit.slots.flatMap(slot=>{
     const name=model.knightGear?.[slot.name]??slot.choices[0].name;
     const choice=slot.choices.find(o=>o.name===name);
     assert(choice,slot.name+' / '+name);
     return choice.items;
    })].map(baseName).sort();
    const signature=JSON.stringify(items);
    if(seen.has(signature))return;
    seen.add(signature);configurations++;
    const rows=reminders.generate11thReminders(selected);
    for(const [phase,window,turn] of [['Shooting','Shooting','own'],['Shooting','Movement','opponent'],['Fight','Fight','either']]){
     const title=id+' · '+(phase==='Fight'?'Melee':'Ranged')+' weapon profiles';
     const matches=rows.filter(r=>r.title===title&&r.window===window&&r.turn===turn);
     assert(matches.length<=1,'duplicate '+title+' / '+window);
     if(window==='Movement'&&sheet.keywords.includes('TITANIC')){assert.equal(matches.length,0);continue;}
     const rendered=(matches[0]?.summary??'').replace(/^When firing Overwatch: /,'').split(/(?<=\.) (?=\d+ × )/);
     for(const weapon of card.weapons.filter(w=>w.phase===phase)){
      const count=items.filter(i=>i===baseName(weapon.name)).length;
      const label=' × '+weapon.name+(weapon.mode?' (choose one profile per weapon)':'')+' — ';
      const actual=rendered.filter(line=>line.replace(/^\d+/,'').startsWith(label));
      assert.equal(actual.length,count?1:0,[id,size,weapon.name,window,signature].join(' / '));
      if(!count)continue;
      assert(actual[0].startsWith(count+label)&&actual[0].endsWith(weapon.statline+'.'),id+' / '+weapon.name+' / '+window+' / '+actual[0]);
      reached.add(id+' / '+phase+' / '+weapon.name);
     }
    }
   }
   check(sized);
   // Every option on every physical model at every legal size. Identical
   // inventories share a sheet, so many-position squads remain tractable.
   for(const slot of kit.slots)for(const option of slot.choices){
    check(gear.setKnightGear(sized,id,slot.name,option.name));positions++;
   }
  }
 }
 const expected=Object.entries(registry).flatMap(([unit,card])=>card.weapons.map(w=>unit+'#1 / '+w.phase+' / '+w.name));
 assert.deepEqual([...reached].sort(),expected.sort(),'unreachable physical weapon or mode');
 console.log(reached.size+' equipped profiles across '+data.ORK_SHEETS.length+' published Ork cards, '+configurations+' distinct weapon inventories, '+positions+' physical slot alternatives at every legal size. Verified printed statistics, count, turn, exclusion and Titanic Overwatch.');
}finally{await app.close();}
