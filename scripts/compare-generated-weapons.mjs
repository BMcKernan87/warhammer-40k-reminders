import {readFileSync} from 'node:fs';

// These two importers include the whole export's refresh time in the header.
// Only that field can change independently of the generated weapon records.
const datedHeader=/^(\/\/ Generated (?:from the 11th-edition Wahapedia review |by scripts\/import-knight-datasheet-rules\.mjs from the 11e export dated ))(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})(?= by scripts\/import-necron-weapon-profiles\.mjs\.\n|\.\n)/;

export function matchesGeneratedWeapons(saved,current,revision){
 if(saved===current)return true;
 if(!datedHeader.test(saved)||current.match(datedHeader)?.[2]!==revision)return false;
 return saved.replace(datedHeader,'$1')===current.replace(datedHeader,'$1');
}

export function weaponTableNeedsUpdate(path,generated,revision){
 try{
  return !matchesGeneratedWeapons(readFileSync(path,'utf8'),generated,revision);
 }catch(error){
  if(error.code==='ENOENT')return true;
  throw error;
 }
}
