// Old saved sets only stored a localized weapon name, rather than its class
// and exact level. Resolve it without guessing whenever the name is ambiguous.
export function matchSavedWeapon(result,groups){
 const original=result.weapon;
 const name=result.items?.[5]?.name;
 const matches=groups.flatMap(({key,rows})=>rows.filter(w=>original?
   w[0]===original[0]&&w[1]===original[1]&&w[2]===original[2]&&w[3]===original[3]:
   !!name&&(w[2]===name||w[3]===name)).map(weapon=>({weapon,weaponClass:key})));
 if(matches.length===1)return matches[0];
 const classes=[...new Set(matches.map(m=>m.weaponClass))];
 return classes.length===1?{weaponClass:classes[0]}:{};
}
