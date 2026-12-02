import {expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceModelCount,setInstanceModelLoadouts} from '../src/roster-instances';
import {setRetinue} from '../src/necron-retinues';
import {selectWarlord} from '../src/necron-muster-legality';
import {generate11thReminders} from '../src/reminders-11th';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {remainingNecronReminders} from '../src/necron-remaining-detachments';
import {rosterFindings} from '../src/roster-findings';
import {rosterCost2026} from '../src/datasheets-2026';

const warriors='Necron Warriors',shroud='Overlord with translocation shroud',macro='Canoptek Macrocytes',beam='Canoptek Reanimator';
const orb='Resurrection Orb',gear='Atomiser beam and nanoscarab projector';
const id=(name:string)=>name+'#1';
const muster=(names:string[])=>individualArmy({...newSelection('Necrons'),units:Object.fromEntries(names.map(name=>[name,1])),detachments2026:['Awakened Dynasty']});
const fit=(a:ReturnType<typeof muster>)=>setInstanceModelLoadouts(a,id(macro),Array.from({length:5},(_,i)=>({primary:i===3?gear:'Gauss scalpel',gear:[]})));

it('resolves Command, Orb, Repair Barge and Undying Legions modifiers on a legal 2,000-point Awakened Dynasty',()=>{
 let a=muster(['C’tan Shard of the Nightbringer',warriors,shroud,'Immortals','Plasmancer','Canoptek Wraiths','Technomancer','Ghost Ark',macro,beam,'Lokhust Heavy Destroyers','Cryptothralls','C’tan Shard of the Void Dragon','Imotekh the Stormlord','Canoptek Scarab Swarms','Skorpekh Destroyers']);
 a=setInstanceModelCount(setInstanceModelCount(setInstanceModelCount(a,id('Immortals'),10),id('Canoptek Wraiths'),6),id('Lokhust Heavy Destroyers'),2);
 for(const [leader,body] of [[shroud,warriors],['Technomancer','Canoptek Wraiths'],['Plasmancer','Immortals']])a=setInstanceAttachment(a,id(leader),id(body));
 a=selectWarlord(fit(setRetinue(a,id('Cryptothralls'),id('Immortals'))),id('Imotekh the Stormlord'));
 expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
 expect(rosterCost2026(a).total).toBe(2000);
 const rows=generate11thReminders(JSON.parse(JSON.stringify(a)));
 const command=rows.find(r=>r.id==='11e-necron-reanimation');
 expect(command?.summary).toContain('heal 2D3 wounds');
 expect(command?.summary).toContain('Canoptek Macrocytes#1 model 4');
 expect(command?.summary).toContain('Their Number is Legion lets Necron Warriors#1 re-roll');
 const orbs=rows.filter(r=>r.title.startsWith(id(shroud)+' · '+orb));
 expect(orbs).toHaveLength(5);
 for(const r of orbs)expect(r.summary).toMatch(/D6\+D3 wounds.*Overlapping beams apply once.*model 4.*once.per.battle.round.*Warriors#1 re-roll/);
 const ark=rows.find(r=>r.title.includes('Repair Barge')&&r.window==='Shooting');
 expect(ark?.units).toEqual([id(warriors)]);
 expect(ark?.summary).toMatch(/lost wounds.*once per turn across all Arks.*heal 2D3.*model 4/);
 const undying=rows.filter(r=>r.title.includes('Protocol of the Undying Legions'));
 expect(undying.map(r=>[r.window,r.turn]).sort()).toEqual([['Fight','either'],['Shooting','opponent']]);
 for(const r of undying){
  expect(r.summary).toMatch(/Necron Warriors#1.*?heals D3\+1 wounds \(2D3\+1 in beam range\)/);
  expect(r.summary).toMatch(/Skorpekh Destroyers#1.*?heals D3 wounds \(2D3 in beam range\)/);
  expect(r.units).not.toContain(id('Ghost Ark'));
 }
});

it('removes lost equipment, separates an unled squad and keeps the retained Warriors ability only while its Bodyguard survives',()=>{
 let a=muster([shroud,'Chronomancer','Cryptothralls',warriors,'Immortals',macro,beam]);
 a=setInstanceAttachment(setInstanceAttachment(a,id(shroud),id(warriors)),id('Chronomancer'),id(warriors));
 a=setRetinue(fit(a),id('Cryptothralls'),id(warriors));
 const survivors=expandRoster(a).filter(s=>s.unit!==warriors);
 const effect=(roster:typeof survivors)=>necronDatasheetReminders2026(a,roster).find(r=>r.title.includes(orb)&&r.window==='Fight')?.summary;
 expect(effect(survivors)).toContain('Their Number is Legion lets Cryptothralls#1 re-roll');
 const leaders=survivors.filter(s=>!['Cryptothralls',macro,beam].includes(s.unit));
 expect(effect(leaders)).not.toMatch(/Their Number is Legion|2D3|D6\+D3|projector bearer/);
 expect(effect(leaders)).toContain('D6 wounds');
 const changed=setInstanceAttachment(a,id(shroud),id('Immortals'));
 const other=generate11thReminders(changed).find(r=>r.title.includes(orb)&&r.window==='Fight');
 expect(other?.summary).toContain('D6+D3 wounds');
 expect(other?.summary).not.toContain('Their Number is Legion');
 const two={...a,instances:[...expandRoster(a),{unit:beam,id:beam+'#2',models:1}]};
 const doubled=generate11thReminders(two).find(r=>r.title.includes(orb)&&r.window==='Shooting');
 expect(doubled?.summary).toMatch(/Canoptek Reanimator#1 or Canoptek Reanimator#2.*heal D6\+D3/);
 expect(doubled?.summary).not.toContain('D6+2D3');
 expect(remainingNecronReminders(a,leaders).find(r=>r.title.includes('Undying Legions'))?.summary).not.toContain('beam range');
});
