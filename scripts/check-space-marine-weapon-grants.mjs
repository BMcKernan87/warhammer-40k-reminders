import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {loadExport} from './import-wahapedia-11e.mjs';

const {tables,hashes}=await loadExport();
const words=value=>String(value??'').toLowerCase().replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const key=s=>words(s).replace(/[^a-z0-9]/g,'');
const specs={
 Captain:{name:'Finest Hour',printed:/once per battle.*selected to fight.*this model.s melee attacks.*\+3 a.*devastating wounds/},
 Lieutenant:{name:'Tactical Precision',printed:/this unit.s attacks.*lethal hits.*non.monster.vehicle/},
 'Lieutenant In Phobos Armour':{name:'Tactical Precision',printed:/this unit.s attacks.*lethal hits.*non.monster.vehicle/},
 'Librarian In Terminator Armour':{name:'Thunderous Force',printed:/your shooting phase.*not battle.shocked.*psychic roll.*unit.s ranged attacks.*\+6/},
};
const server=await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const [catalog,roster,sheet,muster,findings]=await Promise.all(['catalog','roster-instances','reminders-11th','space-marines-muster-data','roster-findings'].map(n=>server.ssrLoadModule('/src/'+n+'.ts')));
 const source=tables.Source.find(s=>s.id==='000000139'&&s.edition==='11');
 assert(source,'current Space Marines source');
 const native=tables.Datasheets.filter(d=>d.faction_id==='SM');
 const byId=new Map(native.map(c=>[c.id,c]));
 const effects=(id,title,phase,army)=>sheet.generate11thReminders(army).find(r=>r.title===id+' · '+title&&r.window===phase)?.summary??'';
 let joined=0;
 for(const [unit,spec] of Object.entries(specs)){
  const card=native.find(c=>key(c.name)===key(unit)&&c.source_id===source.id);
  assert(card,unit+' edition and identity');
  const printed=tables.Datasheets_abilities.filter(a=>a.datasheet_id===card.id);
  const ability=printed.find(p=>words(p.name).startsWith(words(spec.name)));
  assert(ability,unit+' / '+spec.name);
  assert.match(words(ability.name)+' '+words(ability.description),spec.printed);
  if(unit==='Librarian In Terminator Armour'){
   const might=printed.find(p=>words(p.name).startsWith('might of heroes'));
   assert.match(words(might?.description),/fight phase.*not battle.shocked.*psychic roll.*melee attacks.*\+2 s/);
  }
  const links=tables.Datasheets_leader.filter(l=>l.leader_id===card.id).map(l=>byId.get(l.attached_id)).filter(Boolean);
  assert(links.length,unit+' printed bodyguards');
  for(const target of links){
   const det=/deathwatch|kill team/i.test(target.name)?'Black Spear Task Force':target.name==='Victrix Honour Guard'?'Blade of Ultramar':'Devastator Brethren';
   const base={...catalog.newSelection('Space Marines'),detachments2026:[det]};
   const body=muster.spaceMarineMusterUnits(base).find(n=>key(n)===key(target.name));
   if(!body)continue; // A chapter-exclusive card is not a generic or Deathwatch detachment selection.
   const character=unit.startsWith('Lieutenant')?'Captain':unit;
   const selected=roster.individualArmy({...base,units:{[character]:1,[unit]:1,[body]:1},warlordId:character+'#1'});
   const a=roster.setInstanceAttachment(selected,unit+'#1',body+'#1');
   const errors=findings.rosterFindings(a).filter(f=>f.severity==='error');
   assert.deepEqual(errors,[],unit+' and '+body+' in '+det);
   const bearer=unit+'#1',recipient=body+'#1';
   if(unit==='Captain'){
    assert(effects(bearer,'Melee weapon profiles','Fight',a).includes('only Captain#1 gains Devastating Wounds'),body+' did not enable actual Captain profile');
    assert(!effects(recipient,'Melee weapon profiles','Fight',a).includes('Finest Hour'),body+' gained a bearer-only effect');
   }else if(unit.startsWith('Lieutenant')){
    assert(effects(recipient,'Melee weapon profiles','Fight',a).includes('Tactical Precision')||effects(recipient,'Melee weapon profiles','Fight',a).includes('Lethal Hits (against targets with neither Monster nor Vehicle'),body+' has no granted melee effect');
    assert(!effects(recipient,'Ranged weapon profiles','Movement',a).includes('Tactical Precision'),body+' snap shots cannot generate Critical Hits');
   }else{
    assert(effects(recipient,'Melee weapon profiles','Fight',a).includes('Might of Heroes if used'),body+' missing adjusted Strength');
    const guns=effects(recipient,'Ranged weapon profiles','Shooting',a);
    if(guns)assert(guns.includes('Thunderous Force if used'),body+' missing adjusted range');
    assert(!effects(recipient,'Ranged weapon profiles','Movement',a).includes('Thunderous Force'),body+' used psychic shooting in enemy Movement');
   }
   joined++;
  }
 }
 assert(joined>=20,'expected coverage of generic and chapter-specific printed recipients, found '+joined);
 console.log('Five current named effects across four Space Marine cards exercised with '+joined+' legal attached formations. Export '+tables.Last_update[0].last_update+'; Datasheets_abilities SHA-256 '+hashes.Datasheets_abilities+'.');
}finally{await server.close();}
