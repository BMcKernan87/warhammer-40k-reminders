import {describe,expect,it} from 'vitest';
import {addSelectionUnit,CATALOG,newSelection,type Faction} from '../src/catalog';
import {individualArmy,setInstanceAttachment} from '../src/roster-instances';
import {DATASHEETS_2026} from '../src/datasheets-2026';
import {setKnightGear} from '../src/knight-loadouts';
import {tauLoadout} from '../src/tau-loadouts';
import {generate11thReminders} from '../src/reminders-11th';
import {hoverUnits} from '../src/hover-units.generated';

const army=(faction:Faction,...units:string[])=>individualArmy(units.reduce((state,name)=>addSelectionUnit(state,name),newSelection(faction)));
const flight=(a:ReturnType<typeof army>)=>generate11thReminders(a).filter(r=>r.title==='Take to the skies');

// Official Core Rules 01.03, 15.11, 21.03, 23.01, 24.17 and the current
// per-card 11th-edition export. Exercise the same saved roster and sheet as the builder.
describe('declaring flight for actual models and formations',()=>{
 it.each(Object.keys(CATALOG) as Faction[])('includes ordinary flying units and excludes grounded selections in %s',faction=>{
  const cards=DATASHEETS_2026.filter(s=>s.faction===faction&&CATALOG[faction].units.includes(s.unit));
  const grounded=cards.find(s=>!s.keywords?.includes('FLY')&&!Object.values(s.modelKeywords??{}).some(kw=>kw.includes('FLY')));
  expect(grounded).toBeDefined();
  expect(flight(army(faction,grounded!.unit))).toEqual([]);
  const eligible=cards.find(s=>s.keywords?.includes('FLY')&&!s.keywords.includes('AIRCRAFT')&&!s.keywords.includes('FORTIFICATION')&&!hoverUnits.has(s.unit));
  if(!eligible)return;
  const rows=flight(army(faction,eligible.unit));
  expect(rows.filter(r=>r.window==='Movement')).toMatchObject([{turn:'own',units:[eligible.unit+'#1']}]);
  expect(rows.filter(r=>r.window==='Charge'&&r.turn==='own')).toHaveLength(1);
  const heroic=!eligible.keywords!.includes('VEHICLE')||eligible.keywords!.some(k=>k==='CHARACTER'||k==='WALKER');
  expect(rows.filter(r=>r.window==='Charge'&&r.turn==='opponent')).toHaveLength(heroic?1:0);
 });

 it('identifies a flying bearer in a grounded unit and updates when its optional drone is removed',()=>{
  const a=setInstanceAttachment(army('T’au Empire','Ethereal','Strike Team'),'Ethereal#1','Strike Team#1');
  const gear=tauLoadout('Ethereal',1)!.slots.find(s=>s.choices.some(c=>c.items.some(item=>item.toLowerCase()==='hover drone')))!;
  const drone=gear.choices.find(c=>c.items.some(item=>item.toLowerCase()==='hover drone'))!;
  const equipped=setKnightGear(a,'Ethereal#1',gear.name,drone.name);
  const rows=flight(equipped);
  expect(rows.map(r=>[r.window,r.turn,r.timing])).toEqual([['Movement','own','during'],['Charge','own','during'],['Charge','opponent','end']]);
  expect(rows.every(r=>r.units?.join()==='Strike Team#1'&&r.summary.includes('Flying models in mixed formations are Ethereal#1.'))).toBe(true);
  expect(flight(setKnightGear(equipped,'Ethereal#1',gear.name,gear.choices[0].name))).toEqual([]);
 });

 it('keeps the ingress-only Manta out of normal movement and charge cues and gives a Harridan both legal charge windows',()=>{
  const manta=generate11thReminders(army('T’au Empire','Manta'));
  expect(manta.filter(r=>r.title==='Take to the skies'||r.title.endsWith(' · Hover'))).toEqual([]);
  const harridan=generate11thReminders(army('Tyranids','Harridan')).filter(r=>r.window==='Charge'&&r.title.endsWith(' · Hover'));
  expect(harridan.map(r=>[r.turn,r.timing])).toEqual([['own','during'],['opponent','end']]);
  expect(harridan.every(r=>r.summary.includes('preserves the full maximum charge distance'))).toBe(true);
  const orion=generate11thReminders(army('Adeptus Custodes','Orion Assault Dropship')).filter(r=>r.window==='Charge'&&r.title.endsWith(' · Hover'));
  expect(orion).toMatchObject([{turn:'own',timing:'during'}]);
 });

 it('uses only eligible formations for out-of-turn Necron Normal moves',()=>{
  const selected=army('Necrons','Canoptek Wraiths','Canoptek Scarab Swarms','Triarch Praetorians','Doom Scythe','Night Scythe','Necron Warriors');
  const reactions=(name:string)=>generate11thReminders({...selected,detachments2026:[name]}).filter(r=>r.title.startsWith('Take to the skies ·'));
  expect(reactions('Canoptek Court')).toMatchObject([{window:'Movement',turn:'opponent',units:['Canoptek Wraiths#1','Canoptek Scarab Swarms#1']}]);
  expect(reactions('Starshatter Arsenal')).toMatchObject([{window:'Shooting',turn:'opponent',units:['Canoptek Wraiths#1','Canoptek Scarab Swarms#1','Triarch Praetorians#1']}]);
  expect(reactions('Awakened Dynasty')).toEqual([]);
 });
});
