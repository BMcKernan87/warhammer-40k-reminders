import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';

const input=process.argv[2];
if(!input)throw Error('Pass the validated 11th-edition source review');
const review=JSON.parse(await readFile(input,'utf8'));
if(review.edition!==11||review.source!=='https://wahapedia.ru/wh40k11ed/'||!review.hashes?.Datasheets_abilities)throw Error('Expected the dated 11th-edition abilities export');
const app=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const {addSelectionUnit,newSelection}=await app.ssrLoadModule('/src/catalog.ts');
 const {individualArmy}=await app.ssrLoadModule('/src/roster-instances.ts');
 const {generate11thReminders}=await app.ssrLoadModule('/src/reminders-11th.ts');
 const normalized=text=>text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
 const omitted=new Set(generate11thReminders(newSelection('Necrons')).map(r=>r.id));
 const names=[];
 for(const card of review.records){
  const army=individualArmy(addSelectionUnit(newSelection('Necrons'),card.unit));
  const rows=generate11thReminders(army).filter(r=>!omitted.has(r.id));
  const abilities=card.abilities.map(a=>[a.type,a.name||a.reference?.name]);
  const matched=abilities.filter(([type,name])=>rows.some(r=>normalized(r.title).includes(normalized(name)))).length;
  names.push({unit:card.unit,abilities,standalone:matched});
 }
 console.log('Source cards '+review.records.length+' at '+review.revision);
 for(const entry of names)console.log('NECRON-CARD '+JSON.stringify(entry));
}finally{await app.close();}
