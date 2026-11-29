import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {CATALOG,newSelection,addSelectionUnit,removeSelectionUnit,validateSelection,type ArmySelection,type Faction} from './catalog';
import {DETACHMENTS_2026} from './edition-2026';
import {createBattle,validateBattleState,type BattleState} from './engine';
import {PROFILE_KEY,initialStore,updateProfile,createProfile,deleteProfile,type ProfileStore} from './profiles';
import {openSavedArmies,storeSavedArmies} from './saved-armies';
import {migrateSavedArmy} from './migrate-saved-army';
import {expandRoster,individualArmy,removeRosterInstance,autoAttachUnambiguousInstances} from './roster-instances';
import {eligibleUpgrades2026,selectUpgrade2026,upgradeName2026} from './upgrades-2026';
import {importList} from './list-import';
import {ReminderSheet} from './ReminderSheet';
import './style.css';

// Older single-army saves, read once as the fallback for the first saved army.
const storageKey='w40k-reminders-v2';
const completionStorageKey='w40k-reminders-completed-v1';
const armyStorageKey='w40k-reminders-army-v1';
function loadArmy():ArmySelection{try{const x=migrateSavedArmy(JSON.parse(localStorage.getItem(armyStorageKey)||'null'));return validateSelection(x)?x:newSelection();}catch{return newSelection();}}
function loadCompleted():string[]{try{const x=JSON.parse(localStorage.getItem(completionStorageKey)||'[]');return Array.isArray(x)?x.filter((v):v is string=>typeof v==='string').slice(-500):[];}catch{return [];}}
function loadBattle():BattleState{try{const x=JSON.parse(localStorage.getItem(storageKey)||'null');return validateBattleState(x)?x:createBattle();}catch{return createBattle();}}
function loadProfiles(){
  const fallback=()=>initialStore(loadArmy(),loadBattle(),loadCompleted());
  const serialized=localStorage.getItem(PROFILE_KEY);
  try{return openSavedArmies(JSON.parse(serialized??'null'),fallback);}
  catch{
    // Preserve the original if an interrupted write or an older version cannot be read.
    if(serialized&&!localStorage.getItem(PROFILE_KEY+'-recovery'))localStorage.setItem(PROFILE_KEY+'-recovery',serialized);
    return {store:fallback(),retained:[]};
  }
}
const FACTIONS=(Object.keys(CATALOG) as Faction[]).sort((a,b)=>a.localeCompare(b));
const label=(name:string)=>name==='Skysword Spearhead'?'Skyshroud Spearhead':name;

function ImportPanel({onImport}:{onImport:(army:ArmySelection,message:string)=>void}){
  const [text,setText]=useState('');
  const [faction,setFaction]=useState<Faction|''>('');
  const [error,setError]=useState('');
  const run=()=>{
    try{
      const result=importList(text,faction||undefined);
      const units=expandRoster(result.army).length;
      const notes=[
        result.unrecognized.length?'Not matched: '+result.unrecognized.join(', ')+'.':'',
        result.skipped.length?'Not applied: '+result.skipped.join(', ')+'.':'',
      ].filter(Boolean).join(' ');
      onImport(result.army,`Imported ${units} ${units===1?'unit':'units'} for ${result.army.faction}. ${notes}`.trim());
      setText('');setError('');
    }catch(cause){setError(cause instanceof Error?cause.message:'Could not read this list');}
  };
  return <section className="panel" aria-label="Import list"><h2>Import your list</h2>
    <p className="muted">Paste an export from the Warhammer 40,000 app or New Recruit, or just type one unit per line.</p>
    <textarea aria-label="Army list" rows={8} value={text} onChange={e=>setText(e.target.value)} placeholder={'Necrons\nAwakened Dynasty\n\nOverlord (85 Points)\n  • Enhancements: Veil of Darkness\nNecron Warriors (90 Points)'}/>
    <div className="unit-form"><label>Faction <select aria-label="Import faction" value={faction} onChange={e=>setFaction(e.target.value as Faction|'')}>
      <option value="">Detect from list</option>{FACTIONS.map(f=><option key={f}>{f}</option>)}</select></label>
      <button disabled={!text.trim()} onClick={run}>Import list</button></div>
    {error&&<p role="alert" className="error">{error}</p>}
  </section>;
}

function ArmyPanel({army,onChange}:{army:ArmySelection;onChange:(edit:(army:ArmySelection)=>ArmySelection)=>void}){
  const [unit,setUnit]=useState('');
  const detachments=DETACHMENTS_2026[army.faction]??[];
  const instances=army.instances?expandRoster(army):[];
  const roster=army.instances?instances.map(x=>({key:x.id,unit:x.unit,name:instances.filter(y=>y.unit===x.unit).length>1?x.id.replace('#',' #'):x.unit})):Object.entries(army.units).map(([name,count])=>({key:name,unit:name,name:count>1?count+' × '+name:name}));
  const remove=(key:string)=>onChange(s=>s.instances?removeRosterInstance(s,key):removeSelectionUnit(s,key));
  return <section className="panel" aria-label="Your army"><h2>Your army</h2>
    <div className="unit-form"><label>Faction <select aria-label="Army faction" value={army.faction} onChange={e=>{
      const faction=e.target.value as Faction;
      if(roster.length&&!window.confirm('Changing faction clears this army. Continue?'))return;
      onChange(()=>newSelection(faction));setUnit('');
    }}>{FACTIONS.map(f=><option key={f}>{f}</option>)}</select></label></div>
    {detachments.length>0&&<fieldset className="detachments"><legend>Detachments</legend>{detachments.map(det=><label key={det.name}>
      <input type="checkbox" checked={(army.detachments2026??[]).includes(det.name)} onChange={e=>onChange(s=>{
        const chosen=e.target.checked?[...(s.detachments2026??[]),det.name]:(s.detachments2026??[]).filter(n=>n!==det.name);
        // Drop enhancements that belonged to a detachment that is no longer chosen.
        const next={...s,detachments2026:chosen};
        const upgrades=Object.fromEntries(Object.entries(s.upgrades2026??{}).filter(([key,name])=>{
          const owner=expandRoster(s).find(x=>x.id===key)?.unit??key;
          return eligibleUpgrades2026(next,owner,key).some(u=>u.name===name);
        }));
        return {...next,upgrades2026:upgrades};
      })}/> {label(det.name)}</label>)}</fieldset>}
    <div className="unit-form"><label>Unit <select aria-label="Select unit" value={unit} onChange={e=>setUnit(e.target.value)}>
      <option value="">Select a unit…</option>{[...CATALOG[army.faction].units].sort((a,b)=>a.localeCompare(b)).map(u=><option key={u}>{u}</option>)}</select></label>
      <button disabled={!unit} onClick={()=>{onChange(s=>autoAttachUnambiguousInstances(addSelectionUnit(s.instances?s:individualArmy(s),unit,1)));setUnit('');}}>Add</button></div>
    {roster.length===0&&<p className="muted">No units yet. Import a list or add units above.</p>}
    {roster.map(entry=>{
      const upgrades=eligibleUpgrades2026(army,entry.unit,army.instances?entry.key:undefined);
      const current=army.instances?upgradeName2026(army,{id:entry.key,unit:entry.unit}):army.upgrades2026?.[entry.key];
      return <div className="unit" key={entry.key}><strong>{entry.name}</strong><div className="unit-actions">
        {upgrades.length>0&&<label>Enhancement <select aria-label={'Enhancement for '+entry.name} value={current??''} onChange={e=>onChange(s=>selectUpgrade2026(s,entry.key,e.target.value||null))}>
          <option value="">None</option>{upgrades.map(u=><option key={u.name}>{u.name}</option>)}</select></label>}
        <button className="secondary" aria-label={'Remove '+entry.name} onClick={()=>remove(entry.key)}>Remove</button></div></div>;
    })}
  </section>;
}

function App(){
  const [saved]=useState(loadProfiles);
  const [profiles,setProfiles]=useState<ProfileStore>(saved.store);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const profile=profiles.profiles.find(p=>p.id===profiles.activeId)!;
  useEffect(()=>{localStorage.setItem(PROFILE_KEY,storeSavedArmies(profiles,saved.retained));},[profiles,saved]);
  const editArmy=(edit:(army:ArmySelection)=>ArmySelection)=>{
    try{const army=edit(profile.army);setProfiles(s=>updateProfile(s,profile.id,{army}));setError('');}
    catch(cause){setError(cause instanceof Error?cause.message:'That change could not be made');}
  };
  return <main><header><h1>Warhammer 40K Reminders</h1><p>Every rule you need to remember, phase by phase, for your 11th-edition army.</p></header>
    <section className="panel"><div className="unit-form">
      <label>Army <select aria-label="Saved army" value={profile.id} onChange={e=>{const id=e.target.value;setProfiles(s=>({...s,activeId:id}));setMessage('');}}>
        {profiles.profiles.map(p=><option key={p.id} value={p.id}>{p.name} · {p.army.faction}</option>)}</select></label>
      <button className="secondary" disabled={profiles.profiles.length>=100} onClick={()=>{const name=window.prompt('Name your new army');if(name?.trim()){setProfiles(s=>createProfile(s,crypto.randomUUID(),name));setMessage('');}}}>New army</button>
      <button className="secondary" onClick={()=>{const name=window.prompt('Rename army',profile.name);if(name?.trim())setProfiles(s=>updateProfile(s,profile.id,{name:name.trim().slice(0,100)}));}}>Rename</button>
      <button className="secondary" disabled={profiles.profiles.length<2} onClick={()=>{if(window.confirm('Delete this saved army?')){setProfiles(s=>deleteProfile(s,profile.id));setMessage('');}}}>Delete</button>
    </div>{saved.retained.length>0&&<p role="status" className="muted">{saved.retained.length} older saved {saved.retained.length===1?'army':'armies'} could not be opened. The original data is kept.</p>}</section>
    <ImportPanel onImport={(army,text)=>{setProfiles(s=>updateProfile(s,profile.id,{army,completed:[]}));setMessage(text);setError('');}}/>
    {message&&<p role="status" className="panel">{message}</p>}
    <ArmyPanel army={profile.army} onChange={editArmy}/>
    {error&&<p role="alert" className="error">{error}</p>}
    <ReminderSheet key={profile.id} profile={profile} onCompleted={completed=>setProfiles(s=>updateProfile(s,profile.id,{completed}))}/>
  </main>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
