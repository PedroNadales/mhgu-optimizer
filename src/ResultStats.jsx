import React,{useEffect,useMemo,useState} from 'react';
import {ChevronDown,Info,Check,Target,ArrowRight} from 'lucide-react';
import {calculateStats,getCombatConditions,SHARPNESS_NAMES,SHARPNESS_COLORS,RAW_SHARP} from './stats.js';
import {GameIcon,ELEMENT_COLORS,ELEMENT_NAMES,elementIcon,rarityColor} from './GameIcon.jsx';
import {loadWeapons,CLASSES} from './data.js';
const signed=n=>n>0?'+'+n:String(n);
const delta=(a,b)=>a===null||a===undefined?null:a-b;
const fmt=n=>n===null?'—':String(n);
function Change({value,suffix=''}){return value!==null&&value!==0?<span className={'stat-change '+(value>0?'positive':'negative')}>{signed(value)}{suffix}</span>:null}
function Statistic({icon,label,base,final,suffix='',note,mods=[],color}){
 const d=delta(final,base);
 return <article className="stat-tile"><div className="stat-label"><GameIcon name={icon} size={22} color={color}/><span>{label}</span></div><div className="stat-value"><strong>{fmt(final)}{final!==null&&suffix}</strong><Change value={d} suffix={suffix==='%'?' pp':suffix}/></div><div className="stat-baseline">Base <b>{fmt(base)}{base!==null&&suffix}</b>{note&&<span> · {note}</span>}</div>{mods.length>0&&<div className="stat-mods">{mods.map((x,i)=><span key={i}>{x.name} <b className={x.value<0?'negative':'positive'}>{signed(x.value)}{suffix==='%'?' pp':''}</b></span>)}</div>}</article>
}
function SharpBar({values,max,label}){return <div className="sharpness-row"><span>{label}</span><div className="sharpness-track"><div className="sharpness-inner" style={{width:100*(values.reduce((a,b)=>a+b,0)/max)+'%'}}>{values.map((n,i)=>n>0&&<div key={i} style={{flex:n,background:SHARPNESS_COLORS[i]}} title={SHARPNESS_NAMES[i]+': '+n*5+' unidades'}/>)}</div></div></div>}
function SharpnessBlock({s}){
 const max=Math.max(s.baseSharpness.reduce((a,b)=>a+b,0),s.sharpness.reduce((a,b)=>a+b,0),1),top=s.sharpLevel;
 return <div className="sharpness-card"><div className="sharpness-head"><div className="stat-label"><GameIcon name="attack" size={22}/><b>Afilado</b></div><div className="sharpness-top" style={{color:SHARPNESS_COLORS[top]}}><i style={{background:SHARPNESS_COLORS[top]}}/>{SHARPNESS_NAMES[top]} · ×{RAW_SHARP[top]}</div></div><SharpBar values={s.baseSharpness} max={max} label="Base"/><SharpBar values={s.sharpness} max={max} label={s.handicraft?'Afilado +'+s.handicraft:'Con set'}/><div className="sharpness-legend">{s.sharpness.map((n,i)=>n>0&&<span key={i}><i style={{background:SHARPNESS_COLORS[i]}}/>{n*5}</span>)}</div>{s.razorSharp&&<small className="positive">Filo de cuchilla · reduce el desgaste de filo</small>}</div>
}
function AffinityGauge({affinity,base}){if(affinity===null)return null;return <div className="affinity-gauge"><div className="affinity-track"><div className={'affinity-fill '+(affinity>=0?'up':'down')} style={affinity>=0?{left:'50%',width:affinity/2+'%'}:{right:'50%',width:-affinity/2+'%'}}/><i className="affinity-mid"/><i className="affinity-base" style={{left:(base+100)/2+'%'}} title={'Afinidad base '+signed(base)+'%'}/><i className="affinity-final" style={{left:(affinity+100)/2+'%'}} title={'Afinidad final '+signed(affinity)+'%'}/></div><div className="affinity-ticks"><span>−100%</span><span>0%</span><span>+100%</span></div></div>}
export function WeaponPreview({weapon,targets,data}){
 if(!weapon||!targets.length)return null;
 const chosen=targets.filter(t=>!t.optional);
 const activated=Object.fromEntries(chosen.map(t=>[t.id,{points:t.points,name:data.skills[t.id]?.active.find(x=>x[0]===t.points)?.[1]}]));
 for(const [id,levels] of Object.entries(data.souls))for(const [p,granted] of Object.entries(levels))if((activated[id]?.points||0)>=+p)for(const [k,v] of granted)if((activated[k]?.points||0)<v)activated[k]={points:v,name:data.skills[k]?.active.find(x=>x[0]===v)?.[1]};
 const s=calculateStats({activated},weapon);
 if(!s)return null;
 return <div className="weapon-preview"><div className="preview-head"><Target size={14}/> Previsión con habilidades obligatorias</div><div className="preview-values"><span>Ataque <b>{s.baseAttack}</b><ArrowRight size={12}/><strong>{s.attack}</strong></span><span>Afinidad <b>{signed(s.baseAffinity)}%</b><ArrowRight size={12}/><strong>{s.affinity===null?'—':signed(s.affinity)+'%'}</strong></span></div><small>No incluye las habilidades adicionales del futuro set.</small></div>
}
function WeaponDetails({weapon,weaponClass,result}){
 const x=weapon[12];if(!x)return null;
 const notes={White:'Blanca',Cyan:'Celeste',Red:'Roja',Blue:'Azul',Green:'Verde',Yellow:'Amarilla',Purple:'Morada',Orange:'Naranja'};
 const noteColors={White:'#f4f3e7',Cyan:'#8ce0df',Red:'#e3877b',Blue:'#7babe7',Green:'#9ac078',Yellow:'#efd16d',Purple:'#c19add',Orange:'#e6ab72'};
 const skill=id=>result.activated?.[id]?.points||0;
 const details=[];
 if(x.shell)details.push(['Tipo de disparo',x.shell.replace('Normal','Normal').replace('Long','Alcance').replace('Wide','Amplio').replace('Lv','Nv. ')]);
 if(x.arc)details.push(['Disparo en arco',({Focus:'Concentrado',Wide:'Amplio',Blast:'Explosivo'})[x.arc]||x.arc]);
 if(x.charges)details.push(['Niveles de carga',x.charges.map(t=>t.replace('Rapid','Rápido').replace('Spread','Disperso').replace('Pierce','Perforante').replace('Heavy','Pesado').replace('Lv','Nv. ').replace('!', ' (desbloqueable)')).join(' · ')]);
 if(x.coatings)details.push(['Revestimientos base',x.coatings.map(t=>t.replace('Power Coating','Potencia').replace('Close Range Coating','Corto alcance').replace('Poison Coating','Veneno').replace('Paralysis Coating','Parálisis').replace('Sleep Coating','Sueño').replace('Blast Coating','Nitro').replace('Exhaust Coating','Fatiga').replace('Element Coating','Elemento')).join(' · ')]);
 if(x.stats){const r=x.stats;details.push(['Recarga base',r.reload],['Retroceso base',r.recoil],['Desviación base',r.deviation]);if(skill(45))details.push(['Habilidad de recarga',result.activated[45].name]);if(skill(46))details.push(['Habilidad de retroceso',result.activated[46].name]);if(skill(47))details.push(['Habilidad de precisión',result.activated[47].name])}
 if(x.kinsect)details.push(['Kinsecto base',x.kinsect.name+' · '+x.kinsect.type],['Potencia / peso / velocidad',x.kinsect.power+' / '+x.kinsect.weight+' / '+x.kinsect.speed]);
 if(!details.length&&!x.notes&&!x.ammo)return null;
 return <details className="weapon-details"><summary><GameIcon name={weaponClass} rarity={weapon[11]} size={23}/> Datos específicos del arma <ChevronDown size={16}/></summary><div className="weapon-detail-grid">{details.map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div>{x.notes&&<div className="horn-notes"><span>Notas musicales</span>{x.notes.map((n,i)=><b key={i} style={{color:noteColors[n]||'#e5dec7'}}>♫ {notes[n]||n}</b>)}</div>}{x.ammo&&<div className="weapon-ammo"><h4>Munición base · capacidad por nivel</h4>{Object.entries(x.ammo).map(([k,v])=><div key={k}><span>{k}</span><b>{v.map(n=>n||'—').join(' / ')}</b></div>)}</div>}<p className="small muted">Datos propios del arma. Estos parámetros especializados aún no simulan todas las habilidades ni las modificaciones de ballestas.</p></details>;
}
function useResultWeapon(r,data){
 const [legacy,setLegacy]=useState(null);
 useEffect(()=>{
  if(r.weapon||!r.items?.[5]?.name)return;
  let cancelled=false;const name=r.items[5].name;
  Promise.all(data.manifest.classes.map(async c=>({key:c.key,rows:await loadWeapons(c)}))).then(groups=>{
   const matches=groups.flatMap(g=>g.rows.filter(w=>w[2]===name||w[3]===name).map(w=>({weapon:w,key:g.key})));
   if(!cancelled&&matches.length===1)setLegacy(matches[0]);
  }).catch(()=>{});
  return()=>{cancelled=true};
 },[r,data]);
 return {weapon:r.weapon||legacy?.weapon,weaponClass:r.weaponClass||legacy?.key};
}
export function ResultStats({result:r,data}){
 const {weapon,weaponClass}=useResultWeapon(r,data);
 const [conditions,setConditions]=useState({});
 useEffect(()=>setConditions({}),[r]);
 const possible=getCombatConditions(r);
 const s=useMemo(()=>calculateStats(r,weapon,conditions),[r,weapon,conditions]);
 const permanent=useMemo(()=>calculateStats(r,weapon),[r,weapon]);
 if(!s)return <section className="panel stats-panel"><h2>Estadísticas del equipo</h2><p className="muted small">Este set guardado no contiene el nivel exacto del arma. Recalcula el set para consultar sus estadísticas completas.</p><div className="stat-grid"><Statistic icon="defense" label="Defensa máxima" base={r.baseDefense} final={r.defense}/></div></section>;
 const classIndex=data.manifest.classes.findIndex(c=>c.key===weaponClass);
 const combat=Object.values(conditions).some(Boolean);
 const reset=()=>setConditions({});
 const toggled=id=>setConditions(c=>{
  const n={...c,[id]:!c[id]};
  if(n[id]){
   if(id==='full'){n.red=false;n.adrenaline=false;n.dragonheart=false;}
   if(['red','adrenaline','dragonheart'].includes(id))n.full=false;
   if(id==='cart1')n.cart2=false;if(id==='cart2')n.cart1=false;
   if(id==='cold')n.hot=false;if(id==='hot')n.cold=false;
  }
  return n;
 });
 return <section className="panel stats-panel">
  <div className="status-heading"><div><div className="kicker">ESTADO DEL SET</div><h2>Estadísticas finales</h2><p>{combat?'Simulación de combate · condiciones seleccionadas':'Equipo en reposo · sin bonificaciones temporales'}</p></div><div className="state-token"><i/>{combat?'En combate':'Permanente'}</div></div>
  <div className="status-weapon"><div className="weapon-emblem" style={{color:rarityColor(weapon[11])}}><GameIcon name={weaponClass} rarity={weapon[11]} size={48}/></div><div><h3>{weapon[3]}</h3><span>{CLASSES[classIndex]||'Arma'} · Nivel {weapon[1]} · Rareza {weapon[11]}</span></div><div className="weapon-raw"><span>Base del arma</span><strong>{weapon[4]} <small>ATQ</small></strong></div></div>
  <div className="stat-grid">
   <Statistic icon="attack" label="Ataque" base={s.baseAttack} final={s.attack} mods={s.attackMods} note={s.attackMultiplier!==1?'×'+s.attackMultiplier.toFixed(2):''} color="#e5b171"/>
   <div className="affinity-stat"><Statistic icon="affinity" label="Afinidad" base={s.splitAffinity?null:s.baseAffinity} final={s.affinity} suffix="%" mods={s.affinityMods} color="#c6a9ec"/><AffinityGauge affinity={s.affinity} base={s.baseAffinity}/>{combat&&permanent.affinity!==null&&<div className="permanent-affinity">Afinidad permanente <b>{signed(permanent.affinity)}%</b></div>}</div>
   <Statistic icon="defense" label="Defensa máx. del equipo" base={s.maxDefense} final={s.defense} note={'Sin mejoras '+s.defenseMin} mods={s.defMods} color="#82bcc5"/>
   <article className="stat-tile element-stat"><div className="stat-label"><GameIcon name={s.elements.length?elementIcon(s.elements[0].element):'attack'} color={s.elements.length?ELEMENT_COLORS[s.elements[0].element]:'#b5b7a5'} size={22}/>Elemento / estado</div>{s.elements.length?s.elements.map((e,i)=><div className="element-value" key={i} style={{color:ELEMENT_COLORS[e.element]}}><span>{ELEMENT_NAMES[e.element]||e.element}</span><strong>{e.value}</strong><Change value={e.value-e.base}/><small>Base {e.base}</small></div>):<div className="no-element"><strong>Sin elemento</strong><small>Daño físico</small></div>}</article>
  </div>
  {s.sharpLevel>=0&&<SharpnessBlock s={s}/>}
  <div className="result-ministats">
   <div><GameIcon name="health" color="#e89c88" size={20}/><span>Salud inicial</span><b>{s.health}</b></div>
   <div><GameIcon name="stamina" color="#e4ca7c" size={20}/><span>Resistencia inicial</span><b>{s.stamina}</b></div>
   <div><GameIcon name="affinity" color="#c9afe4" size={20}/><span>Golpe crítico</span><b>×{s.positiveCrit.toFixed(2)}</b></div>
   <div><GameIcon name="attack" color="#e5b171" size={20}/><span>Físico efectivo estimado</span><b>{fmt(s.effectiveRaw)}</b></div>
   <div><GameIcon name="affinity" color="#a6cba3" size={20}/><span>Habilidades activas</span><b>{Object.values(r.activated||{}).filter(a=>a.points>0).length}</b></div>
   <div><GameIcon name="charm" color="#d5aa76" size={20}/><span>Ranuras libres</span><b>{r.freeSlots??0}</b></div>
  </div>
  {s.phial&&<div className="phial-line"><GameIcon name={weaponClass} rarity={weapon[11]} size={24} color="#d2b177"/><span>{weaponClass==='charge_blade'?'Vial':'Tipo de vial'} <strong>{s.phial==='Impact'?'Impacto':s.phial==='Element'?'Elemental':s.phial==='Power'?'Potencia':s.phial}</strong></span>{s.artilleryBonus>0&&<span className="positive">Artillería +{s.artilleryBonus}% daño de explosión del vial</span>}</div>}
  <WeaponDetails {...{weapon,weaponClass,result:r}}/><h3 className="resistance-title">Resistencias elementales</h3><div className="resistance-grid">{s.resistances.map((q,i)=>{const e=['Fire','Water','Thunder','Ice','Dragon'][i];return <div key={e}><GameIcon name={elementIcon(e)} size={23} color={ELEMENT_COLORS[e]}/><span>{ELEMENT_NAMES[e]}</span><b className={q.value<0?'negative':q.value>0?'positive':''}>{signed(q.value)}</b><Change value={q.value-q.base}/></div>})}</div>
  {possible.length>0&&<div className="combat-section"><div className="combat-heading"><div><h3>Condiciones de combate</h3><p>Activa solo las que quieras simular. No cuentan para la afinidad permanente.</p></div>{combat&&<button className="text-button" onClick={reset}>Restablecer</button>}</div><div className="condition-grid">{possible.map(c=><button key={c.id} onClick={()=>toggled(c.id)} className={'condition '+(conditions[c.id]?'enabled':'')} aria-pressed={!!conditions[c.id]}><i>{conditions[c.id]&&<Check size={12}/>}</i><div><b>{c.label}</b><small>{c.detail}</small></div></button>)}</div></div>}
  {s.splitAffinity&&<div className="stats-note"><Info size={15}/> Este tipo de arma puede tener afinidad positiva y negativa simultáneamente. La base actual no conserva ambos valores, así que no se estima la afinidad ni el físico efectivo.</div>}
  <div className="stats-note"><Info size={15}/><span>Estimaciones según habilidades activas. No incluyen comida, objetos, melodías, hitzones, estilos ni multiplicadores específicos de cada ataque. La defensa máxima es el potencial de mejora de las piezas, no necesariamente el nivel actual.</span></div>
 </section>
}
