import {execFileSync} from 'node:child_process';
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {basename,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {matchesGeneratedWeapons} from './compare-generated-weapons.mjs';
import {loadExport,runSourceImport} from './import-wahapedia-11e.mjs';

// All imports use one revision of the CSV export and the same two secondary
// datasets. Unsupported changes leave the application files untouched.
const [output,csvInput,manualInput,relationalInput]=process.argv.slice(2);
if(!output)throw Error('Usage: npm run import:faction-weapons -- OUTPUT_DIR [CSV_DIR MFM_CHECKOUT 40KDC_CHECKOUT]');
if((csvInput||manualInput||relationalInput)&&!(csvInput&&manualInput&&relationalInput))throw Error('Supply all three offline sources together.');
const root=fileURLToPath(new URL('../',import.meta.url));
const temp=mkdtempSync(join(tmpdir(),'reminders-faction-weapons-'));
const staged=join(temp,'src'),csv=join(temp,'csv'),guard=join(temp,'guard');
const destination=resolve(output);
function pinned(existing,repo,revision){
 const dir=existing?resolve(existing):join(temp,basename(repo));
 if(!existing){
  execFileSync('git',['init','--quiet',dir]);
  execFileSync('git',['-C',dir,'fetch','--quiet','--depth=1','https://github.com/'+repo+'.git',revision]);
  execFileSync('git',['-C',dir,'checkout','--quiet','--detach','FETCH_HEAD']);
 }
 if(execFileSync('git',['-C',dir,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==revision)throw Error('Unexpected revision for '+repo);
 execFileSync('git',['-C',dir,'diff','--quiet','HEAD','--','data']);
 return dir;
}
function run(importer,...args){
 execFileSync(process.execPath,[join(root,'scripts','import-'+importer+'.mjs'),...args],{cwd:temp,stdio:'inherit'});
}
const generated=name=>join(staged,name+'.generated.ts');
try{
 for(const dir of [staged,csv,guard])mkdirSync(dir);
 const {tables,hashes}=await loadExport({directory:csvInput&&resolve(csvInput),onSnapshot:entries=>{
  for(const [name,raw] of entries)writeFileSync(join(csv,name+'.csv'),raw);
 }});
 const mfm=join(pinned(manualInput,'richardsolomou/wh40k-11e-mfm','6eed7b100ae508c1faa76a42bf7b55ecabb59107'),'data');
 const core=join(pinned(relationalInput,'wn-mitch/40kdc-data','fd1035a4e2ac7330835010e660bdd7216bfa3fd9'),'data','core');
 const review=join(temp,'necrons');
 await runSourceImport({directory:csv,outputDir:review,baselinePath:join(root,'data/necrons-11e-datasheets.json')});
 run('necron-weapon-profiles',join(review,'review.json'),generated('necron-weapon-profiles'));
 for(const mode of ['', '--chaos','--orks','--daemons','--gsc','--custodes','--shadow-marines']){
  run('knight-datasheet-rules',csv,...(mode?[mode]:[]));
 }
 run('chaos-daemons-intrinsic',csv,generated('chaos-daemons-intrinsic'));
 run('csm-intrinsic',csv,generated('csm-intrinsic'));
 for(const [script,folder,file] of [
  ['death-guard','death-guard','dg'],['emperors-children','emperors-children','ec'],
  ['grey-knights','grey-knights','gk'],['thousand-sons','thousand-sons','ts'],['world-eater','world-eaters','world-eater'],
  ['aeldari','','aeldari-card'],['drukhari','','drukhari-card'],['csm','chaos-space-marines','csm-card'],
  ['tyranid','tyranids','tyranid-card'],['mechanicus','adeptus-mechanicus','mechanicus-card'],
  ['sororitas','adepta-sororitas','sororitas-card'],['tau','tau-empire','tau-card'],
  ['space-marines','','space-marines-card'],['space-marine-chapters','','space-marine-chapters-card'],
 ]){
  run(script+'-profiles',csv,join(core,folder),generated(file+'-profiles'),...(script==='csm'?[core]:[]));
 }
 run('tau-loadouts',csv,join(mfm,'tau-empire.yaml'),join(core,'tau-empire'),generated('tau-loadouts'));
 run('votann-cards',csv,generated('votann-card-data'));
 run('final-day-loadouts',csv,join(mfm,'tyranids.yaml'),generated('final-day-loadouts'));
 for(const slug of ['astra-militarum','tyranids','genestealer-cults']){
  copyFileSync(join(mfm,slug+'.yaml'),join(guard,slug+'.yaml'));
  for(const file of ['units','unit-compositions','weapons'])copyFileSync(join(core,slug,file+'.json'),join(guard,slug+'-'+file+'.json'));
 }
 run('gsc-allies',csv,guard,generated('gsc-allies-data'));
 run('gsc-allies',csv,guard,generated('astra-militarum-data'),'--native-guard');
 run('knight-assigned-agents',csv,join(mfm,'imperial-agents.yaml'),generated('knight-assigned-agents'),join(core,'agents-of-the-imperium','unit-compositions.json'));
 run('warhound',csv,join(mfm,'titan-legions.yaml'),join(mfm,'chaos-titan-legions.yaml'),generated('warhound-card'));
 // Publish a new directory only after all adapters have completed. An existing
 // app or export is never partially replaced by a failed pass.
 const files=readdirSync(staged);
 if(output==='--check'){
  const revision=tables.Last_update[0].last_update;
  const different=files.filter(name=>!matchesGeneratedWeapons(readFileSync(join(root,'src',name),'utf8'),readFileSync(join(staged,name),'utf8'),revision));
  if(different.length)throw Error('Current faction sources differ from the application: '+different.join(', '));
  execFileSync(process.execPath,[join(root,'scripts/check-faction-weapon-sheets.mjs'),csv],{cwd:root,stdio:'inherit'});
  execFileSync(process.execPath,[join(root,'scripts/check-faction-defence-sheets.mjs'),csv],{cwd:root,stdio:'inherit'});
  execFileSync(process.execPath,[join(root,'scripts/check-published-weapon-inventory.mjs'),csv],{cwd:root,stdio:'inherit'});
  execFileSync(process.execPath,[join(root,'scripts/check-roster-model-profiles.mjs'),csv],{cwd:root,stdio:'inherit'});
  execFileSync(process.execPath,[join(root,'scripts/check-native-profile-abilities.mjs'),csv],{cwd:root,stdio:'inherit'});
  execFileSync(process.execPath,[join(root,'scripts/check-equipped-defensive-rules.mjs'),csv],{cwd:root,stdio:'inherit'});
  console.log(files.length+' generated files matched export '+revision+' / '+hashes.Datasheets_wargear+'.');
 }else{
  mkdirSync(destination);
  try{
   for(const name of files)copyFileSync(join(staged,name),join(destination,name));
  }catch(error){rmSync(destination,{recursive:true,force:true});throw error;}
  console.log(files.length+' generated files in '+destination+'. Export '+tables.Last_update[0].last_update+' / '+hashes.Datasheets_wargear+'.');
 }
}finally{rmSync(temp,{recursive:true,force:true});}
