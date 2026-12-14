import {describe,expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {individualArmy} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';
import {eligibleKnightUpgrades} from '../src/imperial-knight-detachments';
import {IMPERIAL_KNIGHT_SHEETS,KNIGHT_DATA_REVISION} from '../src/imperial-knights-data.generated';
import {KNIGHT_CARD_STATS} from '../src/imperial-knight-weapon-data.generated';

const pack='https://assets.warhammer-community.com/eng_09-12_warhammer_40000_faction_pack_imperial_knights-wo4czeuoum-h6blilf4a0.pdf';
const army=(units:Record<string,number>,warlord:string)=>individualArmy({...newSelection('Imperial Knights'),units,detachments2026:['Freeblade Company'],warlordId:warlord+'#1'});
const weapon=(unit:string,name:string)=>KNIGHT_CARD_STATS[unit].weapons.find(w=>w.name===name);

describe('Imperial Knights Faction Pack v1.3 (9 December 2026)',()=>{
 it('makes both Acastus frames legal Warlords while prohibiting Enhancements',()=>{
  for(const unit of ['Acastus Knight Asterius','Acastus Knight Porphyrion']){
   const sheet=IMPERIAL_KNIGHT_SHEETS.find(s=>s.unit===unit)!;
   expect(sheet.keywords).toContain('CHARACTER');
   expect(eligibleKnightUpgrades(army({[unit]:1},unit),unit)).toEqual([]);
   expect(generate11thReminders(army({[unit]:1},unit)).find(r=>r.title===unit+'#1 · A Class of Their Own')).toMatchObject({window:'Pre-battle',summary:expect.stringContaining('cannot be given Enhancements')});
  }
  expect(KNIGHT_DATA_REVISION.publisherPack).toBe(pack);
 });

 it('grants Strategic Commander only to the resolved eligible Warlord',()=>{
  const rows=generate11thReminders(army({'Acastus Knight Asterius':1,'Knight Paladin':1},'Acastus Knight Asterius'));
  const cue=rows.find(r=>r.title==='Strategic Commander');
  expect(cue).toMatchObject({window:'Start of battle round',turn:'either',timing:'start',units:['Acastus Knight Asterius#1'],source:pack});
  expect(cue?.summary).toContain('gain 1CP');
 });

 it('allows a Questor Forgepact Tech-priest Warlord to use Strategic Commander',()=>{
  const rows=generate11thReminders(individualArmy({...newSelection('Imperial Knights'),units:{'Tech-priest Dominus':1,'Skitarii Rangers':1,'Knight Paladin':1},detachments2026:['Questor Forgepact'],warlordId:'Tech-priest Dominus#1'}));
  expect(rows.find(r=>r.title==='Strategic Commander')).toMatchObject({units:['Tech-priest Dominus#1'],source:pack});
 });

 it('uses the revised Oath reward and Mobile Super-heavy Walker risk',()=>{
  const rows=generate11thReminders(army({'Knight Paladin':1},'Knight Paladin'));
  const oath=rows.find(r=>r.title==='Code Chivalric · choose your Oath')!;
  expect(oath.summary).toMatch(/grants 1CP, or 2CP.*randomly determined either/);
  const walker=rows.find(r=>r.title==='Super-heavy Walker')!;
  expect(walker.summary).toMatch(/Mobile keyword.*roll one D6.*on a 1.*D3 mortal wounds/);
  expect(walker.summary).not.toContain('battle-shocked');
 });

 it('publishes every revised weapon profile from the official pack',()=>{
  const expected:Record<string,Record<string,string>>={
   'Cerastus Knight Acheron':{'Acheron flame cannon':'18″, A D6+6, BS –, S 10, AP -2, D 2','Reaper chainfist – strike':'A 5, WS 3+, S 14, AP -4, D 6','Reaper chainfist – sweep':'A 15, WS 3+, S 9, AP -3, D 2'},
   'Cerastus Knight Castigator':{'Tempest warblade – strike':'A 5, WS 3+, S 14, AP -4, D 6','Tempest warblade – sweep':'A 15, WS 3+, S 9, AP -3, D 2'},
   'Knight Castellan':{'Plasma decimator – standard':'36″, A D6+3, BS 3+, S 9, AP -3, D 2','Plasma decimator – supercharge':'36″, A D6+3, BS 3+, S 10, AP -4, D 3'},
   'Knight Defender':{'Plasma executor – standard':'36″, A D6+3, BS 3+, S 9, AP -2, D 2','Plasma executor – supercharge':'36″, A D6+3, BS 3+, S 10, AP -3, D 3'},
   'Knight Valiant':{'Conflagration cannon':'18″, A D6+6, BS –, S 10, AP -2, D 2'}
  };
  for(const unit of ['Knight Errant','Knight Paladin','Knight Preceptor','Knight Warden'])expected[unit]={
   'Reaper chainsword – strike':'A 5, WS 3+, S 14, AP -4, D 6','Reaper chainsword – sweep':'A 15, WS 3+, S 9, AP -3, D 2',
   'Thunderstrike gauntlet – strike':'A 5, WS 3+, S 20, AP -3, D 8','Thunderstrike gauntlet – sweep':'A 10, WS 3+, S 10, AP -2, D 3'
  };
  expect(Object.values(expected).reduce((sum,rows)=>sum+Object.keys(rows).length,0)).toBe(26);
  for(const [unit,profiles] of Object.entries(expected))for(const [name,statline] of Object.entries(profiles)){
   expect(weapon(unit,name)?.statline,unit+' · '+name).toBe(statline);
   expect(KNIGHT_CARD_STATS[unit].weaponSource).toBe(pack);
  }
  expect(weapon('Cerastus Knight Acheron','Acheron flame cannon')?.abilities).toEqual(['torrent']);
  expect(weapon('Knight Valiant','Conflagration cannon')?.abilities).toEqual(['torrent']);
 });

 it('uses the revised defensive aura, Tactical Leader and Sir Hekhtur lifecycle',()=>{
  const rows=generate11thReminders(army({'Knight Castellan':1,'Armiger Helverin':1,'Canis Rex':1},'Knight Castellan'));
  expect(rows.filter(r=>r.title.includes('Ion Aegis')).map(r=>r.window).sort()).toEqual(['Charge','Command','Fight','Movement','Shooting']);
  expect(rows.filter(r=>r.title.includes('Ion Aegis')).every(r=>r.units?.join()==='Armiger Helverin#1'&&r.summary.includes('Feel No Pain 6+'))).toBe(true);
  expect(rows.find(r=>r.title==='Canis Rex#1 · Tactical Leader')?.summary).toMatch(/once per battle round.*Core Stratagem.*cost by 1/i);
  expect(rows.find(r=>r.title==='Canis Rex#1 · Sir Hekhtur · emergency disembarkation')?.summary).toContain('not considered destroyed or to have left the battlefield');
 });
});
