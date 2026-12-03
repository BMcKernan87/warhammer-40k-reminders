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

interface PricedFormation {id:string;points:number}

function jointScytheReserves(ships:PricedFormation[],cargo:PricedFormation[],arkPassengers:Set<string>,arkCount:number,aircraftPoints:number,limit:number):GeneratedReminder[]{
 if(ships.length<2||arkPassengers.size<arkCount)return [];
 // All Ghost Arks have the same passenger restrictions. This leaves exactly
 // one different eligible formation for each Ark deployed on the battlefield.
 // Ordering the remaining cargo by price gives attainable bounds, with actual
 // passengers as witnesses. No assumption about the player's choices is saved.
 const byPrice=[...cargo].sort((a,b)=>a.points-b.points);
 function availableCargo(ordered:PricedFormation[],aboard?:string){
  let spare=arkPassengers.size-arkCount-Number(aboard!==undefined&&arkPassengers.has(aboard));
  return ordered.filter(p=>{
   if(p.id===aboard)return false;
   if(!arkPassengers.has(p.id))return true;
   if(spare===0)return false;
   spare--;
   return true;
  });
 }
 const cheapest=availableCargo(byPrice),dearest=availableCargo([...byPrice].reverse());
 const rows:GeneratedReminder[]=[];
 const groups:PricedFormation[][]=[[]];
 for(const ship of ships)groups.push(...groups.map(group=>[...group,ship]));
 for(const group of groups.filter(g=>g.length>=2)){
  const ids=group.map(s=>s.id);
  const base=aircraftPoints+group.reduce((n,s)=>n+s.points,0);
  const text=['Reserving these '+group.length+' Night Scythes empty, including all compulsory Aircraft, costs '+base+' of '+limit+' points.'];
  if(base>limit)text.push('Even empty, they exceed the starting allowance.');
  else{
   text.push('Their passengers and any other optional reserves share the remaining '+(limit-base)+' points.');
   if(arkCount)text.push('Keep a separate eligible formation for each Ghost Ark.');
   let low=base,high=base;
   for(let n=1;n<=group.length;n++){
    if(n>cheapest.length){
     text.push('Only '+(n-1)+' of these transports can have a distinct starting passenger.');
     break;
    }
    low+=cheapest[n-1].points;
    high+=dearest[n-1].points;
    const load=(options:PricedFormation[])=>options.slice(0,n).map(p=>p.id).join(' + ');
    if(low>limit){
     text.push('With '+n+' occupied, even the cheapest load is '+low+' points ('+load(cheapest)+') and exceeds the allowance.');
     break;
    }
    if(high<=limit){
     text.push('With '+n+' occupied, every legal load fits. '+(low===high?'The total is '+low+' points.':'Totals range from '+low+' to '+high+' points.'));
    }else{
     if(n===1){
      const fits=cargo.filter(p=>base+p.points<=limit).map(p=>p.id+' ('+(base+p.points)+' points)');
      text.push('With one occupied, the formations that fit are '+fits.join(', ')+'.');
     }else{
      const excluded:string[]=[];
      for(const passenger of cargo){
       const others=availableCargo(byPrice,passenger.id).slice(0,n-1);
       const total=base+passenger.points+others.reduce((sum,p)=>sum+p.points,0);
       if(others.length<n-1)excluded.push(passenger.id+' (no distinct companion)');
       else if(total>limit)excluded.push(passenger.id+' (at least '+total+' points)');
      }
      if(cargo.length-excluded.length===n)text.push('With '+n+' occupied, only '+load(cheapest)+' fits at '+low+' points.');
      else text.push('With '+n+' occupied, '+load(cheapest)+' fits at '+low+' points. '+load(dearest)+' exceeds the allowance at '+high+' points.');
      if(excluded.length)text.push('No affordable '+n+'-passenger load includes '+excluded.join(' or ')+'.');
     }
    }
   }
  }
  rows.push({id:'11e-necron-joint-reserves-'+ids.join('/'),title:ids.join(' + ')+' · shared reserves',window:'Pre-battle',timing:'start',
   summary:text.join(' '),units:ids,source:core,origin:'army'});
 }
 return rows;
}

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
 if(scythes.length){
  const card='https://wahapedia.ru/wh40k11ed/factions/necrons/Night-Scythe';
  // All Ghost Arks have the same passenger restrictions. Reserving a seat on
  // a Scythe removes that whole formation from the pool for the mandatory Arks.
  const available=scythePassengers.filter(id=>arkPassengers.length-Number(arkPassengers.includes(id))>=arks.length);
  const held=scythePassengers.filter(id=>!available.includes(id));
  if(scythePassengers.length)add('night-scythe-embark','Night Scythe · embarkation','Pre-battle','start',
   'Each Night Scythe may start empty or with one whole Necrons Infantry unit. Its Leader, Support and retinue travel together.'+
   (held.length?' To keep every Ghost Ark occupied, exclude '+held.join(', ')+' from the Night Scythe’s starting passenger choices.':''),
   available.length?available:scythes.map(s=>s.id),card);
  const entries=rosterCost2026(army).entries;
  const prices=new Map(entries.map(e=>[e.id,e.points]));
  const size=BATTLE_SIZES_2026[army.battleSize2026??'Strike Force'];
  const limit=size.points/2;
  const mandatory=entries.filter(e=>necronKeywords.AIRCRAFT.has(e.unit));
  const originalCosts=new Map<string,number>();
  for(const f of originalFormations){
   const costs=f.members.map(m=>prices.get(m.id));
   if(costs.every((n):n is number=>typeof n==='number')){
    const total=costs.reduce((sum,n)=>sum+n,0);
    for(const m of f.members)originalCosts.set(m.id,total);
   }
  }
  const aircraftPoints=mandatory.every(e=>e.points!=null)?mandatory.reduce((sum,e)=>sum+e.points!,0):null;
  const pricedShips=scythes.flatMap(s=>{const points=prices.get(s.id);return points==null?[]:[{id:s.id,points}];});
  for(const ship of pricedShips){
   if(aircraftPoints==null)continue;
   const base=ship.points+aircraftPoints;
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
  // Core 25.03 limits a legal roster to two or three Night Scythes. Do not
  // enumerate combinations for invalid imports or quote incomplete prices.
  if(aircraftPoints!=null&&scythes.length<=size.unitLimit&&pricedShips.length===scythes.length&&available.every(id=>originalCosts.has(id))){
   const cargo=available.map(id=>({id,points:originalCosts.get(id)!}));
   out.push(...jointScytheReserves(pricedShips,cargo,new Set(arkPassengers),arks.length,aircraftPoints,limit));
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
