import type {ArmySelection} from './catalog';
import type {GeneratedReminder,ReminderWindow} from './generated-reminders';
import {knightJoinedBodyguard} from './leader-eligibility';
import {CHAOS_KNIGHT_SHEETS} from './chaos-knights-data.generated';
import {expandRoster,type RosterInstance} from './roster-instances';
import {CHAOS_KNIGHT_STRATAGEMS,CHAOS_KNIGHT_TRAITS,CHAOS_KNIGHT_UPGRADES} from './chaos-knight-detachments.generated';

const source='https://wahapedia.ru/wh40k11ed/factions/chaos-knights/';
export const walkerText='On Normal, Advance and Fall Back moves, pass through non-Titanic models and terrain sections up to 4″ high. You may cross engagement range but cannot end engaged. If the model moves through taller terrain, roll a D6 after the move. On 1 it is battle-shocked.';
const norm=(s:string)=>s.trim().replace(/[‑–]/g,'-').replaceAll('’',"'").toLowerCase();
const byUnit=new Map(CHAOS_KNIGHT_TRAITS.map(r=>[norm(r.unit),r]));
const trait=(s:RosterInstance)=>byUnit.get(norm(s.unit));
const attacks=['Shooting','Fight'] as const,phases=['Command','Movement','Shooting','Charge','Fight'] as const;
type Turn='own'|'opponent'|'either';
type ChaosArmy=ArmySelection&{chaosWarDogCharacterIds?:string[]};
export function resolvedWarDogCharacterIds(army:ChaosArmy,roster:readonly RosterInstance[]=expandRoster(army)):string[]{
 if(army.faction!=='Chaos Knights'||!army.detachments2026?.includes('Houndpack Lance'))return [];
 const dogs=roster.filter(s=>trait(s)?.dog).map(s=>s.id);
 if(dogs.length===3)return dogs;
 if(dogs.length<3||!Array.isArray(army.chaosWarDogCharacterIds))return [];
 const valid=[...new Set(army.chaosWarDogCharacterIds.filter(id=>dogs.includes(id)))];
 return valid.length<=3?valid:[];
}
export function eligibleChaosKnightUpgrades(army:ChaosArmy,unit:string,id?:string){
 if(army.faction!=='Chaos Knights')return [];
 const selected=new Set(army.detachments2026?.map(norm)),name=norm(unit);
 const dog=byUnit.get(name)?.dog;
 const promoted=!!id&&resolvedWarDogCharacterIds(army).includes(id);
 return CHAOS_KNIGHT_UPGRADES.filter(u=>selected.has(norm(u.detachment)) && (
  u.repeatable?u.units.includes(name):dog?promoted&&(u.units.includes(name)||u.anyChaosCharacter):u.units.includes(name)
 ));
}
function chaosGroups(army:ChaosArmy,roster:readonly RosterInstance[]){
 const native=roster.filter(s=>trait(s)?.native);
 const titan=native.filter(s=>trait(s)?.walker),dogs=native.filter(s=>trait(s)?.dog);
 const promoted=new Set(resolvedWarDogCharacterIds(army,roster));
 const characters=native.filter(s=>trait(s)?.character||promoted.has(s.id));
 const joinedDamned=new Map<string,RosterInstance[]>();
 for(const member of roster.filter(s=>trait(s)?.damned)){
  const key=knightJoinedBodyguard(army,member)?.id??member.id;
  const group=joinedDamned.get(key)??[];
  group.push(member);
  joinedDamned.set(key,group);
 }
 const formations=[...joinedDamned].map(([id,members])=>({
  body:members.find(s=>s.id===id)??members[0],accursed:members.some(s=>s.unit==='Accursed Cultists')
 }));
 const damned=formations.map(f=>f.body);
 const abhorrent=native.filter(s=>trait(s)?.abhorrent);
 return {native,titan,dogs,characters,damned,abhorrent,dogCharacters:dogs.filter(s=>promoted.has(s.id)),
  multi:dogs.length>=2?dogs:[],tyrant:native.filter(s=>s.unit==='Knight Tyrant'),
  pairedDogs:titan.length?dogs:[],
  partners:titan.length?[...titan,...dogs]:[],
  sacrifice:native.length?formations.filter(f=>!f.accursed).map(f=>f.body):[],
  vengeance:native.length?damned:[],
  longLeash:dogs.length?abhorrent:[]};
}
type Scope=keyof ReturnType<typeof chaosGroups>;
type Effect={scope:Scope;cue:string};
const stratEffects:Record<typeof CHAOS_KNIGHT_STRATAGEMS[number]['id'],Effect>={
 '000011013002':{scope:'tyrant',cue:'When the Tyrant suffers a mortal wound, it gains Feel No Pain 5+ against mortal wounds.'},
 '000011013003':{scope:'tyrant',cue:'When selecting the Tyrant to Fall Back, allow it to shoot after that move.'},
 '000011013004':{scope:'tyrant',cue:'After the Tyrant shoots, suppress one unit it hit until your next Command phase. Its attacks suffer −1 to Hit.'},
 '000010752005':{scope:'pairedDogs',cue:'Choose a Titanic Knight and up to three War Dogs within 6″. This phase only those War Dogs can pass through terrain and models on Normal, Advance and Fall Back moves, crossing but not ending in engagement range. Their Desperate Escape tests pass automatically.'},
 '000010752003':{scope:'partners',cue:'Choose a Titanic Knight and up to two War Dogs that have not attacked, and an enemy eligible for each. This phase those Knights must direct every attack at that enemy if eligible and gain Sustained Hits 1 against it.'},
 '000010752004':{scope:'native',cue:'After enemy target selection, worsen the AP of incoming attacks against the targeted Knight by 1 until that attacking unit finishes.'},
 '000010752006':{scope:'native',cue:'Immediately after Falling Back, this Knight can shoot and declare a charge for the rest of this turn.'},
 '000010752002':{scope:'native',cue:'Immediately after allocating a mortal wound to the Knight, give its models Feel No Pain 5+ against mortal wounds for the remainder of this phase.'},
 '000010752007':{scope:'native',cue:'After enemy shooting costs the Knight at least one wound, it can surge up to D6″.'},
 '000010313003':{scope:'multi',cue:'Select at least two War Dogs engaged with the same enemy. This phase they may fight only that enemy and score Critical Hits on unmodified rolls of 5+.'},
 '000010313002':{scope:'dogCharacters',cue:'Once per turn select a War Dog Character. Each enemy within 6″ takes Battle-shock. Each friendly battle-shocked War Dog within 6″ takes a Leadership test and recovers on a pass.'},
 '000010313005':{scope:'dogs',cue:'When a War Dog is destroyed before being selected to attack that phase, before Deadly Demise it may shoot or fight only its destroyer if eligible. Resolve Deadly Demise after those attacks and any consolidation.'},
 '000010313007':{scope:'dogs',cue:'Place an unengaged War Dog wholly within 12″ of a battlefield edge into Strategic Reserves.'},
 '000010313006':{scope:'dogs',cue:'After an enemy ends a Normal, Advance or Fall Back move within 8″, your War Dog can make a Normal move up to 6″.'},
 '000010313004':{scope:'dogs',cue:'Immediately after the War Dog Falls Back, it may shoot and declare a charge until turn end.'},
 '000011017004':{scope:'dogs',cue:'When an enemy targets a War Dog in objective range, worsen its ranged attacks’ AP by 1 against that War Dog until that enemy finishes attacking.'},
 '000011017002':{scope:'dogs',cue:'When an enemy unit targets this War Dog in the Fight phase, it gains Feel No Pain 5+.'},
 '000011017003':{scope:'dogs',cue:'After your War Dog shoots, those attacks do not prevent it from starting an action. Check other action requirements, including any Advance or Fall Back earlier this turn.'},
 '000009766002':{scope:'vengeance',cue:'When an enemy unit destroys a friendly Chaos Knights unit, target that enemy unit with this Stratagem. Mark it for the rest of the battle. Damned formations gain Lethal Hits against it.'},
 '000009766003':{scope:'sacrifice',cue:'Choose a Damned formation within 9″ of a friendly Chaos Knights model. A formation containing Accursed Cultists cannot be selected. Choose one such Knight model within 9″ and roll D3+3. The Damned formation suffers that many mortal wounds and the chosen Knight model heals the same number.'},
 '000009766004':{scope:'damned',cue:'Choose a Damned unit and one visible enemy within 12″. The hunted enemy gains 6″ detection range.'},
 '000010305003':{scope:'native',cue:'After an enemy selects its targets, worsen the AP of its attacks into the targeted Knight by 1 until it finishes attacking.'},
 '000010305002':{scope:'native',cue:'Choose a Knight that is not Empowered. It makes a Malefic Surge, taking a Leadership test and suffering D3 mortal wounds on failure. Either result leaves it Empowered until it spends one Surge ability or your next Command phase starts. Each unit can be targeted only once per battle round.'},
 '000010305004':{scope:'characters',cue:'Immediately after the Character makes a Malefic Surge, secure one objective in its range that you control. It remains yours until the opponent exceeds your control at a phase end.'},
 '000010305005':{scope:'native',cue:'Choose the Knight before it shoots. After it finishes shooting, choose one enemy unit it hit. That enemy takes a Battle-shock test. On failure it is aflame until the end of your opponent’s next turn. Its Move characteristic is reduced by 2″ and its Charge rolls by 2.'},
 '000010305006':{scope:'native',cue:'Before shooting, give this Knight’s ranged weapons Ignores Cover for the phase.'},
 '000010305007':{scope:'native',cue:'After enemy target selection the targeted Knight gains a 4+ invulnerable save for the phase.'},
 '000010309007':{scope:'characters',cue:'After its Normal move select an enemy the Character crossed, excluding Monsters and Vehicles. Roll six D6. Each 4+ inflicts one mortal wound. If a model is destroyed, the enemy must take Battle-shock.'},
 '000010309006':{scope:'characters',cue:'Just before a consolidation the Character gains 3″ additional consolidation distance for this phase when it can finish engaged.'},
 '000010309005':{scope:'characters',cue:'Before the Character attacks, designate an enemy Monster or Vehicle. Re-roll Hit and Wound rolls of 1 against it for the phase. If it is Titanic, re-roll any Hit and Wound rolls instead.'},
 '000010309004':{scope:'characters',cue:'After enemy target selection subtract 1 from Damage for attacks allocated to models in the targeted Character unit for this phase.'},
 '000010309003':{scope:'characters',cue:'When the Character is destroyed, its Deadly Demise inflicts mortal wounds on 4+ in place of the normal 6.'},
 '000010309002':{scope:'characters',cue:'Select a Character in range of an objective you control. Keep that objective at control 5 or your higher actual control until the enemy exceeds it at a phase end.'},
 '000008517003':{scope:'native',cue:'Before a Knight that charged this turn fights, improve its melee AP by 1 this phase. If it destroys an enemy after resolving those attacks, every enemy within 6″ takes Battle-shock.'},
 '000008517006':{scope:'native',cue:'Select up to two War Dogs or one Titanic Knight. Its Normal, Advance, Fall Back and Charge moves can cross models and terrain for this phase. Pass Desperate Escape automatically. Only charges can end in enemy engagement range. Super-heavy Walker does not apply during these moves.'},
 '000008517005':{scope:'longLeash',cue:'Choose an Abhorrent Knight and up to two War Dogs. Those dogs count as within its aura ranges until the start of your next Command phase.'},
 '000008517004':{scope:'native',cue:'After enemy target selection, gain Feel No Pain 6+ for this phase, improved to 5+ against battle-shocked attackers.'},
 '000008517007':{scope:'native',cue:'After enemy target selection the Knight gains Stealth and its attackers suffer −1 to Hit in melee.'},
 '000008517002':{scope:'native',cue:'Once per battle round immediately after an enemy fails Battle-shock within 12″ of the Knight, roll six D6. Each 4+ inflicts a mortal wound on that enemy and heals up to one wound on one model in your unit.'}
};

export function chaosKnightDetachmentReminders(army:ChaosArmy,roster:readonly RosterInstance[]=expandRoster(army)):GeneratedReminder[]{
 if(army.faction!=='Chaos Knights')return [];
 roster=roster.filter(model=>(model.models??1)>0);
 if(!roster.length)return [];
 const rows:GeneratedReminder[]=[];
 const groups=chaosGroups(army,roster);
 const {native,titan,dogs,characters,damned,tyrant}=groups;
 const has=(name:string)=>army.detachments2026?.includes(name);
 const original=expandRoster(army);
 function add(key:string,title:string,window:ReminderWindow,turn:Turn,timing:GeneratedReminder['timing'],summary:string,targets:readonly RosterInstance[],origin:GeneratedReminder['origin']='detachment',previousWindow?:ReminderWindow){
  if(!targets.length)return;
  const units=targets.map(t=>t.id);
  rows.push({id:'11e-chaos-knight-'+key+'-'+(previousWindow??window),title,window,turn,timing,summary,source,origin,units,previousSheetEntry:previousWindow?{window:previousWindow,units}:undefined});
 }
 const aspectBearers=native.filter(model=>(army.upgrades2026?.[model.id]??army.upgrades2026?.[model.unit])==='Aspect of the Beast'&&
  eligibleChaosKnightUpgrades(army,model.unit,model.id).some(u=>u.name==='Aspect of the Beast'));
 const aspectNames=aspectBearers.map(model=>model.id).join(', ');
 const dreadScope=(ability:string)=>' If '+ability+' is active only through Aspect of the Beast, it applies only to the bearer that chose it ('+aspectNames+') until the start of your next Command phase.';
 const scope:Record<string,string>=aspectBearers.length?{terror:dreadScope('Despair or Dominion'),dismay:dreadScope('Dismay or Dominion'),delirium:dreadScope('Delirium or Dominion'),doom:dreadScope('Doom'),darkness:dreadScope('Darkness')}:{};
 const dread=(key:string,title:string,window:ReminderWindow,turn:Turn,timing:GeneratedReminder['timing'],text:string,previousWindow?:ReminderWindow)=>
   add(key,title,window,turn,timing,text+(scope[key]??''),native,'army',previousWindow);
 const choices='Choose one new Dread or roll two D6: 1 Despair, 2 Doom, 3 Darkness, 4 Dismay, 5 Delirium, 6 Dominion. Active abilities last for the battle. Duplicate random results give no extra effect.';
 dread('dread-start','Harbingers of Dread · round one','Start of battle round','either','start','At the start of round one, Deathly Terror is already active. '+choices,'Pre-battle');
 dread('dread-later','Harbingers of Dread · rounds three and five','Start of battle round','either','start','At the start of rounds three and five, before the first player takes their turn, add Dread abilities. '+choices,'Command');
 for(const window of phases)dread('terror','Deathly Terror and Despair',window,'either','during','When an enemy within 9″ of a Knight takes a Leadership or Battle-shock test, worsen its models’ Leadership by 1 for Deathly Terror. If Despair is active, worsen Leadership by a further 1. Each named aura applies once regardless of overlapping Knights. With Dominion, each of this model’s auras reaches 3″ farther, so both Dread auras reach 12″.');
 dread('dismay','Dismay · Battle-shock step','Command','opponent','during','If Dismay is active, each enemy below starting strength within 9″ of a bearer takes a Battle-shock test in the opponent’s Battle-shock step. Apply any aura range increase.');
 for(const window of phases)dread('delirium','Delirium · failed Battle-shock',window,'either','during','If Delirium is active, an enemy below half-strength that fails a Battle-shock test within 9″ of a bearer suffers D3 mortal wounds. Dominion increases the aura range.');
 for(const window of attacks)dread('doom','Doom · attacking a battle-shocked unit',window,window==='Shooting'?'own':'either','during','If Doom is active, the Knight adds 1 to its Wound rolls against battle-shocked targets.');
 add('doom','Doom · attacking a battle-shocked unit','Movement','opponent','end','When a War Dog uses Fire Overwatch at the end of enemy Movement, active Doom adds 1 to its Wound rolls against a battle-shocked target. It still uses unmodified snap-shot Hit rolls.',dogs,'army');
 if(has('Houndpack Lance'))add('doom-retaliation','Doom · Animalistic Rage','Shooting','opponent','during','If this War Dog uses Animalistic Rage after its destroyer shoots, active Doom adds 1 to its Wound rolls against that destroyer if it is battle-shocked. The dog may choose to shoot or fight if its destroyer is an eligible target.',dogs,'army');
 for(const window of ['Movement','Shooting','Fight'] as const)dread('darkness','Darkness · Stealth',window,'either','during',
  (window==='Movement'?'When an enemy makes a permitted Movement-phase ranged attack, including Fire Overwatch. ':window==='Fight'?'Only if an enemy rule permits a ranged attack in the Fight phase. ':'When an enemy shoots, including a permitted reaction in your turn. ')+
  'While Darkness is active this Knight has Stealth. Against a ranged attack it receives the Benefit of Cover, worsening that attack’s BS by 1. Ignores Cover bypasses it. Snap shooting uses an unmodified Hit roll regardless of BS.');
 add('walker','Super-heavy Walker','Movement','own','during',walkerText,titan,'army');
 if(has('Traitoris Lance'))add('paragons','Paragons of Terror','Start of battle round','either','start','At the start of round one, after choosing or rolling your normal Dreads, choose one additional Dread. This extra choice cannot be random.',native,'detachment','Pre-battle');
 if(has('Bastions of Tyranny'))for(const window of attacks)add('annihilate','Annihilate the Unworthy',window,window==='Shooting'?'own':'either','during','Knight Tyrants add 1 to Hit rolls against battle-shocked targets.',tyrant);
 if(has('Hunting Warpack'))add('scent','Scenting Fear','Shooting','own','during','Once per battle round per army choose a visible enemy within 12″ of a War Dog. It has +6″ detection range.',dogs);
 if(has('Iconoclast Fiefdom')){
  for(const phase of phases)add('thralls','Wretched Thralls',phase,'either','during','Friendly Damned units can re-roll Leadership rolls.',damned);
  if(original.some(s=>trait(s)?.native))for(const phase of attacks)add('avenge-attacks','Avenge the Masters! · attacks against a marked enemy',phase,phase==='Shooting'?'own':'either','during','If an enemy unit was marked when it destroyed a friendly Chaos Knights unit, Damned attacks against that enemy have Lethal Hits for the rest of the battle. On a Critical Hit you may wound automatically. The mark remains after the last friendly Knight is destroyed.',damned);
 }
 if(has('Infernal Lance')){
  add('surge','Malefic Surge · become Empowered','Command','own','during','Each Knight you choose takes a Leadership test and suffers D3 mortal wounds on failure. Pass or fail, it becomes Empowered until the start of your next Command phase. Spending any one Surge effect ends its Empowered state.',native);
  add('hunger','Malefic Surge · Unholy Hunger','Movement','own','during','An Empowered Knight making a Normal, Advance or Fall Back move may spend its Empowered state for +3″ Move this phase.',native);
  for(const window of attacks){
   add('power','Malefic Surge · Diabolic Power',window,window==='Shooting'?'own':'either','during','When selected to attack, spend the Knight’s Empowered state and choose Lethal Hits or Sustained Hits 1 for its weapons this phase.',native);
   add('fortitude','Malefic Surge · Unnatural Fortitude',window,'either','during','When targeted by an attack, spend the Knight’s Empowered state to gain either a 5+ invulnerable save or Feel No Pain 6+ for this phase.',native);
  }
  add('fortitude','Malefic Surge · Unnatural Fortitude','Movement','either','during','When an attack targets this Empowered Knight during Movement, including enemy Fire Overwatch or normal reactive shooting, it may spend its Empowered state. Choose a 5+ invulnerable save or Feel No Pain 6+ for the rest of this phase.',native);
  const sources=original.filter(s=>trait(s)?.native);
  if(sources.length){
   add('balefire-move','Unleash Balefire · aflame movement','Movement','opponent','during','If the enemy hit by the selected Knight failed its Battle-shock test, subtract 2″ from that enemy’s Move characteristic until the end of this opponent’s turn. The penalty lasts even if the Knight is subsequently destroyed.',sources);
   add('balefire-charge','Unleash Balefire · aflame charge','Charge','either','during','If the enemy hit by Unleash Balefire failed its Battle-shock test, subtract 2 from its Charge rolls through the end of your opponent’s next turn, including enemy reactive charges in your turn.',sources);
  }
 }
 if(has('Bastions of Tyranny')){
  const sources=original.filter(s=>s.unit==='Knight Tyrant');
  for(const phase of ['Movement','Shooting','Fight'] as const)add('intimidating-suppression','Intimidating Reminder · suppressed attacks',phase,phase==='Movement'?'opponent':'either','during',
   'If a Knight Tyrant used Intimidating Reminder after shooting, the chosen enemy it hit subtracts 1 from its attack Hit rolls until the start of your next Command phase. The effect continues if the Tyrant is destroyed.'+(phase==='Movement'?' Apply this to permitted normal attacks. Snap shots use unmodified Hit rolls.':''),sources);
 }
 const fallBack=(detachment:string,key:string,title:string,targets:readonly RosterInstance[],charge:boolean)=>{
  if(!has(detachment))return;
  const trigger='Only if this unit used '+title+' on its Fall Back move this turn. ';
  add(key+'-shoot',title+' · shoot after Falling Back','Shooting','own','during',trigger+'It can still be selected to shoot if otherwise eligible.',targets);
  if(charge)add(key+'-charge',title+' · charge after Falling Back','Charge','own','during',trigger+'It can still declare a charge against eligible targets until turn end.',targets);
 };
 fallBack('Bastions of Tyranny','pitiless','Pitiless Focus',tyrant,false);
 fallBack('Houndpack Lance','cunning','Cunning Hunter',dogs,true);
 fallBack('Helhunt Lance','contemptuous','Contemptuous Volleys',native,true);
 if(has('Lords of Dread')){
  const control=characters.map(model=>{
   const printed=CHAOS_KNIGHT_SHEETS.find(sheet=>sheet.unit===model.unit)?.profile?.objectiveControl;
   return typeof printed==='number'?model.id+' OC '+(printed+2)+' (printed '+printed+' + 2)':model.id+' +2 OC';
  });
  for(const window of phases)add('court','Tyrannical Court',window,'either','end','At the end of the phase, count the OC of each eligible Character within objective range. '+control.join(', ')+'. Apply other relevant modifiers. A battle-shocked model has OC – and contributes no control.',characters);
  if(characters.length)add('claimed-free','Tyrannical Court · Claimed for the Dark Gods','Command','own','start','Once per battle round, while your Warlord is on the battlefield, use Claimed for the Dark Gods for 0CP.',characters);
 }
 if(has('Houndpack Lance')){
  add('prey','Marked Prey','Command','own','start','Mark an enemy until the start of your next Command phase. War Dogs get Sustained Hits 1 against it when it is visible to the attacking model.',dogs);
  add('prey-death','Marked Prey · Animalistic Rage','Shooting','opponent','during','If the marked enemy destroys this War Dog before it has attacked this phase, its Animalistic Rage attacks gain Sustained Hits 1 only if the destroyer is visible to the attacking model. This return fire uses normal Hit rolls.',dogs);
  for(const window of attacks)add('prey-attacks','Marked Prey · attacks',window,window==='Shooting'?'own':'either','during','War Dogs attacking the visible marked enemy gain Sustained Hits 1.',dogs);
  add('marked-pack','Houndpack · muster the pack','Pre-battle','either','start','Include at least three War Dogs. All gain Battleline and three selected units also gain Character for the battle.',dogs);
 }
 if(has('Helhunt Lance')&&dogs.length>=2){
  const givers=titan.filter(s=>trait(s)?.dogAura||norm(army.upgrades2026?.[s.id]??army.upgrades2026?.[s.unit]??'')==='octagram of conjuration');
  for(const window of phases)add('masters','Masters of the Pack',window,'either','during','If at least two friendly War Dogs are within this Titanic Knight’s aura affecting War Dogs, the Knight also benefits from that aura.',givers);
 }
 for(const strat of CHAOS_KNIGHT_STRATAGEMS){
  if(!has(strat.detachment))continue;
  const effect=stratEffects[strat.id],targets=groups[effect.scope];
  const title=strat.name.toLowerCase().replace(/(^|[\s‑-])\p{L}/gu,s=>s.toUpperCase())+' · '+strat.cp+'CP';
  let description=effect.cue;
  if(strat.id==='000009766003')description+=' Eligible Knights: '+native.map(s=>s.id).join(', ')+'.';
  if(strat.id==='000010305002'){
   const engines=native.filter(s=>(army.upgrades2026?.[s.id]??army.upgrades2026?.[s.unit])==='Blasphemous Engine'&&eligibleChaosKnightUpgrades(army,s.unit,s.id).some(u=>u.name==='Blasphemous Engine'));
   if(engines.length)description+=' Blasphemous Engine lets '+engines.map(m=>m.id).join(', ')+' re-roll its own Leadership test for this Surge.';
  }
  for(const w of strat.windows)add(strat.id,title,w.phase,w.turn,strat.timing,description,targets);
 }
 if(has('Traitoris Lance')){
  const sources=original.filter(model=>(army.upgrades2026?.[model.id]??army.upgrades2026?.[model.unit])==='Tyrant’s Shadow'&&eligibleChaosKnightUpgrades(army,model.unit,model.id).some(u=>u.name==='Tyrant’s Shadow'));
  for(const phase of phases)add('shadow-objective','Tyrant’s Shadow · secured objective',phase,'either','during','If a bearer previously secured an objective with Tyrant’s Shadow, measure Deathly Terror from that objective while you retain control. Worsen enemy Leadership by 1 within 9″. Multiple Deathly Terror auras affect a unit only once. The objective keeps the ability if the bearer leaves or is destroyed. Recheck control at phase end.',sources);
 }
 for(const bearer of roster){
  const name=army.upgrades2026?.[bearer.id]??army.upgrades2026?.[bearer.unit];
  if(!name||!eligibleChaosKnightUpgrades(army,bearer.unit,bearer.id).some(u=>norm(u.name)===norm(name)))continue;
  const profile=CHAOS_KNIGHT_SHEETS.find(s=>s.unit===bearer.unit)?.profile;
  const cue=(window:ReminderWindow,turn:Turn,timing:GeneratedReminder['timing'],text:string,targets=[bearer],previousWindow?:ReminderWindow)=>
    add('enh-'+bearer.id+'-'+norm(name),bearer.id+' · '+name,window,turn,timing,text,targets,'detachment',previousWindow);
  switch(norm(name)){
   case 'cruel lashmaster (aura)':
    cue('Movement','own','during','When a friendly Damned formation within 6″ of the bearer is selected to make a Normal, Advance or Fall Back move, add 2″ to its Move for the rest of this phase. If Dominion is active for the bearer, its aura reaches 9″.',damned);break;
   case 'iconoclast idol (aura)':
    cue('Charge','opponent','end','At the end of the opponent’s Charge phase, reduce Heroic Intervention by 1CP for a friendly Damned formation within 6″ of the bearer. Leap to Defend costs 0CP, or Into the Fray costs 1CP, before other modifiers. If Dominion is active for the bearer, its aura reaches 9″.',damned);break;
   case 'pterrorshade rookery':
    cue('Shooting','own','during','When the Tyrant is selected to shoot, choose an enemy within 24″. Its detection range increases by 6″ until the bearer finishes shooting.');break;
   case 'hate-filled dominion':
    for(const phase of attacks)cue(phase,phase==='Shooting'?'own':'either','during','The bearer may re-roll a roll used to determine a weapon’s Attacks.');break;
   case 'soul-spoor auspicator':
    cue('Shooting','own','during','The upgraded Huntsman’s ranged weapons gain 6″ range.');break;
   case 'snarling rivalry':
    cue('Shooting','own','during','The upgraded Executioner has Ignores Cover on its ranged attacks.');break;
   case 'throne mechanicum of skulls':
    add('enh-intervention-'+bearer.id,bearer.id+' · '+name,'Charge','opponent','end','When the bearer makes a permitted Heroic Intervention charge, it may re-roll its Charge roll. The once-per-battle charge after an Advance is available only in your Charge phase.',[bearer]);
    cue('Charge','own','during','Re-roll the bearer’s Charge rolls. Once per battle in your Charge phase, allow it to charge this turn even if it Advanced.');break;
   case 'blade of celerity':
    cue('Shooting','own','during','The bearer’s ranged weapons gain Assault.');
    cue('Fight','either','during','Once per battle in the Fight phase, the bearer can gain Fights First for this phase.');break;
   case 'putrid carapace':
    cue('Command','either','start','Once per battle, at the start of either Command phase, restore up to D6 lost wounds to the bearer.');
    for(const phase of ['Movement',...attacks] as const)cue(phase,'either','during','The bearer has a 2+ Save characteristic, including against permitted reaction attacks. Apply the attack’s AP to the armour saving throw.');break;
   case 'warp-borne stalker':
    cue('Pre-battle','either','during','The bearer has Deep Strike and may use it when declaring reserves.');
    cue('End of opponent turn','opponent','end','Once per battle, move the unengaged bearer into Strategic Reserves.');
    cue('Movement','own','during','When this bearer makes a legal ingress move from Strategic Reserves, Deep Strike allows it to be set up more than 8″ horizontally from every enemy unit, including in the enemy deployment zone. Check enemy setup restrictions.');
    add('warp-stalker-ingress-'+bearer.id,bearer.id+' · '+name+' · Rapid Ingress','Movement','opponent','end','From battle round two, spend 1CP on Rapid Ingress if this bearer is in Strategic Reserves. Deep Strike permits setup more than 8″ horizontally from all enemies, including in the enemy deployment zone. Enemy setup restrictions still apply.',[bearer]);break;
   case 'mirror of fates':
    for(const phase of phases)cue(phase,'either','during','Once per turn when the opponent targets their own unit with a Stratagem within 12″ of the bearer, increase that use’s cost by 1CP.');break;
   case 'blessing of the dark master':
    cue('Movement','either','during','When a permitted ranged attack targets the bearer, Stealth grants the Benefit of Cover. Once per battle, after making a saving throw for the bearer, you can change that attack’s Damage to 0.');
    cue('Shooting','either','during','The bearer has Stealth. Once per battle after making a saving throw, set that attack’s Damage to 0.');
    cue('Fight','either','during','Once per battle after a saving throw, the bearer can change that attack’s Damage to 0.');break;
   case 'aspect of the beast':
    cue('Command','own','start','Choose one additional Dread ability for the bearer until the start of your next Command phase.');break;
   case "hunter's helm":
    add('enh-intervention-'+bearer.id,bearer.id+' · '+name,'Charge','opponent','end','When the bearer makes a permitted Heroic Intervention charge, it may re-roll its Charge roll.',[bearer]);
    cue('Movement','own','during','Re-roll Advance rolls for the bearer.');cue('Charge','own','during','Re-roll Charge rolls for the bearer.');break;
   case 'octagram of conjuration':{
    const pulse='After a friendly War Dog within 9″ of the bearer shoots, choose one enemy unit it hit to take a Battle-shock test. If Dominion is active for the bearer, the aura reaches 12″.';
    cue('Shooting','own','during',pulse+(dogs.length>=2?' When two or more friendly War Dogs are within this aura, Masters of the Pack also allows the bearer to trigger the test after it shoots.':''),dogs.length>=2?[...dogs,bearer]:dogs);
    cue('Movement','opponent','end','After an unengaged War Dog fires Overwatch, it can trigger Octagram if it scored a hit. '+pulse,dogs);
    if(has('Houndpack Lance'))for(const phase of attacks)add('octagram-rage-'+bearer.id,bearer.id+' · '+name+' · Animalistic Rage',phase,phase==='Shooting'?'opponent':'either','during','If a War Dog uses Animalistic Rage to shoot its eligible destroyer, resolve the test after shooting if it hit. Fighting cannot trigger this aura. '+pulse,dogs);
    break;
   }
   case 'throne tyrannicus':{
    const recipients=characters.filter(s=>s.id!==bearer.id);
    if(trait(bearer)?.dogAura)cue('Command','own','during','Select another Chaos Knights Character within 9″. Until the start of your next Command phase, it benefits from the bearer’s aura abilities that affect friendly War Dogs.',recipients);break;
   }
   case "preyslayer's mantle":
    cue('Movement','own','during',walkerText);break;
   case 'final howl (aura)':{
    const effect='Friendly War Dogs within 6″ of the surviving bearer re-roll Wound rolls of 1. If Dominion is active, its aura reaches 9″.';
    for(const phase of attacks)cue(phase,phase==='Shooting'?'own':'either','during',effect,dogs);
    cue('Movement','opponent','end','If an eligible War Dog uses Fire Overwatch, its snap shots can still re-roll Wound rolls of 1. '+effect,dogs);
    add('final-howl-rage-'+bearer.id,bearer.id+' · '+name+' · Animalistic Rage','Shooting','opponent','during','If an eligible War Dog uses Animalistic Rage to shoot or fight its destroyer, its Wound rolls of 1 may be re-rolled. '+effect,dogs);
    break;
   }
   case 'loping predator':
    cue('Movement','own','during','When choosing whether to Advance, the bearer can still shoot its Assault ranged weapons in your Shooting phase.');
    cue('Shooting','own','during','The bearer’s ranged weapons gain Assault.');break;
   case 'panoply of the cursed knight':
    for(const phase of [...attacks,'Movement'] as const)cue(phase,'either','during','Worsen the AP of incoming attacks against this bearer by 1.'+
     (phase==='Movement'?' Apply this when a rule permits an attack during movement, including enemy Fire Overwatch.':''));
    break;
   case "nightmare's master":
    cue('Fight','either','start','Every enemy unit engaged with the bearer takes a Battle-shock test.');break;
   case "tyrant's shadow":
    cue('Command','own','end','Select an objective you control within the bearer’s range. Keep control until the opponent exceeds it at the end of a phase. The objective projects Deathly Terror as a Chaos Knights model until you lose control.');break;
   case 'malevolent heraldry':
    cue('Start of battle round','either','start','In round one, while the bearer is on the battlefield, when randomly determining your army’s Dreads, re-roll either die or both.',[bearer],'Pre-battle');
    cue('Start of battle round','either','start','In rounds three and five, if the bearer is on the battlefield and you randomly determine new Dreads, re-roll either or both dice.',[bearer],'Command');break;
   case 'veil of medrengard':
    for(const phase of ['Movement',...attacks] as const)cue(phase,'either','during','Use the bearer’s 4+ invulnerable save against ranged attacks, including reaction fire, or its 5+ invulnerable save against melee attacks. Choose the save matching the attack type.');
    break;
   case 'knight diabolus':
    cue('Fight','either','during','Improve melee WS by 1, to a best of 2+. While this bearer is using Diabolic Power, its melee weapons also gain Lance. After it made a charge move this turn, that adds 1 to their Wound rolls.');break;
   case 'blasphemous engine':
    cue('Pre-battle','either','during','Add 2 to the bearer’s Wounds characteristic.'+(typeof profile?.wounds==='number'?' This bearer starts with '+(profile.wounds+2)+' wounds (printed '+profile.wounds+' + 2).':''));
    cue('Command','own','during','When this bearer makes a Malefic Surge, it can re-roll its Leadership test for mortal wounds. This also applies if it surges from Profane Symbiosis.');break;
   case 'fleshmetal fusion':
    for(const phase of ['Movement',...attacks] as const)cue(phase,'either','during','The bearer has +1 Toughness.'+(typeof profile?.toughness==='number'?' Use T'+(profile.toughness+1)+' (printed '+profile.toughness+' + 1).':'')+' While using Unnatural Fortitude, add 1 to armour saves against Damage 1 attacks, including incoming reaction fire.');break;
   case 'bestial aspect':
    cue('Movement','own','during','While using Unholy Hunger, the bearer can ignore any or all modifiers to its Move or Advance rolls.');
    cue('Shooting','own','during','The bearer’s ranged weapons gain Assault.');break;
  }
 }
 return rows;
}
