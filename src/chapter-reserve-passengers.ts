import type {ChapterSplitPlan} from './space-marine-chapters-splits';
import type {ReserveTransport} from './transport-matching';

export interface ReserveCosts {extra:number|null;partial:number|null}

/** Price both declared parts together, or only the separately priced attached
 * units if exactly one part enters reserves. The latter is a lower bound.
 * The matching callback also occupies every native and allied Dedicated Transport. */
export function chapterReserveCosts(plans:ChapterSplitPlan[],carriers:ReserveTransport[],prices:ReadonlyMap<string,number|null>,
 selected:string,budget:number,match:(placement:ReadonlyMap<string,boolean>,remaining:number)=>ReserveCosts):ReserveCosts{
 let exact=Infinity,partial=Infinity;
 const placement=new Map<string,boolean>();
 function visit(index:number,paid:number,unpriced:boolean){
  if(exact<=budget||paid>=exact&&paid>=partial)return;
  if(index===plans.length){
   const rest=match(placement,budget-paid);
   if(rest.extra!==null){
    if(unpriced)partial=Math.min(partial,paid+rest.extra);
    else exact=Math.min(exact,paid+rest.extra);
   }
   if(rest.partial!==null)partial=Math.min(partial,paid+rest.partial);
   return;
  }
  const plan=plans[index],parts=plan.parts;
  const entire=selected===plan.rootId,chosen=parts.find(p=>p.root.id===selected);
  const canBoardReserve=carriers.some(c=>(c.compulsory||c.id===selected)&&parts.some(p=>c.passengers.has(p.root.id)));
  // Otherwise both parts can stay on the table and are still eligible
  // passengers for ground vehicles. No other placement can lower the cost.
  const options=entire?[parts]:chosen?[[chosen]]:canBoardReserve?[[],parts,[parts[0]],[parts[1]]]:[[]];
  for(const reserved of options){
   const single=reserved.length===1;
   const members=new Set(reserved.flatMap(p=>p.members.map(m=>m.id)));
   if(single)members.delete(plan.rootId);
   const added=entire?0:[...members].reduce((sum,id)=>sum+prices.get(id)!,0);
   for(const p of parts)placement.set(p.root.id,reserved.includes(p));
   visit(index+1,paid+added,unpriced||single);
  }
  for(const p of parts)placement.delete(p.root.id);
 }
 visit(0,0,false);
 return {extra:Number.isFinite(exact)?exact:null,partial:Number.isFinite(partial)?partial:null};
}
