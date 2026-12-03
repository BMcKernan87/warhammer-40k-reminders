// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection} from '../src/catalog';
import {generate11thReminders} from '../src/reminders-11th';
import {necronDatasheetReminders2026} from '../src/necron-datasheet-reminders-2026';
import {setRetinue} from '../src/necron-retinues';
import {expandRoster,individualArmy,setInstanceAttachment,setInstanceEquipment} from '../src/roster-instances';
import {rosterFindings} from '../src/roster-findings';
import {selectUpgrade2026} from '../src/upgrades-2026';

const lord='Overlord#1',cryptek='Plasmancer#1',body='Immortals#2',spare='Immortals#1',retinue='Cryptothralls#1';
function muster(){
  let army=individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:['Obeisance Phalanx','Hand of the Dynasty'],
    units:{Overlord:1,Plasmancer:1,Immortals:2,Cryptothralls:1},warlordId:lord});
  army=setInstanceAttachment(setInstanceAttachment(army,lord,body),cryptek,body);
  army=setRetinue(army,retinue,body);
  army=setInstanceEquipment(army,body,'Tesla carbine');
  return selectUpgrade2026(army,lord,'Eternal Conqueror');
}
function weapon(rows:ReturnType<typeof generate11thReminders>,id:string,phase:string,turn:string){
  const found=rows.filter(r=>r.title.startsWith(id+' · ')&&/ · (Ranged|Melee) weapon (abilities|profiles)$/.test(r.title)&&r.window===phase&&r.turn===turn);
  expect(found).toHaveLength(1);
  return found[0].summary;
}
it('marks on the owning turn and follows the joined Noble through its Bodyguard, Support and retinue',()=>{
  const army=muster();
  expect(rosterFindings(army).filter(f=>f.severity==='error')).toEqual([]);
  const rows=generate11thReminders(army);
  const mark=rows.filter(r=>r.title==='Worthy Foes'&&r.window==='Command');
  expect(mark).toMatchObject([{turn:'own',units:[body]}]);
  for(const id of [body,cryptek,retinue]){
    const own=weapon(rows,id,'Shooting','own');
    expect(own).toContain('Worthy Foes adds 1 to Wound rolls against the enemy marked');
    expect(own).toContain('until the start of your next Command phase');
    expect(own).toContain('Eternal Conqueror lets these models re-roll Hit rolls against an enemy within range of an objective');
    expect(own).toContain('Enslaved Artifice (1CP)');
    const overwatch=weapon(rows,id,'Movement','opponent');
    const reply=rows.find(r=>r.title===id+' · Nanosaturation · weapon profiles');
    for(const text of [overwatch,reply?.summary]){
      expect(text).toContain('Worthy Foes adds 1 to Wound');
      expect(text).not.toMatch(/Eternal Conqueror|Enslaved Artifice|successful unmodified 5\+/);
    }
    const melee=weapon(rows,id,'Fight','either');
    expect(melee).toContain('Enslaved Artifice (1CP)');
    expect(melee).not.toContain('Suffer No Rival');
  }
  const unled=weapon(rows,spare,'Shooting','own');
  expect(unled).toContain('Enslaved Artifice');
  expect(unled).not.toMatch(/Worthy Foes|Eternal Conqueror|Plasmancer/);
  const survivors=expandRoster(army).filter(s=>s.id!==lord);
  expect(weapon(necronDatasheetReminders2026(army,survivors),body,'Shooting','own')).not.toMatch(/Worthy Foes|Eternal Conqueror/);
  expect(weapon(generate11thReminders({...army,detachments2026:['Hand of the Dynasty']}),body,'Shooting','own')).not.toMatch(/Worthy Foes|Eternal Conqueror|Enslaved Artifice/);
});
it('uses actual weapons and distinguishes a bearer with Precision from the rest of a Lychguard formation',()=>{
  let army=individualArmy({...newSelection('Necrons'),battleSize2026:'Strike Force',detachments2026:['Obeisance Phalanx'],warlordId:lord,
    units:{Overlord:1,Lychguard:1,'Imotekh the Stormlord':1,'Triarch Stalker':1,Monolith:1,Deathmarks:1}});
  army=setInstanceAttachment(army,lord,'Lychguard#1');
  army=setInstanceEquipment(army,lord,'Tachyon arrow and Overlord’s blade');
  army=selectUpgrade2026(army,lord,'Unflinching Will');
  expect(rosterFindings(army).filter(f=>f.severity==='error')).toEqual([]);
  const rows=generate11thReminders(army);
  const bearer=weapon(rows,lord,'Fight','either');
  expect(bearer).toContain('Unflinching Will grants Precision');
  expect(bearer).not.toContain('Suffer No Rival');
  for(const id of ['Lychguard#1','Triarch Stalker#1']){
    const melee=weapon(rows,id,'Fight','either');
    expect(melee).toContain('Suffer No Rival (1CP)');
    expect(melee).toContain('allocation group containing a visible enemy Character');
    expect(melee).not.toContain('Unflinching Will');
  }
  const imotekh=weapon(rows,'Imotekh the Stormlord#1','Shooting','own');
  expect(imotekh).toContain('Critical Hit with Staff of the Destroyer');
  expect(imotekh).not.toContain('Critical Hit with Gauntlet of Fire');
  const arrow=rows.find(r=>r.title.startsWith(lord)&&/tachyon/i.test(r.title)&&r.window==='Shooting'&&r.turn==='own');
  expect(arrow?.summary).toMatch(/Worthy Foes.*Enslaved Artifice/);
  expect(weapon(rows,'Monolith#1','Shooting','own')).not.toMatch(/Worthy Foes|Enslaved Artifice/);
  const hunters=rows.find(r=>r.title.startsWith('Deathmarks#1')&&r.title.includes('Hyperspace Hunters'));
  expect(hunters?.summary).toBeTruthy();
  expect(hunters?.summary).not.toMatch(/Worthy Foes|Enslaved Artifice/);
});
