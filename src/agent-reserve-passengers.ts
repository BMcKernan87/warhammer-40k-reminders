import {additionalReserveCost,type ReserveTransport} from './transport-matching';

export interface AgentReserveSplit {
 body:string; anchor:string; companion?:string; aboard:string[]; other:string[];
}

/** Compare legal Immolator partitions with all intact passengers. A formation
 * whose two parts enter reserves has a published price. For just one part,
 * only the costs of attached characters assigned to that part are known. */
export function agentSplitReserveCost(carriers:ReserveTransport[],passengers:Map<string,number>,modelCosts:ReadonlyMap<string,number|null>,splits:AgentReserveSplit[],selected:string,budget:number){
 const byId=new Map(carriers.map(c=>[c.id,c]));
 const groups=new Map<string,AgentReserveSplit[]>();
 for(const split of splits){
  if(!byId.has(split.anchor)||split.companion&&!byId.has(split.companion))continue;
  const options=groups.get(split.body)??[];
  options.push(split);groups.set(split.body,options);
 }
 let full=Infinity,partial=Infinity;
 const bodies=[...groups.keys()],used=new Set<string>(),splitBodies=new Set<string>();
 const price=(id:string)=>modelCosts.get(id)??0;
 function assign(index:number,known:number,onePart:number){
  if(full<=budget||known>=full&&onePart>=partial)return;
  if(index===bodies.length){
   const others=carriers.filter(c=>!used.has(c.id));
   const intact=new Map([...passengers].filter(([id])=>!splitBodies.has(id)));
   const extra=additionalReserveCost(others,intact,selected);
   if(extra!==null){full=Math.min(full,known+extra);partial=Math.min(partial,onePart+extra);}
   return;
  }
  assign(index+1,known,onePart);
  const body=bodies[index],bodyCost=passengers.get(body);
  if(bodyCost==null)return;
  splitBodies.add(body);
  for(const option of groups.get(body)!){
   if(used.has(option.anchor)||option.companion&&used.has(option.companion))continue;
   const anchor=byId.get(option.anchor)!,companion=option.companion?byId.get(option.companion):undefined;
   let added=0,part=onePart;
   if(selected===body)added=anchor.points+(companion?.points??0);
   else if(selected===anchor.id||selected===companion?.id){
    const otherCarrier=selected===anchor.id?companion:anchor;
    added=bodyCost+(otherCarrier?.points??0);
    const members=selected===anchor.id?option.aboard:option.other;
    part=known+members.reduce((sum,id)=>sum+price(id),0);
   }
   used.add(anchor.id);if(companion)used.add(companion.id);
   assign(index+1,known+added,part);
   used.delete(anchor.id);if(companion)used.delete(companion.id);
  }
  splitBodies.delete(body);
 }
 assign(0,0,Infinity);
 return {extra:Number.isFinite(full)?full:null,partial:Number.isFinite(partial)?partial:null};
}
