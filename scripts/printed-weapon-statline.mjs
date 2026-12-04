export function printedWeaponStatline(w,unit){
  if(!['Ranged','Melee'].includes(w.type)||!w.name||![w.a,w.s,w.d].every(v=>/^(?:\d*D\d+(?:\+\d+)?|-?\d+)$/.test(v))||!/^(-|-?\d+)$/.test(w.ap)||!/^(-|[2-6])$/.test(w.bs_ws))throw Error('Unexpected weapon profile '+unit+' '+w.name);
  const marker=unit==='Deathstrike'&&w.name.toLowerCase()==='deathstrike missile'&&w.range==='N/A';
  if(w.type==='Ranged'&&!marker&&!/^\d+$/.test(w.range)||w.type==='Melee'&&w.range!=='Melee')throw Error('Unexpected range '+w.name);
  const range=marker?'Target marker, ':w.type==='Ranged'?w.range+'″, ':'';
  return range+'A '+w.a+', '+(w.type==='Ranged'?'BS ':'WS ')+(w.bs_ws==='-'?'–':w.bs_ws+'+')+', S '+w.s+', AP '+w.ap+', D '+w.d;
}
