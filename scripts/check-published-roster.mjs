import {createServer} from 'vite';
import {visitPublishedManual} from './check-published-manual.mjs';

// Run the publisher's unit prices through the same setters and calculator as
// a player. Compare named compositions even when the model counts are equal.
const key=name=>name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases={Vyper:'Vypers','Myphitic Blight-Haulers':'Myphitic Blight-hauler'};
const supplements={deathwatch:'Space Marines','titan-legions':'Imperial Knights','chaos-titan-legions':'Chaos Knights'};
const roleKey=name=>key(name).replace(/^.*(swordbrother|neophyte|initiate|headtaker|huntingwolve|huntingwolf)s?$/,(_,role)=>role==='huntingwolve'?'huntingwolf':role);
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,prices,equipment,marines]=await Promise.all(['catalog','roster-instances','datasheets-2026','knight-loadouts','space-marines-loadouts'].map(name=>app.ssrLoadModule('/src/'+name+'.ts')));
 const {BATTLE_SIZES_2026}=await app.ssrLoadModule('/src/edition-2026.ts');
 const maxArmyPoints=Math.max(...Object.values(BATTLE_SIZES_2026).map(size=>size.points));
 const {equippedItems}=await app.ssrLoadModule('/src/knight-gear-options.ts');
 const {itemKey}=await app.ssrLoadModule('/src/list-import-models.ts');
 const factions=new Map(Object.keys(catalog.CATALOG).map(f=>[key(f),f]));
 let total=0,gearConfigurations=0;
 function compose(army,id,row){
  const squad=roster.expandRoster(army).find(s=>s.id===id);
  const expected=new Map(row.desc.split(',').map(part=>{
   const found=part.trim().match(/^(\d+) (.+)$/);
   if(!found)throw Error('Unknown published composition '+row.desc);
   return [roleKey(found[2]),Number(found[1])];
  }));
  const field=equipment.knightLoadoutFor(army.faction,squad.unit,squad.models)?.slots.find(s=>s.name==='Unit composition');
  const choices=field?field.choices.map(choice=>equipment.setKnightGear(army,id,field.name,choice.name)):[army];
  for(const candidate of choices){
   const physical=marines.spaceMarineModelLoadouts(roster.expandRoster(candidate).find(s=>s.id===id),army.faction);
   const actual=new Map();
   for(const model of physical){const role=roleKey(model.model);actual.set(role,(actual.get(role)??0)+1);}
   if(actual.size===expected.size&&[...expected].every(([name,count])=>actual.get(name)===count))return candidate;
  }
  throw Error('Unavailable composition '+id+' ('+row.desc+')');
 }
 await visitPublishedManual(process.argv[2],process.argv.slice(3),manual=>{
  let checked=0;const outsideCatalog=[];
  for(const published of manual.units){
   const faction=published.groupTitle==='Every Model Has The Imperium Keyword'?'Imperial Knights':supplements[manual.slug]??factions.get(key(manual.slug));
   if(!faction)throw Error('Missing faction for '+manual.slug);
   const unit=catalog.CATALOG[faction].units.find(name=>key(name)===key(aliases[published.name]??published.name));
   if(!unit){
    if(['titan-legions','chaos-titan-legions'].includes(manual.slug)){
     const points=published.pricing.flatMap(tier=>tier.costs.map(row=>row.points));
     if(points.length&&points.every(price=>Number.isInteger(price)&&price>maxArmyPoints)){
      outsideCatalog.push(published.name+' ('+Math.min(...points)+' pts)');
      continue;
     }
    }
    throw Error('Missing '+manual.slug+' unit '+published.name);
   }
   const paid=published.wargear??[],exercised=new Set(),tested=new Set();
   function quantities(squad){
    const gear=equipment.knightLoadoutFor(faction,unit,squad.models,squad.knightGear);
    const items=equippedItems(gear,squad.knightGear).map(itemKey);
    return paid.map(part=>items.filter(item=>item===itemKey(part.item)).length);
   }
   for(const tier of published.pricing){
    const match=tier.range.match(/^\[(\d+),/);
    if(!match)throw Error('Unknown price range '+tier.range);
    const copy=Number(match[1]),id=unit+'#'+copy;
    let base=catalog.newSelection(faction);
    for(let i=0;i<copy;i++)base=catalog.addSelectionUnit(base,unit);
    base=roster.individualArmy(base);
    const cost=a=>{
     const entry=prices.rosterCost2026(a).entries.find(e=>e.id===id);
     if(typeof entry?.points!=='number')throw Error('Unpriced '+id+' in '+faction);
     return entry.points;
    };
    for(const row of tier.costs){
     let a=roster.setInstanceModelCount(base,id,row.models);
     let amount,expected=row.points;
     if(row.addon){
      const option=equipment.knightLoadoutFor(faction,unit,row.models)?.slots.find(s=>key(s.name)===key(row.desc));
      const choice=option?.choices.find(c=>key(c.name)===key(row.desc));
      if(!choice)throw Error('Unknown paid option '+unit+' '+row.desc);
      amount=cost(equipment.setKnightGear(a,id,option.name,choice.name))-cost(a);
     }else{
      if(row.desc)a=compose(a,id,row);
      const squad=roster.expandRoster(a).find(s=>s.id===id);
      const counts=quantities(squad);
      const surcharge=counts.reduce((sum,n,i)=>sum+n*paid[i].points,0);
      amount=cost(a);expected+=surcharge;
      if(copy===1&&paid.length){
       const kit=equipment.knightLoadoutFor(faction,unit,row.models,squad.knightGear);
       const check=(state,models)=>{
        const vector=quantities(models),signature=row.models+' '+(row.desc??'')+' '+vector.join(',');
        if(tested.has(signature))return;
        tested.add(signature);
        vector.forEach((n,i)=>{if(n>0)exercised.add(paid[i].item);});
        const price=row.points+vector.reduce((sum,n,i)=>sum+n*paid[i].points,0);
        if(cost(state)!==price)throw Error(manual.slug+' '+id+' equipped '+signature+' costs '+cost(state)+', publisher '+price);
        gearConfigurations++;
       };
       check(a,squad);
       for(const field of kit?.slots??[]){
        const current=squad.knightGear?.[field.name]??field.choices[0].name;
        const relevant=field.choices.some(c=>c.items.some(i=>paid.some(p=>itemKey(p.item)===itemKey(i))));
        if(!relevant)continue;
        for(const choice of field.choices.filter(c=>c.name!==current)){
         let changed;
         try{changed=equipment.setKnightGear(a,id,field.name,choice.name);}catch{continue;}
         check(changed,roster.expandRoster(changed).find(s=>s.id===id));
        }
       }
      }
     }
     if(amount!==expected)throw Error(manual.slug+' '+id+' ('+(row.desc??row.models+' models')+') costs '+amount+', publisher '+expected);
     checked++;
    }
   }
   const absent=paid.filter(p=>!exercised.has(p.item));
   if(absent.length)throw Error(manual.slug+' '+unit+' unverified equipment '+absent.map(p=>p.item).join(', '));
  }
  total+=checked;
  console.log(manual.slug,'v'+manual.version,checked+' prices matched',outsideCatalog.length?'above every supported battle size: '+outsideCatalog.join(', '):'');
 });
 console.log(total+' published unit, named composition and add-on prices matched through the roster calculator. '+gearConfigurations+' distinct size and paid equipment combinations matched.');
}finally{await app.close();}
