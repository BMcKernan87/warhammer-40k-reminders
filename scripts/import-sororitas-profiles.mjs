import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import official from '../data/sororitas-december-2026-overrides.json' with {type:'json'};
import {loadExport} from './import-wahapedia-11e.mjs';

const [csv,directory,destination]=process.argv.slice(2);
if(!destination)throw Error('Usage: node scripts/import-sororitas-profiles.mjs CSV_DIR RELATIONAL_DATA_DIR OUTPUT_TS');
const {tables}=await loadExport({directory:csv});
const read=name=>JSON.parse(readFileSync(join(directory,name+'.json'),'utf8'));
const units=read('units'),weaponIndex=new Map(read('weapons').map(w=>[w.id,w]));
const key=s=>String(s).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const base=name=>name.split(/\s+[-–—]\s+/)[0];
const applyOfficialProfiles=(unit,profiles)=>{
 for(const [name,override] of Object.entries(official.weapons[unit]??{})){
  const id=[...profiles.keys()].find(id=>id.endsWith(key(name)));
  if(!id)throw Error('Missing publisher override source '+unit+' / '+name);
  const profile=profiles.get(id),next={...profile,stats:{...profile.stats}};
  for(const [field,column] of [['attacks','A'],['strength','S'],['ap','AP'],['damage','D']])if(field in override)next.stats[column]=override[field];
  profiles.set(id,next);
 }
};
const source=tables.Source.find(s=>s.id==='000000112'&&s.name==='Adepta Sororitas'&&s.edition==='11'&&s.version==='1.5');
if(!source)throw Error('Review the current Sororitas 11th edition faction pack');
const native=tables.Datasheets.filter(s=>s.faction_id==='AS'&&s.source_id===source.id),cards={};
for(const sheet of native){
 const matches=units.filter(u=>key(u.name)===key(sheet.name)&&!u.is_legend&&u.game_version.edition==='11th'&&u.game_version.dataslate==='2026-10-14'&&u.external_refs.some(r=>r.namespace==='mfm'));
 if(matches.length!==1)throw Error('No current matched-play identity for '+sheet.name);
 const unit=matches[0],profiles=tables.Datasheets_models.filter(r=>r.datasheet_id===sheet.id);
 const saves=[...new Set(profiles.map(p=>p.inv_sv))];
 if(saves.length!==1||profiles.some(p=>p.inv_sv_descr))throw Error('Review separate or conditional saves for '+sheet.name);
 const save=saves[0]==='-'?null:Number(saves[0]);
 if(unit.profiles.some(p=>(p.invuln_sv??null)!==save))throw Error('Invulnerable saves differ for '+sheet.name);
 const core=tables.Datasheets_abilities.filter(a=>a.datasheet_id===sheet.id&&a.type==='Core').map(a=>{
  const name=a.name||tables.Abilities.find(r=>r.id===a.ability_id)?.name;
  if(!name)throw Error('Unknown core ability on '+sheet.name);
  const ability=unit.ability_ids.find(v=>key(typeof v==='string'?v:v.id)===key(name));
  if(!ability||key(a.parameter)!==key(String(typeof ability==='string'?'':ability.value)))throw Error('Core data differ for '+sheet.name+': '+name);
  return [name,a.parameter].filter(Boolean).join(' ');
 });
 // Celestine's Ardent Blade and the Priest's vindictor each have a ranged
 // and a melee profile with the same printed name. Match by phase as well
 // as name so neither is overwritten or mistaken for a choice of modes.
 const independent=new Map();
 for(const id of new Set(unit.weapon_ids)){
  const item=weaponIndex.get(id);
  if(!item||item.game_version.edition!=='11th'||item.game_version.dataslate!=='2026-10-14')throw Error('Missing current 11e weapon '+id);
  for(const p of item.profiles){
   const name=key(p.name)===key(item.name)||['ranged','melee'].includes(p.name.toLowerCase())?item.name:item.name+' '+p.name;
   const phase=p.range==='Melee'?'Melee':'Ranged',id=phase+key(name);
   if(independent.has(id))throw Error('Ambiguous weapon profile '+sheet.name+' / '+name);
   independent.set(id,p);
  }
 }
 applyOfficialProfiles(sheet.name,independent);
 const weapons=tables.Datasheets_wargear.filter(w=>w.datasheet_id===sheet.id).map(w=>{
  const id=w.type+key(w.name),p=independent.get(id);
  if(!p)throw Error('Missing independent profile for '+sheet.name+' / '+w.name);
  const abilities=w.description?w.description.split(/,\s*/).map(a=>a.toLowerCase()):[];
  const expected=(p.keywords??[]).map(k=>key(k.keyword_id+' '+Object.values(k.parameters??{}).join(' '))).sort();
  if(JSON.stringify(abilities.map(key).sort())!==JSON.stringify(expected))throw Error('Compare native abilities '+sheet.name+' / '+w.name);
  for(const [column,value] of [['range',p.range],['a',p.stats.A],['bs_ws',p.stats.BS??p.stats.WS??'-'],['s',p.stats.S],['ap',p.stats.AP],['d',p.stats.D]]){
   if(String(value)!==w[column])throw Error('Review '+sheet.name+' / '+w.name+' '+column+': '+w[column]+' vs '+value);
  }
  return {name:w.name,phase:w.type==='Melee'?'Fight':'Shooting',range:w.range,attacks:w.a,skill:w.bs_ws,strength:Number(w.s),ap:Number(w.ap),damage:w.d,abilities,...(base(w.name)!==w.name?{mode:true}:{})};
 });
 if(independent.size!==weapons.length)throw Error('Unmatched native weapon profiles on '+sheet.name);
 const bracket=sheet.damaged_w.match(/^1[-–](\d+)$/),rule=sheet.damaged_description;
 let damage=bracket?{threshold:Number(bracket[1]),oc:Number(rule.match(/subtract (\d+) from this model.s Objective Control/i)?.[1]??0)}:null;
 let specialDamage;
 if(sheet.name==='Triumph Of Saint Katherine'){
  if(damage?.threshold!==6||!rule.includes('Attacks characteristics of all of its weapons are halved')||!rule.includes('only select one ability when using its Relics of the Matriarchs ability'))throw Error('Review Triumph damaged relics');
  specialDamage={threshold:6,halveWeaponAttacks:true,maxRelics:1};damage=null;
 }else if(sheet.damaged_w&&(!damage||!rule.includes('subtract 1 from the Hit roll')))throw Error('Review damaged profile for '+sheet.name);
 cards[sheet.name]={source:sheet.link,save,rangedSave:false,demise:core.find(c=>c.startsWith('Deadly Demise '))?.slice('Deadly Demise '.length)??null,
  core,damage,...(specialDamage?{specialDamage}:{}),conversion:null,weapons};
}
if(Object.keys(cards).length!==33)throw Error('Review Sororitas profile inventory');
writeFileSync(destination,"// Generated by scripts/import-sororitas-profiles.mjs using both current 11e profile sources.\nimport type {KnightCardStats} from './knight-card-rules';\n"+
 "export type SororitasCardStats=Omit<KnightCardStats,'weapons'>&{specialDamage?:{threshold:number;halveWeaponAttacks:true;maxRelics:1};weapons:readonly (KnightCardStats['weapons'][number]&{range:string;attacks:string;skill:string;damage:string})[]};\n"+
 'export const SORORITAS_CARDS:Readonly<Record<string,SororitasCardStats>>={\n'+Object.entries(cards).sort(([a],[b])=>a.localeCompare(b,'en')).map(([k,v])=>' '+JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n};\n');
