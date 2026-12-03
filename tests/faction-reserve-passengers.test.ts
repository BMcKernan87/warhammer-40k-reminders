// @vitest-environment node
import {expect,it} from 'vitest';
import {newSelection,type ArmySelection} from '../src/catalog';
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
 let a=setInstanceModelCount(build('Astra Militarum','Bridgehead Strike',{[plane]:3,Chimera:1,'Taurox Prime':1,[shock]:1,[scions]:1,[commander]:1,[ogryn]:1},commander),id(ogryn),6);
 a=setKnightGear(a,id(commander),'Lascannon alternatives','Heavy bolter');
 legal(a,1000);
 const r=reserve(a);expect(r.units).toEqual([]);
 expect(r.summary).toContain('110 points remain');
 for(const expected of ['Chimera#1 (535 points)','Taurox Prime#1 (540 points)','Cadian Shock Troops#1 (535 points)','Tempestus Scions#1 (540 points)'])expect(r.summary).toContain(expected);
 const smaller=setInstanceModelCount(a,id(ogryn),3),next=reserve(smaller);
 expect(next.units).toContain(id(shock));
 expect(next.units).not.toContain(id('Taurox Prime'));
 expect(next.summary).toContain('Chimera#1 (525 points)');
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
