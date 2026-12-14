import type {ArmySelection} from './catalog';
import type {GeneratedReminder,ReminderWindow} from './generated-reminders';
import {expandRoster,type RosterInstance} from './roster-instances';
import {knightAllyFormations} from './knight-ally-formations';
import {KNIGHT_CARD_STATS} from './imperial-knight-weapon-data.generated';
import {knightWeaponCount} from './knight-loadouts';
import {IMPERIAL_KNIGHT_SHEETS} from './imperial-knights-data.generated';
import {KNIGHT_STRATAGEMS,KNIGHT_TRAITS,KNIGHT_UPGRADES} from './imperial-knight-detachments.generated';

const source='https://assets.warhammer-community.com/eng_09-12_warhammer_40000_faction_pack_imperial_knights-wo4czeuoum-h6blilf4a0.pdf';
export const superHeavyWalkerText='When making a Normal, Advance or Fall Back move, this model can move through enemy models other than Titanic models. It can move horizontally through terrain sections 4″ or less in height. Before moving, you can give all models in this unit the Mobile keyword until the move ends; after the move, roll one D6 and on a 1 this unit suffers D3 mortal wounds.';
const norm=(s:string)=>s.replace(/[‑–]/g,'-').replaceAll('’',"'").toLowerCase();
const traits=new Map(KNIGHT_TRAITS.map(t=>[norm(t.unit),t]));
const phases=['Command','Movement','Shooting','Charge','Fight'] as const;
const attacks=['Shooting','Fight'] as const;
type Turn='own'|'opponent'|'either';
const forgeAllies=new Set(['tech-priest dominus','tech-priest manipulus','skitarii marshal','skitarii rangers','skitarii vanguard']);
export function eligibleKnightUpgrades(army:ArmySelection,unit:string){
 if(army.faction!=='Imperial Knights')return [];
 if(unit==='Acastus Knight Asterius'||unit==='Acastus Knight Porphyrion')return [];
 const selected=new Set(army.detachments2026?.map(norm));
 return KNIGHT_UPGRADES.filter(u=>selected.has(norm(u.detachment))&&u.units.includes(norm(unit)));
}

const strategicCommanders=new Set([
 'Acastus Knight Asterius','Acastus Knight Porphyrion','Canis Rex','Cerastus Knight Acheron','Cerastus Knight Atrapos','Cerastus Knight Castigator','Cerastus Knight Lancer',
 'Knight Castellan','Knight Crusader','Knight Defender','Knight Errant','Knight Gallant','Knight Paladin','Knight Preceptor','Knight Valiant','Knight Warden','Questoris Knight Magaera','Questoris Knight Styrix',
 'Tech-priest Dominus','Tech-priest Manipulus'
]);

function knightGroups(army:ArmySelection,roster:readonly RosterInstance[]){
 const native=roster.filter(s=>traits.get(norm(s.unit))?.chivalric);
 const titanic=native.filter(s=>traits.get(norm(s.unit))!.walker);
 const armiger=native.filter(s=>s.unit.startsWith('Armiger '));
 const bondsman=native.filter(s=>traits.get(norm(s.unit))!.bondsman);
 const members=roster.filter(s=>forgeAllies.has(norm(s.unit))&&(s.models??1)>0);
 const allies=knightAllyFormations(army,members).groups.map(f=>f.root);

 return {native,titanic,armiger,bondsman,allies,
  priests:members.filter(s=>norm(s.unit).startsWith('tech-priest')),
  dominus:native.filter(s=>s.unit==='Knight Castellan'||s.unit==='Knight Valiant'),
  feet:native.filter(s=>traits.get(norm(s.unit))!.feet),
  partners:armiger.length?bondsman:[],
  bonded:bondsman.length?armiger:[],
  vengeance:titanic.length?allies:[]
 };
}
type Scope=keyof ReturnType<typeof knightGroups>;
type Strat={scope:Scope; cue:string};
// Indexed by the export ID because the two Full Tilt Stratagems have different costs, effects and targets.
const effects:Record<typeof KNIGHT_STRATAGEMS[number]['id'],Strat>={
 '000011005002':{scope:'dominus',cue:'When selected to move, the Dominus gains 2″ Move.'},
 '000011005003':{scope:'dominus',cue:'When an engaged Dominus is selected to shoot, its Blast attacks lose Blast and gain one attack.'},
 '000011005004':{scope:'dominus',cue:'After this Dominus shoots, one enemy unit it hit takes a Battle-shock roll at −1.'},
 '000010756003':{scope:'native',cue:'Before the unit attacks, it gains re-rolls of Hit and Wound rolls of 1 for the phase whenever no other friendly unit is within 9″ of it.'},
 '000010756002':{scope:'native',cue:'On destruction, Deadly Demise inflicts its mortal wounds on 4+. Add 1 to that roll for an Armiger.'},
 '000010756006':{scope:'native',cue:'After enemy target selection, incoming attacks stronger than this unit’s Toughness suffer −1 to Wound for the phase.'},
 '000010756005':{scope:'native',cue:'Before shooting, ignore the engaged Hit penalty this phase. Blast can target an enemy engaged with this unit if no other friendly unit is engaged with that enemy. Each unmodified Hit roll of 1 with such a Blast attack inflicts a mortal wound on the firing unit after its attacks.'},
 '000010756007':{scope:'armiger',cue:'Place an unengaged Armiger within 9″ of a battlefield edge into Strategic Reserves.'},
 '000010756004':{scope:'native',cue:'If the unit Advances this phase, use +6″ Move in place of its Advance roll. Armigers and Destriers use +9″ instead.'},
 '000010498002':{scope:'native',cue:'Before attacking, score Critical Hits on an unmodified 5+ against enemy units on your defensive line for the rest of this phase.'},
 '000010498006':{scope:'titanic',cue:'Before shooting with a Titanic Knight on your defensive line that Remained Stationary this turn, its ranged weapons gain Sustained Hits 2 this phase.'},
 '000010498004':{scope:'native',cue:'Before fighting with an engaged Knight on your defensive line, re-roll its Hit rolls this phase.'},
 '000010498005':{scope:'native',cue:'Choose up to two Knight units that have not been selected to move. Add 3″ to their Move this phase.'},
 '000010498007':{scope:'titanic',cue:'Choose a Titanic Knight on your defensive line. Each enemy that declares it a charge target this phase takes Battle-shock at −1.'},
 '000010498003':{scope:'native',cue:'After an enemy selects a unit on your defensive line as a target, incoming attacks stronger than that unit’s Toughness suffer −1 to Wound for the phase.'},
 '000009762004':{scope:'allies',cue:'When this Mechanicus unit is selected to Advance or Fall Back, that move does not prevent it from starting an action.'},
 '000009762003':{scope:'vengeance',cue:'After an enemy destroys a Titanic Knight, choose a friendly Adeptus Mechanicus unit. Mark the attacker for the rest of the battle. All friendly Adeptus Mechanicus units re-roll Wound rolls against it.'},
 '000009762002':{scope:'native',cue:'When the Knight suffers a mortal wound, it gains Feel No Pain 5+ against mortal wounds.'},
 '000010503006':{scope:'titanic',cue:'Immediately after the Titanic Knight Falls Back, it may shoot and declare a charge for the remainder of this turn.'},
 '000010503007':{scope:'titanic',cue:'The Titanic Knight may declare a charge this turn even if it Advanced.'},
 '000010503002':{scope:'titanic',cue:'After enemy target selection, the targeted Titanic Knight gains Feel No Pain 6+ for this phase.'},
 '000010503003':{scope:'titanic',cue:'Before attacking, add 1 to Hit and Wound rolls against Monster, Titanic or Walker units this phase.'},
 '000010503004':{scope:'titanic',cue:'Immediately before the Titanic Knight Consolidates, allow an additional 3″ of consolidation this phase if it can end engaged with an enemy.'},
 '000010503005':{scope:'titanic',cue:'Choose a Titanic Knight in range of an objective you control. Your control there is at least 5 until your opponent has greater control there at the end of a phase.'},
 '000010507003':{scope:'bonded',cue:'After a Titanic Bondsman shoots, target it and at least one Armiger under its Bondsman ability. Choose one enemy it hit. The selected Armigers improve AP by 1 when attacking that enemy this phase.'},
 '000010507005':{scope:'armiger',cue:'One Armiger gains Rapid Fire 1 on its ranged weapons this phase. Alternatively target a Titanic Bondsman and one or more Armigers affected by its ability to grant the benefit to those Armigers.'},
 '000010507002':{scope:'armiger',cue:'Choose an enemy. One Armiger adds 1 to melee Hit rolls against it this phase, or choose a Titanic Bondsman and at least one Armiger affected by it to apply the bonus to those Armigers.'},
 '000010507006':{scope:'armiger',cue:'After enemy target selection, worsen the AP of attacks targeting this Armiger by 1 for the phase.'},
 '000010507004':{scope:'armiger',cue:'One Armiger can shoot after Falling Back this phase. Alternatively target a Titanic Bondsman and one or more Armigers affected by it to grant the benefit to those Armigers.'},
 '000010507007':{scope:'armiger',cue:'Target one Armiger, or a Titanic Bondsman and one or more Armigers it affects. Place each selected Armiger that is unengaged and within 9″ of an edge into Strategic Reserves.'},
 '000011009004':{scope:'armiger',cue:'After this Armiger shoots, its shooting does not prevent it from starting an action.'},
 '000011009002':{scope:'titanic',cue:'Select a Titanic Knight and a friendly battle-shocked Armiger within 12″. Clear that Armiger’s Battle-shock.'},
 '000011009003':{scope:'partners',cue:'When the Knight uses Bondsman, it may select an Armiger within 18″. The Armiger must be free of another Bondsman ability.'},
 '000010494003':{scope:'feet',cue:'Before fighting, set Armoured Feet to 8 attacks and Titanic Feet to 12. Improve AP by 1 for those weapons this phase.'},
 '000010494004':{scope:'native',cue:'Before the unit is selected to move, add 2″ to its Move and 2 to its Advance rolls this phase.'},
 '000010494006':{scope:'native',cue:'After an enemy ends a Normal, Advance or Fall Back move within 8″, this Knight may make a Normal move of up to D6″.'},
 '000010494005':{scope:'native',cue:'Before the Knight shoots, its ranged weapons gain Lethal Hits for this phase.'},
 '000010494002':{scope:'native',cue:'Before the Knight fights, its melee weapons gain Lance for this phase.'},
 '000010494007':{scope:'native',cue:'After enemy target selection, the targeted Knight gains a 4+ invulnerable save this phase.'}
};

export function knightDetachmentReminders(army:ArmySelection,roster:readonly RosterInstance[]):GeneratedReminder[]{
 if(army.faction!=='Imperial Knights')return [];
 roster=roster.filter(s=>(s.models??1)>0);
 if(!roster.length)return [];
 const rows:GeneratedReminder[]=[];
 const selected=new Set(army.detachments2026?.map(norm));
 const has=(name:string)=>selected.has(norm(name));
 const groups=knightGroups(army,roster);
 const original=[...new Map([...expandRoster(army),...roster].map(model=>[model.id,model])).values()];
 const {native,titanic,armiger,bondsman,allies,priests,dominus,bonded}=groups;
 function add(key:string,title:string,window:ReminderWindow,turn:Turn,timing:GeneratedReminder['timing'],summary:string,targets:readonly RosterInstance[],origin:GeneratedReminder['origin']='detachment',previousWindow?:ReminderWindow,previousTargets?:readonly RosterInstance[]){
  if(!targets.length)return;
  const units=targets.map(t=>t.id);
  const row={id:'11e-knight-'+key+'-'+(previousWindow??window),title,window,turn,timing,summary,source,origin,units,...(previousWindow?{previousSheetEntry:{window:previousWindow,units:previousTargets?.map(t=>t.id)??units}}:{})};
  rows.push(row);
 }
 const armyCue=(key:string,title:string,window:ReminderWindow,turn:Turn,timing:GeneratedReminder['timing'],text:string,targets=native)=>add(key,title,window,turn,timing,text,targets,'army');
 const oathReward='The first fulfilled Oath makes your army Honoured and grants 1CP, or 2CP if you randomly determined either the Deed or Quality. This award is exempt from the normal CP gain cap.';
 armyCue('oath','Code Chivalric · choose your Oath','Pre-battle','either','during','At the end of Read Mission Objectives, choose or randomly determine one Deed and one Quality independently. If you choose Lay Low the Tyrant, designate an enemy Character at the start of the battle. '+oathReward);
 const strategicWarlords=roster.filter(s=>strategicCommanders.has(s.unit));
 const explicitWarlord=army.warlordId?strategicWarlords.find(s=>s.id===army.warlordId):undefined;
 const candidateWarlords=strategicWarlords.filter(s=>IMPERIAL_KNIGHT_SHEETS.find(card=>card.unit===s.unit)?.keywords?.includes('CHARACTER'));
 const warlord=explicitWarlord??(candidateWarlords.length===1?candidateWarlords[0]:undefined);
 if(warlord&&strategicCommanders.has(warlord.unit))add('strategic-commander','Strategic Commander','Start of battle round','either','start','If this model is still your Warlord, gain 1CP now.',[warlord],'army');
 const layLow='If Lay Low the Tyrant is your current Deed and the designated enemy Character model is destroyed, fulfil your Oath now. '+oathReward;
 add('deed','Code Chivalric · Lay Low the Tyrant','End of your turn','own','end',layLow,native,'army','Fight');
 armyCue('lay-low','Code Chivalric · Lay Low the Tyrant','End of opponent turn','opponent','end',layLow);
 armyCue('deed','Code Chivalric · Reclaim the Realm','End of opponent turn','opponent','end','If this is your current Deed and you control more objectives than your opponent, fulfil your Oath now. '+oathReward);
 armyCue('deed','Code Chivalric · Reap a Great Tally','End of battle round','either','end','If this is your current Deed and enemy units destroyed this round exceed the round number, fulfil your Oath now. Count destroyed units even if they later returned. '+oathReward);
 for(const phase of attacks)armyCue('valour','Code Chivalric · Martial Valour',phase,phase==='Shooting'?'own':'either','during','If Martial Valour is your Quality, each time an eligible model is selected to shoot or fight it can re-roll one Hit roll and one Wound roll.');
 for(const phase of ['Movement','Charge'] as const)armyCue('eager','Code Chivalric · Eager for the Challenge',phase,'own','during','If this is your Quality, add 2″ to Move and 1 to the model’s Advance and Charge rolls.');
 armyCue('valour-overwatch','Code Chivalric · Martial Valour','Movement','opponent','end','When an unengaged Armiger uses Fire Overwatch and this Quality is active, it may re-roll one Wound roll. Snap shooting hits on unmodified sixes and prohibits Hit re-rolls.',armiger);
 armyCue('eager-intervention','Code Chivalric · Eager for the Challenge','Charge','opponent','end','If this Quality is active for a Knight making a Heroic Intervention charge, add 1 to its Charge roll. Into the Fray caps the modified result at 6.',native);
 const control=native.map(s=>{
  const card=IMPERIAL_KNIGHT_SHEETS.find(c=>c.unit===s.unit)?.profile;
  return card&&typeof card.objectiveControl==='number'&&card.leadership?s.id+' OC '+(card.objectiveControl+2)+', Ld '+Math.max(5,parseInt(card.leadership,10)-1)+'+':s.id;
 });
 for(const phase of phases)armyCue('legacy','Code Chivalric · Legacy Unsullied',phase,'either','during','If this is an active Quality, improve Leadership by 1 and add 2 to Objective Control. '+control.join(' / ')+'. Apply other modifiers when testing Leadership or checking control. A battle-shocked model contributes no OC.');

 if(bonded.length)armyCue('bondsman','Use Bondsman abilities','Command','own','during','Each model with a Bondsman ability may choose a friendly Armiger within 12″ that is not already under a Bondsman ability. Its effect lasts until the start of your next Command phase. Eligible Armigers: '+armiger.map(s=>s.id).join(', ')+'.',bondsman);
 armyCue('walker','Super-heavy Walker','Movement','own','during',superHeavyWalkerText,titanic);
 if(has('Dominus Foebreakers'))for(const phase of attacks)add('devastation','Rain of Devastation',phase,phase==='Shooting'?'own':'either','during','Dominus attacks get +1 to Hit against a unit in a terrain area.',dominus);
 if(has('Throne-Bonded Outriders')&&original.some(s=>traits.get(norm(s.unit))?.bondsman)){
  for(const window of ['Movement','Shooting'] as const)add('lairs','Driven from Their Lairs',window,window==='Movement'?'opponent':'own',window==='Movement'?'end':'during',
   (window==='Movement'?'When this Armiger uses Fire Overwatch, ':'When this Armiger shoots, ')+'its ranged attacks have Ignores Cover if it is currently under a Bondsman ability. An existing bond lasts until the start of your next Command phase, even if its provider was destroyed.',armiger);
 }
 if(has('Questoris Companions'))for(const phase of ['Shooting','Charge'] as const)add('unstoppable-follow','Unstoppable Warrior · after Falling Back',phase,'own','during',
  'Only if this Titanic Knight used Unstoppable Warrior immediately after Falling Back this turn. It may '+(phase==='Shooting'?'shoot':'declare a charge')+' when otherwise eligible.',titanic);
 if(has('Valourstrike Lance'))for(const phase of ['Movement','Shooting'] as const)add('gallantry','Bold Gallantry',phase,'own','during','When a friendly Imperial Knights unit Advances, all friendly Imperial Knights models gain Assault on their ranged weapons until the end of the turn.',native);
 if(has('Freeblade Company')){
  add('legend-heal','Knights of Legend · repair','Command','own','start','At the start of your Command phase each Imperial Knights model heals one lost wound.',native);
  for(const phase of phases)add('legend-fnp','Knights of Legend · Feel No Pain',phase,'either','during','Imperial Knights models have Feel No Pain 6+ whenever they would lose a wound.',native);
 }
 if(has('Gate Warden Lance')){
  add('foundations','Dauntless Defenders · foundations','Start of battle round','either','start','At the start of round one choose two objectives and put a 40mm foundation marker in each. A unit is on your defensive line if a line joining any points on the two markers crosses any part of a model’s base or baseless hull.',native,'detachment','Pre-battle');
  for(const phase of attacks)add('horde','Against the Horde',phase,phase==='Shooting'?'own':'either','during','When a Knight on your defensive line attacks a visible enemy, it may ignore Hit modifiers and its weapons gain Sustained Hits 1.',native);
 }
 if(has('Spearhead-at-arms')){
  add('teachings','Knightly Teachings','Command','own','during','The first use of each distinct Bondsman ability this turn may affect up to three unbonded Armigers within 12″, or 15″ while Honoured. Later uses of that same ability use the normal limit.',groups.partners);
  add('battleline','Knightly Teachings · Battleline','Pre-battle','either','start','Your Armigers gain Battleline, including its increased datasheet copy limit.',armiger);
 }
 if(has('Questoris Companions')){
  add('heroes','Heroes of Legend','Start of turn','own','start','At the start of your turn after fulfilling your current Oath, determine another using an unused Deed and Quality. Replace repeat random results with unused choices. Keep fulfilled Qualities. Later Oaths grant 1CP on completion. Stop when no further Oath is available.',native,'detachment','Command');
  const bearers=native.filter(s=>KNIGHT_UPGRADES.some(u=>u.detachment==='Questoris Companions'&&u.name===(army.upgrades2026?.[s.id]??army.upgrades2026?.[s.unit])));
  if(bearers.length){
   const reward='When the army fulfils its current Oath at this step, its expended Questoris Companions enhancements become available again.';
   add('refresh','Valour’s Reward','End of your turn','own','end',reward,bearers,'detachment','Command',native);
   add('refresh','Valour’s Reward','End of opponent turn','opponent','end',reward,bearers);
   add('refresh','Valour’s Reward','End of battle round','either','end',reward,bearers);
  }
 }
 if(has('Questor Forgepact')){
  if(original.some(s=>traits.get(norm(s.unit))?.walker)){
   for(const phase of ['Movement','Shooting','Fight'] as const)add('vengeance-mark','Vengeance of the Machine Cult · marked enemy',phase,phase==='Movement'?'opponent':phase==='Shooting'?'own':'either',phase==='Movement'?'end':'during',
    'If the enemy that destroyed a friendly Titanic Knight was marked by this Stratagem, all friendly Adeptus Mechanicus formations may re-roll Wound rolls against it for the rest of the battle.'+(phase==='Movement'?' This also applies to an eligible formation firing Overwatch.':''),allies);
  }
  add('shadow-action','In the Shadow of Giants · action eligibility','Shooting','own','during','Only if this Mechanicus formation used In the Shadow of Giants when selected to Advance or Fall Back this turn, that move allows it to start an action. Check the other action conditions. Shooting that makes the unit ineligible for actions still prevents the action this phase.',allies);
  if(native.length)add('assist','Cogbound Alliance · Assisted Targeting','Shooting','own','during','A friendly Adeptus Mechanicus unit within 6″ of a Knight improves ranged BS by 1 and gains Heavy on its ranged attacks.',allies);
  if(priests.length)add('sacristan','Cogbound Alliance · Sacristan Pledge','Command','own','during','Each Tech-Priest may heal D3 wounds on one Knight model within 3″. A Knight can be selected only once by this ability per phase.',native);
 }
 for(const strat of KNIGHT_STRATAGEMS){
  if(!has(strat.detachment))continue;
  if(strat.id==='000011009002'&&!armiger.length)continue;
  const effect=effects[strat.id];
  const name=strat.name.toLowerCase().replace('ofthe','of the').replace(/(^|[\s‑-])\p{L}/gu,s=>s.toUpperCase());
  for(const w of strat.windows)add(strat.id,name+' · '+strat.cp+'CP',w.phase,w.turn,strat.timing,effect.cue,groups[effect.scope]);
 }
 if(has('Valourstrike Lance')){
  const bearers=original.filter(s=>(army.upgrades2026?.[s.id]??army.upgrades2026?.[s.unit])==='Bearer of the Evanescent Ion'&&eligibleKnightUpgrades(army,s.unit).some(u=>u.name==='Bearer of the Evanescent Ion'));
  for(const bearer of bearers){
   const recipients=native.filter(s=>s.id!==bearer.id);
   for(const phase of ['Movement','Shooting','Fight'] as const)add('ion-protection-'+bearer.id,bearer.id+' · Evanescent Ion · selected Knight',phase,phase==='Movement'?'opponent':'either','during',
    'If another Knight was selected within 12″ and visible at the end of your Movement phase, that specific model has Stealth until the start of your next Movement phase. It receives the Benefit of Cover against ranged attacks, including permitted reactions. The effect continues if the bearer leaves.',recipients);
  }
 }
 for(const bearer of roster){
  const name=army.upgrades2026?.[bearer.id]??army.upgrades2026?.[bearer.unit];
  if(!name||!eligibleKnightUpgrades(army,bearer.unit).some(u=>norm(u.name)===norm(name)))continue;
  const profile=IMPERIAL_KNIGHT_SHEETS.find(card=>card.unit===bearer.unit)?.profile;
  const self=[bearer],otherKnights=native.filter(s=>s.id!==bearer.id);
  const mentor=groups.partners.some(s=>s.id===bearer.id);
  const students=mentor&&armiger.length>=2?armiger:[];
  const cue=(window:ReminderWindow,turn:Turn,timing:GeneratedReminder['timing'],text:string,targets=self)=>
   add('upgrade-'+bearer.id+'-'+norm(name),bearer.id+' · '+name,window,turn,timing,text,targets);
  switch(norm(name)){
   case 'blessed plate':
    for(const phase of phases)cue(phase,'either','during','The bearer has +1 Toughness.'+(profile?' Use T'+(profile.toughness+1)+' (printed '+profile.toughness+' + 1).':''));
    break;
   case 'archeotech autoloaders':
    for(const phase of attacks){
     const weapons=KNIGHT_CARD_STATS[bearer.unit]?.weapons.filter(w=>w.phase===phase&&/\bA \d*D\d+/i.test(w.statline??'')&&knightWeaponCount(bearer,w.name)>0).map(w=>w.name)??[];
     if(weapons.length)cue(phase,phase==='Shooting'?'own':'either','during','The bearer can re-roll a roll to determine its weapon’s Attacks. Equipped weapons with random Attacks include '+weapons.join(', ')+'.');
    }
    break;
   case 'magos questoris':
    cue('Command','own','during','When this Tech-Priest uses Sacristan Pledge on an eligible Knight within 3″, the Knight heals an additional 2 wounds, for D3+2 in total.',native);
    break;
   case 'knight of the opus machina (aura)':
    cue('Fight','either','during','Friendly Adeptus Mechanicus units within 6″ of the bearer improve melee WS and AP by 1.',allies);
    break;
   case 'gyro-optimised actuators':
    for(const phase of ['Movement','Charge','Fight'] as const)cue(phase,phase==='Movement'?'own':'either','during','The upgraded Armiger has the Mobile keyword and can move horizontally through dense terrain features.'+(phase==='Charge'?' This includes a permitted Heroic Intervention charge.':phase==='Fight'?' This also applies to a legal pile-in or consolidation.':''));
    break;
   case 'ancestral overbleed':
    cue('Movement','opponent','end','Reduce the CP cost of Fire Overwatch by 1 when it targets this upgraded Armiger. Its normal cost becomes 0CP.');
    cue('Charge','opponent','end','Reduce the CP cost of Heroic Intervention by 1 when it targets this upgraded Armiger. Leap to Defend costs 0CP and Into the Fray costs 1CP before other modifiers.');
    break;
   case "mentor's pride":
    for(const phase of attacks)cue(phase,phase==='Shooting'?'own':'either','during','While at least two Armigers are affected by the bearer’s Bondsman ability, those Armigers re-roll Hit rolls of 1.',students);
    break;
   case 'fables of nightmare':
    cue('Fight','either','during','While two or more Armigers are affected by the bearer’s Bondsman ability, those Armigers have Precision on their melee weapons.',students);
    break;
   case 'tales of heroism':
    cue('Fight','either','during','While the bearer’s Bondsman ability affects at least two Armigers, those Armigers can ignore any Hit or Wound modifiers on their melee attacks.',students);
    break;
   case 'martial tuition':
    cue('Fight','opponent','during','Once per turn while this bearer’s Bondsman ability affects at least two Armigers, one such Armiger can use Counter-offensive for 0CP. In the opponent’s Fight step, immediately after an enemy resolves its attacks, the chosen eligible Armiger gains Fights First and must fight next.',students);
    break;
   case 'bringer of justice':
    cue('Fight','either','during','The bearer adds 2 to the Attacks characteristic of its melee weapons and adds 1 to its melee Hit rolls.');
    break;
   case "hunter's eye":
    cue('Shooting','own','during','The bearer’s ranged weapons gain Ignores Cover.');
    break;
   case 'mysterious guardian':
    cue('End of opponent turn','opponent','end','Once per battle per army, if the bearer’s unit is unengaged it can enter Strategic Reserves and gain Deep Strike until your next Shooting phase.');
    cue('Movement','own','during','After using Mysterious Guardian the unit must arrive by ingress this phase, including on your first turn. Its temporary Deep Strike permits setup more than 8″ horizontally from every enemy unit, including in the enemy deployment zone. Observe enemy setup restrictions. Deep Strike ends at the start of your next Shooting phase.');
    break;
   case 'sanctuary':
    for(const phase of ['Movement',...attacks] as const)cue(phase,'either','during','The bearer has a 5+ invulnerable save against ranged and melee attacks, including when enemy reaction fire is allocated to this model.');
    break;
   case 'bearer of the iron chalice':
    cue('Movement','own','end','Select another visible Knight within 12″ of the bearer. Heal up to D3 wounds, or up to 3 while Honoured.',otherKnights);
    break;
   case 'bearer of the evanescent ion':
    cue('Movement','own','end','Give another visible Knight within 12″ of the bearer Stealth until the start of your next Movement phase.',otherKnights);
    break;
   case "bearer of the judicant's helm":
    cue('Shooting','own','start','Choose another visible Knight within 12″ of the bearer. Its ranged weapons gain Ignores Cover this phase.',otherKnights);
    break;
   case "bearer of the lancer's sigil":
    cue('Charge','own','start','Choose another visible Knight within 12″ of the bearer. Re-roll its Charge rolls for this phase.',otherKnights);
    break;
   case 'herald of triumph':
    cue('Charge','either','during','After the bearer ends a Charge move, you may expend this enhancement. Every enemy unit it engages takes a Battle-shock test at −1. A completed Heroic Intervention charge in the opponent’s turn also qualifies.');
    break;
   case 'wyrmslayer divination':
    cue('Shooting','own','during','When the bearer is selected to shoot, expend this enhancement to re-roll its Hit rolls against units that can Fly for this phase.');
    break;
   case 'pennant of silvered fury':
    cue('Fight','either','during','When the bearer is selected to fight, expend this enhancement to give its melee weapons Sustained Hits 2 this phase.');
    break;
   case 'crushing condemnation':
    cue('Fight','either','during','After the bearer fights and destroys at least one enemy unit, you may expend this enhancement. Pick a visible enemy within 12″ unengaged with friendly units. Roll six D6, inflicting one mortal wound for each 4+.');
    break;
   case 'acquisitor-at-arms':
    for(const phase of phases)cue(phase,'either','end','While the bearer is on the defensive line and no enemy is on it, each model under its Bondsman ability adds the bearer’s current OC to its own when checking objective control.'+(typeof profile?.objectiveControl==='number'?' The bearer’s printed OC is '+profile.objectiveControl+'. Resolve current modifiers, including active Legacy Unsullied, before adding its OC.':''),mentor?armiger:[]);
    break;
   case 'augury halo':
    cue('Shooting','own','during','While the bearer is on your defensive line, its ranged attacks gain Ignores Cover.');
    break;
   case "purgation's hand":
    cue('Fight','either','during','While the bearer is on your defensive line, it re-rolls melee Hit and Wound rolls of 1.');
    break;
   case 'vengeful tread':
    cue('Charge','own','during','Once per turn the bearer can use Crushing Impact for 0CP.');
    break;
  }
 }
 return rows;
}
