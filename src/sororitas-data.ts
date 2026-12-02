import type {ArmySelection} from './catalog';
import type {RosterInstance} from './roster-instances';
import {SORORITAS_SHEETS} from './sororitas-data.generated';

export {SORORITAS_SHEETS};
export const SORORITAS_UNITS=SORORITAS_SHEETS.map(s=>s.unit);
const sheets=new Map(SORORITAS_SHEETS.map(s=>[s.unit,s]));
export function sororitasMusterUnits(army:ArmySelection):string[]{
 if(army.faction!=='Adepta Sororitas')return [];
 return [...SORORITAS_UNITS];
}
export function hasSororitasCatechism(army:ArmySelection,squad:RosterInstance):boolean{
 const choice=army.upgrades2026?.[squad.id]??army.upgrades2026?.[squad.unit]??squad.enhancement;
 const keywords=sheets.get(squad.unit)?.keywords;
 return army.faction==='Adepta Sororitas'&&!!army.detachments2026?.includes('Penitent Host')&&
  choice==='Catechism of Divine Penitence'&&!!keywords?.some(k=>['CANONESS','PALATINE','MINISTORUM PRIEST'].includes(k));
}
export function sororitasKeywords(army:ArmySelection,squad:RosterInstance,model?:string):Set<string>{
 const s=sheets.get(squad.unit);
 if(army.faction!=='Adepta Sororitas'||!s)return new Set();
 const tags=new Set([...s.keywords??[],...(model?s.modelKeywords?.[model]??[]:[s.unit.toUpperCase(),...Object.values(s.modelKeywords??{}).flat()])]);
 if(hasSororitasCatechism(army,squad))tags.add('PENITENT');
 return tags;
}
