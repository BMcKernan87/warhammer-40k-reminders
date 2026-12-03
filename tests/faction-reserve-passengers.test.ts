// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
import {astraMilitarumLoadout} from '../src/astra-militarum-loadouts';
import {setKnightGear} from '../src/knight-loadouts';
import {rosterCost2026} from '../src/datasheets-2026';
import {generate11thReminders} from '../src/reminders-11th';
import {rosterFindings} from '../src/roster-findings';
import {individualArmy,setInstanceAttachment,setInstanceModelCount} from '../src/roster-instances';

const id=(name:string)=>name+'#1';
const reserve=(a:ArmySelection)=>generate11thReminders(a).find(r=>r.title==='Declare Strategic Reserves')!;
function build(faction:ArmySelection['faction'],detachment:string,units:Record<string,number>,warlord?:string){
 return individualArmy({...newSelection(faction),units,battleSize2026:'Incursion',detachments2026:detachment?[detachment]:[],warlordId:warlord?id(warlord):undefined});
}
function legal(a:ArmySelection,points:number){
 expect(rosterCost2026(a).total).toBe(points);
 expect(rosterFindings(a).filter(f=>f.severity==='error')).toEqual([]);
}
it('prices the joined Breachers and excludes Kroot and battlesuits in a saved-size 1,000-point Mont’ka army',()=>{
 const jet='Razorshark Strike Fighter',boat='Devilfish',breachers='Breacher Team',fireblade='Cadre Fireblade';
 const army=setInstanceAttachment(build('T’au Empire','Mont’ka',{[jet]:2,[boat]:1,[breachers]:1,[fireblade]:1,'Kroot Carnivores':1,'Riptide Battlesuit':1,'Ghostkeel Battlesuit':1,'Commander Farsight':1},'Commander Farsight'),id(fireblade),id(breachers));
 legal(army,1000);
 expect(reserve(army).summary).toContain('Devilfish#1 (525 points)');
 expect(reserve(army).summary).toContain('Breacher Team#1 (525 points)');
 expect(reserve(army).units).toEqual(expect.arrayContaining(['Kroot Carnivores#1','Commander Farsight#1']));
 expect(reserve(army).units).not.toContain(id(boat));
 const free=setInstanceAttachment(army,id(fireblade),null);
 expect(reserve(free).units).toContain(id(boat));
 expect(reserve({...army,battleSize2026:'Strike Force'}).units).toEqual(expect.arrayContaining([id(boat),id(breachers)]));
});
it('requires different legal passengers for the Chimera and Taurox Prime in a legal 1,000-point Guard army',()=>{
 const plane='Avenger Strike Fighter',shock='Cadian Shock Troops',scions='Tempestus Scions',ogryn='Ogryn Squad',commander='Leman Russ Commander';
 let a=build('Astra Militarum','Bridgehead Strike',{[plane]:2,Chimera:1,'Taurox Prime':1,[shock]:1,[scions]:1,Commissar:1,[commander]:1,[ogryn]:1},commander);
 a=setInstanceModelCount(setInstanceModelCount(a,id(ogryn),6),id(scions),10);
 a=setInstanceAttachment(a,id('Commissar'),id(scions));
 a=setKnightGear(a,id(commander),'Leman Russ battle cannon alternatives','Demolisher battle cannon');
 const hull=astraMilitarumLoadout(commander)!.slots.find(slot=>slot.name==='Lascannon alternatives')!;
 const meltas=hull.choices.find(c=>c.items.includes('Heavy bolter')&&c.items.filter(x=>x==='Multi-melta').length===2)!;
 a=setKnightGear(a,id(commander),hull.name,meltas.name);
 legal(a,1000);
 const r=reserve(a);
 expect(r.units).toEqual(expect.arrayContaining([id('Chimera'),id(shock),id(ogryn),id(commander)]));
 expect(r.units).not.toContain(id('Taurox Prime'));
 expect(r.summary).toContain('240 points remain');
 expect(r.summary).toContain('Taurox Prime#1 (515 points)');
 expect(r.summary).toContain('Tempestus Scions#1 (515 points)');
 const detached=setInstanceAttachment(a,id('Commissar'),null);
 expect(reserve(detached).units).toContain(id('Taurox Prime'));
 const smaller=reserve(setInstanceModelCount(a,id(ogryn),3));
 expect(smaller.units).toContain(id(shock));
 expect(smaller.units).not.toContain(id('Taurox Prime'));
});
it.each([
 ['Chaos Space Marines','Legionaries','Mutilators'],
 ['Death Guard','Plague Marines','Blightlord Terminators'],
 ['Emperor’s Children','Infractors','Flawless Blades'],
 ['Thousand Sons','Rubric Marines','Scarab Occult Terminators'],
 ['World Eaters','Khorne Berzerkers','Eightbound'],
] as const)('%s uses the correct native Rhino occupants and rejects reusing one squad for two vehicles',(faction,eligible,excluded)=>{
 const make=(count:number)=>build(faction,'',{'Chaos Rhino':2,[eligible]:count,[excluded]:1});
 const blocked=reserve(make(1));
 expect(blocked.units).toEqual([]);
 expect(blocked.summary).toContain('No additional formation');
 const fit=reserve(make(2));
 expect(fit.units).toEqual(expect.arrayContaining(['Chaos Rhino#1','Chaos Rhino#2',id(eligible),eligible+'#2',id(excluded)]));
});
