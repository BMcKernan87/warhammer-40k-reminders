import type {GeneratedReminder,MergedSheetEntry,SharedStratagemDiscount} from './generated-reminders';

type DiscountReminder=GeneratedReminder & {sharedDiscount:SharedStratagemDiscount};

function hasSharedDiscount(reminder:GeneratedReminder):reminder is DiscountReminder{
 return reminder.sharedDiscount!==undefined;
}

/** All sources of an army-wide discount share a use. Keep different targeting or use conditions separate. */
export function combineSharedDiscounts(reminders:readonly GeneratedReminder[]):GeneratedReminder[]{
 const pools=new Map<string,DiscountReminder[]>();
 for(const reminder of reminders){
  if(!hasSharedDiscount(reminder))continue;
  const discount=reminder.sharedDiscount;
  const key=JSON.stringify([discount.name,reminder.window,reminder.turn,reminder.timing,discount.summary]);
  const existing=pools.get(key);
  if(existing)existing.push(reminder);
  else pools.set(key,[reminder]);
 }
 const replacements=new Map<GeneratedReminder,GeneratedReminder>();
 const omitted=new Set<GeneratedReminder>();
 for(const entries of pools.values()){
  if(entries.length<2)continue;
  const [first,...others]=entries;
  const discount=first.sharedDiscount;
  const bearers=entries.map(({sharedDiscount:{bearer,formation}})=>bearer===formation?bearer:bearer+' in '+formation);
  const subjects=[...new Set(entries.flatMap(r=>r.units??[]))];
  const mergedSheetEntries:MergedSheetEntry[]=entries.flatMap(r=>{
   const entry={id:r.id,window:r.window,units:r.units??[]};
   return r.previousSheetEntry?[entry,{id:r.id,...r.previousSheetEntry}]:[entry];
  });
  replacements.set(first,{...first,title:discount.name,summary:discount.summary+' Choose one eligible bearer from '+bearers.join(', ')+'.',units:subjects,mergedSheetEntries});
  for(const entry of others)omitted.add(entry);
 }
 return reminders.filter(r=>!omitted.has(r)).map(r=>replacements.get(r)??r);
}
