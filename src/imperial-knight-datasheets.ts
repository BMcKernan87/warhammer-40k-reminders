import type {ArmySelection} from './catalog';
import {expandRoster,type RosterInstance} from './roster-instances';
import type {GeneratedReminder,ReminderWindow} from './generated-reminders';
import {PHASES} from './engine';
import {eligibleKnightUpgrades,superHeavyWalkerText} from './imperial-knight-detachments';
import {freebladeHost,isFreeblade} from './titan-support-data';
import {KNIGHT_TRAITS} from './imperial-knight-detachments.generated';
import {knightAllyFormations} from './knight-ally-formations';
import {knightWeaponCount} from './imperial-knight-loadouts';
import {IMPERIAL_KNIGHT_SHEETS} from './imperial-knights-data.generated';
import {KNIGHT_CARD_STATS} from './imperial-knight-weapon-data.generated';
import {equippedWeaponText} from './knight-card-rules';

const titanic=new Set(IMPERIAL_KNIGHT_SHEETS.filter(card=>card.keywords?.includes('TITANIC')).map(card=>card.unit));
const factionPack='https://assets.warhammer-community.com/eng_09-12_warhammer_40000_faction_pack_imperial_knights-wo4czeuoum-h6blilf4a0.pdf';
export function knightHasRangedWeapon(squad:RosterInstance):boolean{
  return KNIGHT_CARD_STATS[squad.unit]?.weapons.some(w=>w.phase==='Shooting'&&knightWeaponCount(squad,w.name)>0)??false;
}

type Timing=GeneratedReminder['timing'];
type Rule={name:string;windows:readonly ReminderWindow[];summary:string; timing?:Timing;turn?:GeneratedReminder['turn'];source?:string};
const shooting=['Shooting'] as const, attacks=['Shooting','Fight'] as const, fight=['Fight'] as const;
const movingAndShooting=['Movement','Shooting'] as const;
const duty=(name:string,windows:Rule['windows'],summary:string,timing?:Timing,turn?:GeneratedReminder['turn'],source?:string):Rule=>({name,windows,summary,timing,turn,source});

// These affect the selected Armiger model. The provider's own effect is separate.
const bondsman:Readonly<Record<string,Rule>>={
  'Knight Paladin':duty('Paladin’s Duty',attacks,'Its weapons gain Lethal Hits. Its melee weapons also gain Lance (+1 to Wound after charging).'),
  'Knight Errant':duty('Errant’s Duty',movingAndShooting,'It may re-roll its Advance roll. Its ranged weapons gain Assault, allowing assault shooting after Advancing.'),
  'Knight Warden':duty('Warden’s Duty',attacks,'Its weapons gain Sustained Hits 1 and its ranged weapons also gain Ignores Cover.'),
  'Knight Gallant':duty('Gallant’s Duty',['Charge','Fight'],'It may re-roll its Charge roll and its melee Hit rolls.'),
  'Knight Crusader':duty('Crusader’s Duty',shooting,'Add 1 to Hit rolls for its ranged attacks.'),
  'Knight Preceptor':duty('Mentor',attacks,'Against this Preceptor’s current quarry the selected Armiger may re-roll its Wound rolls.'),
  'Knight Defender':duty('Defender’s Duty',['Movement','Shooting','Fight'],'Subtract 1 from the Damage of each attack allocated to it.'),
  'Cerastus Knight Acheron':duty('Acheron’s Duty',fight,'At the start of either Fight phase, enemy units engaged with any affected models take one Battle-shock test with −1 to the result.','start'),
  'Cerastus Knight Atrapos':duty('Atrapos’ Duty',attacks,'Against a Titanic or Towering model it may re-roll both Hit and Wound rolls.'),
  'Cerastus Knight Castigator':duty('Castigator’s Duty',shooting,'Its ranged weapons gain Sustained Hits 1 and improve their AP by 1.'),
  'Cerastus Knight Lancer':duty('Lancer’s Duty',['Movement','Charge'],'It can declare a charge in a turn in which it Advanced.'),
  'Questoris Knight Magaera':duty('Magaera’s Duty',shooting,'When it shoots the closest eligible target, improve that attack’s Strength and AP by 1.'),
  'Questoris Knight Styrix':duty('Styrix’s Duty',attacks,'After it has shot or fought, select one enemy unit it hit. That enemy takes a Battle-shock test with −1 to the result.')
};

const snapDuties:Readonly<Record<string,string>>={
 'Knight Warden':'Its ranged attacks gain Ignores Cover. Snap shots cannot score Critical Hits to trigger Sustained Hits.',
 'Knight Preceptor':'Against the Preceptor’s current quarry, re-roll the Armiger’s Wound rolls.',
 'Cerastus Knight Atrapos':'Against a Titanic or Towering model, re-roll Wound rolls. Snap shooting prohibits Hit re-rolls.',
 'Cerastus Knight Castigator':'Improve the AP of its ranged attacks by 1. Snap shots cannot trigger Sustained Hits.',
 'Questoris Knight Magaera':'Against the closest eligible target, improve the Strength and AP of its ranged attacks by 1.',
 'Questoris Knight Styrix':'After shooting, choose one enemy unit hit by the Armiger. It takes a Battle-shock test at −1.'
};
const personal:Readonly<Record<string,Rule[]>>={
  'Knight Paladin':[duty('Seasoned Noble',shooting,'Improve ranged AP by 1 when targeting the closest eligible enemy.')],
  'Knight Errant':[duty('Aggressive Assault',shooting,'Add 1 to ranged Hit rolls against the closest eligible enemy.')],
  'Knight Warden':[duty('Thin Their Ranks',shooting,'Ranged attacks gain Devastating Wounds against units with neither Monster nor Vehicle.')],
  'Knight Gallant':[duty('Martial Pride',fight,'When consolidating, add 3″ to the move if the unit can end engaged with an enemy.')],
  'Knight Crusader':[duty('Punishing Salvoes',movingAndShooting,'If the model remains stationary in your Movement phase, its ranged weapons gain Sustained Hits 1 until your turn ends.')],
  'Knight Preceptor':[duty('Exemplar of the Code',['Pre-battle'],'At the start of the battle, choose an enemy unit as this model’s quarry. When that quarry is destroyed, you may choose a new enemy unit.','start'),duty('Exemplar of the Code',attacks,'This Preceptor may re-roll Wound rolls against its current quarry. When the quarry is destroyed you may replace it.')],
  'Knight Destrier':[duty('Ram Jets',['Movement'],'When selected for a Normal move or Advance, add D3″ to Move for the phase.'),duty('Saturation Fire',shooting,'Ranged attacks ignore cover if the target is within range of an objective.')],
  'Knight Castellan':[duty('Titan Hunter',shooting,'When a ranged attack from this model is allocated to a Monster or Vehicle model, you may re-roll its Damage roll.')],
  'Knight Valiant':[duty('Thundershock',shooting,'In your Shooting phase, when targeting with the thundercoil harpoon, roll once for its target and each other enemy within 6″ of that target. Each 4+ deals D3 mortal wounds to that unit after all attacks against the target resolve.')],
  'Cerastus Knight Acheron':[duty('Searing Flames',shooting,'After this model shoots in your Shooting phase, select an enemy unit hit by its Acheron flame cannon. Deny that unit cover for the rest of the phase.')],
  'Cerastus Knight Atrapos':[duty('Macro-extinction Protocols',attacks,'Add 1 to Hit against Monster or Vehicle units. If that target is also Titanic or Towering, add 1 to Wound.')],
  'Cerastus Knight Castigator':[duty('Storm of Bolts',shooting,'In your Shooting phase, after this model shoots, select a non-Monster, non-Vehicle enemy unit it hit. That enemy takes −1 to Hit until your next turn starts, while this Knight remains on the battlefield.')],
  'Cerastus Knight Lancer':[duty('Shock Charge',['Charge'],'This model may use Crushing Impact for 0 CP, including after another unit used it this phase.',undefined,'either')],
  'Questoris Knight Magaera':[duty('Repair Auto-simulacra',['Command'],'At the end of your Command phase this Knight regains up to D3 lost wounds.','end')],
  'Questoris Knight Styrix':[duty('Grav-pinned',shooting,'In your Shooting phase, enemy Infantry hit by this model’s graviton crusher have −2 Move and −2 to Charge rolls until the end of the opponent’s next turn.')],
  'Acastus Knight Porphyrion':[duty('A Class of Their Own',['Pre-battle'],'This Character cannot be given Enhancements.',undefined,undefined,factionPack),duty('Bastion of Firepower',movingAndShooting,'After remaining stationary, the model’s ranged weapons have Lethal Hits for the rest of the turn.')],
  'Acastus Knight Asterius':[duty('A Class of Their Own',['Pre-battle'],'This Character cannot be given Enhancements.',undefined,undefined,factionPack),duty('Sunderer of Fortresses',attacks,'Add 1 to Strength and Damage against a Vehicle, or 2 to both against a Fortification instead.')],
  'Armiger Helverin':[duty('Suppression Protocols',shooting,'In your Shooting phase, after shooting, select one non-Monster, non-Vehicle enemy hit by an Armiger autocannon. Its attacks take −1 to Hit until the start of your next turn.')],
  'Armiger Warglaive':[duty('Impetuous Glory',['Charge','Fight'],'If the Warglaive charged this turn, its reaper chain-cleaver gains +1 Attack on strike or +2 Attacks on sweep until turn end.',undefined,'either')],
  'Armiger Moirax':[duty('Protection Protocols',['Charge'],'At the end of the enemy Charge phase, this unit can use Heroic Intervention at −1 CP even after another use. Its use leaves other units eligible for that Stratagem.','end','opponent')],
  'Canis Rex':[duty('Tactical Leader',PHASES,'Once per battle round for your army, when a Core Stratagem targets this unit, reduce that use’s CP cost by 1.',undefined,'either',factionPack),duty('Chainbreaker',PHASES,'Once per battle at the start of either player’s phase, clear Battle-shock from one friendly Imperium unit within 12″ of Canis Rex.','start','either')],
  'Skitarii Rangers':[duty('Objective Scouted',['Command'],'At the end of your Command phase, an objective you control within range of this unit stays yours until the opponent beats your Level of Control at a phase end.','end')],
  'Skitarii Vanguard':[duty('Rad-saturation (Aura)',PHASES,'Enemy units without the Vehicle keyword within 3″ of this unit subtract 1 from their models’ OC.',undefined,'either')],
  'Tech-priest Dominus':[duty('Data-spike',fight,'At the start of either Fight phase choose an enemy Vehicle engaged with this model’s unit. On a 4+ it suffers D6 mortal wounds and worsens its melee Weapon Skill by 1 for the phase.','start')],
};

export function imperialKnightDatasheetReminders(army:ArmySelection,roster:readonly RosterInstance[]):GeneratedReminder[]{
  const native=army.faction==='Imperial Knights';
  if(!native&&!freebladeHost(army.faction))return [];
  const output:GeneratedReminder[]=[];
  const allowed=(unit:string)=>!!KNIGHT_CARD_STATS[unit]&&unit!=='Sir Hekhtur'&&(native
    ? (!/^(?:Skitarii|Tech-priest)/.test(unit)||!!army.detachments2026?.includes('Questor Forgepact'))
    : isFreeblade(unit));
  const eligible=roster.filter(s=>(s.models??1)>0&&allowed(s.unit));
  const original=new Map([...expandRoster(army),...eligible].filter(s=>allowed(s.unit)).map(s=>[s.id,s]));
  const armigers=eligible.filter(s=>s.unit.startsWith('Armiger ')).map(s=>s.id);
  const living=new Map(eligible.map(s=>[s.id,s]));
  const formations=knightAllyFormations(army,eligible);
  for(const s of eligible){
    const stats=KNIGHT_CARD_STATS[s.unit];
    const thundercharge=s.unit==='Knight Destrier'&&knightWeaponCount(s,'Thundershock spear')>0&&knightWeaponCount(s,'Bellatus reaper chainsword')>0;
    const chosen=army.upgrades2026?.[s.id]??army.upgrades2026?.[s.unit];
    const enhancement=chosen&&eligibleKnightUpgrades(army,s.unit).find(o=>o.name===chosen)?.name;
    const meleeAttackBonuses=[];
    if(thundercharge)meleeAttackBonuses.push({name:'Thundercharge',amount:2});
    if(enhancement==='Bringer of Justice')meleeAttackBonuses.push({name:enhancement,amount:2});
    const group=formations.byMember.get(s.id)!,root=group.root,formation=group.members;
    const omnispex=formation.some(m=>knightWeaponCount(m,'Omnispex')>0);
    const manipulus=formation.find(m=>m.unit==='Tech-priest Manipulus'&&group.leaders.has(m.id));
    const marshal=formation.find(m=>m.unit==='Skitarii Marshal'&&group.leaders.has(m.id));
    const emit=(name:string,window:ReminderWindow,summary:string,timing:Timing='during',targets:string[]=[s.id],source=stats.source,turn?:GeneratedReminder['turn'])=>{
      output.push({id:['11e-knight-card',s.id,name,window].join(':'),title:s.id+' · '+name,window,timing,turn,summary,units:targets,source,origin:'unit'});
    };
    const rule=(r:Rule)=>{for(const window of r.windows)emit(r.name,window,r.summary,r.timing,[s.id],r.source??stats.source,r.turn??(window==='Fight'||window==='Pre-battle'?'either':'own'))};
    for(const r of personal[s.unit]??[])rule(r);
    if(!native&&KNIGHT_TRAITS.some(t=>t.unit===s.unit&&t.walker))emit('Super-heavy Walker','Movement',superHeavyWalkerText,'during',[s.id],factionPack,'own');
    if(stats.save){
      const windows:ReminderWindow[]=stats.rangedSave?['Movement','Shooting']:['Movement','Shooting','Fight'];
      for(const window of windows)emit('Invulnerable save',window,'When an eligible '+(stats.rangedSave?'ranged ':'')+'attack is allocated to this model, you may use its '+stats.save+'+ invulnerable save.'+(window==='Movement'?' Applies to incoming shooting reactions.':''));
    }
    if(stats.demise)for(const window of PHASES)emit('Deadly Demise '+stats.demise,window,'When this model is destroyed, after any emergency disembarkation roll D6. On a 6 every unit within 6″ suffers '+stats.demise+' mortal wounds. Roll random damage separately per unit.');
    if(stats.damage)for(const window of PHASES)emit('Damaged',window,'At 1–'+stats.damage.threshold+' wounds remaining, subtract '+stats.damage.oc+' from this model’s OC and subtract 1 from its Hit rolls.'+(window==='Movement'?' Fire Overwatch uses unmodified Hit rolls.':''),'during',[s.id],stats.source,'either');
    for(const window of ['Movement','Shooting','Fight'] as const){
      const snap=window==='Movement';
      if(snap&&titanic.has(s.unit))continue;
      const phase=window==='Fight'?'Fight':'Shooting';
      const descriptions=equippedWeaponText(s,stats,phase,snap,knightWeaponCount,{
        meleeAttackBonuses,ignoresCover:omnispex||enhancement==='Hunter’s Eye',lethalHits:!!manipulus
      });
      if(!descriptions)continue;
      const context:string[]=[];
      if(snap)context.push('When firing Overwatch at the end of the opponent’s Movement phase:');
      if(phase==='Shooting'&&omnispex)context.push('While the Omnispex bearer in '+root.id+' survives, these ranged weapons ignore cover.');
      if(manipulus&&!snap)context.push(manipulus.id+' · Galvanic Field grants Lethal Hits to its surviving formation.');
      if(marshal&&!snap)context.push(marshal.id+' · Control Edict allows re-rolling Hit rolls for these attacks.');
      if(s.unit==='Armiger Warglaive'&&phase==='Fight'){
        const charged=stats.weapons.filter(w=>w.phase==='Fight'&&knightWeaponCount(s,w.name)&&w.name.startsWith('Reaper chain-cleaver')).map(w=>{
          const printed=Number(w.statline?.match(/^A (\d+),/)?.[1]);
          const bonus=w.name.endsWith(' – strike')?1:2;
          return w.name+' A '+(printed+bonus)+' (printed '+printed+' + '+bonus+')';
        });
        context.push('Impetuous Glory only after this model charged this turn: '+charged.join(', ')+'. Otherwise use the printed Attacks.');
      }
      emit(phase==='Fight'?'Melee weapon profiles':'Ranged weapon profiles',window,[...context,descriptions].join(' '),snap?'end':'during',[s.id],stats.weaponSource??stats.source,snap?'opponent':phase==='Fight'?'either':'own');
    }
    if(thundercharge)emit('Thundercharge','Fight','With both the thundershock spear and bellatus reaper chainsword equipped, add 2 to this model’s melee weapon Attacks.');
    if((s.unit==='Knight Castellan'||s.unit==='Knight Valiant')&&armigers.length)for(const window of PHASES)emit('Ion Aegis (Aura)',window,'A friendly Armiger model within 6″ of this model has Feel No Pain 6+. Eligible models: '+armigers.join(', ')+'.','during',armigers,factionPack,'either');
    if(s.unit==='Knight Defender'){
      const targets=eligible.filter(t=>t.id!==s.id&&!/^(?:Skitarii|Tech-priest)/.test(t.unit)).map(t=>t.id);
      if(targets.length)for(const window of movingAndShooting)emit('Selfless Protector',window,'If at least one attacking model cannot fully see the Imperial Knights model because of this Defender, that target model gets cover and a 4+ invulnerable save against that ranged attack. Eligible models: '+targets.join(', ')+'.','during',targets);
    }
    if(s.unit==='Canis Rex'){
      const pilotStats=KNIGHT_CARD_STATS['Sir Hekhtur'],pilot=pilotStats.source;
      for(const window of ['Movement','Shooting','Fight'] as const){
        const snap=window==='Movement',phase=window==='Fight'?'Fight':'Shooting';
        const profiles=equippedWeaponText(s,pilotStats,phase,snap,()=>1);
        const timing=snap?'After a legal Fire Overwatch selection at the end of enemy Movement, use snap shooting. ':'';
        emit('Sir Hekhtur · '+(phase==='Fight'?'melee':'ranged')+' weapon profiles',window,'Only while Sir Hekhtur is alive on foot after Canis Rex was destroyed. '+timing+profiles,snap?'end':'during',[s.id],pilot,snap?'opponent':phase==='Fight'?'either':'own');
      }
      for(const window of PHASES)emit('Sir Hekhtur · emergency disembarkation',window,'If Canis Rex is destroyed, the pilot must make an Emergency Disembarkation. The Canis Rex model and unit are not considered destroyed or to have left the battlefield until Sir Hekhtur is also destroyed. While the pilot is on foot, only your Core Stratagems may target him.','during',[s.id],factionPack);
      for(const window of movingAndShooting)emit('Sir Hekhtur · Lone Operative',window,'If the pilot has disembarked and is alive, enemy models outside 12″ cannot see him or target him with indirect shooting. His pistol can be used for close-quarters shooting.','during',[s.id],pilot);
    }
    if(s.unit==='Skitarii Rangers'&&formation.length===1)emit('Scouts 6″','Pre-battle','In Resolve Pre-battle Abilities, if wholly in your deployment zone Scout up to 6″ and finish more than 8″ horizontally from enemies, or enter your own deployment zone from Strategic Reserves.');
    if(knightWeaponCount(s,'Enhanced data-tether'))for(const window of PHASES)emit('Enhanced data-tether',window,'When a surviving bearer’s unit is targeted by your Stratagem, roll D6. Gain 1 CP on 5+.');
    if(knightWeaponCount(s,'Omnispex'))for(const window of movingAndShooting)emit('Omnispex',window,'While the bearer is alive, ranged weapons in its unit have Ignores Cover. Formation: '+formation.map(m=>m.id).join(', ')+'.',window==='Movement'?'end':'during',formation.map(m=>m.id),stats.source,window==='Movement'?'opponent':'own');
    if(s.unit==='Skitarii Marshal'){
      const targets=formations.groups.filter(f=>f.members.some(m=>m.unit.startsWith('Skitarii '))).map(f=>f.root.id);
      for(const window of PHASES)emit('Servo-skull Uplink',window,'Once per battle, at the start of a phase, clear Battle-shock on one friendly Skitarii unit within 6″ of this model. Candidates: '+targets.join(', ')+'.','start',targets,stats.source,'either');
    }
    if(s.unit==='Tech-priest Manipulus')for(const window of PHASES)emit('Defend the Divine Work',window,'Once per battle at the start of any phase, all models in this unit gain a 4+ invulnerable save until phase end. Unit: '+root.id+'.','start',[root.id],stats.source,'either');
    if(group.leaders.has(s.id)){
      const joined=' This applies while leading the original formation. If the Bodyguard is destroyed, surviving Leader and Support models retain it. If an attack destroys the source, keep the benefit until the attacking unit finishes its attacks.';
      if(s.unit==='Tech-priest Dominus')for(const window of PHASES)emit('Lord of the Machine Cult',window,'Every model in this formation has Feel No Pain 5+.'+joined,'during',[root.id],stats.source,'either');
      if(s.unit==='Tech-priest Manipulus')for(const window of attacks)emit('Galvanic Field',window,'The formation’s weapons have Lethal Hits.'+joined,'during',[root.id],stats.source,window==='Fight'?'either':'own');
      if(s.unit==='Skitarii Marshal')for(const window of attacks)emit('Control Edict',window,'The formation may re-roll its Hit rolls.'+joined,'during',[root.id],stats.source,window==='Fight'?'either':'own');
    }
  }
  for(const origin of original.values()){
    const helverin=origin.unit==='Armiger Helverin'&&knightWeaponCount(origin,'Armiger autocannon')>0;
    const castigator=origin.unit==='Cerastus Knight Castigator'&&living.has(origin.id);
    const styrix=origin.unit==='Questoris Knight Styrix'&&knightWeaponCount(origin,'Graviton crusher')>0;
    if(!helverin&&!castigator&&!styrix)continue;
    const continuation=(name:string,window:ReminderWindow,turn:GeneratedReminder['turn'],summary:string)=>
      output.push({id:['11e-knight-card',origin.id,name,window].join(':'),title:origin.id+' · '+name,window,turn,timing:'during',summary,source:KNIGHT_CARD_STATS[origin.unit].source,units:[origin.id],origin:'unit'});
    if(styrix){
      const trigger='For enemy Infantry already hit by this graviton crusher in your Shooting phase, ';
      const duration=' through the end of the opponent’s next turn, even if this Styrix is destroyed.';
      continuation('Grav-pinned · enemy movement','Movement','opponent',trigger+'subtract 2″ from its Move characteristic'+duration);
      continuation('Grav-pinned · enemy charges','Charge','either',trigger+'subtract 2 from its Charge rolls, including a charge on your turn'+duration);
    }else{
      const name=(helverin?'Suppression Protocols':'Storm of Bolts')+' · suppressed attacks';
      const condition=helverin?'For a non-Monster, non-Vehicle enemy selected after an Armiger autocannon hit in your Shooting phase, ':'While this Castigator remains on the battlefield, for a non-Monster, non-Vehicle enemy selected after it hit in your Shooting phase, ';
      const effect=condition+'subtract 1 from its attack Hit rolls until the start of your next turn.'+(helverin?' Suppression continues if the Helverin is destroyed.':'');
      continuation(name,'Movement','either',effect+' Snap shots use an unmodified Hit roll.');
      continuation(name,'Shooting','opponent',effect);
      continuation(name,'Fight','either',effect);
    }
  }
  if(native&&armigers.length){
    // A bond is granted in Command and has a fixed duration independent of the provider.
    for(const provider of original.values()){
      const duty=bondsman[provider.unit];
      if(!duty)continue;
      const source=KNIGHT_CARD_STATS[provider.unit].source,condition='Only for an Armiger selected for this Knight’s Bondsman ability, until the start of your next Command phase. The bond continues if the provider is destroyed. ';
      const name=duty.name+' (Bondsman)';
      const row=(title:string,window:ReminderWindow,turn:GeneratedReminder['turn'],timing:Timing,text:string)=>
        output.push({id:['11e-knight-card',provider.id,title,window].join(':'),title:provider.id+' · '+title,window,turn,timing,summary:condition+text+' Eligible Armigers: '+armigers.join(', ')+'.',units:armigers,source,origin:'unit'});
      for(const window of duty.windows){
        const defence=provider.unit==='Knight Defender';
        const either=defence||window==='Fight'||window==='Charge'&&provider.unit==='Knight Gallant';
        row(name,window,either?'either':'own',duty.timing??'during',duty.summary);
      }
      if(snapDuties[provider.unit])row(name+' · Fire Overwatch','Movement','opponent','end',snapDuties[provider.unit]);
    }
  }
  return output;
}
