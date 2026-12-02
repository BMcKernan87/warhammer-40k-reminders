import {createServer} from 'vite';
import {visitPublishedManual} from './check-published-manual.mjs';

const key=name=>name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const modules=await Promise.all(['catalog','edition-2026','roster-instances','datasheets-2026','upgrades-2026','list-import-models','list-import-muster','csm-muster-data','csm-muster','knight-loadouts'].map(name=>app.ssrLoadModule('/src/'+name+'.ts')));
 const [catalog,edition,roster,pricing,upgrades,labels,muster,marks,csm,equipment]=modules;
 const factions=new Map(Object.keys(catalog.CATALOG).map(f=>[key(f),f]));
 let pages=0,purchased=0,compulsory=0,withoutBearer=0;
 function* configurations(army,squad,detachment){
  yield army;
  const promoted=muster.importedCharacterPromotion(army,squad.id);
  if(promoted)yield promoted;
  if(detachment==='Houndpack Lance'&&squad.unit.startsWith('War Dog ')){
   // The Houndpack rule designates exactly three War Dogs as Characters.
   yield catalog.addSelectionUnit(army,squad.unit,2);
  }
  if(detachment==='Pactbound Zealots'){
   for(const mark of marks.csmMarkChoices(army,squad))yield csm.setCsmMark(army,squad.id,mark);
  }
  if(detachment==='Experimental Prototype Cadre'&&squad.unit==='Commander In Coldstar Battlesuit'){
   const primary=equipment.knightLoadoutFor(army.faction,squad.unit,squad.models).slots.find(slot=>slot.name==='Primary weapon or system');
   for(const choice of primary.choices)yield equipment.setKnightGear(army,squad.id,primary.name,choice.name);
  }
 }
 const entry=(army,id)=>pricing.rosterCost2026(army).entries.find(e=>e.id===id);
 await visitPublishedManual(process.argv[2],process.argv.slice(3),manual=>{
  if(!manual.detachments.length)return;
  const faction=manual.slug==='deathwatch'?'Space Marines':factions.get(key(manual.slug));
  if(!faction)throw Error('Unsupported publisher faction '+manual.name);
  for(const card of manual.detachments){
   const detachment=edition.DETACHMENTS_2026[faction].find(d=>key(d.name)===key(card.name))?.name;
   if(!detachment)throw Error('Missing detachment '+manual.name+' / '+card.name);
   const printed=new Map(card.enhancements.map(row=>[labels.enhancementLabelKey(row.name),row]));
   if(printed.size!==card.enhancements.length)throw Error('Ambiguous publisher labels for '+detachment);
   const matched=new Set();
   const start=roster.individualArmy({...catalog.newSelection(faction),detachments2026:[detachment]});
   for(const unit of catalog.CATALOG[faction].units){
    if(matched.size===printed.size)break;
    const army=catalog.addSelectionUnit(start,unit),squad=roster.expandRoster(army)[0];
    const grant=muster.importedMandatoryAbility(army,unit);
    if(grant){
     const name=grant.names.map(labels.enhancementLabelKey).find(n=>printed.has(n));
     if(!name)throw Error('Missing printed mandatory price for '+unit+' / '+grant.names[0]);
     if(!matched.has(name)){
      const before=entry({...army,detachments2026:[]},squad.id),after=entry(army,squad.id);
      const surcharge=after.bindingPoints??after.extremisPoints;
      if(surcharge!==printed.get(name).points||typeof before.points!=='number'||after.points!==before.points+surcharge)throw Error('Wrong mandatory charge for '+unit+' / '+grant.names[0]);
      matched.add(name);compulsory++;
     }
    }
    for(const candidate of configurations(army,squad,detachment)){
     for(const option of upgrades.availableUpgrades2026(candidate,squad)){
      const name=[option.name,option.baseName].filter(Boolean).map(labels.enhancementLabelKey).find(key=>printed.has(key));
      if(!name||matched.has(name))continue;
      const row=printed.get(name);
      const changed=upgrades.selectUpgrade2026(candidate,squad.id,option.name);
      const before=entry(candidate,squad.id),after=entry(changed,squad.id);
      if(changed.upgrades2026?.[squad.id]!==option.name||typeof before.points!=='number'||after.points!==before.points+row.points||(after.enhancementPoints??0)!==row.points)
       throw Error('Wrong applied enhancement price for '+manual.slug+' / '+card.name+' / '+row.name+' on '+unit);
      matched.add(name);purchased++;
     }
    }
   }
   for(const [name,row] of printed){
    if(matched.has(name))continue;
    // The shared Gravis card requires an Apothecary Biologis. The October
    // Space Wolves roster does not contain that unit. Recheck both ends.
    if(manual.slug==='space-wolves'&&detachment==='Gravis Siege Force'&&row.name==='Narthecis Gauntlet'&&
     !manual.units.some(u=>u.name==='Apothecary Biologis')&&!catalog.CATALOG[faction].units.includes('Apothecary Biologis')){
     withoutBearer++;
     continue;
    }
    throw Error('No eligible purchase for '+manual.slug+' / '+card.name+' / '+row.name);
   }
  }
  pages++;
 });
 console.log(pages+' publisher pages, '+purchased+' optional prices, '+compulsory+' compulsory prices and '+withoutBearer+' printed entries without a legal bearer.');
}finally{await app.close();}
