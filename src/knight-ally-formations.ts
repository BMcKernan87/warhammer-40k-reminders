import type {ArmySelection} from './catalog';
import {knightJoinedBodyguard} from './leader-eligibility';
import {expandRoster,type RosterInstance} from './roster-instances';

interface Formation {
 root:RosterInstance;
 members:RosterInstance[];
 leaders:Set<string>;
 bodyguard?:RosterInstance;
}

/** Core 19.01 and 19.04. A surviving Leader and Support keep their original unit and their own grants. */
export function knightAllyFormations(army:ArmySelection,roster:readonly RosterInstance[]){
 const living=roster.filter(s=>(s.models??1)>0);
 const original=new Map(expandRoster(army).map(s=>[s.id,s]));
 const current=new Map(living.map(s=>[s.id,s]));
 const groups=new Map<string,Formation>();
 for(const member of living){
  const start=original.get(member.id);
  const eligible=member.attachedTo&&start?.unit===member.unit&&start.attachedTo===member.attachedTo
    ?knightJoinedBodyguard(army,start):undefined;
  const body=eligible&&current.get(eligible.id);
  const joined=eligible&&(!body||body.unit===eligible.unit);
  const id=joined?eligible.id:member.id;
  let group=groups.get(id);
  if(!group){
   group={root:current.get(id)??member,members:[],leaders:new Set()};
   groups.set(id,group);
  }
  group.members.push(member);
  if(joined){
   group.leaders.add(member.id);
   if(body)group.bodyguard=body;
  }
 }
 const byMember=new Map<string,Formation>();
 for(const group of groups.values()){
  group.members=[group.root,...group.members.filter(s=>s.id!==group.root.id)];
  for(const member of group.members)byMember.set(member.id,group);
 }
 return {groups:[...groups.values()],byMember};
}
