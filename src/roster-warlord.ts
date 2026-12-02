import type {ArmySelection,Faction} from './catalog';
import {selectWarlord} from './necron-muster-legality';
import {selectSpaceMarineWarlord} from './space-marines-muster';
import {selectAeldariWarlord} from './aeldari-muster';
import {selectDrukhariWarlord} from './drukhari-muster';
import {selectCsmWarlord} from './csm-muster';
import {selectTyranidWarlord} from './tyranid-muster';
import {selectTauWarlord} from './tau-muster';
import {selectMechanicusWarlord} from './mechanicus-muster';
import {selectSororitasWarlord} from './sororitas-muster';
import {selectGreyKnightsWarlord} from './grey-knights-muster';
import {selectDeathGuardWarlord} from './death-guard-muster';
import {selectThousandSonsWarlord} from './thousand-sons-muster';
import {selectEmperorsChildrenWarlord} from './emperors-children-muster';
import {selectAstraWarlord} from './astra-muster';
import {selectGscWarlord} from './gsc-muster';
import {selectAgentWarlord} from './agent-muster';
import {selectDaemonWarlord} from './chaos-daemon-muster';
import {selectOrkWarlord} from './ork-muster';
import {selectWorldEatersWarlord} from './world-eaters-muster';
import {selectVotannWarlord} from './votann-muster';
import {selectCustodesWarlord} from './custodes-muster';
import {selectChaosKnightWarlord} from './chaos-knight-muster';
import {selectKnightWarlord} from './imperial-knight-muster';

const selection:Record<Faction,(army:ArmySelection,id:string|null)=>ArmySelection>={
 'Necrons':selectWarlord,
 'Space Marines':selectSpaceMarineWarlord,
 'Aeldari':selectAeldariWarlord,
 'Drukhari':selectDrukhariWarlord,
 'Chaos Space Marines':selectCsmWarlord,
 'Tyranids':selectTyranidWarlord,
 'T’au Empire':selectTauWarlord,
 'Adeptus Mechanicus':selectMechanicusWarlord,
 'Adepta Sororitas':selectSororitasWarlord,
 'Grey Knights':selectGreyKnightsWarlord,
 'Death Guard':selectDeathGuardWarlord,
 'Thousand Sons':selectThousandSonsWarlord,
 'Emperor’s Children':selectEmperorsChildrenWarlord,
 'Astra Militarum':selectAstraWarlord,
 'Genestealer Cults':selectGscWarlord,
 'Imperial Agents':selectAgentWarlord,
 'Chaos Daemons':selectDaemonWarlord,
 'Orks':selectOrkWarlord,
 'World Eaters':selectWorldEatersWarlord,
 'Leagues of Votann':selectVotannWarlord,
 'Adeptus Custodes':selectCustodesWarlord,
 'Chaos Knights':selectChaosKnightWarlord,
 'Imperial Knights':selectKnightWarlord,
 'Blood Angels':selectSpaceMarineWarlord,
 'Black Templars':selectSpaceMarineWarlord,
 'Dark Angels':selectSpaceMarineWarlord,
 'Space Wolves':selectSpaceMarineWarlord,
};

export function selectRosterWarlord(army:ArmySelection,id:string|null):ArmySelection{
 return selection[army.faction](army,id);
}
