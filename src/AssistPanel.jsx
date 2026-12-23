import {localizedElement} from './localized-element.jsx';
import React,{useEffect,useMemo,useState} from 'react';
import {Search,Pin,PinOff,X,Plus,ChevronDown,ShieldBan,Sparkles,Info,Check} from 'lucide-react';
import {PARTS,PART_NAMES} from './data.js';
import {armorAllowed} from './set-model.js';
import {GameIcon} from './GameIcon.jsx';
import {monsterBlocks} from './assist.js';
const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const signed=v=>v>0?'+'+v:String(v);
function MonsterIcon({monster,size=32}){
 return monster?.[4]?<img className="monster-icon" src={'https://raw.githubusercontent.com/JoeLago/MHGUDB-iOS/master/'+monster[4]} alt="" loading="lazy" decoding="async" width={size} height={size} onError={e=>e.currentTarget.style.visibility='hidden'}/>:null;
}
export {MonsterIcon};
export function AssistPanel({data,assist,setAssist,weaponClass,gender,rank,village,inventory,ownedArmor,monsters,rules,rulesError,results,active}){
 const [open,setOpen]=useState(assist.monsters.length>0),[part,setPart]=useState('head'),[query,setQuery]=useState(''),[mq,setMq]=useState(''),[showMonster,setShowMonster]=useState(false),[showPieces,setShowPieces]=useState(false);
 useEffect(()=>{if(assist.monsters.length||Object.keys(assist.locked).length||Object.values(assist.excluded).some(a=>a.length))setOpen(true)},[assist.monsters.length,Object.keys(assist.locked).length,Object.values(assist.excluded).reduce((n,a)=>n+a.length,0)]);
 const index=PARTS.indexOf(part);
 const block=useMemo(()=>monsterBlocks(rules,assist.monsters),[rules,assist.monsters]);
 const armor=data.armors[part].filter(a=>armorAllowed(a,part,weaponClass,gender)&&(a[12]?a[10]<=rank&&a[11]<=village:a[10]<=rank||a[11]<=village)&&(!ownedArmor||inventory.armor?.some(x=>x.part===part&&x.id===a[0])));
 const blocked=new Set(block.armor[part]);
 const found=armor.filter(a=>norm(a[1]+' '+a[2]+' '+a[6].map(([id])=>data.skills[id]?.n).join(' ')).includes(norm(query))).slice(0,40);
 const monsterFound=monsters.filter(m=>norm(m[1]+' '+m[2]).includes(norm(mq))&&!assist.monsters.includes(m[0])).slice(0,20);
 const fixedCount=Object.keys(assist.locked).length,excludeCount=Object.values(assist.excluded).reduce((n,a)=>n+a.length,0);
 const totalBlocked=Object.values(block.armor).reduce((n,a)=>n+a.length,0);
 const fixedName=(p,id)=>data.armors[p].find(a=>a[0]===id)?.[1]||'#'+id;
 function lock(a){setAssist(s=>({...s,locked:{...s.locked,[part]:a[0]},excluded:{...s.excluded,[part]:(s.excluded[part]||[]).filter(id=>id!==a[0])}}));setShowPieces(false);setQuery('')}
 function unlock(p){setAssist(s=>({...s,locked:Object.fromEntries(Object.entries(s.locked).filter(([k])=>k!==p))}))}
 function exclude(a){setAssist(s=>({...s,locked:Object.fromEntries(Object.entries(s.locked).filter(([k,id])=>k!==part||id!==a[0])),excluded:{...s.excluded,[part]:[...new Set([...(s.excluded[part]||[]),a[0]])]}}))}
 function unexclude(p,id){setAssist(s=>({...s,excluded:{...s.excluded,[p]:(s.excluded[p]||[]).filter(x=>x!==id)}}))}
 const r=results[active];
 return <section className="panel config-panel assist-panel"><div className="panel-title"><div><h2><Sparkles size={20}/> Optimización asistida</h2><p>Controla las piezas y amplía habilidades.</p></div><button className="text-button" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Cerrar':'Abrir'} <ChevronDown size={16}/></button></div>
 <div className="assist-summary"><span><Pin size={14}/><b>{fixedCount}</b> fijadas</span><span><ShieldBan size={14}/><b>{excludeCount}</b> excluidas</span><span><b>{assist.monsters.length}</b> monstruos</span></div>
 {open&&<div className="assist-body"><label className="check"><input type="checkbox" checked={assist.suggest!==false} onChange={e=>setAssist(s=>({...s,suggest:e.target.checked}))}/> Sugerir habilidades con ranuras sobrantes</label><h3>Piezas concretas</h3><div className="assist-parts">{PARTS.map((p,i)=><button type="button" className={p===part?'selected':''} key={p} onClick={()=>{setPart(p);setQuery('');setShowPieces(true)}} title={PART_NAMES[i]} aria-label={PART_NAMES[i]} aria-pressed={p===part}><GameIcon name={p} rarity={1} size={29}/>{assist.locked[p]!=null&&<Pin className="assist-pin" size={12}/>}</button>)}</div>
 <label className="tool-field"><span>{PART_NAMES[index]}</span><div className="skill-search"><Search size={16}/><input aria-label="Buscar pieza asistida" placeholder="Buscar pieza o habilidad" value={query} onFocus={()=>setShowPieces(true)} onChange={e=>{setQuery(e.target.value);setShowPieces(true)}}/><button className="icon-btn" onClick={()=>setShowPieces(!showPieces)} aria-label="Mostrar piezas"><ChevronDown size={16}/></button></div></label>
 {showPieces&&<div className="tool-options assist-options">{found.map(a=><div className="assist-option" key={a[0]}><GameIcon name={part} rarity={a[7]} size={28}/><div><b>{a[1]}</b><small>DEF {a[3][1]} · {a[5]} ranuras {blocked.has(a[0])?' · Excluida por monstruo':''}</small><small>{a[6].map(([id,p])=>data.skills[id]?.n+' '+signed(p)).join(' · ')}</small></div><button className="icon-btn" disabled={blocked.has(a[0])||assist.locked[part]===a[0]} title="Fijar pieza" aria-label={'Fijar '+a[1]} onClick={()=>lock(a)}><Pin size={17}/></button><button className="icon-btn" disabled={(assist.excluded[part]||[]).includes(a[0])} title="Excluir pieza" aria-label={'Excluir '+a[1]} onClick={()=>exclude(a)}><ShieldBan size={17}/></button></div>)}{!found.length&&<p className="muted small">No hay piezas compatibles.</p>}</div>}
 {r?.items&&<button className="button ghost assist-full" onClick={()=>{setAssist(s=>({...s,locked:Object.fromEntries(r.items.slice(0,5).map((it,i)=>[PARTS[i],it.a?.[0]]).filter(([,id])=>id!=null)),excluded:Object.fromEntries(PARTS.map((p,i)=>[p,(s.excluded[p]||[]).filter(id=>id!==r.items[i]?.a?.[0])]))}))}}><Pin size={16}/> Fijar armadura del resultado</button>}
 <div className="assist-chips">{Object.entries(assist.locked).map(([p,id])=><button key={p} onClick={()=>unlock(p)} className="assist-chip fixed" title="Quitar fijación"><Pin size={12}/>{fixedName(p,id)} <X size={13}/></button>)}{Object.entries(assist.excluded).flatMap(([p,ids])=>ids.map(id=><button key={p+id} className="assist-chip blocked" onClick={()=>unexclude(p,id)} title="Dejar de excluir"><ShieldBan size={12}/>{fixedName(p,id)} <X size={13}/></button>))}</div>
 <h3>Evitar monstruos</h3><div className="skill-search"><Search size={16}/><input aria-label="Buscar monstruo a excluir" placeholder="Ej. Diablos" value={mq} onFocus={()=>setShowMonster(true)} onChange={e=>{setMq(e.target.value);setShowMonster(true)}}/><button className="icon-btn" onClick={()=>setShowMonster(!showMonster)} aria-label="Mostrar monstruos"><ChevronDown size={16}/></button></div>{showMonster&&<div className="tool-options">{monsterFound.map(m=><button className="tool-option" key={m[0]} onClick={()=>{setAssist(s=>({...s,monsters:[...new Set([...s.monsters,m[0]])]}));setMq('');setShowMonster(false)}}><MonsterIcon monster={m}/><div><b>{m[1]}</b><small>{m[2]}</small></div><Plus size={16}/></button>)}{!monsterFound.length&&<p className="muted small">Sin coincidencias.</p>}</div>}
 <div className="assist-chips">{assist.monsters.map(id=><button key={id} className="assist-chip blocked" onClick={()=>setAssist(s=>({...s,monsters:s.monsters.filter(x=>x!==id)}))}><ShieldBan size={13}/>{monsters.find(x=>x[0]===id)?.[1]||id}<X size={13}/></button>)}</div>
 {rulesError&&<p className="negative small">{rulesError}</p>}{assist.monsters.length>0&&<p className="small muted">{rules?totalBlocked+' armaduras y '+block.jewels.length+' joyas excluidas por recetas.':'Cargando las recetas…'}</p>}
 <p className="small muted">Se excluyen piezas y joyas si todas sus recetas registradas requieren un material específico de un monstruo elegido. No cambia el arma seleccionada ni garantiza que no existan fuentes alternativas.</p>
 <button className="text-button" onClick={()=>setAssist(s=>({...s,locked:{},excluded:{},monsters:[]}))}>Restablecer restricciones</button></div>}
 </section>
}
export function Suggestions({r,onApply}){
 if(!r?.items||!r.freeSlots||!r.suggestions)return null;
 return <section className="panel tool-panel assistance-result"><div className="panel-title"><div><h2><Sparkles size={20}/> Aprovecha tus ranuras</h2><p>{r.freeSlots} ranuras libres · joyas compatibles con este cálculo</p></div></div>{r.suggestions.length?<div className="suggestion-list">{r.suggestions.map(s=><article key={s.id} className="suggestion-card"><div><h3>{s.name}</h3><span className="positive">{s.before} → {s.after} pts</span><small>{s.slotsUsed} ranuras necesarias</small></div><div className="suggestion-jewels">{s.placements.map((p,i)=><span key={i}><GameIcon name="jewel" size={23}/>{p.jewel[1]} <small>· {([...PART_NAMES,'Arma','Talismán'])[p.item]}</small></span>)}</div><button className="button ghost" onClick={()=>onApply(s)}><Check size={16}/> Aplicar</button></article>)}</div>:<p className="small muted">No se encontró una habilidad adicional activable sin quitar joyas ni perder habilidades. Las sugerencias exploran las joyas directas con una búsqueda limitada.</p>}</section>
}
