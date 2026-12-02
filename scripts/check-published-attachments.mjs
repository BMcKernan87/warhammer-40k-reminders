import {createServer} from 'vite';
import {visitPublishedManual} from './check-published-manual.mjs';

const key=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,attachments]=await Promise.all(['catalog','roster-instances','leader-eligibility'].map(name=>app.ssrLoadModule('/src/'+name+'.ts')));
 const factions=new Map(Object.keys(catalog.CATALOG).map(f=>[key(f),f]));
 let pages=0,leaders=0,supports=0;
 await visitPublishedManual(process.argv[2],process.argv.slice(3),manual=>{
  if(!manual.detachments.length)return;
  const faction=manual.slug==='deathwatch'?'Space Marines':factions.get(key(manual.slug));
  if(!faction)throw Error('Missing builder faction '+manual.slug);
  // The second Imperial Agents table describes the separately priced allied
  // roster. This check measures named, same-page matched-play formations.
  const rows=manual.units.filter(u=>u.groupTitle!=='Every Model Has The Imperium Keyword'&&!u.legends);
  const published=new Map(rows.map(u=>[key(u.name),u]));
  const names=new Map(catalog.CATALOG[faction].units.map(u=>[key(u),u]));
  let count=0;
  for(const unit of rows){
   const dualRole=!!unit.leaderTo?.length&&!!unit.supportTo?.length;
   if(dualRole&&(manual.slug!=='space-marines'||unit.name!=='Cato Sicarius'))throw Error('Unknown dual attachment role on '+unit.name);
   const roles=[...(unit.leaderTo??[]).map(printed=>({printed,printedRole:'leader'})),
    ...(unit.supportTo??[]).map(printed=>({printed,printedRole:'support'}))];
   for(const {printed,printedRole} of roles){
    const target=published.get(key(printed));
    // Other-supplement units, Legends and keyword permissions such as
    // Battleline Imperium Infantry are outside this named, same-page count.
    if(!target)continue;
    const actor=names.get(key(unit.name)),body=names.get(key(target.name));
    if(!actor||!body)throw Error('Missing '+manual.slug+' unit in '+unit.name+' → '+target.name);
    const detachments=manual.slug==='deathwatch'?['Black Spear Task Force']:
     manual.slug==='aeldari'&&[unit,target].some(u=>u.groupTitle==='Ynnari')?['Devoted of Ynnead']:[];
    let army=roster.individualArmy({...catalog.newSelection(faction),detachments2026:detachments});
    army=catalog.addSelectionUnit(catalog.addSelectionUnit(army,actor),body);
    const [source,root]=roster.expandRoster(army);
    // Captain of the Honour Guard (Cato's 11e card) changes his slot as
    // soon as Calgar is in the army. Test that pair sharing the same unit.
    if(dualRole&&printedRole==='support'){
     army=catalog.addSelectionUnit(army,'Marneus Calgar');
     const calgar=roster.expandRoster(army).find(s=>s.unit==='Marneus Calgar');
     army=roster.setInstanceAttachment(army,calgar.id,root.id);
    }
    try{
     if(attachments.rosterAttachmentRole(faction,actor,army)!==printedRole)throw Error('incorrect '+printedRole+' role');
     const joined=roster.setInstanceAttachment(army,source.id,root.id);
     if(!roster.validateRosterInstances(joined)||roster.expandRoster(joined).find(s=>s.id===source.id)?.attachedTo!==root.id)
      throw Error('formation failed validation');
     const removed=roster.setInstanceAttachment(joined,source.id,null);
     if(roster.expandRoster(removed).find(s=>s.id===source.id)?.attachedTo)throw Error('cannot leave formation');
    }catch(error){throw Error(manual.slug+' / '+actor+' → '+body+': '+error.message);}
    count++;
    if(printedRole==='support')supports++;else leaders++;
   }
  }
  console.log(manual.slug,'v'+manual.version,count+' named native formations');
  pages++;
 });
 console.log(pages+' publisher pages: '+leaders+' Leader and '+supports+' Support selections attached, validated and detached through the builder.');
}finally{await app.close();}
