// Display calculations for MHGU, not a simulator of individual strikes.
// Sources and known limitations: README.md and NOTICE.md.
export const SHARPNESS_NAMES=['Rojo','Naranja','Amarillo','Verde','Azul','Blanco','Morado'];
export const SHARPNESS_COLORS=['#be4144','#d98139','#dfbd47','#79b35c','#548dcd','#e5e9e5','#aa81da'];
export const RAW_SHARP=[.5,.75,1,1.05,1.2,1.32,1.39];
const elemIds={Fire:27,Water:28,Thunder:29,Ice:30,Dragon:31};
const resistanceIds=[21,22,23,24,25];
const table=(map,k)=>map[k]??0;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const floor=x=>Math.floor(x+1e-8);
const round=x=>Math.round(x*10)/10;
const skill=(r,id)=>r.activated?.[id]?.points||0;
const pointsOrNegative=(r,id)=>skill(r,id)!==0;
export function getCombatConditions(r){
 const has=id=>skill(r,id)>0;
 return [
  has(71)&&{id:'weak',label:'Punto débil',detail:'Maza · zona física ≥45, +50% afinidad'},
  has(72)&&{id:'chain',label:'5 golpes seguidos',detail:'Atacante constante · +30% afinidad'},
  has(94)&&{id:'rage',label:'Monstruo enfadado',detail:'Espíritu · ataque y afinidad'},
  has(95)&&{id:'full',label:'Salud al máximo',detail:'Plena forma · +20 ataque'},
  has(40)&&{id:'draw',label:'Ataque de desenfunde',detail:'Desenf. especial · +100% afinidad'},
  has(93)&&{id:'latent',label:'Poder oculto activo',detail:'Poder · afinidad temporal'},
  has(100)&&{id:'red',label:'Barra de salud roja',detail:'Resentimiento · +20 ataque'},
  has(101)&&{id:'ailment',label:'Estado alterado',detail:'Crisis · +20 ataque'},
  has(97)&&{id:'dragonheart',label:'Corazón dragón activo',detail:'Salud ≤⅔ · +10% ataque, resistencias 50'},
  pointsOrNegative(r,98)&&{id:'adrenaline',label:'Salud ≤40%',detail:'Adrenalina · ataque o defensa'},
  has(99)&&{id:'cart1',label:'1 derrota',detail:'Supervivencia · +10% ataque, +15% defensa'},
  has(99)&&{id:'cart2',label:'2 derrotas',detail:'Supervivencia · +20% ataque, +30% defensa'},
  has(11)&&{id:'cold',label:'Zona fría',detail:'Cazador polar · +15 ataque, +20 defensa'},
  has(12)&&{id:'hot',label:'Zona cálida',detail:'Cazador tropical · +15 ataque, +20 defensa'},
  has(15)&&{id:'frenzy',label:'Cólera superada',detail:'Antivirus · afinidad temporal al superar la cólera'}
 ].filter(Boolean);
}
export function calculateStats(result,weapon=result.weapon,conditions={}){
 if(!weapon)return null;
 const points=id=>skill(result,id);
 const attackMods=[],affinityMods=[],defMods=[];
 const add=(arr,name,value)=>{if(value)arr.push({name,value});};
 const label=id=>result.activated?.[id]?.name||'Habilidad';
 const active=(id,condition)=>points(id)>0&&!!conditions[condition];
 const baseAttack=Number(weapon[4]||0),baseAffinity=Number(weapon[5]||0);
 const baseDefense=Number(result.baseDefense||0),maxDefense=Number(result.defense||0);
 let attackMultiplier=1,defMultiplier=1;
 add(attackMods,label(18),table({10:10,15:15,20:20,'-10':-5,'-15':-10,'-20':-15},points(18)));
 add(affinityMods,label(70),table({10:10,15:20,20:30,'-10':-5,'-15':-10,'-20':-15},points(70)));
 if(active(71,'weak'))add(affinityMods,label(71),50);
 if(active(72,'chain'))add(affinityMods,label(72),30);
 if(active(94,'rage')){add(attackMods,label(94),points(94)>=15?20:10);add(affinityMods,label(94),points(94)>=15?15:10);}
 if(active(95,'full'))add(attackMods,label(95),20);
 if(active(40,'draw'))add(affinityMods,label(40),100);
 if(active(93,'latent'))add(affinityMods,label(93),points(93)>=15?50:30);
 if(active(100,'red'))add(attackMods,label(100),20);
 if(active(101,'ailment'))add(attackMods,label(101),20);
 if(active(11,'cold')){add(attackMods,label(11),15);add(defMods,label(11),20);}
 if(active(12,'hot')){add(attackMods,label(12),15);add(defMods,label(12),20);}
 if(active(15,'frenzy'))add(affinityMods,label(15)+' + cólera superada',30);
 if(active(97,'dragonheart'))attackMultiplier*=1.1;
 if(active(98,'adrenaline')&&points(98)>=15)attackMultiplier*=1.3;
 if(active(98,'adrenaline'))add(defMods,label(98),15);
 if(points(98)<0&&conditions.adrenaline){attackMultiplier*=.7;add(defMods,label(98),-9);}
 const carts=active(99,'cart2')?2:active(99,'cart1')?1:0;
 if(carts){attackMultiplier*=1+carts*.1;defMultiplier*=1+carts*.15;}
 const h=points(35)>=15?2:points(35)>0?1:0;
 const sharpness=weapon[9]?.[h]?.map(Number)||[],baseSharpness=weapon[9]?.[0]?.map(Number)||[];
 const sharpLevel=sharpness.reduce((last,v,i)=>v>0?i:last,-1);
 if(points(39)>0&&sharpLevel>=0&&sharpLevel<=3)attackMultiplier*=sharpLevel<=1?1.2:sharpLevel===2?1.15:1.1;
 const flatAttack=baseAttack+attackMods.reduce((n,x)=>n+x.value,0);
 const attack=clamp(floor(flatAttack*attackMultiplier),0,999);
 // The extracted dataset does not preserve the two separate critical chances on Chaotic Gore weapons.
 const splitAffinity=/\//.test(weapon[3]||'')&&baseAffinity===0;
 const affinity=splitAffinity?null:clamp(baseAffinity+affinityMods.reduce((n,x)=>n+x.value,0),-100,100);
 const positiveCrit=points(75)>0?1.4:1.25,negativeCrit=.75;
 const critModifier=affinity===null?null:affinity>=0?1+affinity/100*(positiveCrit-1):points(76)>0?1+(-affinity/100)*(.75*.75+.25*2-1):1+(-affinity/100)*(negativeCrit-1);
 const effectiveRaw=critModifier===null?null:round(attack*critModifier*(RAW_SHARP[sharpLevel]??1));
 const d=points(19),defSkillMultiplier=table({15:1.03,20:1.05},d)||1;
 add(defMods,label(19),table({10:15,15:20,20:25,'-10':-10,'-15':-15,'-20':-20},d));
 const defenseCalc=x=>Math.max(0,floor((x*defSkillMultiplier+defMods.reduce((n,y)=>n+y.value,0))*defMultiplier));
 const resistances=resistanceIds.map((id,i)=>{const base=result.res?.[i]??0,bonus=table({'-10':-20,10:15,15:20},points(id));return {base,value:active(97,'dragonheart')?50:base+bonus};});
 const elements=(weapon[8]||[]).map(([element,base])=>{
  const id=elemIds[element];let value=base;
  if(id){
   const specific=points(id),all=points(32);
   const multiplier=Math.min(1.2,(specific>=15?1.1:specific>0?1.05:specific<0?.75:1)*(all>0?1.1:all<0?.9:1));
   value=floor(base*multiplier+(specific>=15?6:specific>0?4:0));
   if(active(97,'dragonheart')&&element!=='Dragon')value=0;
  }else if(element==='Blast'&&points(92)>0){value=floor(base*1.2);
  }else if(['Poison','Paralysis','Sleep'].includes(element)){
   const status=points(33);value=floor(base*(status>=15?1.2:status>0?1.1:status<0?.9:1)+(status>0?1:0));
  }
  return {element,base,value};
 });
 const health=100+table({'-15':-30,'-10':-10,10:20,15:50},points(20));
 const phial=weapon[10]||'',artilleryBonus=phial==='Impact'&&points(90)>0?(points(90)>=15?35:30):0;
 return {baseAttack,attack,baseAffinity,affinity,splitAffinity,baseDefense,maxDefense,defense: defenseCalc(maxDefense),defenseMin:defenseCalc(baseDefense),resistances,elements,health,stamina:100,sharpness,baseSharpness,sharpLevel,handicraft:h,positiveCrit,negativeCrit,effectiveRaw,phial,artilleryBonus,attackMods,affinityMods,defMods,attackMultiplier,defMultiplier,defSkillMultiplier,critModifier,hasCriticalBoost:points(75)>0,razorSharp:points(36)>0};
}
