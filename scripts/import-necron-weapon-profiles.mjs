import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const reviewPath=process.argv[2];
if(!reviewPath)throw Error('Usage: node scripts/import-necron-weapon-profiles.mjs /path/to/review.json');
const review=JSON.parse(await readFile(reviewPath,'utf8'));
const snapshot=JSON.parse(await readFile(new URL('../data/necrons-11e-datasheets.json',import.meta.url),'utf8'));
if(review.edition!==11||review.source!=='https://wahapedia.ru/wh40k11ed/'||!/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(review.revision)||!review.hashes?.Datasheets_wargear)throw Error('Invalid 11th-edition source review');
const expected=new Map(snapshot.datasheets.map(s=>[s.unit,s.source]));
const facts={};
const title=k=>k.split(/( |[-])/).map(word=>/^d\d/i.test(word)?word.toUpperCase():word[0]?.toUpperCase()+word.slice(1).toLowerCase()).join('');
for(const sheet of review.records){
 if(!expected.has(sheet.unit)||expected.get(sheet.unit)!==sheet.source)throw Error('Unexpected card '+sheet.unit);
 expected.delete(sheet.unit);
 const rows=[];
 for(const w of sheet.wargear){
  if(!['Ranged','Melee'].includes(w.type)||!w.name||![w.a,w.s,w.ap,w.d].every(v=>/^(?:\d*D\d+(?:\+\d+)?|-?\d+)$/.test(v))||!/^(-|[2-6])$/.test(w.bs_ws))throw Error('Unexpected weapon profile '+sheet.unit+' '+w.name);
  if(w.type==='Ranged'&&!/^\d+$/.test(w.range)||w.type==='Melee'&&w.range!=='Melee')throw Error('Unexpected range '+w.name);
  const statline=(w.type==='Ranged'?w.range+'″, ':'')+'A '+w.a+', '+(w.type==='Ranged'?'BS ':'WS ')+(w.bs_ws==='-'?'–':w.bs_ws+'+')+', S '+w.s+', AP '+w.ap+', D '+w.d;
  const abilities=w.description ? w.description.split(',').map(k=>title(k.trim())) : [];
  if(rows.some(p=>p.name===w.name&&p.phase===w.type))throw Error('Duplicate weapon '+sheet.unit+' '+w.name);
  rows.push({name:w.name,phase:w.type,statline,abilities});
 }
 if(!rows.length)throw Error('No weapons on dated card '+sheet.unit);
 facts[sheet.unit]=rows;
}
if(expected.size)throw Error('Missing cards '+[...expected.keys()].join(', '));
const out=new URL('../src/necron-weapon-profiles.generated.ts',import.meta.url);
const lines=Object.entries(facts).map(([unit,rows])=>'  '+JSON.stringify(unit)+':['+rows.map(p=>'\n    '+JSON.stringify(p)).join(',')+'\n  ],');
await writeFile(out,'// Generated from the 11th-edition Wahapedia review '+review.revision+' by scripts/import-necron-weapon-profiles.mjs.\nexport interface NecronWeaponProfile {name:string; phase:"Ranged"|"Melee"; statline:string; abilities:readonly string[]}\nexport const necronWeaponProfiles:Readonly<Record<string,readonly NecronWeaponProfile[]>>={\n'+lines.join('\n')+'\n};\n');
console.log(Object.values(facts).flat().length+' weapon profiles from '+review.records.length+' cards written to '+fileURLToPath(out));
