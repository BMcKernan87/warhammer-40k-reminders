import {isSpaceMarineFaction} from './space-marines-factions';
import {spaceMarineAgentName} from './space-marines-data';
import {canFillTransports} from './transport-matching';
import type {AgentReserveSplit} from './agent-reserve-passengers';
import type {ArmySelection} from './catalog';
import {DATASHEETS_2026} from './datasheets-2026';
import type {GeneratedReminder} from './generated-reminders';
import {knightJoinedBodyguard} from './leader-eligibility';
import {expandRoster,type RosterInstance} from './roster-instances';

const rhino='Imperial Rhino',chimera='Inquisitorial Chimera',immolator='Sisters of Battle Immolator',corvus='Corvus Blackstar';
const capacity:Record<string,number>={[rhino]:12,[chimera]:13,[immolator]:6,[corvus]:12};
const authority=new Set(['Inquisitor','Inquisitor Coteaz','Inquisitor Draxus','Inquisitor Greyfax']);
const core='https://wahapedia.ru/wh40k11ed/the-rules/core-rules/';
interface Passenger {body:RosterInstance; members:RosterInstance[]}
interface Transport {id:string;unit:string}

export function agentTransports(army:ArmySelection){
  const roster=expandRoster(army);
  const transportName=(s:Transport)=>isSpaceMarineFaction(army.faction)?(spaceMarineAgentName(s.unit)??''):s.unit;
  const vehicles=roster.filter(s=>Object.hasOwn(capacity,transportName(s)));
  const splitPassengerIds=new Map<string,Set<string>>();
  const reserveSplits:AgentReserveSplit[]=[];
  if(!vehicles.length)return {cues:[] as GeneratedReminder[],eligible:new Map<string,string[]>(),splitPassengerIds,reserveSplits,dedicatedSatisfied:true,required:[] as string[]};
  const required=vehicles.filter(s=>transportName(s)!==corvus);
  const sheets=new Map(DATASHEETS_2026.filter(s=>s.faction===army.faction).map(s=>[s.unit,s]));
  const sizes=(s:RosterInstance)=>s.models??sheets.get(s.unit)?.sizes[0]??1;
  const space=(s:RosterInstance)=>sizes(s)+(sheets.get(s.unit)?.compositionBySize?.[sizes(s)]?.['Gravis Veteran']??0);
  const bodyIds=new Map(roster.map(s=>[s.id,knightJoinedBodyguard(army,s)?.id]));
  const parties:Passenger[]=roster.filter(s=>!bodyIds.get(s.id)&&!vehicles.some(v=>v.id===s.id)).map(body=>({
    body,members:roster.filter(member=>bodyIds.get(member.id)===body.id)
  }));
  function accepts(vehicle:string,model:RosterInstance){
    const tags=sheets.get(model.unit)?.keywords??[];
    if(vehicle===chimera)return !tags.includes('TERMINATOR')&&(model.unit==='Inquisitorial Agents'||tags.includes('INQUISITOR')&&tags.includes('INFANTRY'));
    if(!tags.includes('INFANTRY'))return false;
    if(vehicle===rhino)return tags.includes('AGENTS OF THE IMPERIUM')&&!tags.includes('TERMINATOR')&&!tags.includes('OFFICIO ASSASSINORUM');
    if(vehicle===corvus)return tags.includes('DEATHWATCH');
    return vehicle===immolator&&tags.includes('ORDO HERETICUS');
  }
  function fits(vehicle:string,p:Passenger,bodySize=space(p.body),members=p.members){
    if(!accepts(vehicle,p.body))return false;
    return members.every(s=>authority.has(s.unit)||accepts(vehicle,s))&&bodySize+members.reduce((n,s)=>n+space(s),0)<=capacity[vehicle];
  }

  const cues:GeneratedReminder[]=[];
  const canSplit=vehicles.some(s=>transportName(s)===immolator);
  const sisters=canSplit?parties.filter(p=>p.body.unit==='Sisters of Battle Squad'):[];
  // Appendix 01.02.06 counts the actual joined models when making equal halves.
  function halves(p:Passenger){
    const bodyModels=sizes(p.body),total=bodyModels+p.members.reduce((n,m)=>n+sizes(m),0);
    const groups:RosterInstance[][]=[[]];
    for(const m of p.members)groups.push(...groups.map(g=>[...g,m]));
    return groups.flatMap(aboard=>[...new Set([Math.floor(total/2),Math.ceil(total/2)])].flatMap(count=>{
      const bodySize=count-aboard.reduce((n,m)=>n+sizes(m),0);
      if(bodySize<=0||bodySize>=bodyModels||!fits(immolator,p,bodySize,aboard))return [];
      return [{bodySize,aboard,otherSize:bodyModels-bodySize,other:p.members.filter(m=>!aboard.includes(m))}];
    }));
  }
  const partitions=new Map(sisters.map(p=>[p,halves(p)]));
  for(const anchor of required.filter(v=>transportName(v)===immolator))for(const party of sisters){
    for(const half of partitions.get(party)!){
      const base={body:party.body.id,anchor:anchor.id,aboard:half.aboard.map(s=>s.id),other:half.other.map(s=>s.id)};
      reserveSplits.push(base);
      for(const v of required)if(v.id!==anchor.id&&fits(transportName(v),party,half.otherSize,half.other)){
        reserveSplits.push({...base,companion:v.id});
      }
    }
  }
  const eligible=new Map<string,string[]>();
  for(const v of vehicles){
    const names=parties.filter(p=>fits(transportName(v),p)).map(p=>p.body.id);
    const splitsForVehicle=reserveSplits.filter(s=>s.anchor===v.id||s.companion===v.id);
    const split=[...new Set(splitsForVehicle.map(s=>s.body))];
    eligible.set(v.id,names);
    const members=new Set<string>();
    for(const split of splitsForVehicle){
      for(const id of split.anchor===v.id?split.aboard:split.other){
        if(roster.some(member=>member.id===id&&authority.has(member.unit)))members.add(id);
      }
    }
    if(members.size)splitPassengerIds.set(v.id,members);
    if(!names.length&&!split.length)continue;
    const source=sheets.get(v.unit)?.source??core;
    const options=[names.length?'Whole formations that fit: '+names.join(', ')+'.':'',
      split.length?'With an Immolator splitting a Sisters squad, that squad may provide a half-strength passenger unit: '+split.join(', ')+'. Match attached models to the seats in each transport.':''].filter(Boolean).join(' ');
    cues.push({id:'11e-agents-transport-'+v.id,title:v.id+' · embarkation',window:'Pre-battle',timing:'during',turn:'either',origin:'unit',source,units:[v.id],
      summary:'Capacity '+capacity[transportName(v)]+' models. '+options+(transportName(v)===immolator?' At the start of Declare Battle Formations, you may divide one Sisters squad as evenly as possible, including attached models. One half must start aboard this Immolator. The other can deploy separately or embark in another eligible transport.':'')});
    cues.push({id:'11e-agents-disembark-'+v.id,title:v.id+' · disembarkation',window:'Movement',timing:'during',turn:'own',origin:'unit',source:core,units:[v.id],
      summary:'An embarked unit can disembark if it did not embark this phase and the transport did not Advance or Fall Back. From a transport that moved normally or made ingress, disembark within 3″ and forgo charging this turn. Before it moves, use Tactical or Combat disembarkation, observing the placement and Hazard rules.'});
  }
  // Each compulsory transport needs one distinct passenger. Splitting a Sisters unit
  // uses one Immolator and yields one further half. Try both halves with every legal
  // distribution of attached characters, then match remaining whole formations.
  const failed=new Set<string>();
  function canFill(transports:Transport[],remaining:Passenger[],halves:{party:Passenger;size:number;members:RosterInstance[]}[]):boolean{
    if(transports.length>remaining.length+halves.length+Math.min(remaining.filter(p=>sisters.includes(p)).length,transports.filter(t=>transportName(t)===immolator).length))return false;
    const state=JSON.stringify([transports.map(t=>t.unit),remaining.map(p=>[p.body.unit,space(p.body),p.members.map(m=>m.unit).sort()]).sort(),halves.map(h=>[h.size,h.members.map(s=>s.unit).sort()]).sort()]);
    if(failed.has(state))return false;
    const options=remaining.map(p=>(t:Transport)=>fits(transportName(t),p)).concat(halves.map(h=>(t:Transport)=>fits(transportName(t),h.party,h.size,h.members)));
    if(canFillTransports(transports,options,(vehicle,accepts)=>accepts(vehicle)))return true;
    const anchor=transports.find(t=>transportName(t)===immolator);
    if(!anchor)return false;
    for(const p of remaining.filter(p=>sisters.includes(p))){
      for(const half of partitions.get(p)!){
        const other={party:p,size:half.otherSize,members:half.other};
        if(canFill(transports.filter(t=>t!==anchor),remaining.filter(g=>g!==p),[...halves,other]))return true;
      }
    }
    failed.add(state);
    return false;
  }
  return {cues,eligible,splitPassengerIds,reserveSplits,dedicatedSatisfied:canFill(required,parties,[]),required:required.map(v=>v.id)};
}
