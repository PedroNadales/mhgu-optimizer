import {PARTS} from './data.js';
import {EMPTY_CHARM} from './charms.js';
const sum=(list,fn)=>list.reduce((v,x)=>v+fn(x),0);
export const isGunner=k=>['bow','light_bowgun','heavy_bowgun'].includes(k);
export const usedSlots=it=>sum(it.jewels||[],j=>j[3]);
export const armorAllowed=(a,part,weaponClass,gender)=>a&&a[7]>0&&(a[9]===2||a[9]===gender)&&(part==='head'||a[8]==='A'||(isGunner(weaponClass)?a[8]==='G':a[8]==='B'))&&!a[6].some(([s])=>s===204||s===205);
export const emptyDraft=(weaponClass='charge_blade',weapon=null,gender=0)=>({weaponClass,weapon,gender,armor:Array(5).fill(null),charm:EMPTY_CHARM,jewels:Array.from({length:7},()=>[])});
export function draftFromResult(r,gender=0){
 const armor=r.items.slice(0,5).map(it=>it.a||null);
 const restricted=armor.find(a=>a&&a[9]!==2);
 return {weaponClass:r.weaponClass||'charge_blade',weapon:r.weapon||null,gender:restricted?.[9]??gender,armor,charm:r.charm||EMPTY_CHARM,jewels:r.items.map(it=>it.jewels||[])};
}
export function summarizeSet({weapon,weaponClass,items,charm,mode='manual',status='manual'},data){
 if(items.length!==7)throw Error('El equipo debe contener siete posiciones.');
 for(const item of items)if(usedSlots(item)>item.slots)throw Error('Las joyas superan las ranuras de '+item.name);
 const matrix={};
 items.forEach((v,i)=>{for(const [s,p] of [...v.skills,...v.jewels.flatMap(j=>j[4])]){if(!p)continue;matrix[s]??=Array(7).fill(0);matrix[s][i]+=p*v.factor;}});
 const totals=Object.fromEntries(Object.entries(matrix).map(([s,a])=>[s,sum(a,x=>x)]));
 const activated={};
 for(const [id,s] of Object.entries(data.skills)){
  // Torso Up is reflected in the chest multiplier, not a threshold activated by stacking points.
  if(+id===203)continue;
  const p=totals[id]||0,level=s.active.filter(([n])=>n>0?p>=n:n<0&&p<=n).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]))[0];
  if(level)activated[id]={points:level[0],name:level[1],desc:level[2],via:null};
 }
 for(const [id,levels] of Object.entries(data.souls))for(const [p,granted] of Object.entries(levels))if((totals[id]||0)>=+p)for(const [s,n] of granted){if((activated[s]?.points||0)>=n)continue;const level=data.skills[s]?.active.find(x=>x[0]===n);if(level)activated[s]={points:n,name:level[1],desc:level[2],via:data.skills[id]?.n};}
 const armor=items.slice(0,5).filter(i=>i.a);
 return {status,mode,weapon,weaponClass,charm,items,matrix,totals,activated,defense:sum(armor,x=>x.a[3][1])+(weapon?.[7]||0),baseDefense:sum(armor,x=>x.a[3][0])+(weapon?.[7]||0),freeSlots:sum(items,x=>x.slots-usedSlots(x)),res:[0,1,2,3,4].map(i=>sum(armor,x=>x.a[4][i])),complete:!!weapon&&armor.length===5};
}
export function buildManualSet(d,data){
 const armor=d.armor.map((a,i)=>armorAllowed(a,PARTS[i],d.weaponClass,d.gender)?a:null);
 const factor=1+armor.filter((a,i)=>i!==1&&a?.[6].some(([s])=>s===203)).length;
 const sourceCharm=d.charm||EMPTY_CHARM;
 const charm={...sourceCharm,skills:(sourceCharm.skills||[]).filter(([id,p])=>id&&p)};
 const items=[...armor.map((a,i)=>({type:'armor',part:PARTS[i],a,name:a?.[1]||'Sin equipar',slots:a?.[5]||0,skills:a?.[6]||[],factor:i===1?factor:1})),{type:'weapon',name:d.weapon?.[3]||'Sin arma',slots:d.weapon?.[6]||0,skills:[],factor:1},{type:'charm',name:charm.id==='none'?'Sin talismán':charm.id?.startsWith('ideal')?'Talismán teórico':charm.id==='custom'?'Talismán personalizado':'Talismán de tu inventario',slots:charm.slots,skills:charm.skills,factor:1}];
 items.forEach((it,i)=>{
  let free=it.slots;it.jewels=[];
  for(const j of d.jewels[i]||[])if(j[3]>0&&j[3]<=free){it.jewels.push(j);free-=j[3];}
 });
 return summarizeSet({weapon:d.weapon,weaponClass:d.weaponClass,items,charm},data);
}
