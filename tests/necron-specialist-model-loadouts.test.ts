import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection,validateSelection} from '../src/catalog';
import {expandRoster,individualArmy,setInstanceEquipment,setInstanceModelLoadouts,setInstanceWargear} from '../src/roster-instances';
import {modelLoadoutRows} from '../src/necron-model-loadouts';
import {generate11thReminders} from '../src/reminders-11th';
import {rosterCost2026} from '../src/datasheets-2026';

const macro='Canoptek Macrocytes',crawlers='Canoptek Tomb Crawlers';
const beam='Atomiser beam and nanoscarab projector',mandible='Accelerator mandible',reaper='Twin gauss reaper',isolator='Transdimensional isolator';
const start=(unit:string)=>individualArmy(addSelectionUnit(newSelection('Necrons'),unit));
const rows=(weapons:string[])=>weapons.map(primary=>({primary,gear:[]}));
const load=(army:ReturnType<typeof start>)=>modelLoadoutRows(expandRoster(army)[0],expandRoster(army)[0].models??(expandRoster(army)[0].unit===macro?5:2));

describe('printed Canoptek one-model weapon replacements',()=>{
 it.each(['Gauss scalpel','Tesla caster'])('checks all 243 physical assignments against the %s squad option',ordinary=>{
  const a=setInstanceEquipment(start(macro),macro+'#1',ordinary),price=rosterCost2026(a).total;
  let valid=0,rejected=0;
  for(let code=0;code<3**5;code++){
   const weapons=Array.from({length:5},(_,i)=>[ordinary,beam,mandible][Math.floor(code/3**i)%3]);
   const configure=()=>setInstanceModelLoadouts(a,macro+'#1',rows(weapons));
   if([beam,mandible].some(option=>weapons.filter(w=>w===option).length>1)){
    expect(configure).toThrow();rejected++;continue;
   }
   const built=configure();
   expect(validateSelection(built)).toBe(true);
   expect(load(JSON.parse(JSON.stringify(built)))).toEqual(rows(weapons));
   expect(rosterCost2026(built).total).toBe(price);
   const sheet=generate11thReminders(built);
   const shot=sheet.find(r=>r.window==='Shooting'&&r.title.startsWith(macro+'#1 · Ranged weapon'))!;
   expect(shot.summary).toContain(ordinary+' ('+weapons.filter(w=>w===ordinary).length+' originally equipped models');
   for(const [choice,title] of [[beam,'Nanoscarab Projector'],[mandible,'Accelerator Mandible']]){
    const at=weapons.indexOf(choice);
    const cues=sheet.filter(r=>r.title===macro+'#1 · '+title);
    if(at<0)expect(cues).toHaveLength(0);
    else{
     expect(cues.length).toBeGreaterThan(0);
     expect(cues.every(r=>r.summary.includes('declared bearer is model '+(at+1)+' in '+macro+'#1'))).toBe(true);
    }
   }
   expect(shot.summary.includes('Atomiser beam')).toBe(weapons.includes(beam));
   valid++;
  }
  expect([valid,rejected]).toEqual([31,212]);
 });
 it('keeps the Crawler’s single optional isolator on the selected bearer in shooting and Overwatch',()=>{
  const a=start(crawlers);
  for(const weapons of [[reaper,reaper],[isolator,reaper],[reaper,isolator]]){
   const selected=setInstanceModelLoadouts(a,crawlers+'#1',rows(weapons));
   expect(validateSelection(selected)).toBe(true);
   expect(load(JSON.parse(JSON.stringify(selected)))).toEqual(rows(weapons));
   const shot=generate11thReminders(selected).filter(r=>r.title.startsWith(crawlers+'#1 · Ranged weapon'));
   expect(shot.map(r=>r.window).sort()).toEqual(['Movement','Shooting']);
   const at=weapons.indexOf(isolator);
   for(const r of shot){
    expect(r.summary.includes(isolator)).toBe(at>=0);
    if(at>=0)expect(r.summary).toContain(isolator+' · model '+(at+1));
   }
  }
  expect(()=>setInstanceModelLoadouts(a,crawlers+'#1',rows([isolator,isolator]))).toThrow();
 });
 it('retains bearer positions after aggregate edits and rejects mixed ordinary guns or double equipment',()=>{
  const a=setInstanceModelLoadouts(start(macro),macro+'#1',rows(['Gauss scalpel',beam,'Gauss scalpel',mandible,'Gauss scalpel']));
  const changed=setInstanceEquipment(a,macro+'#1','Tesla caster');
  expect(load(changed)).toEqual(rows(['Tesla caster',beam,'Tesla caster',mandible,'Tesla caster']));
  const removed=setInstanceWargear(changed,macro+'#1',beam,0);
  expect(load(removed)[3].primary).toBe(mandible);
  expect(()=>setInstanceModelLoadouts(a,macro+'#1',rows(['Gauss scalpel','Tesla caster','Gauss scalpel',mandible,beam]))).toThrow();
  const illegal=rows(['Gauss scalpel',beam,'Gauss scalpel',mandible,'Gauss scalpel']);
  expect(()=>setInstanceModelLoadouts(a,macro+'#1',illegal.map((r,i)=>i===1?{...r,gear:[mandible]}:r))).toThrow();
  const legacy=setInstanceWargear(setInstanceEquipment(start(macro),macro+'#1','Tesla caster'),macro+'#1',beam,1);
  expect(expandRoster(legacy)[0].modelLoadouts).toBeUndefined();
  expect(load(legacy).map(row=>row.primary).sort()).toEqual([beam,'Tesla caster','Tesla caster','Tesla caster','Tesla caster'].sort());
  const option=setInstanceEquipment(start(crawlers),crawlers+'#1','One twin gauss reaper and one transdimensional isolator');
  expect(load(option).map(row=>row.primary).sort()).toEqual([isolator,reaper].sort());
 });
});
