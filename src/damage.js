import {calculateStats,RAW_SHARP} from './stats.js';
export const ELEMENT_SHARP=[.25,.5,.75,1,1.0625,1.125,1.2];
export const HZ_ELEMENTS={Fire:4,Water:5,Ice:6,Thunder:7,Dragon:8};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number(v)||0));
const round=v=>Math.round(v*100)/100;
const critElem=k=>['dual_blades','sword_and_shield','bow'].includes(k)?1.35:k==='great_sword'?1.2:['light_bowgun','heavy_bowgun'].includes(k)?1.3:1.25;
export const CB_PRESETS=[
 {label:'Tajo de espada',mv:14,hits:1,phials:0,phialType:'normal',rawMod:1,axe:false},
 {label:'Tajo circular',mv:30,hits:1,phials:0,phialType:'normal',rawMod:1,axe:false},
 {label:'Descarga elemental I',mv:20,hits:1,phials:1,phialType:'normal',rawMod:1,axe:true},
 {label:'Descarga elemental II',mv:65,hits:2,phials:2,phialType:'normal',rawMod:1,axe:true},
 {label:'Descarga amplificada (AED)',mv:75,hits:1,phials:3,phialType:'aed',rawMod:1,axe:true},
];
export const defaultScenario={mv:30,hits:1,physical:45,elemental:20,damageType:'cut',sharp:null,rawMod:1,elementMod:1,questMod:100,phials:0,phialType:'normal',shield:false,axe:false,style:'guild',conditions:{},baseElementIndex:0};
// Expected values (not integer engine rounding, DPS, or status proc damage).
// MV is the SUM of the physical motion values of all contacted strikes.
export function estimateDamage(r,scenario={}){
 const q={...defaultScenario,...scenario};
 if(!r?.weapon)return null;
 const physical=clamp(q.physical,0,100),elemental=clamp(q.elemental,0,100);
 const s=calculateStats(r,r.weapon,{...q.conditions,weak:!!q.conditions?.weak&&physical>=45});
 if(s.affinity===null)return {unavailable:'Afinidad doble no conservada en la base de datos.',stats:s};
 const requested=q.sharp==null?s.sharpLevel:Number(q.sharp);
 const sharp=s.sharpness[requested]>0?requested:s.sharpLevel;
 const rawSharp=RAW_SHARP[sharp]??1,elemSharp=ELEMENT_SHARP[sharp]??1;
 const factor=clamp(q.questMod,0,200)/100;
 const e=s.elements.filter(e=>HZ_ELEMENTS[e.element]!=null)[q.baseElementIndex||0];
 const elemCrit=r.activated?.[74]?.points>0?1+Math.max(0,s.affinity)/100*(critElem(r.weaponClass)-1):1;
 const axeBoost=r.weaponClass==='charge_blade'&&q.shield&&q.axe?(q.style==='striker'?1.2:1.15):1;
 const raw=s.attack*axeBoost*clamp(q.mv,0,2000)/100*physical/100*rawSharp*clamp(q.rawMod,0,10)*s.critModifier*factor;
 const element=(e?.value||0)*clamp(q.hits,0,50)*elemental/100*elemSharp*clamp(q.elementMod,0,10)*elemCrit*factor;
 let phial=0;
 if(r.weaponClass==='charge_blade'&&q.phials>0){
  const n=clamp(q.phials,0,20),shield=q.shield?1.35:1,coef=({normal:[.05,3],aed:[.1,3],saed:[.25,5.4],guard:[.03,1.5]})[q.phialType]||[.05,3];
  if(s.phial==='Impact')phial=s.attack*coef[0]*(1+s.artilleryBonus/100)*shield*n*factor;
  if(s.phial==='Element')phial=(e?.value||0)*coef[1]*elemental/100*shield*n*factor;
 }
 return {raw:round(raw),element:round(element),phial:round(phial),total:round(raw+element+phial),stats:s,elementType:e?.element||null,sharp,physical,elemental};
}
