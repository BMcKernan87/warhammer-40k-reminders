import assert from 'node:assert/strict';
import {createServer} from 'vite';

const imperial=process.argv.includes('--imperial'),faction=imperial?'Imperial Knights':'Chaos Knights',prefix=imperial?'imperial':'chaos';
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
const baseName=name=>name.split(/\s+[–—-]\s+/)[0].replace(/[’‘]/g,"'").toLowerCase().replace('battlecannon','battle cannon');
function* selections(slots,index=0,gear={}){
 if(index===slots.length){yield gear;return}
 const slot=slots[index];
 for(const option of slot.choices)yield* selections(slots,index+1,{...gear,[slot.name]:option.name});
}
try{
 const [cards,sheets,registry,options,catalog,rosters,legality,reminders]=await Promise.all([prefix+'-knight-weapon-data.generated',prefix+'-knights-data.generated','knight-loadouts','knight-gear-options','catalog','roster-instances','roster-findings','reminders-11th'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const reached=new Set(),missing=new Set();
 let configurations=0,rejected=0;
 for(const [unit,card] of Object.entries(cards.KNIGHT_CARD_STATS)){
  if(imperial&&unit==='Sir Hekhtur'){
   const army=rosters.individualArmy({...catalog.newSelection(faction),detachments2026:['Questor Forgepact'],units:{'Canis Rex':1},warlordId:'Canis Rex#1'});
   assert.deepEqual(legality.rosterFindings(army).filter(f=>f.severity==='error'),[]);
   const list=reminders.generate11thReminders(army);
   for(const weapon of card.weapons){
    const phases=weapon.phase==='Shooting'?[['Shooting','own'],['Movement','opponent']]:[['Fight','either']];
    for(const [phase,turn] of phases){
     const row=list.find(r=>r.window===phase&&r.turn===turn&&r.title==='Canis Rex#1 · Sir Hekhtur · '+(weapon.phase==='Fight'?'melee':'ranged')+' weapon profiles');
     assert.ok(row?.summary.includes('alive on foot after Canis Rex was destroyed')&&row.summary.includes(weapon.name)&&row.summary.includes(weapon.statline),weapon.name+' pilot '+phase);
    }
    reached.add(unit+' / '+weapon.phase+' / '+weapon.name);
   }
   continue;
  }
  const sheet=(imperial?sheets.IMPERIAL_KNIGHT_SHEETS:sheets.CHAOS_KNIGHT_SHEETS).find(s=>s.unit===unit);
  assert.ok(sheet,unit);
  const id=unit+'#1',warlord=imperial?(unit==='Canis Rex'?'Canis Rex':'Knight Paladin'):'Knight Desecrator';
  const units={[warlord]:1,[unit]:1};
  if(imperial&&unit==='Skitarii Marshal')units['Skitarii Rangers']=1;
  let army=rosters.individualArmy({...catalog.newSelection(faction),detachments2026:[imperial?'Questor Forgepact':'Iconoclast Fiefdom'],units,warlordId:warlord+'#1'});
  if(imperial&&unit==='Skitarii Marshal')army=rosters.setInstanceAttachment(army,id,'Skitarii Rangers#1');
  for(const size of sheet.sizes){
   const sized=rosters.setInstanceModelCount(army,id,size);
   const loadout=registry.knightLoadoutFor(faction,unit,size);
   assert.ok(loadout,unit+' '+size);
   for(const gear of selections(loadout.slots)){
    const selection={...sized,instances:rosters.expandRoster(sized).map(s=>s.id===id?{...s,knightGear:gear}:s)};
    const model=selection.instances.find(s=>s.id===id);
    if(!registry.validKnightGear(model,faction)){rejected++;continue}
    assert.deepEqual(legality.rosterFindings(selection).filter(f=>f.severity==='error'),[],unit+' '+size+' '+JSON.stringify(gear));
    configurations++;
    const rows=reminders.generate11thReminders(selection);
    const items=options.equippedItems(loadout,gear).map(baseName);
    for(const weapon of card.weapons){
     const amount=items.filter(item=>item===baseName(weapon.name)).length;
     const melee=weapon.phase==='Fight',title=id+' · '+(melee?'Melee':'Ranged')+' weapon profiles';
     const stages=melee?[['Fight','either']]:[['Shooting','own'],...(!sheet.keywords.includes('TITANIC')?[['Movement','opponent']]:[])];
     for(const [phase,turn] of stages){
      const text=rows.find(r=>r.window===phase&&r.turn===turn&&r.title===title)?.summary??'';
      const label=' × '+weapon.name+(weapon.mode?' (choose one profile per weapon)':'')+' — ';
      const index=text.indexOf(label);
      if(!amount){assert.equal(index,-1,id+' has unequipped '+weapon.name);continue}
      const expected=amount+label;
      const found=text.indexOf(expected);
      const thundercharge=unit==='Knight Destrier'&&melee&&items.includes('thundershock spear')&&items.includes('bellatus reaper chainsword');
      const statline=thundercharge?weapon.statline.replace(/^A (\d+),/,(_,a)=>'A '+(Number(a)+2)+' (Thundercharge, printed '+a+' + 2),'):weapon.statline;
      const end=found<0?-1:text.indexOf(statline+'.',found+expected.length);
      if(found<0||end<0)missing.add(unit+' '+weapon.name+' '+phase);
      else reached.add(unit+' / '+weapon.phase+' / '+weapon.name);
     }
    }
   }
  }
 }
 const published=Object.entries(cards.KNIGHT_CARD_STATS).flatMap(([unit,card])=>card.weapons.map(w=>unit+' / '+w.phase+' / '+w.name));
 assert.deepEqual([...missing],[],'Equipped attacks missing from their printed window');
 assert.deepEqual([...reached].sort(),published.sort(),'Every printed mode must be reachable with a legal loadout');
 console.log(reached.size+' printed profiles reproduced through actual legal '+faction+' rosters across '+configurations+' size/loadout combinations; '+rejected+' prohibited slot combinations excluded.');
}finally{await app.close();}
