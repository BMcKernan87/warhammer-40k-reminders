import assert from 'node:assert/strict';
import {createServer} from 'vite';

const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
const baseName=name=>name.split(/\s+[–—-]\s+/)[0].replace(/[’‘]/g,"'").toLowerCase().replace('battlecannon','battle cannon');
function* selections(slots,index=0,gear={}){
 if(index===slots.length){yield gear;return}
 const slot=slots[index];
 for(const option of slot.choices)yield* selections(slots,index+1,{...gear,[slot.name]:option.name});
}
try{
 const [cards,sheets,registry,options,catalog,rosters,legality,reminders]=await Promise.all(['chaos-knight-weapon-data.generated','chaos-knights-data','knight-loadouts','knight-gear-options','catalog','roster-instances','roster-findings','reminders-11th'].map(n=>app.ssrLoadModule('/src/'+n+'.ts')));
 const reached=new Set(),missing=new Set();
 let configurations=0,rejected=0;
 for(const [unit,card] of Object.entries(cards.KNIGHT_CARD_STATS)){
  const sheet=sheets.CHAOS_KNIGHT_SHEETS.find(s=>s.unit===unit);
  assert.ok(sheet,unit);
  const id=unit+'#1',warlord='Knight Desecrator';
  const army=rosters.individualArmy({...catalog.newSelection('Chaos Knights'),detachments2026:['Iconoclast Fiefdom'],units:{[warlord]:1,[unit]:1},warlordId:warlord+'#1'});
  for(const size of sheet.sizes){
   const sized=rosters.setInstanceModelCount(army,id,size);
   const loadout=registry.knightLoadoutFor('Chaos Knights',unit,size);
   assert.ok(loadout,unit+' '+size);
   for(const gear of selections(loadout.slots)){
    const selection={...sized,instances:rosters.expandRoster(sized).map(s=>s.id===id?{...s,knightGear:gear}:s)};
    const model=selection.instances.find(s=>s.id===id);
    if(!registry.validKnightGear(model,'Chaos Knights')){rejected++;continue}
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
      const end=found<0?-1:text.indexOf(weapon.statline+'.',found+expected.length);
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
 console.log(reached.size+' printed profiles reproduced through actual legal Chaos Knight and Damned rosters across '+configurations+' size/loadout combinations; '+rejected+' prohibited slot combinations excluded.');
}finally{await app.close();}
