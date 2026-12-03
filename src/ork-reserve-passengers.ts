import type {ReserveTransport} from './transport-matching';

/** Every Ork Dedicated Transport is a Trukk. Each ordinary mob can fill one,
 * or one Kommando formation can fill two after splitting. Find a declaration
 * with fully priced cargo; flag a single-part alternative without pricing it. */
export function orkSplitReserveCost(carriers:readonly ReserveTransport[],prices:ReadonlyMap<string,number>,splits:ReadonlySet<string>,selected:string):{extra:number|null;partial:boolean}{
 const count=carriers.length;
 const slots=prices.size+splits.size;
 const none={extra:null,partial:false};
 if(slots<count)return none;
 const selectedTrukk=carriers.find(c=>c.id===selected);
 const byPrice=carriers.filter(c=>c.id!==selected).map(c=>c.points).sort((a,b)=>a-b);
 if(!selectedTrukk){
  const supplied=prices.has(selected)?(splits.has(selected)?2:1):0;
  const needed=Math.max(0,count-(slots-supplied));
  // If other deployed mobs cannot fill every Trukk, the reserved mob
  // and the additional Trukks carrying it must all count against the cap.
  return {extra:byPrice.slice(0,needed).reduce((n,x)=>n+x,0),partial:false};
 }
 let extra=Infinity,partial=false;
 for(const [id,price] of prices){
  const parts=splits.has(id)?2:1;
  const others=slots-parts;
  if(others>=count-1)extra=Math.min(extra,price);
  else if(parts===2&&others===count-2&&byPrice.length)extra=Math.min(extra,price+byPrice[0]);
  if(parts===2&&others+1>=count-1)partial=true;
 }
 return Number.isFinite(extra)?{extra,partial}:none;
}
