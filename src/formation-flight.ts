import {canUseUnnaturalAggression} from './necron-battle-units';
import type {ArmySelection} from './catalog';
import {canDeclareCharge,type ArmyFormation} from './core-stratagems-11th';
import type {GeneratedReminder} from './generated-reminders';
import {hoverUnits} from './hover-units.generated';

type Flyer={root:ArmyFormation; has:(keyword:string)=>boolean; hover:boolean; bearers:string[]};
const source='https://wahapedia.ru/wh40k11ed/the-rules/core-rules/#Flying-Models';
const flight='Flying models can pass through models and terrain and ignore vertical distance. Other models in the formation follow their own movement rules. Finish in a legal position for the move.';

export function formationFlightReminders(army:ArmySelection,formations:ArmyFormation[],keywords:(unit:string,id?:string)=>readonly string[],modelRestrictions:(unit:string,keyword:string)=>readonly string[]):GeneratedReminder[]{
 const flyers:Flyer[]=[];
 for(const root of formations){
  const members=root.members.filter(m=>(m.models??1)>0);
  const tagged=members.map(m=>({m,tags:keywords(m.unit,m.id)}));
  const has=(keyword:string)=>tagged.some(({tags})=>tags.includes(keyword));
  if(!has('FLY')||has('AIRCRAFT')||has('FORTIFICATION'))continue;
  const flying=tagged.filter(({tags})=>tags.includes('FLY'));
  const bearers=flying.flatMap(({m})=>{
   const models=modelRestrictions(m.unit,'FLY');
   if(models.length)return [m.id+' ('+models.join(', ')+')'];
   return flying.length<members.length?[m.id]:[];
  });
  flyers.push({root,has,hover:members.some(m=>hoverUnits.has(m.unit)),bearers});
 }
 const result:GeneratedReminder[]=[];
 const add=(id:string,title:string,window:GeneratedReminder['window'],turn:GeneratedReminder['turn'],timing:GeneratedReminder['timing'],summary:string,recipients:Flyer[])=>{
  if(!recipients.length)return;
  const bearers=recipients.flatMap(f=>f.bearers);
  result.push({id,title,window,turn,timing,summary:summary+' '+flight+(bearers.length?' Flying models in mixed formations are '+bearers.join(', ')+'.':''),units:recipients.map(f=>f.root.id),source,origin:'army'});
 };
 const ordinary=flyers.filter(f=>!f.hover);
 add('11e-formation-flight-move','Take to the skies','Movement','own','during','When selected to make a Normal, Advance or Fall Back move, you may take to the skies. Declare before rolling an Advance. Reduce the formation’s maximum distance by 2″ for that move.',ordinary);
 for(const mode of ['standard','intervention'] as const){
  const reactive=mode==='intervention',turn=reactive?'opponent':'own',timing=reactive?'end':'during';
  const eligible=flyers.filter(f=>canDeclareCharge(f.has,mode));
  const decision=reactive?'When using Heroic Intervention at the end of the enemy Charge phase, decide before the Charge roll whether to take to the skies.':'Before rolling a charge, decide whether to take to the skies.';
  const cursedFliers=reactive?eligible.filter(f=>!f.hover&&canUseUnnaturalAggression(army,f.root)).map(f=>f.root.id):[];
  const alternate=cursedFliers.length?' For '+cursedFliers.join(', ')+', make the same decision before rolling an Unnatural Aggression charge.':'';
  add('11e-formation-flight-'+mode,'Take to the skies','Charge',turn,timing,decision+' If you do, subtract 2″ from the maximum charge distance when selecting targets.'+alternate,eligible.filter(f=>!f.hover));
  for(const f of eligible.filter(f=>f.hover)){
   const id=f.root.body.unit==='Night Scythe'&&!reactive?'11e-necron-extra-hover-'+f.root.id+'-Charge':'11e-formation-hover-'+mode+'-'+f.root.id;
   add(id,f.root.id+' · Hover','Charge',turn,timing,decision+' Hover preserves the full maximum charge distance. Select charge targets using the rolled distance without the usual 2″ reduction.',[f]);
  }
 }
 if(army.faction==='Necrons'){
  if(army.detachments2026?.includes('Canoptek Court'))add('11e-formation-flight-court','Take to the skies · Reactive Subroutines','Movement','opponent','during','When an enemy ends a Normal, Advance or Fall Back move within 8″, Reactive Subroutines permits a Normal move up to 6″. Taking to the skies reduces that distance by 2″.',ordinary.filter(f=>f.has('CANOPTEK')));
  if(army.detachments2026?.includes('Starshatter Arsenal'))add('11e-formation-flight-starshatter','Take to the skies · Reactive Reposition','Shooting','opponent','during','After an enemy finishes shooting this unit, Reactive Reposition permits a Normal move up to D6″. Choose whether to take to the skies before moving. Doing so reduces the maximum distance by 2″.',ordinary.filter(f=>!f.has('MONSTER')&&!f.has('TITANIC')));
 }
 return result;
}
