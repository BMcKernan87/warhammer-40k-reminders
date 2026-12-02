export function normalize(text:string):string {
  return text.normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[’‘`´]/g,"'").toLowerCase()
    .replace(/'/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}

// Printed manual cards sometimes omit the article or include their rules tags.
// Darkflight Pursuit's October card specifically spells the Upgrade tag "Upgarde".
export function enhancementLabelKey(name:string):string{
 const stripped=name.replace(/\s*\((?:aura|upgrade|upgarde)\)/gi,'').replace(/^\s*the\s+/i,'');
 // The manual and faction rules also differ in these two complete names.
 return normalize(stripped).replace(/^relocational optimiser$/,'prelocational optimiser')
  .replace(/^panoply of the cursed knights$/,'panoply of the cursed knight');
}

export const singular=(name:string)=>name.split(' ').map(word=>word.length>3?word
  .replace(/ies$/,'y').replace(/(ch|sh|ss|x|z)es$/,'$1').replace(/(?<!s)s$/,''):word).join(' ');
export const itemKey=(s:string)=>singular(normalize(s));
export const modelKey=(s:string)=>itemKey(s.replace(/\s+models?$/i,'')).replace(/\b(gun|boy|nob)z\b/g,'$1');
export interface Detail {text:string;indent:number}
export function countedDetail(text:string){
  const hit=text.trim().match(/^(\d+)\s*[x×]\s*(.+)$/i);
  return hit?{count:Number(hit[1]),name:hit[2].trim()}:{count:1,name:text.trim()};
}
export interface ModelGroup {name:string;size:number;items:Detail[]}
export function groupListedModels(details:readonly Detail[],roles:ReadonlySet<string>){
  const groups:ModelGroup[]=[],loose:Detail[]=[];
  let group:ModelGroup|undefined,indent=0;
  for(const detail of details){
    const {name,count}=countedDetail(detail.text);
    if(roles.has(modelKey(name))){
      group={name,size:count,items:[]};
      indent=detail.indent;
      groups.push(group);
    }else if(group&&detail.indent>indent)group.items.push(detail);
    else{group=undefined;loose.push(detail);}
  }
  return {groups,loose};
}
