import type {ArmySelection} from './catalog';
import type {GeneratedReminder, ReminderWindow} from './generated-reminders';
import type {necronFormationRoots} from './necron-retinues';
import {hasNecronRangedWeapon, hasNumericNecronMove, necronKeywords} from './necron-wargear';
import {eligibleUpgrades2026, upgradeName2026} from './upgrades-2026';
import {expandRoster,type RosterInstance} from './roster-instances';
import {handRetaliation,necronBattleFormations} from './necron-battle-units';

type Formation = ReturnType<typeof necronFormationRoots>[number];
const source = 'https://wahapedia.ru/wh40k11ed/factions/necrons/';
const sameMember=(a:RosterInstance,b:RosterInstance)=>a.id===b.id&&a.unit===b.unit&&a.attachedTo===b.attachedTo&&a.retinueTo===b.retinueTo;

/** The bearer must survive. The Monolith and the original Infantry models
 * only needed to be present when the formation used Eternity Gate. */
export function optimiserFormations(army:ArmySelection,formations:Formation[]):Set<string>{
  if(!Object.values(army.upgrades2026??{}).includes('Prelocational Optimiser'))return new Set();
  const original=necronBattleFormations(army);
  const live=new Map(formations.flatMap(f=>f.members.map(m=>[m.id,m] as const)));
  if(!expandRoster(army).some(m=>m.unit==='Monolith'&&(!live.has(m.id)||sameMember(m,live.get(m.id)!))))return new Set();
  return new Set(formations.filter(f=>{
    const start=original.find(group=>group.originalBody.id===f.originalBody.id);
    return start?.members.some(m=>necronKeywords.INFANTRY.has(m.unit))
      &&f.members.every(m=>start.members.some(s=>sameMember(s,m)))
      &&f.members.some(m=>upgradeName2026(army,m)==='Prelocational Optimiser'
        &&eligibleUpgrades2026(army,m.unit).some(u=>u.name==='Prelocational Optimiser'));
  }).map(f=>f.id));
}

export function targetedNecronEnhancements(army: ArmySelection, formations: Formation[]): GeneratedReminder[] {
  const rows: GeneratedReminder[] = [];
  const hasKeyword = (formation: Formation, keyword: keyof typeof necronKeywords) =>
    formation.members.some(model => necronKeywords[keyword].has(model.unit));
  const vehiclesOrMounted = formations.filter(formation => !hasKeyword(formation, 'TITANIC')
    && (hasKeyword(formation, 'MOUNTED') || hasKeyword(formation, 'VEHICLE'))).map(formation => formation.id);
  const auraRecipients = formations.filter(formation => !hasKeyword(formation, 'MONSTER')
    && !hasKeyword(formation, 'TITANIC')).map(formation => formation.id);
  const armed = new Set(formations.filter(f => f.members.some(hasNecronRangedWeapon)).map(f => f.id));
  const mobile = new Set(formations.filter(group => group.members.some(model => hasNumericNecronMove(model.unit))).map(group => group.id));
  const mobileShooters = vehiclesOrMounted.filter(id => armed.has(id) && mobile.has(id));
  const originalRoster = expandRoster(army);
  const optimisers=optimiserFormations(army,formations);
  const liveById = new Map(formations.flatMap(formation => formation.members.map(model => [model.id, model] as const)));
  for (const original of originalRoster) {
      const live = liveById.get(original.id);
      // A changed identity cannot inherit an earlier source's selected effect.
      if (live && !sameMember(original, live)) continue;
      const bearer = live ?? original;
      const formation = formations.find(group => group.members.some(model => model.id === bearer.id && model.unit === bearer.unit));
      const name = upgradeName2026(army, bearer);
      if (!name || !eligibleUpgrades2026(army, bearer.unit).some(option => option.name === name)) continue;
      const add = (id: string, title: string, window: ReminderWindow, summary: string, targets: string[], turn: NonNullable<GeneratedReminder['turn']> = 'either') => {
        if (!targets.length) return;
        rows.push({id: '11e-necron-enh-' + id, title: bearer.id + ' · ' + title, window, turn, timing: 'during',
          summary, source, origin: 'detachment', units: targets});
      };
      switch (name) {
        case 'Gravitic Bolas':
          add('bolas-move', name + ' · pinned movement', 'Movement',
            'Only if this bearer previously hit and pinned an enemy unit in your Shooting phase, subtract 2″ from that enemy unit’s Move characteristic. The effect lasts until the start of your next turn, even if the bearer leaves play. Moves with a fixed maximum use their own distance.', [original.id], 'opponent');
          add('bolas-charge', name + ' · pinned charge', 'Charge',
            'Only if this bearer pinned an enemy unit in your Shooting phase, subtract 2 from that unit’s Charge rolls until the start of your next turn. This applies to the enemy’s reactive charges in your turn as well as charges in its own turn.', [original.id]);
          break;
        case 'Gauntlet of Compression':
          if(formation&&armed.has(formation.id)){
            add('gauntlet-overwatch',name,'Movement',
              'Add 6″ to the ranged weapon Range of each equipped model in this formation while the bearer is present. The weapon rows show the adjusted ranges. When using Fire Overwatch, the snap-shooting target must also be visible and within 24″ of the unit.',[formation.id],'opponent');
            const retaliates=bearer.unit==='Hexmark Destroyer'||handRetaliation(army,formation);
            if(retaliates)add('gauntlet-return',name+' · return fire','Shooting',
              bearer.unit==='Hexmark Destroyer'?'When Multi-threat Eliminator permits this Hexmark to shoot the attacking enemy, use the enhanced weapon range. Measure its separate 3″ trigger to the friendly target.':'When Nanosaturation permits this formation to snap shoot the attacking enemy, use the enhanced weapon ranges and retain the separate 24″ target limit.',[formation.id],'opponent');
          }
          break;
        case 'Prelocational Optimiser':
          if (formation && optimisers.has(formation.id) && armed.has(formation.id)) {
            add('prelocational', name, 'Shooting',
              'When this formation is selected to shoot, only if it used a Monolith’s Eternity Gate this turn, choose Lethal Hits or Sustained Hits 1 for its ranged attacks. The Monolith need not still be alive. The enhancement bearer must still be in this original formation; using the gate does not itself grant another shooting activation.',
              [formation.id], 'own');
          }
          break;
        case 'Dread Majesty':
          if (!formation) break;
          for (const window of ['Movement', 'Shooting', 'Fight'] as const) {
            add(window === 'Shooting' ? 'dread-shoot' : window === 'Fight' ? 'dread-fight' : 'dread-movement', name, window,
              window === 'Movement'
                ? 'During permitted Movement-phase shooting, friendly non-Monster, non-Titanic units within 6″ of the living bearer re-roll Wound rolls of 1. Normal reaction shots can also re-roll Hit rolls of 1; snap shooting cannot re-roll Hit rolls or score Critical Hits.'
                : 'Friendly non-Monster, non-Titanic units within 6″ of the living bearer re-roll Hit rolls of 1 and Wound rolls of 1.' + (window === 'Shooting' ? ' Snap shooting cannot re-roll Hit rolls.' : ''),
              window === 'Fight' ? auraRecipients : auraRecipients.filter(id => armed.has(id)));
          }
          break;
        case 'Demanding Leader':
          if (formation) add('demanding', name, 'Command',
            'In your Command phase, choose one eligible Vehicle or Mounted unit within 6″ of the bearer. Until your next Command phase it may shoot after Falling Back.',
            mobileShooters, 'own');
          for (const window of ['Movement', 'Shooting'] as const) add(window === 'Shooting' ? 'demanding-shoot' : 'demanding-movement', name, window,
            'Only if this unit was chosen within 6″ of the bearer in your Command phase: it can shoot after Falling Back until the start of your next Command phase. That selected effect continues if the bearer is destroyed or the unit moves out of range.', mobileShooters);
          break;
        case 'Chrono-impedance Fields':
          if (formation) add('impedance', name, 'Command',
            'In your Command phase, choose one eligible Vehicle or Mounted unit within 6″ of the bearer. Until the start of your next Command phase, subtract 1 from the Damage of attacks allocated to its models.',
            vehiclesOrMounted, 'own');
          for (const window of ['Movement', 'Shooting', 'Fight'] as const) {
            add('impedance-' + window.toLowerCase(), name, window,
              'Only if this unit was chosen within 6″ of the bearer in your Command phase: subtract 1 from the Damage of each attack allocated to its models, including permitted Movement-phase attacks. The effect lasts until the start of your next Command phase, even if the bearer is destroyed or the unit moves out of range.', vehiclesOrMounted);
          }
          break;
      }
  }
  return rows;
}
