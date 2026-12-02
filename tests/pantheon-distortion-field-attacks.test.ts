import {describe,expect,it} from 'vitest';
import {addSelectionUnit,newSelection} from '../src/catalog';
import {individualArmy,setInstanceAttachment,setInstanceWargear} from '../src/roster-instances';
import {generate11thReminders} from '../src/reminders-11th';

const shard='C’tan Shard of the Nightbringer',dragon='C’tan Shard of the Void Dragon';
const make=(...names:string[])=>individualArmy({...names.reduce((a,n)=>addSelectionUnit(a,n),newSelection('Necrons')),detachments2026:['Pantheon of Woe']});
const field=(a:ReturnType<typeof make>)=>generate11thReminders(a).filter(r=>r.title==='Attacks against unravelling units');

describe('Pantheon of Woe target-side Distortion Fields',()=>{
 it('offers a separate phase-start decision per shard and one AP effect for attackers outside the fields',()=>{
  const a=make(shard,dragon,'Doomsday Ark','Lychguard','Canoptek Wraiths','Monolith');
  const rows=generate11thReminders(a);
  const choices=rows.filter(r=>r.title==='Cosmic Distortion · Distortion Fields');
  expect(choices).toHaveLength(5);
  for(const r of choices)expect(r).toMatchObject({timing:'start',turn:'either',units:[shard+'#1',dragon+'#1'],summary:expect.stringMatching(/separately.*3 mortal wounds.*6″ to 9″ until phase end/)});
  const hits=field(a);
  expect(hits.filter(r=>r.window==='Shooting'&&r.turn==='own')).toHaveLength(1);
  const shoot=hits.find(r=>r.window==='Shooting'&&r.turn==='own')!;
  expect(shoot.units).toContain('Doomsday Ark#1');
  expect(shoot.units).toContain('Monolith#1');
  expect(shoot.units).not.toContain('Lychguard#1');
  expect(shoot.units).not.toContain('Canoptek Wraiths#1');
  for(const source of [shard,dragon])expect(shoot.summary).toContain(source+'#1');
  expect(shoot.summary).toContain('attacker can be outside every field');
  expect(shoot.summary).toContain('improvement only once');
  expect(hits.find(r=>r.window==='Movement')!.units).not.toContain('Monolith#1');
  expect(hits.find(r=>r.window==='Fight')!.units).toContain('Lychguard#1');
  const armed=setInstanceWargear(a,'Canoptek Wraiths#1','Particle caster',1);
  expect(field(armed).filter(r=>r.units?.includes('Canoptek Wraiths#1')).map(r=>r.window).sort()).toEqual(['Fight','Movement','Shooting']);
 });

 it('includes only legal return fire, with all members in the unit targeted by Nanosaturation',()=>{
  const a=setInstanceAttachment(make(shard,'Overlord','Immortals','Hexmark Destroyer','Doomsday Ark'),'Overlord#1','Immortals#1');
  const enemy=(force:typeof a)=>field(force).filter(r=>r.window==='Shooting'&&r.turn==='opponent');
  expect(enemy(a)).toMatchObject([{units:['Hexmark Destroyer#1']}]);
  const combined={...a,detachments2026:['Pantheon of Woe','Hand of the Dynasty']};
  expect(enemy(combined)).toMatchObject([{units:['Immortals#1','Hexmark Destroyer#1'],summary:expect.stringContaining('Nanosaturation')}]);
  expect(enemy(combined)[0].units).not.toContain('Overlord#1');
 });

 it('keeps target visibility, phase-start status and ongoing range checks separate',()=>{
  const list=generate11thReminders(make(shard,dragon,'Immortals'));
  const one=(key:string)=>list.find(r=>r.id==='11e-necron-pantheon-'+key)!;
  expect(one('erosion')).toMatchObject({window:'Command',turn:'either',summary:expect.stringMatching(/visible to that Monster.*any friendly Distortion Field/)});
  expect(one('mass-shooting')).toMatchObject({units:['Immortals#1'],turn:'own',summary:expect.stringMatching(/unravelling at the start.*now within 6″ of the destroying Monster/)});
  expect(one('melding')).toMatchObject({turn:'opponent',summary:expect.stringContaining('within Engagement Range of that same enemy')});
  const damper=list.find(r=>r.title.includes('Animus Damper'))!;
  expect(damper).toMatchObject({window:'Shooting',turn:'opponent',timing:'start',units:[dragon+'#1']});
 });

 it('keeps the basic Hit re-roll and fight-on-death rule when no model can make an enemy unravel',()=>{
  const a=make('Immortals');
  const rows=generate11thReminders(a);
  expect(field(a)).toEqual([]);
  expect(rows.find(r=>r.title.includes('Entrophasic Aura Targeting'))!.summary).toMatch(/re-roll hit rolls of 1/i);
  expect(rows.filter(r=>/Entrophasic Aura Targeting|Chronodistortion/.test(r.title)).every(r=>!r.summary.includes('unravelling'))).toBe(true);
  expect(rows.find(r=>r.title.includes('Chronodistortion'))!.summary).toContain('On 4+');
  expect(field({...make(shard,'Immortals'),detachments2026:[]})).toEqual([]);
 });
});
