export function printedWeaponStatline(w,unit){
  if(!['Ranged','Melee'].includes(w.type)||!w.name||![w.a,w.s,w.ap,w.d].every(v=>/^(?:\d*D\d+(?:\+\d+)?|-?\d+)$/.test(v))||!/^(-|[2-6])$/.test(w.bs_ws))throw Error('Unexpected weapon profile '+unit+' '+w.name);
  if(w.type==='Ranged'&&!/^\d+$/.test(w.range)||w.type==='Melee'&&w.range!=='Melee')throw Error('Unexpected range '+w.name);
  return (w.type==='Ranged'?w.range+'″, ':'')+'A '+w.a+', '+(w.type==='Ranged'?'BS ':'WS ')+(w.bs_ws==='-'?'–':w.bs_ws+'+')+', S '+w.s+', AP '+w.ap+', D '+w.d;
}
