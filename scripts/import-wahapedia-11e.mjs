import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,renameSync,rmSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {generateDatasheets} from './import-datasheets.mjs';

export const BASE='https://wahapedia.ru/wh40k11ed/';
export const TABLES={
 Factions:['id','name'], Source:['id','edition','version','name','type'],
 Datasheets:['id','name','faction_id','source_id','link','is_support','loadout','transport','leader_footer','damaged_w','damaged_description'],
 Datasheets_models:['datasheet_id','line','name','m','t','sv','inv_sv','inv_sv_descr','w','ld','oc'],
 Datasheets_models_cost:['datasheet_id','line','description','cost'],
 Datasheets_abilities:['datasheet_id','line','ability_id','name','description','type'],
 Abilities:['id','name','description','faction_id'],
 Datasheets_keywords:['datasheet_id','keyword','model','is_faction_keyword'],
 Datasheets_unit_composition:['datasheet_id','line','description'],
 Datasheets_options:['datasheet_id','line','description'],
 Datasheets_wargear:['datasheet_id','line','line_in_wargear','name','description','range','type','a','bs_ws','s','ap','d'],
 Datasheets_leader:['leader_id','attached_id'],
 Datasheets_stratagems:['datasheet_id','stratagem_id'],
 Datasheets_enhancements:['datasheet_id','enhancement_id'],
 Datasheets_detachment_abilities:['datasheet_id','detachment_ability_id'],
 Detachments:['id','faction_id','name','dp','type','force_disposition'],
 Detachment_abilities:['id','faction_id','name','detachment_id','description'],
 Stratagems:['id','faction_id','name','detachment_id','phase','turn','description','type','cp_cost'],
 Enhancements:['id','faction_id','name','detachment_id','description','cost'],
 Last_update:['last_update'],
};
const fail=s=>{throw Error('Wahapedia 11e: '+s)};
const norm=s=>s.normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase();
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
export function parseExport(text,required,table){
 const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/);
 const header=lines.shift().split('|');
 if(header.at(-1)==='')header.pop();
 const cols=header.map(s=>s.trim().toLowerCase().replace(/\s+/g,'_'));
 if(new Set(cols).size!==cols.length||required.some(k=>!cols.includes(k)))fail(table+' missing/duplicate columns');
 let pending='';const result=[];
 for(const line of lines){
  if(!pending&&!line.trim())continue;
  pending=pending?pending+'\n'+line:line;
  const parts=pending.split('|');
  if(parts.length<cols.length+1&&!pending.endsWith('|'))continue;
  if(parts.at(-1)==='')parts.pop();
  if(parts.length<cols.length)continue;
  if(parts.length!==cols.length)fail(table+' malformed row');
  result.push(Object.fromEntries(cols.map((k,i)=>[k,parts[i].trim()])));
  pending='';
 }
 if(pending)fail(table+' incomplete final row');
 return result;
}
function unique(rows,key,table){
 const result=new Map();
 for(const row of rows){if(!row||typeof row[key]!=='string'||!row[key].trim()||result.has(row[key]))fail(table+' missing/duplicate '+key);result.set(row[key],row);}
 return result;
}
function rowIdentities(rows,fields,label){
 const seen=new Set();
 for(const row of rows){
  const id=fields.map(field=>numeric(row[field],label+' invalid '+field,1)).join(':');
  if(seen.has(id))fail(label+' duplicate row identity '+id);
  seen.add(id);
 }
}
function text(value,label){if(typeof value!=='string'||!plain(value))fail(label+' missing text');}
function sortedRows(rows){return [...rows].sort((a,b)=>Number(a.line)-Number(b.line));}
function numeric(v,label,min=0){if(!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v))||Number(v)<min)fail(label);return Number(v);}
export function modelProfile(model,unit){
 if(!/^(-|[2-6])$/.test(model.inv_sv)||model.inv_sv_descr)fail(unit+' invalid or conditional invulnerable save; review the model card');
 const invulnerable=model.inv_sv==='-'?{}:{invulnerableSave:Number(model.inv_sv)};
 return {move:model.m,toughness:numeric(model.t,unit+' invalid toughness',1),save:model.sv,...invulnerable,wounds:numeric(model.w,unit+' invalid wounds',1),leadership:model.ld,objectiveControl:model.oc==='-'?'-':numeric(model.oc,unit+' invalid OC')};
}
export function rosterMetadata(tables,unit,id,battleOnlyModels=[]){
 const composition=sortedRows(tables.Datasheets_unit_composition.filter(r=>r.datasheet_id===id)).map(row=>{
  const label=plain(row.description).replace(/\s+[–—-]\s+EPIC HERO$/i,'');
  const match=label.match(/^(\d+)(?:\s*[-–]\s*(\d+))?\s+(.+)$/);
  if(!match)fail(unit+' ambiguous composition '+label);
  const min=numeric(match[1],unit+' invalid composition',1);
  const max=numeric(match[2]||match[1],unit+' invalid composition',min);
  return {model:match[3],min,max};
 });
 const keywords=new Set(), byModel=new Map();
 const modelNames=[...composition.map(c=>c.model),...battleOnlyModels];
 if(!composition.length)fail(unit+' missing composition');
 for(const row of tables.Datasheets_keywords.filter(r=>r.datasheet_id===id)){
  const value=plain(row.keyword).toUpperCase(), scope=plain(row.model||'');
  if(!value)fail(unit+' blank keyword');
  if(!scope||scope.toUpperCase()==='ALL MODELS'){keywords.add(value);continue;}
  const entry=modelNames.find(name=>norm(name)===norm(scope.replace(/\s+ONLY$/i,'').replace(/\s+MODELS?$/i,'')));
  if(!entry)fail(unit+' unknown keyword scope '+scope);
  if(!byModel.has(entry))byModel.set(entry,new Set());
  byModel.get(entry).add(value);
 }
 if(!keywords.size)fail(unit+' missing common keywords');
 const modelKeywords=Object.fromEntries([...byModel].map(([name,values])=>[name,[...values].sort()]));
 return {composition,keywords:[...keywords].sort(),...(byModel.size?{modelKeywords}:{})};
}
const seraptekPack='https://assets.warhammer-community.com/eng_30-09_wh40k_faction_pack_necrons-1urphgbmpy-wbhocjbaba.pdf';
function sourceEvidence(unit,d,source){
 if(source?.name==='Necrons'&&source.edition==='11'&&typeof source.version==='string'&&/^\d+\.\d+(?:\.\d+)?$/.test(source.version))return {name:source.name,version:source.version};
 // The export's unversioned Forge World stub is shared across editions. The actual
 // 11e Imperial Armour sheet is in Necrons Faction Pack v1.3, pages 32–33.
 if(unit==='Seraptek Heavy Construct'&&d.id==='000001577'&&source?.name==='Necrons (Forge World)'&&source.type==='Faction Pack'&&source.edition==='0'&&!source.version)
  return {name:'Necrons Faction Pack (Imperial Armour)',version:'1.3',url:seraptekPack};
 fail(unit+' source edition/version not verified');
}
export function parseCosts(rows,unit){
 const tiers=[];let current;
 for(const row of sortedRows(rows)){
  const label=plain(row.description).toUpperCase();
  if(!row.cost){
   if(!/^YOUR (?:UNITS?|\d+(?:ST|ND|RD|TH)(?:\s+TO\s+\d+(?:ST|ND|RD|TH)|\s*\+)?\s+UNITS?) COSTS?$/.test(label))fail(unit+' unknown cost bracket '+label);
   const nums=(label.match(/\d+/g)||[]).map(Number);
   current={start:nums[0]||1,end:!nums.length||label.includes('+')?Infinity:nums.at(-1),prices:{}};
   tiers.push(current);continue;
  }
  if(!current){current={start:1,end:Infinity,prices:{}};tiers.push(current);}
  const m=label.match(/^(\d+)\s+MODELS?$/);
  if(!m)fail(unit+' ambiguous model cost '+label);
  const size=numeric(m[1],unit+' invalid size',1),price=numeric(row.cost,unit+' invalid cost',1);
  if(current.prices[size]!==undefined)fail(unit+' duplicate model cost');
  current.prices[size]=price;
 }
 if(!tiers.length||tiers[0].start!==1||tiers.at(-1).end!==Infinity)fail(unit+' incomplete copy pricing');
 for(let i=1;i<tiers.length;i++)if(tiers[i].start!==tiers[i-1].end+1)fail(unit+' overlapping/gapped copy pricing');
 const sizes=Object.keys(tiers[0].prices).map(Number).sort((a,b)=>a-b);
 if(!sizes.length||tiers.some(t=>Object.keys(t.prices).length!==sizes.length||sizes.some(n=>!t.prices[n])))fail(unit+' incomplete size pricing');
 return {sizes,pointsBySize:tiers[0].prices,...(tiers.length>1?{laterCopyPointsBySize:Object.fromEntries(tiers.slice(1).map(t=>[t.start,t.prices]))}:{})};
}
export function normalizeExport(tables,baseline){
 for(const name of Object.keys(TABLES))if(!Array.isArray(tables[name]))fail('missing '+name+' table');
 const factions=unique(tables.Factions,'id','Factions');
 const faction=[...factions.values()].filter(r=>norm(r.name)==='necrons');
 if(faction.length!==1)fail('Necrons faction not unique');
 const fid=faction[0].id, sources=unique(tables.Source,'id','Source');
 const all=unique(tables.Datasheets,'id','Datasheets');
 const units=[...all.values()].filter(d=>d.faction_id===fid);
 const matched=new Set();
 const lookup=new Map();
 const records=[];
 const revision=tables.Last_update[0]?.last_update;
 if(tables.Last_update.length!==1||!revision)fail('missing export revision');
 const owned=(table,id)=>tables[table].filter(r=>r.datasheet_id===id);
 const allDetachments=unique(tables.Detachments,'id','Detachments');
 const detachmentRows=tables.Detachments.filter(r=>r.faction_id===fid&&!r.type);
 const ids=unique(detachmentRows,'id','Necron detachments');
 const relevant=(row,table)=>ids.has(row.detachment_id)||(table==='Stratagems'&&!row.detachment_id&&row.type==='Core Stratagem');
 for(const detachment of detachmentRows){
  text(detachment.name,'detachment name');numeric(detachment.dp,detachment.name+' invalid DP',1);
  text(detachment.force_disposition,detachment.name+' force disposition');
 }
 // Shared ability IDs can occur once per faction. Out-of-faction versions must
 // never override the referenced definition for a Necron datasheet.
 const abilities=unique(tables.Abilities.filter(a=>!a.faction_id||a.faction_id===fid),'id','Necron/core abilities');
 const byId={Stratagems:unique(tables.Stratagems,'id','Stratagems'),Enhancements:unique(tables.Enhancements,'id','Enhancements'),Detachment_abilities:unique(tables.Detachment_abilities,'id','Detachment abilities')};
 const checkRuleScope=(row,table)=>{
  if(row.faction_id&&row.faction_id!==fid)fail(table+' foreign faction reference '+row.id);
  if(row.detachment_id){
   const detachment=allDetachments.get(row.detachment_id);
   if(!detachment)fail(table+' dangling detachment '+row.detachment_id);
   if(detachment.faction_id!==fid)fail(table+' foreign detachment reference '+row.id);
   if(row.faction_id!==fid)fail(table+' missing Necron faction '+row.id);
  }
 };
 for(const [table,rows] of Object.entries(byId))for(const row of rows.values()){
  if(row.faction_id!==fid&&!relevant(row,table))continue;
  checkRuleScope(row,table);
  if(!relevant(row,table))continue;
  text(row.name,table+' '+row.id+' name');text(row.description,table+' '+row.id+' description');
  if(table==='Stratagems'){
   text(row.phase,row.name+' phase');text(row.turn,row.name+' turn');numeric(row.cp_cost,row.name+' invalid CP cost');
  }else if(table==='Enhancements')numeric(row.cost,row.name+' invalid points cost');
 }
 const linked=(table,id,key,target)=>{
  const rows=owned(table,id),seen=new Set();
  return rows.map(r=>{
   if(seen.has(r[key]))fail(table+' duplicate reference '+r[key]);seen.add(r[key]);
   const v=byId[target].get(r[key]);if(!v)fail(table+' dangling reference '+r[key]);
   checkRuleScope(v,table);return v;
  }).filter(row=>relevant(row,target));
 };
 const result=baseline.expectedUnits.map(unit=>{
  const found=units.filter(d=>norm(d.name)===norm(unit));
  if(found.length!==1)fail(unit+' missing or ambiguous in export');
  const d=found[0],src=sources.get(d.source_id);
  const evidence=sourceEvidence(unit,d,src);
  if(!['true','false'].includes(d.is_support))fail(unit+' invalid attachment role');
  matched.add(d.id);lookup.set(d.id,unit);
  const url=new URL(d.link,BASE);
  if(url.origin!==new URL(BASE).origin||!url.pathname.startsWith('/wh40k11ed/factions/necrons/'))fail(unit+' unexpected datasheet URL');
  for(const table of ['Datasheets_models','Datasheets_models_cost','Datasheets_abilities','Datasheets_unit_composition','Datasheets_options','Datasheets_wargear'])
   rowIdentities(owned(table,d.id),table==='Datasheets_wargear'?['line','line_in_wargear']:['line'],unit+' '+table);
  const costs=parseCosts(owned('Datasheets_models_cost',d.id),unit);
  const models=owned('Datasheets_models',d.id);
  if(!models.length)fail(unit+' missing models');
  if(!owned('Datasheets_abilities',d.id).length)fail(unit+' missing abilities');
  const weapons=owned('Datasheets_wargear',d.id);
  if(!weapons.length)fail(unit+' missing weapon profiles');
  for(const weapon of weapons){
   for(const field of ['name','range','a','bs_ws','s','ap','d'])text(weapon[field],unit+' weapon '+field);
   if(!['Ranged','Melee'].includes(weapon.type))fail(unit+' unsupported weapon type '+weapon.type);
  }
  text(d.loadout,unit+' loadout');
  if(Boolean(d.damaged_w)!==Boolean(d.damaged_description))fail(unit+' incomplete damaged profile');
  const profiles=models.length===1?{profile:modelProfile(models[0],unit)}:
   {modelProfiles:Object.fromEntries([...unique(models,'name',unit+' models')].map(([name,row])=>[name,modelProfile(row,unit)]))};
  const metadata=rosterMetadata(tables,unit,d.id);
  records.push({id:d.id,unit,source:url.href,sourceVersion:evidence.version,sourceName:evidence.name,...(evidence.url?{editionEvidence:evidence.url}:{}),models,
   abilities:owned('Datasheets_abilities',d.id).map(a=>{
    const ref=a.ability_id&&abilities.get(a.ability_id);if(a.ability_id&&!ref)fail(unit+' dangling ability '+a.ability_id);
    text(a.name||ref?.name,unit+' ability name');text(a.description||ref?.description,unit+' ability description');text(a.type,unit+' ability type');
    return {...a,reference:ref||undefined};
   }),
   keywords:owned('Datasheets_keywords',d.id),wargear:owned('Datasheets_wargear',d.id),options:owned('Datasheets_options',d.id),loadout:d.loadout||'',
   composition:metadata.composition,leaderNote:d.leader_footer||'',isSupport:d.is_support==='true',transport:d.transport||'',damagedWounds:d.damaged_w||'',damagedEffect:d.damaged_description||'',
   stratagems:linked('Datasheets_stratagems',d.id,'stratagem_id','Stratagems').map(r=>r.id),
   enhancements:linked('Datasheets_enhancements',d.id,'enhancement_id','Enhancements').map(r=>r.id),
   detachmentAbilities:linked('Datasheets_detachment_abilities',d.id,'detachment_ability_id','Detachment_abilities').map(r=>r.id)});
  return {faction:'Necrons',unit,source:url.href,pointsSource:url.href,verified:'sizes-and-points',...costs,...metadata,...profiles};
 });
 // An exact expected set must not hide a newly published or unreviewed active
 // card. Only the explicitly identified Legends source is an accepted exclusion.
 for(const d of units.filter(d=>!matched.has(d.id))){
  const source=sources.get(d.source_id);
  if(source?.name!=='Necrons (Warhammer Legends)'||source.edition!=='11')fail('unreviewed Necron datasheet '+d.name);
 }
 const attachmentIds=new Set();
 const attachments=tables.Datasheets_leader.filter(r=>matched.has(r.leader_id)||matched.has(r.attached_id)).map(r=>{
  if(!all.has(r.leader_id)||!all.has(r.attached_id))fail('dangling attachment');
  if(all.get(r.leader_id).faction_id!==fid||all.get(r.attached_id).faction_id!==fid)fail('foreign faction attachment');
  const pair=r.leader_id+':'+r.attached_id;if(attachmentIds.has(pair))fail('duplicate attachment');attachmentIds.add(pair);
  return {...r,leader:all.get(r.leader_id).name,bodyguard:all.get(r.attached_id).name};
 });
 const activeBodyguards=new Map();
 for(const {leader_id,attached_id} of attachments){
  if(!matched.has(leader_id)||!matched.has(attached_id))continue;
  const leader=lookup.get(leader_id);
  if(!activeBodyguards.has(leader))activeBodyguards.set(leader,new Set());
  activeBodyguards.get(leader).add(lookup.get(attached_id));
 }
 for(const record of result){
  const bodyguards=activeBodyguards.get(record.unit);
  if(!bodyguards)continue;
  const sheet=units.find(d=>lookup.get(d.id)===record.unit);
  if(!['true','false'].includes(sheet.is_support))fail(record.unit+' invalid attachment role');
  record.bodyguards=[...bodyguards].sort();
  record.attachmentRole=sheet.is_support==='true'?'support':'leader';
 }
 const candidate={edition:11,faction:'Necrons',revision:'wahapedia-'+revision,sourceStatus:'mixed-source-unreconciled',expectedUnits:baseline.expectedUnits,datasheets:result};
 generateDatasheets(candidate);
 return {candidate,review:{edition:11,revision,source:BASE,extraUnits:units.filter(d=>!matched.has(d.id)).map(d=>({id:d.id,name:d.name,source:sources.get(d.source_id)?.name})),records,attachments,detachments:detachmentRows,stratagems:tables.Stratagems.filter(r=>relevant(r,'Stratagems')),enhancements:tables.Enhancements.filter(r=>relevant(r,'Enhancements')),detachmentAbilities:tables.Detachment_abilities.filter(r=>relevant(r,'Detachment_abilities'))}};
}
export async function loadExport({directory,fetcher=fetch,onSnapshot}={}){
 const load=async name=>{
  const filename=name+'.csv';
  if(directory)return readFileSync(resolve(directory,filename),'utf8');
  for(let attempt=1;attempt<=3;attempt++){
   let response;
   try{
    response=await fetcher(BASE+filename,{signal:AbortSignal.timeout(30000)});
    if(response.url&&!response.url.startsWith(BASE))fail(filename+' redirected outside 11e export');
    if(response.ok)return await response.text();
    if(![408,425,429,500,502,503,504].includes(response.status)||attempt===3)fail(filename+' HTTP '+response.status);
    await response.body?.cancel();
   }catch(error){
    // HTTP identity, edition and permission failures are definitive; transport and truncated-body failures can recover.
    if(!(error instanceof TypeError||error?.name==='TimeoutError'||error?.name==='AbortError')||attempt===3)throw error;
   }
   await new Promise(done=>setTimeout(done,350*attempt));
  }
 };
 const before=await load('Last_update');
 const names=Object.keys(TABLES).filter(n=>n!=='Last_update'),entries=[];
 for(let offset=0;offset<names.length;offset+=4){
  entries.push(...await Promise.all(names.slice(offset,offset+4).map(async name=>[name,await load(name)])));
 }
 const after=await load('Last_update');
 if(before!==after)fail('source changed during import; retry');
 entries.push(['Last_update',before]);
 const tables=Object.fromEntries(entries.map(([n,t])=>[n,parseExport(t,TABLES[n],n)]));
 if(onSnapshot)await onSnapshot(entries);
 return {tables,hashes:Object.fromEntries(entries.map(([n,t])=>[n,createHash('sha256').update(t).digest('hex')]))};
}
export async function runSourceImport({directory,outputDir,baselinePath='data/necrons-11e-datasheets.json',fetcher}){
 const baseline=JSON.parse(readFileSync(baselinePath,'utf8'));
 const {tables,hashes}=await loadExport({directory,fetcher});
 const {candidate,review}=normalizeExport(tables,baseline);
 // Candidate output only; applying source changes requires review, never overwrites live source.
 const files=[['candidate.json',candidate],['review.json',{...review,hashes}]].map(([name,value])=>({name,contents:JSON.stringify(value,null,2)+'\n'}));
 mkdirSync(outputDir,{recursive:true});
 // Stage both files and read every previous output before replacing either.
 // If publication fails, restore the completed replacements so review evidence
 // cannot accidentally describe a different candidate.
 for(const file of files){
  file.path=resolve(outputDir,file.name);
  file.previous=existsSync(file.path)?readFileSync(file.path,'utf8'):undefined;
 }
 const staging=mkdtempSync(resolve(outputDir,'.source-import-'));
 const committed=[];let restoreFailed=false;
 try{
  for(const file of files){
   file.temp=resolve(staging,file.name);writeFileSync(file.temp,file.contents,{flag:'wx'});
   if(file.previous!==undefined){file.backup=resolve(staging,'old-'+file.name);writeFileSync(file.backup,file.previous,{flag:'wx'});}
  }
  for(const file of files){renameSync(file.temp,file.path);committed.push(file);}
 }catch(error){
  try{
   for(const file of committed.reverse()){
    if(file.backup)renameSync(file.backup,file.path);else rmSync(file.path,{force:true});
   }
  }catch(restoreError){
   restoreFailed=true;
   throw new AggregateError([error,restoreError],'Source output restoration failed; previous files retained in '+staging);
  }
  throw error;
 }finally{
  if(!restoreFailed)rmSync(staging,{recursive:true,force:true});
 }
 return {units:candidate.datasheets.length,revision:candidate.revision};
}
if(import.meta.url.startsWith('file:')&&process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const args=process.argv.slice(2);
  if(args.length!==1&&args.length!==3||args.length===3&&args[1]!=='--from-dir')fail('usage: node scripts/import-wahapedia-11e.mjs OUTPUT_DIR [--from-dir CSV_DIR]');
  console.log(await runSourceImport({outputDir:args[0],directory:args[2]}));
 }catch(e){console.error(e.message);process.exitCode=1;}
}
