import {chapterDetachmentReminders,chapterUpgradeReminders} from './space-marine-chapters-detachments';
import {chapterSplitReminders,chapterBattleFormations,chapterPartRoster,chapterPartWeapons} from './space-marine-chapters-splits';
import {chapterIntrinsicReminders} from './space-marine-chapters-intrinsic';
import {chapterArmyReminders} from './space-marine-chapters-army';
import {isSpaceMarineFaction} from './space-marines-factions';
import {spaceMarineDetachmentReminders,spaceMarineUpgradeReminders} from './space-marines-detachments';
import {spaceMarineIntrinsicReminders} from './space-marines-intrinsic';
import {spaceMarineDatasheetCoreReminders} from './space-marines-datasheet-core';
import {spaceMarineWeaponReminders} from './space-marines-weapons';
import {spaceMarineMusterUnits} from './space-marines-muster-data';
import {spaceMarineKeywords} from './space-marines-keywords';
import {spaceMarineHasRangedWeapon} from './space-marines-loadouts';
import {spaceMarineAgentName,isNativeSpaceMarine} from './space-marines-data';
import {spaceMarineFormations,spaceMarineTransportReminders} from './space-marines-transports';
import {spaceMarineArmyReminders} from './space-marines-muster';
import {spaceMarineDoctrineReminders} from './space-marines-doctrines';
import {aeldariDetachmentReminders} from './aeldari-detachments';
import {aeldariIntrinsicReminders} from './aeldari-intrinsic';
import {aeldariDatasheetCoreReminders} from './aeldari-datasheet-core';
import {aeldariWeaponReminders} from './aeldari-weapons';
import {aeldariMusterUnits} from './aeldari-muster-data';
import {aeldariKeywords} from './aeldari-keywords';
import {aeldariHasRangedWeapon} from './aeldari-loadouts';
import {aeldariFormations,aeldariTransportReminders} from './aeldari-transports';
import {aeldariArmyReminders} from './aeldari-muster';
import {aeldariArtilleryReminders} from './aeldari-artillery';
import {aeldariBattleFocusReminders} from './aeldari-battle-focus';
import {drukhariDetachmentReminders} from './drukhari-detachments';
import {drukhariIntrinsicReminders} from './drukhari-intrinsic';
import {drukhariDatasheetCoreReminders} from './drukhari-datasheet-core';
import {drukhariWeaponReminders} from './drukhari-weapons';
import {drukhariMusterUnits} from './drukhari-muster-data';
import {drukhariKeywords} from './drukhari-keywords';
import {drukhariHasRangedWeapon} from './drukhari-loadouts';
import {drukhariFormations,drukhariTransportReminders} from './drukhari-transports';
import {drukhariAlliedReminders} from './drukhari-muster';
import {csmDetachmentReminders} from './csm-detachments';
import {csmIntrinsicReminders} from './csm-intrinsic';
import {csmProfileReminders} from './csm-datasheet-core';
import {csmDarkPactsReminders} from './csm-dark-pacts';
import {csmMusterUnits} from './csm-army-data';
import {csmKeywords} from './csm-keywords';
import {csmArmyHasRangedWeapon} from './csm-army-loadouts';
import {csmFormations,csmTransportReminders} from './csm-transports';
import {tyranidDetachmentReminders} from './tyranid-detachments';
import {tyranidIntrinsicReminders} from './tyranid-intrinsic';
import {tyranidProfileReminders} from './tyranid-datasheet-core';
import {tyranidFactionReminders} from './tyranid-synapse';
import {tyranidMusterUnits} from './tyranid-data';
import {tyranidKeywords} from './tyranid-keywords';
import {tyranidHasRangedWeapon} from './tyranid-loadouts';
import {tyranidTransportReminders} from './tyranid-transports';
import {tauDetachmentReminders} from './tau-detachments';
import {tauIntrinsicReminders} from './tau-intrinsic';
import {tauProfileReminders} from './tau-datasheet-core';
import {tauGreaterGoodReminders} from './tau-greater-good';
import {tauMusterUnits} from './tau-data';
import {tauKeywords} from './tau-keywords';
import {tauHasRangedWeapon} from './tau-loadouts';
import {tauTransportReminders} from './tau-transports';
import {mechanicusDetachmentReminders} from './mechanicus-detachments';
import {mechanicusIntrinsicReminders} from './mechanicus-intrinsic';
import {mechanicusProfileReminders} from './mechanicus-datasheet-core';
import {mechanicusDoctrinaReminders} from './mechanicus-doctrinas';
import {mechanicusMusterUnits,mechanicusAgentName} from './mechanicus-army-data';
import {mechanicusKeywords} from './mechanicus-keywords';
import {mechanicusHasRangedWeapon} from './mechanicus-loadouts';
import {mechanicusTransportReminders} from './mechanicus-transports';
import {sororitasDetachmentReminders} from './sororitas-detachments';
import {sororitasIntrinsicReminders} from './sororitas-intrinsic';
import {sororitasProfileReminders} from './sororitas-datasheet-core';
import {sororitasFaithReminders} from './sororitas-faith';
import {sororitasKeywords,sororitasMusterUnits,sororitasAgentName} from './sororitas-army-data';
import {sororitasHasRangedWeapon} from './sororitas-loadouts';
import {sororitasTransportReminders} from './sororitas-transports';
import {greyKnightsDetachmentReminders} from './grey-knights-detachments';
import {greyKnightsIntrinsicReminders} from './grey-knights-intrinsic';
import {gkProfileReminders} from './gk-datasheet-core';
import {greyKnightsGateReminders} from './grey-knights-gate';
import {greyKnightsKeywords,greyKnightsMusterUnits} from './grey-knights-data';
import {greyKnightsHasRangedWeapon} from './grey-knights-loadouts';
import {greyKnightsTransportReminders} from './grey-knights-transports';
import {dgProfileReminders} from './dg-datasheet-core';
import {deathGuardIntrinsicReminders} from './death-guard-intrinsic';
import {deathGuardDetachmentReminders} from './death-guard-detachments';
import {deathGuardContagionReminders} from './death-guard-contagion';
import {deathGuardKeywords,deathGuardMusterUnits} from './death-guard-data';
import {deathGuardHasRangedWeapon} from './death-guard-loadouts';
import {deathGuardTransportReminders} from './death-guard-transports';
import {emperorsChildrenTransportReminders} from './emperors-children-transports';
import {ecProfileReminders} from './ec-datasheet-core';
import {emperorsChildrenIntrinsicReminders} from './emperors-children-intrinsic';
import {emperorsChildrenDetachmentReminders} from './emperors-children-detachments';
import {emperorsChildrenArmyReminders} from './emperors-children-army';
import {emperorsChildrenKeywords,emperorsChildrenMusterUnits} from './emperors-children-data';
import {emperorsChildrenHasRangedWeapon} from './emperors-children-loadouts';
import {tsProfileReminders} from './ts-datasheet-core';
import {thousandSonsDetachmentReminders} from './thousand-sons-detachments';
import {thousandSonsIntrinsicReminders} from './thousand-sons-intrinsic';
import {thousandSonsRitualReminders} from './thousand-sons-rituals';
import {thousandSonsMusterUnits,thousandSonsKeywords} from './thousand-sons-data';
import {thousandSonsHasRangedWeapon} from './thousand-sons-loadouts';
import {thousandSonsTransportReminders} from './thousand-sons-transports';
import {isDreadblade} from './dreadblade-allies';
import {worldEatersDetachmentReminders} from './world-eaters-detachments';
import {worldEatersIntrinsicReminders} from './world-eaters-intrinsic';
import {worldEaterProfileReminders} from './world-eater-core';
import {astraMilitarumDetachmentReminders} from './astra-militarum-detachments';
import {astraDatasheetReminders} from './astra-datasheets';
import {astraOrderReminders} from './astra-orders';
import {astraAgentName,astraMilitarumKeywords,astraMusterUnits} from './astra-muster-data';
import {astraFormationGroups,astraEmbarkationReminders} from './astra-transports';
import {astraMilitarumHasRangedWeapon} from './astra-militarum-loadouts';
import {isFreeblade} from './titan-support-data';
import {gscDetachmentReminders} from './gsc-detachments';
import {worldEatersBlessingReminders} from './world-eaters-blessings';
import {worldEatersKeywords,worldEatersMusterUnits} from './world-eaters-data';
import {worldEaterHasRangedWeapon} from './world-eater-loadouts';
import {worldEatersTransportReminders} from './world-eaters-muster';
import {orkDetachmentReminders,orkHasRangedAttack} from './ork-detachments';
import {orkKeywords} from './ork-data';
import {votannDatasheetReminders} from './votann-datasheets';
import {votannStratagemReminders} from './votann-stratagems';
import {gscCultAmbushReminders} from './gsc-cult-ambush';
import {gscDatasheetReminders} from './gsc-datasheets';
import {gscArmyKeywords} from './gsc-muster';
import {gscHasRangedWeapon} from './gsc-loadouts';
import {gscAlliedReminders} from './gsc-allied-reminders';
import {gscEmbarkationReminders} from './gsc-army-transports';
import {votannArmyReminders} from './votann-army';
import {shadowLegionHasRangedWeapon, shadowMarineReminders} from './shadow-legion-cards';
import {alliedTitanAndKnightReminders,applyWarhoundStratagemCost} from './titan-support';
import {isWarhound} from './titan-support-data';
import {applyStratagemWindow,applyNecronStratagemWindow} from './stratagem-windows';
import {targetedNecronEnhancements} from './necron-targeted-enhancements';
import {necronPersistentStratagemReminders} from './necron-persistent-stratagems';
import {necronDeploymentReminders} from './necron-deployment';
import {formationShootingReminders} from './formation-shooting';
import {formationFlightReminders} from './formation-flight';
import {formationDeploymentReminders} from './formation-deployment';
import {canDeclareCharge,coreStratagemReminders} from './core-stratagems-11th';
import {DATASHEETS_2026} from './datasheets-2026';
import {votannEnhancementReminders} from './votann-enhancements';
import {knightJoinedBodyguard} from './leader-eligibility';
import {daemonArmyReminders} from './chaos-daemon-detachments';
import {custodesDatasheetReminders} from './custodes-datasheets';
import {custodesHasRangedWeapon} from './custodes-loadouts';
import {custodesKeywords} from './adeptus-custodes-data';
import {custodesFormationReminders} from './custodes-formations';
import {orkDatasheetReminders} from './ork-datasheets';
import {orkTransportReminders} from './ork-transports';
import {votannHasRangedWeapon} from './votann-loadouts';
import {votannKeywords} from './votann-muster-data';
import {votannTransportReminders} from './votann-transports';
import {custodesDetachmentReminders} from './custodes-detachments';
import {chaosKnightDetachmentReminders,resolvedWarDogCharacterIds} from './chaos-knight-detachments';
import {daemonDatasheetReminders,daemonHasRangedWeapon} from './daemon-datasheets';
import {chaosKnightDatasheetReminders,chaosKnightHasRangedWeapon} from './chaos-knight-datasheets';
import {knightDetachmentReminders} from './imperial-knight-detachments';
import {agentTransports} from './agent-transports';
import {agentDetachmentReminders} from './imperial-agent-detachments';
import {assignedAgentHasRanged,assignedAgentReminders} from './knight-assigned-agents';
import {imperialKnightDatasheetReminders,knightHasRangedWeapon} from './imperial-knight-datasheets';
import {ghostArkPassengers,necronFormationRoots} from './necron-retinues';
import {CONVERGENCE_OF_DOMINION,handRetaliation,necronReanimationModifiers,necronBattleFormations} from './necron-battle-units';
import {verifiedUnitSizes2026} from './datasheets-2026';
import {expandRoster,type RosterInstance} from './roster-instances';
import {canoptekHypercryptReminders} from './necron-canoptek-hypercrypt';
import {remainingNecronReminders} from './necron-remaining-detachments';
import {hasNecronRangedWeapon,hasNumericNecronMove,necronKeywords} from './necron-wargear';
import {naturalScoutReminders,necronDatasheetReminders2026} from './necron-datasheet-reminders-2026';
import {matching11thRules,type Rule11th} from './rules-11th-registry';
import {cursedLegionReminders} from './necron-cursed-legion';
import type {ArmySelection} from './catalog';
import {detachmentBudget,DETACHMENTS_2026,EDITION_2026_SOURCE} from './edition-2026';
import type {GeneratedReminder,ReminderWindow} from './generated-reminders';
import {REMINDER_WINDOWS} from './generated-reminders';
/** 11th-edition reminders ONLY. Legacy 10e datasheet/stratagem rules are never included. */
const CORE_SOURCE='https://wahapedia.ru/wh40k11ed/the-rules/core-rules/';
const CORE_11TH:readonly GeneratedReminder[]=[
 {id:'11e-core-cp',title:'Gain Core CP',window:'Command',timing:'during',turn:'either',summary:'After start-of-Command-phase abilities, both players gain 1 Command Point in the Gain Core CP step.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-battle-shock',title:'Battle-shock rolls',window:'Command',timing:'during',turn:'own',summary:'During your Battle-shock step, test each unit that is already battle-shocked or at or below half-strength. Roll 2D6; meet or exceed a Leadership characteristic in that unit to pass. A pass in this step clears existing battle-shock. While battle-shocked, every model has OC “–”, you cannot target the unit with Stratagems, and it cannot start or complete an action.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-command-abilities',title:'Command abilities',window:'Command',timing:'during',turn:'either',summary:'After the Battle-shock step, resolve eligible Command abilities. Start-of-phase, end-of-phase, Core CP and Battle-shock triggers keep their own timing.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-movement-reserves',title:'Reinforcements and ingress',window:'Movement',timing:'during',summary:'In your Move Units step, select eligible units in Strategic Reserves to make ingress moves in the order you choose alongside your other units.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-shoot',title:'Shoot with eligible units',window:'Shooting',timing:'during',turn:'own',summary:'Choose a unit on the battlefield that has not already been selected to shoot this phase, then an eligible shooting type: normal, assault, close-quarters or indirect. Apply that type’s weapon and target restrictions. After using any of these types, the unit cannot start an action for the rest of the phase. Falling Back normally prevents shooting until turn end.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-charge',title:'Declare and resolve charges',window:'Charge',timing:'during',turn:'own',summary:'Select an eligible unengaged unit that has not declared a charge this phase and is on the battlefield within 12″ of an enemy. Roll 2D6 before choosing charge targets. Each target must be within both 12″ and the modified charge distance. Complete a legal move engaging every target and no other enemy unit, or make no charge move. A completed charge grants every model Fights First until turn end. Advancing, Falling Back or starting an action normally prevents declaring a charge for the rest of that turn.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-fight',title:'Fight phase sequence',window:'Fight',timing:'during',turn:'either',summary:'After start-of-phase effects, the active player resolves all chosen pile-in moves, then the opponent does so. Resolve the Fight step, then the active player’s chosen consolidation moves followed by the opponent’s. Pile-in and consolidation moves are optional. Eligible units must be selected to fight unless the explicit pass rule applies.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-core-overwatch',title:'Fire Overwatch · 1CP',window:'Movement',timing:'end',summary:'End of opponent’s Movement phase: choose one friendly unengaged non-Titanic unit to snap shoot one visible eligible enemy within 24″. Normally hits only on unmodified 6s; these are not critical hits. A specific rule may change the hit threshold, but Hit rolls cannot be re-rolled. No Charge-phase Fire Overwatch.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-move-every-unit',title:'Select every unit to move',window:'Movement',timing:'during',turn:'own',summary:'Select each of your units once in the Move Units step, including units in Strategic Reserves or embarked in Transports. Remaining stationary counts as a selection: do not move or rotate any model, and do not trigger rules for starting or ending a move.',source:CORE_SOURCE,origin:'army'},
 // Core 16.01: the mission or action supplies its start/completion window.
 // Do not invent a selectable mission action or assume it always starts in Shooting.
 {id:'11e-actions-requirements',title:'Actions · eligibility',window:'Pre-battle',timing:'during',turn:'either',summary:'Use only actions allowed by your mission or another rule, at their stated start time, with their stated units and use limit. Normally a unit must be on the battlefield, have OC above 0, not be Aircraft or Fortification, not be battle-shocked, and not have Advanced, Fallen Back or started another action this turn. An engaged unit is ineligible unless it is Titanic. Apply explicit exceptions.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-actions-movement',title:'Actions · movement and interruption',window:'Movement',timing:'during',turn:'either',summary:'Before moving a unit that is performing an action: any move other than a pile-in or consolidation, or leaving the battlefield, prevents that action completing. Advancing or Falling Back normally prevents starting an action until turn end. Becoming battle-shocked also prevents an action completing.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-actions-shooting',title:'Actions · shooting restrictions',window:'Shooting',timing:'during',turn:'either',summary:'Starting an action prevents shooting until turn end, except for Titanic units or an explicit rule. Conversely, normal, assault, close-quarters and indirect shooting prevent starting an action for the rest of the phase. Use the action’s actual start and completion times; completing it early does not remove its turn-long shooting restriction.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-actions-charge',title:'Actions · charge restrictions',window:'Charge',timing:'during',turn:'either',summary:'A unit that started an action this turn cannot declare a charge for the rest of the turn, even if the action completed or failed. Titanic units do not get an exception to this charge restriction; apply only an explicit rule that permits it.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-fight-selection',title:'Fight step · activation order',window:'Fight',timing:'during',turn:'either',summary:'A unit fights once if it is engaged, was engaged when the Fight step began, or charged this turn. Alternate eligible Fights First units, starting with the active player. When neither player has one, the player whose selection is next starts the remaining combats; do not automatically restart with the opponent. If a new eligible Fights First unit appears after a remaining combat, return to Fights First.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-fight-pass',title:'Fight step · no reachable targets',window:'Fight',timing:'during',turn:'either',summary:'When it is your selection, you may pass if all your units that are eligible to fight are more than 5″ from every enemy unit. Otherwise select an eligible unit. Two consecutive passes end the Fight step; so does one pass if the opponent has no remaining eligible units.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-fight-overrun',title:'Fight step · overrun fights',window:'Fight',timing:'during',turn:'either',summary:'When an eligible unit is selected to fight, it can use an overrun fight if it is unengaged, or if it was unengaged when the Fight step began and became engaged during this phase. It may make one additional pile-in move, then make its melee attacks. Being unengaged alone does not make an otherwise ineligible unit eligible to fight.',source:CORE_SOURCE,origin:'army'},
 {id:'11e-fight-consolidation',title:'Consolidation · mode and enemy response',window:'Fight',timing:'during',turn:'either',summary:'After the Fight step, units that were eligible to fight may consolidate up to 3″. Use ongoing consolidation if engaged; otherwise use engaging consolidation if an enemy is within 3″; otherwise use objective consolidation if an objective is within 3″. Select every engaged enemy in ongoing mode, one or more enemies within 3″ in engaging mode, or one objective within 3″ in objective mode. Each model you move must finish closer to the closest selected enemy and engage it if possible, or reach the selected objective if possible and move closer otherwise. In ongoing mode, models in base contact stay still and already-engaged models must remain engaged with those enemies. Engaging mode must engage all selected targets; objective mode must end in objective range. In engaging mode, each engaged enemy unit not yet selected to fight this phase resolves a fight immediately, one at a time.',source:CORE_SOURCE,origin:'army'}
];
const DETACHMENT_RULES:readonly Rule11th[]=[
{"id":"11e-necron-starshatter-onslaught",requiresRangedWeapon:true,"anyUnits":[...necronKeywords.INFANTRY,...necronKeywords.VEHICLE,...necronKeywords.MOUNTED,"Canoptek Wraiths","Canoptek Scarab Swarms","Canoptek Macrocytes","Canoptek Tomb Crawlers"],"title":"Starshatter Arsenal · Relentless Onslaught","window":"Shooting","timing":"during","summary":"Necron models excluding Monsters gain +1 to Hit against targets within range of objectives; ranged weapons of non-Titanic Vehicle and Mounted models gain Assault.","origin":"detachment","faction":"Necrons","detachments":["Starshatter Arsenal"],"source":"https://wahapedia.ru/wh40k11ed/factions/necrons/datasheets.html"},
{"id":"11e-necron-starshatter-onslaught-fight","anyUnits":[...necronKeywords.INFANTRY,...necronKeywords.VEHICLE,...necronKeywords.MOUNTED,"Canoptek Wraiths","Canoptek Scarab Swarms","Canoptek Macrocytes","Canoptek Tomb Crawlers"],"title":"Starshatter Arsenal · Relentless Onslaught","window":"Fight","timing":"during","summary":"Necron models excluding Monsters gain +1 to Hit when making melee attacks against targets within range of objectives.","origin":"detachment","faction":"Necrons","detachments":["Starshatter Arsenal"],"source":"https://wahapedia.ru/wh40k11ed/factions/necrons/datasheets.html"},
{"id":"11e-necron-cryconclave-augmentations",turn:"own",requiresRangedWeapon:true,"anyUnits":[...necronKeywords.CRYPTEK],"title":"Cryptek Conclave · Technosorcerous Augmentations","window":"Shooting","timing":"during","summary":"Cryptek models always have Assault on ranged weapons. In your Shooting phase, when a Cryptek formation is selected to fire, choose Anti-Infantry 3+, Anti-Mounted 4+, Assault, Heavy or Ignores Cover for every model’s ranged weapons until phase end.","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"source":"https://wahapedia.ru/wh40k11ed/factions/necrons/"},
 {id:'11e-necron-hod-hypermotility',title:'Hypermotility Protocols',window:'Movement',timing:'during',summary:'Your Movement phase. A Warriors or Immortals formation can still start an action after it Advances, provided it meets the action’s other requirements. Every model in the attached unit gains Assault on its ranged attacks.',source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Hand of the Dynasty'],anyUnits:['Necron Warriors','Immortals'],units:['Necron Warriors','Immortals']},
 {id:'11e-necron-hod-will',title:'Will of the Conqueror · 1CP',window:'Movement',timing:'end',summary:'At the end of your Movement phase, select an eligible Necron Warriors or Immortals unit and secure one objective it controls.',source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Hand of the Dynasty'],anyUnits:['Necron Warriors','Immortals'],units:['Necron Warriors','Immortals']},
 {id:'11e-necron-hod-nanosaturation',requiresRangedWeapon:true,title:'Nanosaturation · 1CP',window:'Shooting',timing:'during',summary:'In your opponent’s Shooting phase, after an enemy unit has shot at your Necron Warriors or Immortals, that unit may snap shoot at the attacker.',source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Hand of the Dynasty'],anyUnits:['Necron Warriors','Immortals'],units:['Necron Warriors','Immortals']},
 {id:'11e-necron-hod-dominance',title:'Dominance Protocols · 1CP',window:'Command',timing:'during',summary:'In either Command phase, select a friendly Immortals formation; increase its OC by 1 until that turn ends.',source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Hand of the Dynasty'],anyUnits:['Immortals'],units:['Immortals']}
,
 {"id":"11e-necron-hod-enlivened","title":"Enlivened Sentinels · Scouts 5\"","window":"Pre-battle","timing":"start","summary":"Necron Warriors with the Enlivened Sentinels upgrade have Scouts 5\"; resolve the Scout move at the appropriate pre-battle step.","origin":"detachment","detachments":["Hand of the Dynasty"],"anyUnits":["Necron Warriors"],"enhancements":["Enlivened Sentinels"],"units":["Necron Warriors"],"source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","faction":"Necrons"},
 {"id":"11e-necron-hod-tools",requiresRangedWeapon:true,"title":"Tools of Dominion · Rapid Fire 1","window":"Shooting","timing":"during","summary":"Immortals with the Tools of Dominion upgrade have Rapid Fire 1 on their ranged attacks.","origin":"detachment","detachments":["Hand of the Dynasty"],"anyUnits":["Immortals"],"enhancements":["Tools of Dominion"],"units":["Immortals"],"source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","faction":"Necrons"},
 {"id":"11e-necron-skyshroud-deepstrike","title":"Transdimensional Deployment · Tomb Blades","window":"Movement","timing":"during","summary":"Tomb Blades have Deep Strike while Skyshroud Spearhead is selected. Check arrival and ingress positioning.","origin":"detachment","detachments":["Skyshroud Spearhead"],"anyUnits":["Tomb Blades"],"units":["Tomb Blades"],"source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","faction":"Necrons"},
 {"id":"11e-necron-skyshroud-ingress",requiresRangedWeapon:true,"title":"Transdimensional Deployment · Ingress fire","window":"Shooting","timing":"during","summary":"Tomb Blades that made an ingress move this turn gain +1 to hit rolls with ranged attacks.","origin":"detachment","detachments":["Skyshroud Spearhead"],"anyUnits":["Tomb Blades"],"units":["Tomb Blades"],"source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","faction":"Necrons"},
 {id:'11e-necron-skyshroud-omnilocked',requiresRangedWeapon:true,title:'Omnilocked Strafing · 1CP',window:'Movement',timing:'during',summary:'Your turn: when selecting a Mounted unit to Fall Back, allow it to shoot afterward.',origin:'detachment',faction:'Necrons',detachments:['Skyshroud Spearhead'],anyUnits:[...necronKeywords.MOUNTED],source:'https://wahapedia.ru/wh40k11ed/factions/necrons/'},
 {id:'11e-necron-skyshroud-swift',title:'Swift as Death · 1CP',window:'Movement',timing:'during',summary:'Opponent’s turn: after an enemy moves within 8″ of an unengaged friendly Mounted unit, that unit may make a Normal move up to D3+3″.',origin:'detachment',faction:'Necrons',detachments:['Skyshroud Spearhead'],anyUnits:[...necronKeywords.MOUNTED],source:'https://wahapedia.ru/wh40k11ed/factions/necrons/'},
 {id:'11e-necron-skyshroud-evasive',title:'Evasive Protocols · 1CP',window:'Shooting',timing:'during',summary:'Opponent’s turn: when a Mounted unit is targeted, ranged attacks stronger than its Toughness suffer −1 to wound.',origin:'detachment',faction:'Necrons',detachments:['Skyshroud Spearhead'],anyUnits:[...necronKeywords.MOUNTED],source:'https://wahapedia.ru/wh40k11ed/factions/necrons/'},
 {id:'11e-necron-skyshroud-recursive',title:'Recursive Reanimation',window:'Command',timing:'during',summary:'Add 1 to this upgraded Tomb Blades unit’s Reanimation roll.',origin:'detachment',faction:'Necrons',detachments:['Skyshroud Spearhead'],anyUnits:['Tomb Blades'],enhancements:['Recursive Reanimation'],units:['Tomb Blades'],source:'https://wahapedia.ru/wh40k11ed/factions/necrons/'},
 {id:'11e-necron-skyshroud-deepening',requiresRangedWeapon:true,title:'Deepening Madness',window:'Shooting',timing:'during',summary:'This upgraded Destroyer Cult Mounted unit’s ranged attacks have Assault.',origin:'detachment',faction:'Necrons',detachments:['Skyshroud Spearhead'],anyUnits:['Lokhust Destroyers','Lokhust Heavy Destroyers','Lokhust Lord'],enhancements:['Deepening Madness'],units:['Lokhust Destroyers','Lokhust Heavy Destroyers','Lokhust Lord'],source:'https://wahapedia.ru/wh40k11ed/factions/necrons/'},
{"id":"11e-necron-phaeron-engines","title":"Empowered Engines","window":"Movement","timing":"during","summary":"Necron Titanic Fly formations add 6″ to Move; grounded Titanic units do not qualify.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["The Phaeron's Armoury"],"anyUnits":["Monolith","Obelisk","Tesseract Vault"]},
{"id":"11e-necron-phaeron-quantum-shoot","title":"Subsurface Quantumweave · 1CP","window":"Shooting","timing":"during","summary":"Opponent’s Shooting: after a Titanic Fly formation is targeted, worsen incoming AP by 1 until that attacker finishes.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["The Phaeron's Armoury"],"anyUnits":["Monolith","Obelisk","Tesseract Vault"]},
{"id":"11e-necron-phaeron-quantum-fight","title":"Subsurface Quantumweave · 1CP","window":"Fight","timing":"during","summary":"Either Fight: after a Titanic Fly formation is targeted, worsen incoming AP by 1 until that attacker finishes.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["The Phaeron's Armoury"],"anyUnits":["Monolith","Obelisk","Tesseract Vault"]},
{"id":"11e-necron-phaeron-particle","title":"Particle Pulse · 1CP","window":"Shooting","timing":"start","summary":"Your turn: pick a visible enemy within 12 inches of the engine; increase its detection range by 3 inches.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["The Phaeron's Armoury"],"anyUnits":["Monolith","Obelisk","Tesseract Vault"]},
{"id":"11e-necron-phaeron-cosmic","title":"Cosmic Storm · 1CP","window":"Shooting","timing":"during","summary":"Your turn: when selected to fire, improve Tesla Sphere AP by 1.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["The Phaeron's Armoury"],"anyUnits":["Obelisk","Tesseract Vault"]},
{"id":"11e-necron-phaeron-mortality","title":"Mortality Shroud","window":"Command","timing":"during","summary":"Opponent’s Battle-shock step: enemy units within 8 inches below starting strength take a Battle-shock roll.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["The Phaeron's Armoury"],"anyUnits":["Obelisk"],"enhancements":["Mortality Shroud"],"units":["Obelisk"]},
 {id:"11e-necron-starshatter-merciless-shoot",requiresRangedWeapon:true,title:"Merciless Reclamation · 2CP",window:'Shooting',timing:'during',summary:"Your turn, before an eligible unit shoots: gain +1 to wound against enemies in objective range for this phase. Exclude Monsters and Titanic units.",source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Starshatter Arsenal'],anyUnits:[...necronKeywords.INFANTRY,...necronKeywords.VEHICLE,...necronKeywords.MOUNTED,'Canoptek Wraiths','Canoptek Scarab Swarms','Canoptek Macrocytes','Canoptek Tomb Crawlers','The Silent King'].filter(u=>!necronKeywords.TITANIC.has(u)&&!necronKeywords.MONSTER.has(u))},
 {id:"11e-necron-starshatter-merciless-fight",title:"Merciless Reclamation · 2CP",window:'Fight',timing:'during',summary:"Before an eligible unit fights: gain +1 to wound against enemies in objective range for this phase. Exclude Monsters and Titanic units.",source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Starshatter Arsenal'],anyUnits:[...necronKeywords.INFANTRY,...necronKeywords.VEHICLE,...necronKeywords.MOUNTED,'Canoptek Wraiths','Canoptek Scarab Swarms','Canoptek Macrocytes','Canoptek Tomb Crawlers','The Silent King'].filter(u=>!necronKeywords.TITANIC.has(u)&&!necronKeywords.MONSTER.has(u))},
 {id:"11e-necron-starshatter-unyielding-shoot",title:"Unyielding Forms · 2CP",window:'Shooting',timing:'during',summary:"Opponent’s turn, after targeting: attacks exceeding your selected unit’s Toughness suffer −1 to wound this phase. Select a non-Titanic Vehicle or Mounted unit.",source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Starshatter Arsenal'],anyUnits:[...necronKeywords.VEHICLE,...necronKeywords.MOUNTED].filter(u=>!necronKeywords.TITANIC.has(u)&&!necronKeywords.MONSTER.has(u))},
 {id:"11e-necron-starshatter-unyielding-fight",title:"Unyielding Forms · 2CP",window:'Fight',timing:'during',summary:"After enemy targeting: attacks exceeding your selected unit’s Toughness suffer −1 to wound this phase. Select a non-Titanic Vehicle or Mounted unit.",source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Starshatter Arsenal'],anyUnits:[...necronKeywords.VEHICLE,...necronKeywords.MOUNTED].filter(u=>!necronKeywords.TITANIC.has(u)&&!necronKeywords.MONSTER.has(u))},
 {id:"11e-necron-starshatter-chronoshift",title:"Chronoshift · 1CP",window:'Movement',timing:'during',summary:"Your turn, before selecting the unit to move: replace its Advance roll with +6″ Move. Select a non-Titanic Vehicle or Mounted unit.",source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Starshatter Arsenal'],anyUnits:[...necronKeywords.VEHICLE,...necronKeywords.MOUNTED].filter(u=>hasNumericNecronMove(u)&&!necronKeywords.TITANIC.has(u)&&!necronKeywords.MONSTER.has(u))},
 {id:"11e-necron-starshatter-tunnel",title:"Dimensional Tunnel · 1CP",window:'Movement',timing:'during',summary:"Your turn: selected unit can move horizontally through models and terrain this phase. Select a non-Titanic Vehicle or Mounted unit.",source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Starshatter Arsenal'],anyUnits:[...necronKeywords.VEHICLE,...necronKeywords.MOUNTED].filter(u=>hasNumericNecronMove(u)&&!necronKeywords.TITANIC.has(u)&&!necronKeywords.MONSTER.has(u))},
 {id:"11e-necron-starshatter-servitude",title:"Endless Servitude · 1CP",window:'Fight',timing:'end',summary:"Your turn: activate Reanimation Protocols for an eligible unit in range of an objective you control. Exclude Monsters and Titanic units.",source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Starshatter Arsenal'],anyUnits:[...necronKeywords.INFANTRY,...necronKeywords.VEHICLE,...necronKeywords.MOUNTED,'Canoptek Wraiths','Canoptek Scarab Swarms','Canoptek Macrocytes','Canoptek Tomb Crawlers','The Silent King'].filter(u=>!necronKeywords.TITANIC.has(u)&&!necronKeywords.MONSTER.has(u))},
 {id:"11e-necron-starshatter-reactive",title:"Reactive Reposition · 1CP",window:'Shooting',timing:'during',summary:"Opponent’s turn, after an enemy has shot an eligible unit: that unit can make a Normal move up to D6″. Exclude Monsters and Titanic units.",source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',faction:'Necrons',detachments:['Starshatter Arsenal'],anyUnits:[...necronKeywords.INFANTRY,...necronKeywords.VEHICLE,...necronKeywords.MOUNTED,'Canoptek Wraiths','Canoptek Scarab Swarms','Canoptek Macrocytes','Canoptek Tomb Crawlers','The Silent King'].filter(u=>hasNumericNecronMove(u)&&!necronKeywords.TITANIC.has(u)&&!necronKeywords.MONSTER.has(u))},
{"id":"11e-necron-enh-nebuloscope",requiresRangedWeapon:true,"title":"Miniaturised Nebuloscope","window":"Shooting","timing":"during","summary":"This bearer’s unit has Ignores Cover on ranged weapons.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Starshatter Arsenal"],"anyUnits":["Technomancer","Plasmancer","Chronomancer","Overlord","Overlord with translocation shroud","Skorpekh Lord","Hexmark Destroyer","Catacomb Command Barge","Royal Warden","Psychomancer","Geomancer","Lokhust Lord"],"units":["Technomancer","Plasmancer","Chronomancer","Overlord","Overlord with translocation shroud","Skorpekh Lord","Hexmark Destroyer","Catacomb Command Barge","Royal Warden","Psychomancer","Geomancer","Lokhust Lord"],"enhancements":["Miniaturised Nebuloscope"]},
{"id":"11e-necron-conclave-molecular-shooting",requiresRangedWeapon:true,"title":"Molecular Targeting · 1CP","window":"Shooting","timing":"during","summary":"Your Shooting phase, before selecting a unit to shoot: ignore BS/WS and hit modifiers; Cryptek units can also ignore wound modifiers. Lasts this phase.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"]},
{"id":"11e-necron-conclave-animus-shooting","title":"Animus Curse · 1CP","window":"Shooting","timing":"during","summary":"Opponent’s Shooting: after enemy attacks destroy a Cryptek model, target that destroyed model; friendly Necrons re-roll hits against that attacker for the rest of the battle.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Illuminor Szeras","Orikan the Diviner","Plasmancer","Psychomancer","Technomancer"]},
{"id":"11e-necron-conclave-molecular-fight","title":"Molecular Targeting · 1CP","window":"Fight","timing":"during","summary":"Before selecting a unit to fight in either Fight phase: ignore BS/WS and hit modifiers; Cryptek units can also ignore wound modifiers. Lasts this phase.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"]},
{"id":"11e-necron-conclave-animus-fight","title":"Animus Curse · 1CP","window":"Fight","timing":"during","summary":"Either Fight: after enemy attacks destroy a Cryptek model, target that destroyed model; friendly Necrons re-roll hits against that attacker for the rest of the battle.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Illuminor Szeras","Orikan the Diviner","Plasmancer","Psychomancer","Technomancer"]},
{"id":"11e-necron-conclave-synergy","title":"Synergistic Empowerment · 1CP","window":"Shooting","timing":"start","summary":"Start of your Shooting phase: select a Cryptek unit and grant the Cryptek keyword to a friendly non-Vehicle, non-Monster Necron model within 12″ of a Cryptek model in that unit for this phase.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Illuminor Szeras","Orikan the Diviner","Plasmancer","Psychomancer","Technomancer"]},
{"id":"11e-necron-conclave-untapped",requiresRangedWeapon:true,"title":"Untapped Power · 1CP","window":"Shooting","timing":"during","summary":"Your Shooting phase, before selecting a Cryptek unit to shoot: select one extra Augmentations weapon ability when it shoots this phase.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Illuminor Szeras","Orikan the Diviner","Plasmancer","Psychomancer","Technomancer"]},
{"id":"11e-necron-conclave-syphon","title":"Potentiality Syphon · 1CP","window":"Command","timing":"during","summary":"Opponent’s turn: activate Reanimation for a friendly unit in objective range; Cryptek units restore one extra wound.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"]},
{"id":"11e-necron-conclave-abacus-command","title":"Quantum Abacus","window":"Command","timing":"during","summary":"When targeting this bearer’s unit with a stratagem, roll D6 (+1 in objective range); 4+ refunds 1 CP.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"],"enhancements":["Quantum Abacus"],"units":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"]},
{"id":"11e-necron-conclave-abacus-movement","title":"Quantum Abacus","window":"Movement","timing":"during","summary":"When targeting this bearer’s unit with a stratagem, roll D6 (+1 in objective range); 4+ refunds 1 CP.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"],"enhancements":["Quantum Abacus"],"units":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"]},
{"id":"11e-necron-conclave-abacus-shooting","title":"Quantum Abacus","window":"Shooting","timing":"during","summary":"When targeting this bearer’s unit with a stratagem, roll D6 (+1 in objective range); 4+ refunds 1 CP.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"],"enhancements":["Quantum Abacus"],"units":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"]},
{"id":"11e-necron-conclave-abacus-charge","title":"Quantum Abacus","window":"Charge","timing":"during","summary":"When targeting this bearer’s unit with a stratagem, roll D6 (+1 in objective range); 4+ refunds 1 CP.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"],"enhancements":["Quantum Abacus"],"units":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"]},
{"id":"11e-necron-conclave-abacus-fight","title":"Quantum Abacus","window":"Fight","timing":"during","summary":"When targeting this bearer’s unit with a stratagem, roll D6 (+1 in objective range); 4+ refunds 1 CP.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"],"enhancements":["Quantum Abacus"],"units":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"]},
{"id":"11e-necron-conclave-atomic",turn:"own",requiresRangedWeapon:true,"title":"Atomic Disintegrators","window":"Shooting","timing":"during","summary":"Your turn: Augmentations may also grant Anti-Monster 5+ or Anti-Vehicle 5+.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer"],"enhancements":["Atomic Disintegrators"],"units":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer"]},
{"id":"11e-necron-conclave-gauntlet",requiresRangedWeapon:true,"title":"Gauntlet of Compression","window":"Shooting","timing":"during","summary":"Increase the bearer’s unit’s ranged weapon Range by 6″.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"],"enhancements":["Gauntlet of Compression"],"units":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer","Overlord","Overlord with translocation shroud","Royal Warden","Hexmark Destroyer","Skorpekh Lord","Lokhust Lord","Catacomb Command Barge"]},
{"id":"11e-necron-conclave-bolas","title":"Gravitic Bolas","window":"Shooting","timing":"during","summary":"In your Shooting phase, after this bearer has shot, choose one non-Titanic enemy unit hit by the bearer’s own attacks. It is pinned until the start of your next turn. Subtract 2″ from its Move characteristic and 2 from its Charge rolls during that time.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cryptek Conclave"],"anyUnits":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer"],"enhancements":["Gravitic Bolas"],"units":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer"]},
{"id":"11e-necron-cursed-ankh-move","title":"Destroyer Ankh","window":"Movement","timing":"during","summary":"Bearer gains Destroyer Cult; models in its unit add 2″ Move.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cursed Legion"],"anyUnits":["Catacomb Command Barge","Overlord","Overlord with translocation shroud"],"units":["Catacomb Command Barge","Overlord","Overlord with translocation shroud"],"enhancements":["Destroyer Ankh"]},
{"id":"11e-necron-cursed-ankh-fight","title":"Destroyer Ankh","window":"Fight","timing":"during","summary":"Bearer gains +2 melee weapon Attacks.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cursed Legion"],"anyUnits":["Catacomb Command Barge","Overlord","Overlord with translocation shroud"],"units":["Catacomb Command Barge","Overlord","Overlord with translocation shroud"],"enhancements":["Destroyer Ankh"]},
{"id":"11e-necron-cursed-murdermind-formation","title":"Murdermind","window":"Pre-battle","timing":"during","summary":"Bearer gains Destroyer Cult; may join Ophydian, Skorpekh, Lokhust or Lokhust Heavy Destroyers as Support. A permitted Cryptek Retinue or Canoptek Retinue can join this Cryptek-led Bodyguard.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cursed Legion"],"anyUnits":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer"],"units":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer"],"enhancements":["Murdermind"]},
{"id":"11e-necron-cursed-murdermind-move","title":"Murdermind","window":"Movement","timing":"during","summary":"Bearer alone gains 3″ Move.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cursed Legion"],"anyUnits":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer"],"units":["Chronomancer","Geomancer","Plasmancer","Psychomancer","Technomancer"],"enhancements":["Murdermind"]},
{"id":"11e-necron-cursed-mark-shooting",requiresRangedWeapon:true,"title":"Mark of the Nekrosor","window":"Shooting","timing":"during","summary":"Models in the bearer’s unit add 1 to their attack Hit rolls.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cursed Legion"],"anyUnits":["Hexmark Destroyer","Lokhust Lord","Skorpekh Lord"],"units":["Hexmark Destroyer","Lokhust Lord","Skorpekh Lord"],"enhancements":["Mark of the Nekrosor"]},
{"id":"11e-necron-cursed-mark-fight","title":"Mark of the Nekrosor","window":"Fight","timing":"during","summary":"Models in the bearer’s unit add 1 to their attack Hit rolls.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cursed Legion"],"anyUnits":["Hexmark Destroyer","Lokhust Lord","Skorpekh Lord"],"units":["Hexmark Destroyer","Lokhust Lord","Skorpekh Lord"],"enhancements":["Mark of the Nekrosor"]},
{"id":"11e-necron-cursed-circlet","title":"Cursed Circlet","window":"Shooting","timing":"during","summary":"Opponent’s turn: after an enemy shoots and kills a model in the bearer’s unit, it may surge up to D6″.","source":"https://wahapedia.ru/wh40k11ed/factions/necrons/","origin":"detachment","faction":"Necrons","detachments":["Cursed Legion"],"anyUnits":["Hexmark Destroyer","Lokhust Lord","Skorpekh Lord"],"units":["Hexmark Destroyer","Lokhust Lord","Skorpekh Lord"],"enhancements":["Cursed Circlet"]}
];

/** Fail closed: only verified 11e Scout grants are emitted, by actual roster instance. */
function upgradedScoutReminders(army:ArmySelection):GeneratedReminder[]{
 const instances=expandRoster(army);
 const source='https://wahapedia.ru/wh40k11ed/factions/necrons/';
 if(army.faction!=='Necrons'||!(army.detachments2026||[]).includes('Hand of the Dynasty'))return [];
 const aboardArk=instances.some(s=>s.unit==='Ghost Ark')?ghostArkPassengers(army).map(s=>s.id):[];
 return instances.filter(s=>s.unit==='Necron Warriors'&&(army.upgrades2026?.[s.id]??army.upgrades2026?.[s.unit])==='Enlivened Sentinels').map(s=>({
  id:'11e-scout-'+s.id,title:s.id+' · Scouts 5"',window:'Pre-battle' as const,timing:'during' as const,
  summary:'Enlivened Sentinels grants Scouts 5″ to this entire Warrior formation, including attached models. During Resolve Pre-battle Abilities, if wholly within your deployment zone, move up to 5″ and finish more than 8″ horizontally from enemies. If in Strategic Reserves, you may instead set up wholly within your deployment zone.'+
   (aboardArk.includes(s.id)?' If this unit starts embarked in a Dedicated Transport wholly in your deployment zone, the Ghost Ark can scout instead if every passenger has Scouts.':''),
  source,origin:'unit' as const,units:[s.id]
 }));
}

function scoutSetupReminders(army:ArmySelection):GeneratedReminder[]{
 return [...naturalScoutReminders(army),...upgradedScoutReminders(army)];
}
export function eligibleScoutReminders(army:ArmySelection):GeneratedReminder[]{
 return scoutSetupReminders(army).filter(row=>row.id.startsWith('11e-scout-'));
}

export function generate11thReminders(_army:ArmySelection):GeneratedReminder[]{
 const chaos=_army.faction==='Chaos Knights';
 const agents=_army.faction==='Imperial Agents';
 const daemons=_army.faction==='Chaos Daemons';
 const custodes=_army.faction==='Adeptus Custodes';
 const cult=_army.faction==='Genestealer Cults';
 const votann=_army.faction==='Leagues of Votann';
 const orks=_army.faction==='Orks';
 const worldEaters=_army.faction==='World Eaters';
 const guard=_army.faction==='Astra Militarum';
 const marines=isSpaceMarineFaction(_army.faction);
 const aeldari=_army.faction==='Aeldari';
 const drukhari=_army.faction==='Drukhari';
 const csm=_army.faction==='Chaos Space Marines';
 const tyranid=_army.faction==='Tyranids';
 const tau=_army.faction==='T’au Empire';
 const mechanicus=_army.faction==='Adeptus Mechanicus';
 const sororitas=_army.faction==='Adepta Sororitas';
 const greyKnights=_army.faction==='Grey Knights';
 const deathGuard=_army.faction==='Death Guard';
 const thousandSons=_army.faction==='Thousand Sons';
 const emperorsChildren=_army.faction==='Emperor’s Children';
 const formedArmy=_army.faction==='Necrons'||_army.faction==='Imperial Knights'||chaos||agents||daemons||custodes||orks||votann||cult||worldEaters||emperorsChildren||guard||thousandSons||deathGuard||greyKnights||sororitas||mechanicus||tau||tyranid||csm||drukhari||aeldari||marines;
 const result:GeneratedReminder[]=CORE_11TH.filter(rule=>!formedArmy||!['11e-movement-reserves','11e-core-overwatch','11e-charge'].includes(rule.id)).map(rule=>({...rule}));
 const selectedUnits=marines?new Set(spaceMarineMusterUnits(_army)):aeldari?new Set(aeldariMusterUnits(_army)):drukhari?new Set(drukhariMusterUnits(_army)):csm?new Set(csmMusterUnits(_army)):tyranid?new Set(tyranidMusterUnits(_army)):tau?new Set(tauMusterUnits(_army)):mechanicus?new Set(mechanicusMusterUnits(_army)):sororitas?new Set(sororitasMusterUnits(_army)):greyKnights?new Set(greyKnightsMusterUnits(_army)):deathGuard?new Set(deathGuardMusterUnits(_army)):thousandSons?new Set(thousandSonsMusterUnits(_army)):worldEaters?new Set(worldEatersMusterUnits(_army)):emperorsChildren?new Set(emperorsChildrenMusterUnits(_army)):guard?new Set(astraMusterUnits(_army)):undefined;
 const roster=expandRoster(_army).filter(s=>!selectedUnits||selectedUnits.has(s.unit));
 result.push(...alliedTitanAndKnightReminders(_army,roster));
 if(chaos||daemons||csm)result.push(...daemonDatasheetReminders(_army,roster));
 if(daemons)result.push(...chaosKnightDatasheetReminders(_army,roster),...daemonArmyReminders(_army,roster),...shadowMarineReminders(_army,roster));
 if(orks)result.push(...orkDetachmentReminders(_army,roster),...orkDatasheetReminders(_army,roster));
 if(votann)result.push(...votannArmyReminders(_army,roster),...votannDatasheetReminders(_army,roster),...votannStratagemReminders(_army,roster),...votannTransportReminders(_army,roster));
 if(guard)result.push(...astraDatasheetReminders(_army,roster),...astraMilitarumDetachmentReminders(_army,roster),...astraOrderReminders(_army,roster),...astraEmbarkationReminders(_army,roster),...assignedAgentReminders(_army));
 if(cult)result.push(...gscEmbarkationReminders(_army,roster),...gscCultAmbushReminders(_army,roster),...gscDatasheetReminders(_army,roster),...gscDetachmentReminders(_army,roster),...gscAlliedReminders(_army,roster));
 if(emperorsChildren)result.push(...emperorsChildrenDetachmentReminders(_army,roster),...ecProfileReminders(_army,roster),...emperorsChildrenIntrinsicReminders(_army,roster),...emperorsChildrenArmyReminders(_army,roster),...emperorsChildrenTransportReminders(_army,roster),...chaosKnightDatasheetReminders(_army,roster));
 if(marines)result.push(...spaceMarineDetachmentReminders(_army,roster),...chapterDetachmentReminders(_army,roster),...chapterUpgradeReminders(_army,roster),...spaceMarineUpgradeReminders(_army,roster),...spaceMarineDatasheetCoreReminders(_army,roster),...spaceMarineIntrinsicReminders(_army,roster),...chapterIntrinsicReminders(_army,roster),...chapterArmyReminders(_army,roster),...chapterSplitReminders(_army,roster),...spaceMarineWeaponReminders(_army,roster),...spaceMarineTransportReminders(_army,roster),...spaceMarineArmyReminders(_army,roster),...spaceMarineDoctrineReminders(_army,roster),...assignedAgentReminders(_army));
 if(aeldari)result.push(...aeldariDetachmentReminders(_army,roster),...aeldariDatasheetCoreReminders(_army,roster),...aeldariIntrinsicReminders(_army,roster),...aeldariWeaponReminders(_army,roster),...aeldariTransportReminders(_army,roster),...aeldariArmyReminders(_army,roster),...aeldariArtilleryReminders(_army,roster),...aeldariBattleFocusReminders(_army,roster));
 if(drukhari)result.push(...drukhariDetachmentReminders(_army,roster),...drukhariDatasheetCoreReminders(_army,roster),...drukhariIntrinsicReminders(_army,roster),...drukhariWeaponReminders(_army,roster),...drukhariTransportReminders(_army,roster),...drukhariAlliedReminders(_army,roster));
 if(csm)result.push(...csmDetachmentReminders(_army,roster),...csmProfileReminders(_army,roster),...csmIntrinsicReminders(_army,roster),...csmDarkPactsReminders(_army,roster),...csmTransportReminders(_army,roster),...chaosKnightDatasheetReminders(_army,roster));
 if(tyranid)result.push(...tyranidDetachmentReminders(_army,roster),...tyranidProfileReminders(_army,roster),...tyranidIntrinsicReminders(_army,roster),...tyranidFactionReminders(_army,roster),...tyranidTransportReminders(_army,roster));
 if(tau)result.push(...tauDetachmentReminders(_army,roster),...tauProfileReminders(_army,roster),...tauIntrinsicReminders(_army,roster),...tauGreaterGoodReminders(_army,roster),...tauTransportReminders(_army,roster));
 if(mechanicus)result.push(...mechanicusDetachmentReminders(_army,roster),...mechanicusProfileReminders(_army,roster),...mechanicusIntrinsicReminders(_army,roster),...mechanicusDoctrinaReminders(_army,roster),...mechanicusTransportReminders(_army,roster),...assignedAgentReminders(_army));
 if(sororitas)result.push(...sororitasDetachmentReminders(_army,roster),...sororitasProfileReminders(_army,roster),...sororitasIntrinsicReminders(_army,roster),...sororitasFaithReminders(_army,roster),...sororitasTransportReminders(_army,roster),...assignedAgentReminders(_army));
 if(greyKnights)result.push(...greyKnightsDetachmentReminders(_army,roster),...gkProfileReminders(_army,roster),...greyKnightsIntrinsicReminders(_army,roster),...greyKnightsGateReminders(_army,roster),...greyKnightsTransportReminders(_army,roster),...assignedAgentReminders(_army));
 if(deathGuard)result.push(...deathGuardIntrinsicReminders(_army,roster),...deathGuardDetachmentReminders(_army,roster),...dgProfileReminders(_army,roster),...deathGuardContagionReminders(_army,roster),...deathGuardTransportReminders(_army,roster),...chaosKnightDatasheetReminders(_army,roster));
 if(thousandSons)result.push(...thousandSonsIntrinsicReminders(_army,roster),...thousandSonsDetachmentReminders(_army,roster),...tsProfileReminders(_army,roster),...thousandSonsRitualReminders(_army,roster),...thousandSonsTransportReminders(_army,roster),...chaosKnightDatasheetReminders(_army,roster));
 if(worldEaters)result.push(...worldEatersBlessingReminders(_army,roster),...worldEatersDetachmentReminders(_army,roster),...worldEatersIntrinsicReminders(_army,roster),...worldEaterProfileReminders(_army,roster),...worldEatersTransportReminders(_army,roster),...chaosKnightDatasheetReminders(_army,roster));
 if(custodes)result.push(...custodesDetachmentReminders(_army,roster),...custodesDatasheetReminders(_army,roster));
 if(formedArmy){
  const sheets=new Map(DATASHEETS_2026.filter(s=>s.faction===_army.faction).map(s=>[s.unit,s]));
  // Formation eligibility includes keywords printed for an individual model.
  // Model-specific effects still need the named bearer to survive.
  const unitKeywords=new Map([...sheets].map(([unit,sheet])=>[unit,
    [...new Set([...(sheet.keywords??[]),...Object.values(sheet.modelKeywords??{}).flat()])]]));
  const promoted=new Set(resolvedWarDogCharacterIds(_army,roster));
  const keywords=(unit:string,id?:string)=>{
   if(isWarhound(unit))return unitKeywords.get(unit)??[];
   if(guard)return [...astraMilitarumKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(cult)return [...gscArmyKeywords(_army,{unit,id:id??''})];
   if(emperorsChildren)return [...emperorsChildrenKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(marines)return [...spaceMarineKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''},undefined,roster)];
   if(aeldari)return [...aeldariKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''},undefined,roster)];
   if(drukhari)return [...drukhariKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''},undefined,roster)];
   if(csm)return [...csmKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''},undefined,roster)];
   if(tyranid)return [...tyranidKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(tau)return [...tauKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(mechanicus)return [...mechanicusKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(sororitas)return [...sororitasKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(greyKnights)return [...greyKnightsKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(deathGuard)return [...deathGuardKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(thousandSons)return [...thousandSonsKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(worldEaters)return [...worldEatersKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(orks)return [...orkKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(votann)return [...votannKeywords(_army,roster.find(s=>s.id===id)??{unit,id:id??''})];
   if(custodes)return [...custodesKeywords(_army,{unit,id:id??''})];
   const tags=unitKeywords.get(unit)??[];
   return id&&promoted.has(id)?[...tags,'CHARACTER']:tags;
  };
  const modelRestrictions=(unit:string,keyword:string)=>sheets.get(unit)?.keywords?.includes(keyword)?[]:
    Object.entries(sheets.get(unit)?.modelKeywords??{}).filter(([,values])=>values.includes(keyword)).map(([name])=>name);
  const bodies=new Map(roster.map(s=>[s.id,knightJoinedBodyguard(_army,s)?.id]));
  const formations=marines?spaceMarineFormations(_army,roster).map(g=>({id:g.root.id,body:g.root,members:g.members})):aeldari?aeldariFormations(_army,roster).map(g=>({id:g.root.id,body:g.root,members:g.members})):drukhari?drukhariFormations(_army,roster).map(g=>({id:g.root.id,body:g.root,members:g.members})):csm?csmFormations(_army,roster).map(g=>({id:g.root.id,body:g.root,members:g.members})):guard?astraFormationGroups(_army,roster).map(g=>({id:g.root.id,body:g.root,members:g.members})):_army.faction==='Necrons'?necronFormationRoots(_army,roster):
    roster.filter(s=>!bodies.get(s.id)).map(body=>({id:body.id,body,members:[body,...roster.filter(s=>bodies.get(s.id)===body.id)]}));
  const legionRanged=deathGuard?deathGuardHasRangedWeapon:thousandSons?thousandSonsHasRangedWeapon:emperorsChildren?emperorsChildrenHasRangedWeapon:worldEaters?worldEaterHasRangedWeapon:undefined;
  const hasGun=marines?(s:RosterInstance)=>isNativeSpaceMarine(s.unit,_army.faction)?spaceMarineHasRangedWeapon(s,_army.faction):isWarhound(s.unit)||(isFreeblade(s.unit)?knightHasRangedWeapon(s):!!spaceMarineAgentName(s.unit)&&assignedAgentHasRanged(s,spaceMarineAgentName(s.unit))):aeldari?aeldariHasRangedWeapon:drukhari?drukhariHasRangedWeapon:csm?csmArmyHasRangedWeapon:tyranid?tyranidHasRangedWeapon:tau?tauHasRangedWeapon:mechanicus?(s:RosterInstance)=>isWarhound(s.unit)||(isFreeblade(s.unit)?knightHasRangedWeapon(s):mechanicusAgentName(s.unit)?assignedAgentHasRanged(s):mechanicusHasRangedWeapon(s)):sororitas?(s:RosterInstance)=>isWarhound(s.unit)||(isFreeblade(s.unit)?knightHasRangedWeapon(s):sororitasAgentName(s.unit)?assignedAgentHasRanged(s,sororitasAgentName(s.unit)):sororitasHasRangedWeapon(s)):greyKnights?(s:RosterInstance)=>isWarhound(s.unit)||knightHasRangedWeapon(s)||assignedAgentHasRanged(s)||greyKnightsHasRangedWeapon(s):guard?(s:RosterInstance)=>isWarhound(s.unit)||(isFreeblade(s.unit)?knightHasRangedWeapon(s):astraAgentName(s.unit)?assignedAgentHasRanged(s,astraAgentName(s.unit)):astraMilitarumHasRangedWeapon(s)):
    legionRanged?(s:RosterInstance)=>isWarhound(s.unit)||(isDreadblade(s.unit)?chaosKnightHasRangedWeapon(s):legionRanged(s)):cult?gscHasRangedWeapon:votann?votannHasRangedWeapon:orks?(s:RosterInstance)=>orkHasRangedAttack(_army,s):_army.faction==='Necrons'?hasNecronRangedWeapon:chaos||daemons?(s:RosterInstance)=>isWarhound(s.unit)||chaosKnightHasRangedWeapon(s)||daemonHasRangedWeapon(s)||shadowLegionHasRangedWeapon(s):
    (s:(typeof roster)[number])=>isWarhound(s.unit)||knightHasRangedWeapon(s)||assignedAgentHasRanged(s)||(custodes&&custodesHasRangedWeapon(s));
  // Core targeting uses each declared battle part's actual physical models,
  // while original roster costs remain intact for the reserve declaration.
  const splitKeywords=new Map<string,string[]>(),splitGuns=new Map<string,boolean>();
  const combatFormations=marines?chapterBattleFormations(_army,roster).map(g=>{
   if(!g.part)return {id:g.root.id,body:g.root,members:g.members};
   const part=g.part,partRoster=chapterPartRoster(part,roster);
   const members=part.members.map(s=>{
    const actual=part.physical.filter(m=>m.squad.id===s.id),id=s.id+' · Group '+part.key;
    splitKeywords.set(id,[...new Set(actual.flatMap(m=>[...spaceMarineKeywords(_army,s,m.model,partRoster)]))]);
    splitGuns.set(id,chapterPartWeapons(_army,{...part,physical:actual},'Shooting').length>0);
    return {...s,id,models:actual.length,attachedTo:s.id===part.originalRootId?undefined:g.root.id};
   });
   return {id:g.root.id,body:g.root,members};
  }):_army.faction==='Necrons'?necronBattleFormations(_army,roster):formations;
  const combatKeywords=(unit:string,id?:string)=>id&&splitKeywords.has(id)?splitKeywords.get(id)!:keywords(unit,id);
  const combatHasGun=(s:RosterInstance)=>splitGuns.get(s.id)??hasGun(s);
  const chargers=combatFormations.filter(f=>canDeclareCharge(keyword=>f.members.some(s=>combatKeywords(s.unit,s.id).includes(keyword)))).map(f=>f.id);
  if(chargers.length){
   const charge=CORE_11TH.find(rule=>rule.id==='11e-charge')!;
   result.push({...charge,units:chargers,previousSheetEntry:{window:'Charge',units:[]}});
  }
  const withoutGuns=combatFormations.filter(f=>!f.members.some(combatHasGun)).map(f=>f.id);
  const shoot=result.find(rule=>rule.id==='11e-shoot')!;
  if(withoutGuns.length<combatFormations.length){
   // Core 17.03 and its erratum apply when selecting an enemy target in your Shooting phase.
   shoot.summary+=' An engaged enemy Monster or Vehicle can be targeted. Blast weapons cannot target it. Subtract 1 from ranged Hit rolls against it unless the firing model uses a Close-quarters or Pistol weapon and its unit is engaged with that target.';
  }
  if(withoutGuns.length){
   shoot.summary+=' For '+withoutGuns.join(', ')+', if no ranged weapon is available, an otherwise eligible formation may still be selected to shoot. It makes no attacks and resolves the chosen shooting type, including its action restriction.';
  }
  // Core 20.01 excludes Fortifications only from the starting reserve declaration.
  // Grand Illusion redeploys them after initial setup. Hyperphasing removes
  // unengaged units during the battle. Each deployed Starstele is its own unit.
  const canReserveStarsteles=_army.faction==='Necrons'&&(_army.detachments2026?.includes('Hypercrypt Legion')||!!_army.units['C’tan Shard of the Deceiver']);
  const reserveStarsteles=canReserveStarsteles?combatFormations.filter(f=>f.body.unit===CONVERGENCE_OF_DOMINION).map(f=>f.id):[];
  result.push(...formationDeploymentReminders(_army,formations,keywords,reserveStarsteles),
   ...formationFlightReminders(_army,combatFormations,combatKeywords,modelRestrictions),
   ...formationShootingReminders(combatFormations,combatKeywords,combatHasGun),...coreStratagemReminders(combatFormations,combatKeywords,combatHasGun,modelRestrictions,reserveStarsteles));
  if(marines||agents||custodes||guard||greyKnights||sororitas||mechanicus||_army.faction==='Imperial Knights')result.push(...agentTransports(_army).cues);
  if(custodes)result.push(...assignedAgentReminders(_army));
  if(agents)result.push(...assignedAgentReminders(_army),...agentDetachmentReminders(_army,roster));
  else if(chaos)result.push(...chaosKnightDetachmentReminders(_army,roster),...chaosKnightDatasheetReminders(_army,roster));
  else if(_army.faction==='Imperial Knights')result.push(...knightDetachmentReminders(_army,roster),...imperialKnightDatasheetReminders(_army,roster),...assignedAgentReminders(_army));
  else if(_army.faction==='Necrons')result.push(...necronDeploymentReminders(_army,roster));
 }
 if(_army.faction==='Adeptus Custodes')result.push(...custodesFormationReminders(_army,roster));
 if(_army.faction==='Orks')result.push(...orkTransportReminders(_army,roster));
 if(_army.faction==='Leagues of Votann')result.push(...votannEnhancementReminders(_army,roster));
 const staticRows=matching11thRules(_army,DETACHMENT_RULES).filter(r=>!marines&&r.id!=='11e-necron-hod-enlivened');
 if(_army.faction==='Necrons'){
  const formations=necronBattleFormations(_army,roster);
  result.push(...targetedNecronEnhancements(_army,formations));
  const targets=(rule:Rule11th)=>formations.filter(f=>(!rule.requiresRangedWeapon||f.members.some(hasNecronRangedWeapon))&&(!rule.anyUnits||f.members.some(s=>rule.anyUnits!.includes(s.unit)))&&(!rule.units||f.members.some(s=>rule.units!.includes(s.unit)))).map(f=>f.id);
  const formationScoped=new Set(['11e-necron-enh-nebuloscope','11e-necron-skyshroud-deepening','11e-necron-conclave-atomic','11e-necron-conclave-gauntlet','11e-necron-cursed-ankh-move','11e-necron-cursed-mark-shooting','11e-necron-cursed-mark-fight','11e-necron-cursed-circlet']);
  if(formations.length){
   const canRevive=formations.some(f=>f.members.length>1||(f.body.models??verifiedUnitSizes2026(_army,f.body.unit)?.[0]??1)>1);
   const instructions=['At the end of your Command phase, each surviving unit on the battlefield heals D3 wounds. Roll once for each unit, including each attached formation as a single unit. Embarked units and units in reserves skip this activation.'];
   if(canRevive)instructions.push('Resolve one wound at a time. Heal a wounded model first. Once all surviving models have full wounds, return a destroyed non-Character model with one wound. Set it in coherency with models that began the phase on the battlefield, engaging only enemies already engaged with its unit.');
   if(formations.some(f=>f.members.some(s=>s.attachedTo===f.id)))instructions.push('A surviving attached Leader or Support can restore its lost Bodyguards. A destroyed Character cannot return through this healing.');
   if(formations.some(f=>f.body.unit===CONVERGENCE_OF_DOMINION))instructions.push('After deployment, each Starstele is a separate one-model unit. Roll its D3 separately and heal only that surviving Starstele up to its 7 wounds; discard excess healing. Reanimation cannot return another destroyed Starstele.');
   const modifiers=necronReanimationModifiers(_army,formations,formations.map(f=>f.id),'normal');
   if(modifiers)instructions.push(modifiers);
   result.push({id:'11e-necron-reanimation',title:'Reanimation Protocols · D3 wounds',window:'Command',timing:'end',turn:'own',summary:instructions.join(' '),source:'https://assets.warhammer-community.com/eng_30-09_wh40k_faction_pack_necrons-1urphgbmpy-wbhocjbaba.pdf#page=29',origin:'army',units:formations.map(f=>f.id)});
  }
  for(const r of staticRows){
   const rule=DETACHMENT_RULES.find(x=>x.id===r.id||r.id.startsWith(x.id+'-')&&x.enhancements);
   if(!rule){result.push(r);continue;}
   if(rule.enhancements){
    // Bearer-specific reminders retain the bearer, and formation buffs also name the actual joined Bodyguard.
    const bearer=roster.find(s=>r.units?.includes(s.id));
    const root=bearer&&formations.find(f=>f.members.some(s=>s.id===bearer.id));
    if(rule.requiresRangedWeapon&&!root?.members.some(hasNecronRangedWeapon))continue;
    const scoped=formationScoped.has(rule.id)||rule.id.startsWith('11e-necron-conclave-abacus-');
    const row=scoped&&root&&bearer&&root.id!==bearer.id?{...r,units:[bearer.id,root.id],title:r.title+' → '+root.id}:r;
    result.push((rule.id==='11e-necron-conclave-bolas'||rule.id==='11e-necron-conclave-gauntlet')?{...row,turn:'own'}:row);
   }else{
    const eligible=rule.id.startsWith('11e-necron-conclave-animus-')?roster.filter(s=>necronKeywords.CRYPTEK.has(s.unit)).map(s=>s.id):targets(rule);
    if(eligible.length){
     const activation=rule.id==='11e-necron-conclave-syphon'?'syphon':rule.id==='11e-necron-starshatter-servitude'?'normal':undefined;
     const notes=activation?necronReanimationModifiers(_army,formations,eligible,activation):'';
     result.push({...r,units:eligible,...(notes?{summary:r.summary+' '+notes}:{})});
    }
   }
  }
  if(_army.detachments2026?.includes('Starshatter Arsenal')){
   const hunters=formations.filter(f=>f.members.some(s=>s.unit==='Deathmarks')).map(f=>f.id);
   if(hunters.length)result.push({id:'11e-necron-starshatter-onslaught-movement',title:'Starshatter Arsenal · Relentless Onslaught',window:'Movement',timing:'during',turn:'opponent',summary:'During normal Hyperspace Hunters shooting, Deathmarks gain +1 to Hit against targets within range of an objective marker. This modifier does not change the unmodified Hit roll required for snap shooting.',source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',units:hunters});
  }
 }else result.push(...staticRows);
 if(_army.faction==='Necrons'){
  if(_army.detachments2026?.includes('Cryptek Conclave')){
   const roots=necronBattleFormations(_army,roster);
   const cryptekRoots=roots.filter(f=>f.members.some(m=>necronKeywords.CRYPTEK.has(m.unit)));
   const conditional=roots.filter(f=>!cryptekRoots.includes(f)&&f.members.some(m=>!necronKeywords.VEHICLE.has(m.unit)&&!necronKeywords.MONSTER.has(m.unit))).map(f=>f.id);
   const mixed=cryptekRoots.filter(f=>f.members.some(m=>!necronKeywords.CRYPTEK.has(m.unit)&&!necronKeywords.MONSTER.has(m.unit)&&!necronKeywords.VEHICLE.has(m.unit)&&hasNecronRangedWeapon(m))).map(f=>f.id);
   if(mixed.length)result.push({id:'11e-necron-conclave-synergy-attached',title:'Synergistic Empowerment · attached models',window:'Shooting',turn:'own',timing:'start',summary:'Your Shooting phase. A formation that already has a Cryptek can still contain other eligible models. If one such model within 12″ of a Cryptek gains the keyword, its own ranged weapons gain Assault for the phase. Other models gain Assault only if the whole unit chooses it as its Augmentation or has a separate grant.',source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',units:mixed});
   if(cryptekRoots.length&&conditional.length)result.push({id:'11e-necron-conclave-synergy-carryover',title:'Synergistic Empowerment · temporary Cryptek keyword',window:'Shooting',turn:'own',timing:'during',summary:'Only if a model in this formation received the Cryptek keyword through Synergistic Empowerment at phase start: that model’s ranged weapons gain Assault, the formation qualifies for an Augmentations weapon ability when selected to shoot, and it can qualify for Cryptek-only stratagems. The effect ends this phase.',source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',units:conditional});
  }
  // Recursive Reanimation triggers whenever protocols activate, not only Command.
  const recursive=result.filter(r=>r.id.startsWith('11e-necron-skyshroud-recursive'));
  for(const r of recursive)for(const window of ['Movement','Shooting','Charge','Fight'] as const)result.push({...r,id:r.id+'-'+window,window});
  const hand=result.find(r=>r.id==='11e-necron-hod-hypermotility');
  if(hand){
   hand.turn='own';
   result.push({...hand,id:hand.id+'-shooting',window:'Shooting',summary:'After advancing, an otherwise eligible Warriors or Immortals formation can start an action. If it uses assault shooting, only Assault weapons can fire and it cannot then start an action for the rest of this phase. All ranged weapons in the eligible formation have Assault.'});
  }
  const engines=result.find(r=>r.id==='11e-necron-phaeron-engines');
  if(engines){
   const recipients=new Set(engines.units);
   const profiles=roster.filter(m=>recipients.has(m.id)).map(m=>{
    const profile=DATASHEETS_2026.find(sheet=>sheet.faction==='Necrons'&&sheet.unit===m.unit)?.profile;
    const move=Number.parseInt(profile?.move??'',10);
    return Number.isFinite(move)?m.id+' has Move '+(move+6)+'″ (printed '+move+'″ + 6″).':m.id+' adds 6″ to Move.';
   });
   engines.turn='own';
   engines.summary=profiles.join(' ')+' Use the adjusted Move for Normal, Advance and Fall Back moves. If you choose to take to the skies, reduce the maximum distance for that move by 2″. Charge and ingress use their own distances.';
  }
  const sky=result.find(r=>r.id==='11e-necron-skyshroud-deepstrike');
  if(sky){
   sky.turn='own';
   sky.summary='When a Tomb Blades unit makes an ingress move, Deep Strike lets it set up more than 8″ horizontally from every enemy unit, including inside the enemy deployment zone.';
   result.push({...sky,id:sky.id+'-prebattle',window:'Pre-battle',turn:'either',timing:'start',summary:'Tomb Blades gain Deep Strike. Declare eligible units in Strategic Reserves before deployment.'},
    {...sky,id:sky.id+'-rapid',title:'Transdimensional Deployment · Rapid Ingress',turn:'opponent',timing:'end',summary:'If a Tomb Blades unit uses Rapid Ingress at the end of the opponent’s Movement phase in round two or later, it can use Deep Strike to set up more than 8″ horizontally from every enemy unit, including inside the enemy deployment zone.'});
  }
  const strafe=result.find(r=>r.id==='11e-necron-skyshroud-omnilocked');
  if(strafe)result.push({...strafe,id:strafe.id+'-shooting',title:'Omnilocked Strafing · carryover',window:'Shooting',turn:'own',summary:'If you used the stratagem when this formation Fell Back this turn, it remains eligible to shoot.'});
  for(const rule of result)if(rule.id==='11e-necron-skyshroud-ingress'||rule.id==='11e-necron-skyshroud-deepening')rule.turn='own';
 }
 result.push(...canoptekHypercryptReminders(_army,roster),...remainingNecronReminders(_army,roster),...necronPersistentStratagemReminders(_army,roster));
 if(_army.faction==='Necrons'&&_army.detachments2026?.includes('Cryptek Conclave')){
  for(const body of necronBattleFormations(_army,roster).filter(f=>['Necron Warriors','Immortals'].includes(f.body.unit)&&f.members.some(l=>l.id!==f.id&&necronKeywords.CRYPTEK.has(l.unit)&&necronKeywords.INFANTRY.has(l.unit))).map(f=>f.body)){
   for(const window of ['Shooting','Fight'] as const)result.push({id:'11e-necron-conclave-microscarab-'+body.id+'-'+window,title:body.id+' · Microscarab Swarm · 1CP',window,timing:'during',summary:(window==='Shooting'?'Opponent’s turn. ':'')+'Immediately after enemy targets are selected, this formation gains a '+(body.unit==='Immortals'?'4+':'5+')+' invulnerable save for the phase.',source:'https://wahapedia.ru/wh40k11ed/factions/necrons/',origin:'detachment',units:[body.id]});
  }
 }

 result.push(...cursedLegionReminders(_army,roster));
 if(_army.faction==='Necrons'&&_army.detachments2026?.includes('Pantheon of Woe')){
  const source='https://wahapedia.ru/wh40k11ed/factions/necrons/#Pantheon-of-Woe';
  const monsters=roster.filter(s=>necronKeywords.MONSTER.has(s.unit));
  const formations=necronBattleFormations(_army,roster);
  const others=formations.filter(f=>!f.members.some(s=>necronKeywords.MONSTER.has(s.unit)));
  const emit=(id:string,title:string,window:ReminderWindow,summary:string,timing:'start'|'during'|'end'='during',units?:string[],turn?:GeneratedReminder['turn'])=>result.push({id:'11e-necron-pantheon-'+id,title,window,timing,...(turn?{turn}:{}),summary,source,origin:'detachment',units:units??(id.startsWith('mass-')||id.startsWith('entropy-')?others.map(f=>f.id):formations.map(f=>f.id))});
  if(monsters.length){
   for(const window of ['Command','Movement','Shooting','Charge','Fight'] as const){
    emit('cosmic-'+window.toLowerCase(),'Cosmic Distortion · Distortion Fields',window,'At the start of the phase, decide separately for each Monster whether it suffers 3 mortal wounds to extend its own Distortion Field from 6″ to 9″ until phase end. Check whether the enemy unit is within a surviving field when an attack targets it.','start',monsters.map(s=>s.id),'either');
    emit('cascade-'+window.toLowerCase(),'Disharmonisation Cascade · 1CP',window,'Either turn: immediately after a friendly Monster model is destroyed, before Deadly Demise, use this on that model; this phase its Deadly Demise triggers on 3+ rather than 6.','during',monsters.map(s=>s.id));
   }
   const fieldSources=monsters.map(m=>m.id).join(', ');
   const fieldAttacks=(id:string,window:ReminderWindow,turn:GeneratedReminder['turn'],units:string[],trigger:string)=>{
    if(units.length)emit('field-attacks-'+id,'Attacks against unravelling units',window,trigger+' Improve the attack’s AP by 1 if the enemy target is currently within 6″ of a surviving Distortion Field, or within 9″ of a field extended this phase. Measure from '+fieldSources+' to the target. The attacker can be outside every field. Overlapping fields apply the improvement only once.','during',units,turn);
   };
   const guns=formations.filter(f=>f.members.some(hasNecronRangedWeapon));
   fieldAttacks('shoot','Shooting','own',guns.map(f=>f.id),'When a friendly model makes a ranged attack.');
   fieldAttacks('fight','Fight','either',formations.map(f=>f.id),'When a friendly model makes a melee attack.');
   fieldAttacks('move','Movement','opponent',guns.filter(f=>!f.members.some(m=>necronKeywords.TITANIC.has(m.unit))).map(f=>f.id),'During permitted Fire Overwatch or Hyperspace Hunters attacks.');
   const responders=guns.filter(f=>f.members.some(m=>m.unit==='Hexmark Destroyer')||handRetaliation(_army,f));
   const hand=responders.some(f=>handRetaliation(_army,f));
   fieldAttacks('return','Shooting','opponent',responders.map(f=>f.id),hand?'During return fire permitted by Nanosaturation or Multi-threat Eliminator.':'During Multi-threat Eliminator return fire.');
   emit('erosion','Molecular Erosion · 1CP','Command','Select one Monster, then an enemy unit visible to that Monster and currently unravelling in any friendly Distortion Field. The enemy takes a Battle-shock test at −1 and suffers D3+1 mortal wounds if it fails. Once per battle round.','during',monsters.map(s=>s.id));
   emit('melding','Phase Melding · 1CP','Movement','When an unravelling enemy is selected to Fall Back, choose a friendly Necron unit within Engagement Range of that same enemy. Every model in the falling-back unit takes a Desperate Escape test. Subtract 1 from each test if that enemy unit is Battle-shocked.');
   if(others.length)for(const window of ['Shooting','Fight'] as const)emit('mass-'+window.toLowerCase(),'Mass Transmogrification · 1CP',window,(window==='Shooting'?'Your Shooting phase. ':'Either Fight phase. ')+'Immediately after a friendly Monster destroys an enemy that was unravelling at the start of this phase, activate Reanimation Protocols for one non-Monster Necron unit now within 6″ of the destroying Monster. The enemy can have left its original field before it was destroyed. Once per turn. '+necronReanimationModifiers(_army,formations,others.map(f=>f.id),'normal'));
   for(const m of monsters){
    const bound=(id:string,title:string,window:ReminderWindow,summary:string,timing:'start'|'during'|'end'='during',turn?:GeneratedReminder['turn'])=>emit(id+'-'+m.id,m.id+' · '+title,window,summary,timing,[m.id],turn);
    if(m.unit==='C’tan Shard of the Deceiver')for(const window of ['Command','Movement','Shooting','Charge','Fight'] as const)bound('singularity-'+window.toLowerCase(),'Singularity Matrix',window,'Once per turn, when the opponent targets their unit within 12″ of the living bearer with a Stratagem, you may increase that use’s CP cost by 1.','during','either');
    if(m.unit==='C’tan Shard of the Nightbringer'){
     bound('goad-advance','Quantum Goad · Advance','Movement','This shard may Advance and still declare a charge later in your turn. Check its other charge restrictions separately.','during','own');
     bound('goad','Quantum Goad','Charge','May charge after Advancing. Check other restrictions before selecting charge targets.','during','own');
    }
    if(m.unit==='C’tan Shard of the Void Dragon')bound('damper','Animus Damper','Shooting','Once per turn at the start of opponent’s Shooting phase, select a visible enemy Vehicle. It takes a Leadership test; its attacks suffer −1 Hit this phase, and −1 Wound if it fails.','start','opponent');
    if(m.unit==='Transcendent C’tan'){
     bound('tether','Reletavistic Tether','Movement','When using this binding with Transdimensional Displacement for an ingress or Advance move in your turn, the shard can finish more than 6″ horizontally from all enemies. If it finishes within 8″ of any enemy it cannot declare a charge for the rest of this turn.','during','own');
     bound('tether-charge','Reletavistic Tether · charge restriction','Charge','If this shard used its binding and ended that move within 8″ of any enemy, it cannot declare a charge this turn. If it finished more than 8″ from every enemy, apply its normal charge eligibility, including any restriction from Advancing.','during','own');
    }
   }
  }
  for(const window of ['Shooting','Fight'] as const){
   const attackers=others.filter(f=>window==='Fight'||f.members.some(hasNecronRangedWeapon)).map(f=>f.id);
   if(attackers.length)emit('entropy-'+window.toLowerCase(),'Entrophasic Aura Targeting · 1CP',window,(window==='Shooting'?'Your Shooting phase. ':'Either Fight phase. ')+'Choose a non-Monster unit not yet selected to shoot or fight. Re-roll Hit rolls of 1 this phase.'+(monsters.length?' Also re-roll Wound rolls of 1 against targets currently unravelling in a friendly Distortion Field.':''),'during',attackers);
  }
  if(roster.length)emit('chrono','Chronodistortion · 1CP','Fight','Immediately after enemy targeting, choose the targeted Necron unit. Until phase end, roll a D6 each time one of its models is destroyed before it has fought.'+(monsters.length?' Add 1 if the attacking unit is currently unravelling.':'')+' On 4+, keep the model in play to fight after the attacker has resolved its attacks, then remove it.');
 }
 result.push(...scoutSetupReminders(_army));
 result.push(...necronDatasheetReminders2026(_army));
 const shrouds=_army.faction==='Necrons'&&roster.some(s=>s.unit==='Overlord with translocation shroud')
  ?necronBattleFormations(_army,roster).filter(f=>f.members.some(s=>s.unit==='Overlord with translocation shroud')).map(f=>f.id):[];
 const warhounds=new Set(roster.filter(s=>isWarhound(s.unit)).map(s=>s.id));
 return result.flatMap(rule=>{
  const resolved=_army.faction==='Necrons'?applyNecronStratagemWindow(rule,_army.detachments2026??[]):rule.id.startsWith('11e-core-')?applyStratagemWindow(rule):rule;
  if(!resolved)return [];
  // Only a granted Normal move can use the shroud. Surge, Scout, ingress and
  // charge movement have different move types even when the same unit qualifies.
  if(shrouds.length&&['11e-necron-starshatter-reactive','11e-necron-court-reactive','11e-necron-annihilation-cruelty'].includes(resolved.id)){
   const eligible=shrouds.filter(id=>resolved.units?.includes(id));
   if(eligible.length)return [{...resolved,summary:resolved.summary+' For '+eligible.join(', ')+', Translocation Shroud permits all models in the selected formation to cross models and terrain horizontally during this Normal move. Use the granted distance and finish clear of other models and their bases.'}];
  }
  return [applyWarhoundStratagemCost(resolved,warhounds)];
 });
}
export function grouped11thReminders(army:ArmySelection):{window:ReminderWindow;reminders:GeneratedReminder[]}[]{
 const all=generate11thReminders(army);
 return REMINDER_WINDOWS.map(window=>({window,reminders:all.filter(r=>r.window===window)}));
}
export function armySetup11th(army:ArmySelection):{label:string;description:string;source:string}[]{
 const selected=army.detachments2026||[];
 const budget=detachmentBudget(army.faction,selected,army.battleSize2026||'Strike Force');
 const result=[{label:'Choose your 11th-edition detachments',description:budget.supported?(selected.length?selected.join(', ')+' ('+budget.spent+'/'+budget.limit+' DP)':'Select detachments from the 11th-edition catalog'):'11th-edition detachments not imported for this faction',source:EDITION_2026_SOURCE}];
 if(budget.supported&&budget.valid)result.push({label:'Force Dispositions',description:budget.dispositions.join(', '),source:EDITION_2026_SOURCE});
 if(!DETACHMENTS_2026[army.faction])result.push({label:'Faction coverage unavailable',description:'No verified 11th-edition detachment data is installed for this faction.',source:EDITION_2026_SOURCE});
 return result;
}
