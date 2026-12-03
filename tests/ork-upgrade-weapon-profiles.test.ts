// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection,addSelectionUnit} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';
import {selectUpgrade2026} from '../src/upgrades-2026';
import {setKnightGear} from '../src/knight-loadouts';
import {rosterCost2026} from '../src/datasheets-2026';

function army(detachment:string,...units:string[]){
 return individualArmy({...units.reduce((a,u)=>addSelectionUnit(a,u),newSelection('Orks')),detachments2026:[detachment]});
}
const rows=(a:ReturnType<typeof army>,title:string)=>generate11thReminders(a).filter(r=>r.title===title);

it.each([
 ['Wurrband','Weirdboy','Da Krunch',10,'24″, A 3, BS 4+, S 8 (Wurrband, printed 5), AP -1, D 1'],
 ['Wurrband','Weirdboy',"'Eadbanger",15,'24″, A 2, BS 4+, S 9 (Wurrband, printed 6), AP -3, D 3'],
 ['Brute Bosses','Warboss','Da Gobshot Thunderbuss',20,'24″, A 6, BS 4+, S 7, AP -2, D 2'],
] as const)('prices and prints the actual bearer’s %s %s %s in ordinary shooting and Overwatch',(det,unit,weapon,points,line)=>{
 const id=unit+'#1',body='Boyz#1',title=id+' · '+weapon;
 const base=setInstanceAttachment(army(det,unit,'Boyz','Trukk'),id,body);
 const bought=selectUpgrade2026(base,id,weapon);
 expect(rosterCost2026(bought).total-rosterCost2026(base).total).toBe(points);
 const actual=rows(bought,title);
 expect(actual.map(r=>[r.window,r.turn,r.timing])).toEqual(expect.arrayContaining([['Shooting','own','during'],['Movement','opponent','end']]));
 expect(actual).toHaveLength(2);
 for(const r of actual){expect(r.units).toEqual([id]);expect(r.summary).toContain(line);}
 const snap=actual.find(r=>r.window==='Movement')!.summary;
 expect(snap).not.toMatch(/Lethal Hits|ignore any or all modifiers/i);
 if(weapon==='Da Krunch')expect(snap).toContain('Blast 3');
 if(weapon==="'Eadbanger")expect(snap).toContain('Precision');
 if(weapon==='Da Gobshot Thunderbuss')expect(snap).toContain('half range 12″');
 if(weapon==='Da Krunch'){
  const larger=setInstanceModelCount(bought,body,20);
  expect(rows(larger,title).every(r=>r.summary.includes('S 10 (Wurrband, printed 5)'))).toBe(true);
 }
 expect(rows(bought,'Trukk#1 · Firing Deck 12')[0]?.summary??generate11thReminders(bought).find(r=>r.title.startsWith('Trukk#1 · Firing Deck'))?.summary).toContain(weapon);
 const removed=selectUpgrade2026(bought,id,null);
 expect(rows(removed,title)).toHaveLength(0);
 expect(generate11thReminders(removed).find(r=>r.title.startsWith('Trukk#1 · Firing Deck'))?.summary).not.toContain(weapon);
});

it('resolves each weapon’s range and half range for Targetin’ Squigs, riled Infantry and different Boyz squads',()=>{
 const body='Boyz#1',mek='Big Mek With Shokk Attack Gun#1';
 let a=setInstanceAttachment(army('Shoota Boyz','Big Mek With Shokk Attack Gun','Boyz','Boyz'),mek,body);
 a=setKnightGear(setKnightGear(a,body,'Boy 1 · Firearm','Big Shoota'),body,'Boy 2 · Firearm','Burna');
 a=selectUpgrade2026(a,mek,"Targetin' Squigs");
 const profiles=rows(a,body+' · Ranged weapon profiles');
 expect(profiles).toHaveLength(2);
 for(const r of profiles){
  const line=(gun:string)=>r.summary.split(/(?<=\.) (?=\d+ × )/).find(l=>l.includes(' × '+gun+' — '))!;
  expect(line('Big Shoota')).toContain('39″ (Targetin’ Squigs, printed 36″)');
  expect(line('Big Shoota')).toContain('half range 19.5″');
  expect(line('Big Shoota')).toContain('42″, half range 21″');
  expect(line('Burna')).not.toContain('Targetin’ Squigs');
  expect(line('Burna')).toContain('While riled up, Shoota Boyz range is 15″');
  expect(line('Burna').includes('Assault (')).toBe(r.window==='Shooting');
 }
 expect(rows(a,'Boyz#2 · Ranged weapon profiles').every(r=>!r.summary.includes('Targetin’ Squigs'))).toBe(true);
});

it('applies Supa-snazz and More Dakka to Flash Gitz returning fire and preserves the Trukk Firing Deck exception',()=>{
 const gitz='Flash Gitz#1',mek='Big Mek#1';
 let a=setInstanceAttachment(army('Wreckas','Flash Gitz','Big Mek','Trukk','Flash Gitz'),mek,gitz);
 a=selectUpgrade2026(a,gitz,'Supa-snazz Dakka');
 const reactions=rows(a,gitz+' · Gun-Crazy Show-offs · weapon profiles');
 expect(reactions).toHaveLength(1);
 const [reaction]=reactions;
 expect([reaction.window,reaction.turn,reaction.timing]).toEqual(['Shooting','opponent','during']);
 expect(reaction.summary).toContain('that enemy alone'); 
 expect(reaction.summary.match(/Rapid Fire 1 \(/g)).toHaveLength(3);
 expect(reaction.summary).toContain('half range 6″');
 expect(reaction.summary).toContain('half range 12″');
 expect(reaction.summary).toContain('half range 18″');
 expect(reaction.summary).toContain('Ignores Cover');
 expect(reaction.summary).toContain(mek+' grants Sustained Hits 1');
 expect(rows(a,'Flash Gitz#2 · Gun-Crazy Show-offs · weapon profiles')[0].summary).not.toContain('Rapid Fire 1 (');
 const transport=generate11thReminders(a).find(r=>r.title.startsWith('Trukk#1 · Firing Deck'))!;
 expect(transport.window).toBe('Shooting');
 expect(transport.summary).toContain('Snazzgun');
 expect(transport.summary).toContain('The passengers keep Finderz Keeperz, More Dakka, Supa-snazz Dakka for attacks made by their own unit');
 const noWreckas={...a,detachments2026:['Green Tide']};
 expect(rows(noWreckas,gitz+' · Gun-Crazy Show-offs · weapon profiles')).toHaveLength(0);
});

it('applies detachment weapon benefits once and keeps them with the source formation',()=>{
 const boyz='Boyz#1',boss='Warboss#1',snaggas='Beast Snagga Boyz#1';
 let green=setInstanceAttachment(army('Green Tide','Warboss','Boyz','Nobz'),boss,boyz);
 const weapons=(a:typeof green,who:string,phase:string)=>rows(a,who+' · '+(phase==='Fight'?'Melee':'Ranged')+' weapon profiles').find(r=>r.window===phase)!.summary;
 expect(weapons(green,boss,'Fight')).toContain('Sustained Hits 1 (');
 expect(weapons(green,boss,'Fight')).toContain(boyz+' grants Lethal Hits');
 expect(weapons(green,'Nobz#1','Fight')).not.toContain('Sustained Hits 1 (');
 expect(weapons(green,'Nobz#1','Fight')).toContain('Mob-handed Brutality grants Lethal Hits against targets with neither Monster nor Vehicle');
 green=setInstanceAttachment(green,boss,null);
 expect(weapons(green,boss,'Fight')).not.toContain(boyz+' grants Lethal Hits');
 const hunt=army('Da Big Hunt','Beast Snagga Boyz','Boyz');
 for(const phase of ['Movement','Shooting','Fight']){
  expect(weapons(hunt,snaggas,phase)).toContain('Against a Monster or Vehicle, Da Hunt is On improves this weapon to AP');
  expect(weapons(hunt,boyz,phase)).not.toContain('Da Hunt is On');
 }
 const horde=army('War Horde','Beastboss');
 const claw=weapons(horde,'Beastboss#1','Fight');
 expect(claw).toContain('Use only the best applicable Sustained Hits value');
 expect(claw).toContain('against a Monster or Vehicle, each critical hit scores two extra hits');
});
