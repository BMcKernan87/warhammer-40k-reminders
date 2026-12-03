import {aircraftCoreReminders} from './aircraft-core';
import {rosterCost2026} from './datasheets-2026';
import {BATTLE_SIZES_2026} from './edition-2026';
import {transportMovementReminders} from './transport-movement';
import type {ArmySelection} from './catalog';
import type {GeneratedReminder,ReminderWindow} from './generated-reminders';
import {ghostArkPassengers,necronFormationRoots,necronTransportFormations} from './necron-retinues';
import {necronKeywords} from './necron-wargear';
import type {RosterInstance} from './roster-instances';

const core='https://wahapedia.ru/wh40k11ed/the-rules/core-rules/';

export function necronDeploymentReminders(army:ArmySelection,roster:RosterInstance[]):GeneratedReminder[]{
 if(army.faction!=='Necrons'||!roster.length)return [];
 const formations=necronFormationRoots(army,roster);
 const out:GeneratedReminder[]=[];
 function add(id:string,title:string,window:ReminderWindow,timing:GeneratedReminder['timing'],summary:string,units:string[],source=core){
  if(units.length)out.push({id:'11e-necron-'+id,title,window,timing,turn:window==='End of opponent turn'?'opponent':undefined,summary,units,source,origin:'army'});
 }
 const aircraft=formations.filter(f=>necronKeywords.AIRCRAFT.has(f.body.unit)).map(f=>f.id);
 out.push(...aircraftCoreReminders('11e-necron-',aircraft));

 const transportFormations=necronTransportFormations(army,roster);
 const originalFormations=necronTransportFormations(army);
 const arks=transportFormations.filter(f=>f.body.unit==='Ghost Ark').map(f=>f.body);
 const scythes=transportFormations.filter(f=>f.body.unit==='Night Scythe').map(f=>f.body);
 const infantry=(f:typeof transportFormations[number])=>f.members.some(s=>necronKeywords.INFANTRY.has(s.unit));
 const arkPassengers=arks.length?ghostArkPassengers(army,roster).map(s=>s.id):[];
 const scythePassengers=scythes.length?transportFormations.filter(infantry).map(f=>f.id):[];
 if(scythePassengers.length){
  const card='https://wahapedia.ru/wh40k11ed/factions/necrons/Night-Scythe';
  // All Ghost Arks have the same passenger restrictions. Reserving a seat on
  // a Scythe removes that whole formation from the pool for the mandatory Arks.
  const available=scythePassengers.filter(id=>arkPassengers.length-Number(arkPassengers.includes(id))>=arks.length);
  const held=scythePassengers.filter(id=>!available.includes(id));
  add('night-scythe-embark','Night Scythe · embarkation','Pre-battle','start',
   'Each Night Scythe may start empty or with one whole Necrons Infantry unit. Its Leader, Support and retinue travel together.'+
   (held.length?' To keep every Ghost Ark occupied, exclude '+held.join(', ')+' from the Night Scythe’s starting passenger choices.':''),
   available.length?available:scythes.map(s=>s.id),card);
  const entries=rosterCost2026(army).entries;
  const prices=new Map(entries.map(e=>[e.id,e.points]));
  const limit=BATTLE_SIZES_2026[army.battleSize2026??'Strike Force'].points/2;
  const mandatory=entries.filter(e=>necronKeywords.AIRCRAFT.has(e.unit));
  const originalCosts=new Map<string,number>();
  for(const f of originalFormations){
   const costs=f.members.map(m=>prices.get(m.id));
   if(costs.every((n):n is number=>typeof n==='number')){
    const total=costs.reduce((sum,n)=>sum+n,0);
    for(const m of f.members)originalCosts.set(m.id,total);
   }
  }
  for(const ship of scythes){
   const price=prices.get(ship.id);
   if(price==null||mandatory.some(e=>e.points==null))continue;
   const base=price+mandatory.reduce((sum,e)=>sum+e.points!,0);
   const aboard:string[]=[],fits:string[]=[],over:string[]=[];
   for(const id of available){
    const passenger=originalCosts.get(id);
    if(passenger===undefined)continue;
    const total=base+passenger;
    (total<=limit?fits:over).push(id+' ('+total+' points)');
    if(total<=limit)aboard.push(id);
   }
   add('night-scythe-reserves-'+ship.id,ship.id+' · starting reserves','Pre-battle','start',
    'With this Night Scythe empty, it and all compulsory Aircraft cost '+base+' of '+limit+' reserve points.'+
    (base>limit?' Even the empty transport exceeds the starting allowance.':'')+
    (fits.length?' You can reserve it carrying one of '+fits.join(', ')+'.':'')+
    (over.length?' Reserving it with '+over.join(', ')+' would exceed the allowance. Each can still start aboard it on the battlefield.':'')+
    ' Include any other optional reserves in your final total.',[ship.id,...aboard],core);
  }
 }
 const passengers=[...new Set([...arkPassengers,...scythePassengers])];
 const transports=[...(arkPassengers.length?arks:[]),...(scythePassengers.length?scythes:[])].map(s=>s.id);
 // A previous disembark's charge restriction survives losing the carrier or
 // the model that supplied the original unit's Infantry keyword. This names
 // only surviving original formations and does not restore Movement options.
 const hadArk=originalFormations.some(f=>f.body.unit==='Ghost Ark');
 const hadScythe=originalFormations.some(f=>f.body.unit==='Night Scythe');
 const originalPassengers=new Set([
  ...(hadArk?ghostArkPassengers(army).map(s=>s.id):[]),
  ...(hadScythe?originalFormations.filter(infantry).map(f=>f.id):[]),
 ]);
 const chargePassengers=[...new Set([
  ...transportFormations.filter(f=>originalPassengers.has(f.originalBody.id)).map(f=>f.id),
  ...(hadArk?ghostArkPassengers(army,roster).map(s=>s.id):[]),
  ...(hadScythe?transportFormations.filter(infantry).map(f=>f.id):[]),
 ])];
 out.push(...transportMovementReminders('11e-necron-',passengers,transports,chargePassengers));
 return out;
}
