import {localizedElement} from './localized-element.jsx';
import React,{useEffect,useMemo,useState} from 'react';
import {Calculator,ExternalLink,MapPin,ImageOff} from 'lucide-react';
import {GameIcon} from './GameIcon.jsx';
import {anatomyReference,groupZones,activeZone,weaknessTier,HZ_METRICS,splitZone} from './monster-anatomy.js';
import './monster-anatomy.css';

const icons=['cutting',null,null,'fire','water','ice','thunder','dragon'];
const valueLabel=v=>v==null||v<0?'—':String(v);
const tierNames={high:'Alta',medium:'Media',low:'Baja',unknown:'Sin dato'};
function ReferenceUnavailable({ref,status,onRetry,children}){
 return <div className="anatomy-no-image"><ImageOff size={20}/><span>{ref?.url?'No se ha podido cargar la imagen de referencia.':'La fuente de referencia no dispone de una imagen de este monstruo.'}{children&&' '+children}</span>{ref?.url&&status==='error'&&<button type="button" className="text-button" onClick={onRetry}>Reintentar</button>}{ref?.page&&<a href={ref.page} target="_blank" rel="noreferrer">Abrir referencia <ExternalLink size={12}/></a>}</div>
}
function ReferenceCaption({ref,children}){
 return <figcaption>{children} <a href={ref.page} target="_blank" rel="noreferrer">Referencia visual: Hunterpedia <ExternalLink size={12}/></a></figcaption>
}
export function MonsterReferenceView({monster}){
 const ref=anatomyReference(monster[0]);
 const [status,setStatus]=useState('loading'),[attempt,setAttempt]=useState(0);
 useEffect(()=>{setStatus('loading');setAttempt(0)},[monster[0]]);
 return <div className="anatomy anatomy-reference-only">
  <div className="anatomy-head"><h3>Vista del monstruo</h3></div>
  {ref?.url&&status!=='error'?<figure className="anatomy-figure">
   <div className="anatomy-image-wrap">
    {status==='loading'&&<div className="anatomy-loading muted">Cargando vista de {monster[1]}…</div>}
    <img key={attempt} src={ref.url} alt={'Vista de referencia de '+monster[1]} referrerPolicy="no-referrer" loading="eager" onLoad={()=>setStatus('ready')} onError={()=>setStatus('error')}/>
   </div>
   <ReferenceCaption ref={ref}>Vista de referencia sin marcadores anatómicos.</ReferenceCaption>
  </figure>:<ReferenceUnavailable ref={ref} status={status} onRetry={()=>{setStatus('loading');setAttempt(n=>n+1)}}/>}
 </div>
}
export function MonsterAnatomy({monster,zones,selected,onSelect,onDamage,partLabel}){
 const ref=anatomyReference(monster[0]);
 const groups=useMemo(()=>groupZones(zones),[zones]);
 const [metric,setMetric]=useState(0),[imgStatus,setImgStatus]=useState('loading');
 const [expanded,setExpanded]=useState(false),[attempt,setAttempt]=useState(0);
 const chosen=zones[selected]||zones[0];
 const current=groups.find(g=>g.part===splitZone(chosen?.[0]||'').part);
 const markers=groups.filter(g=>ref?.points?.[g.part]);
 const shownRows=groups.map(g=>({g,r:activeZone(g,selected)}));
 const metricValue=chosen?.[metric+1];
 useEffect(()=>{setImgStatus('loading');setAttempt(0);setExpanded(false);setMetric(0)},[monster[0]]);
 return <div className="anatomy">
  <div className="anatomy-head"><h3>Mapa anatómico</h3><span className="muted small">{ref?.points?'Puntos de referencia':ref?.url?'Imagen de referencia':'Vista de zonas'}</span></div>
  <div className="anatomy-metrics" role="group" aria-label="Tipo de daño del mapa">
   {HZ_METRICS.map((name,i)=><button type="button" className={metric===i?'active':''} aria-pressed={metric===i} key={name} onClick={()=>setMetric(i)}>{i>=3&&<GameIcon name={icons[i]} size={23}/>}<span>{name}</span></button>)}
  </div>
  <div className={'anatomy-main '+(!ref?.url||imgStatus==='error'?'no-reference':'')}>
   {ref?.url&&imgStatus!=='error'&&<figure className="anatomy-figure">
    <div className="anatomy-image-wrap">
     {imgStatus==='loading'&&<div className="anatomy-loading muted">Cargando vista de {monster[1]}…</div>}
     <img key={attempt} src={ref.url} alt={'Vista de referencia de '+monster[1]} referrerPolicy="no-referrer" loading="eager" onLoad={()=>setImgStatus('ready')} onError={()=>setImgStatus('error')}/>
     {imgStatus==='ready'&&markers.map(g=>{const [x,y]=ref.points[g.part],r=activeZone(g,selected),v=r.zone[metric+1];return <button key={g.part} type="button" className={'anatomy-pin '+weaknessTier(v,metric)+(current===g?' selected':'')} style={{left:x+'%',top:y+'%'}} title={partLabel(r.zone[0])+': '+HZ_METRICS[metric]+' '+valueLabel(v)} aria-label={'Seleccionar '+partLabel(r.zone[0])+', '+HZ_METRICS[metric]+' '+valueLabel(v)} aria-pressed={current===g} onClick={()=>onSelect(r.i)}>{valueLabel(v)}</button>})}
    </div>
    <ReferenceCaption ref={ref}>{ref.points?'Los marcadores señalan la ubicación orientativa de cada parte visible, no sus límites exactos.':'Vista del monstruo sin marcadores anatómicos verificados.'}</ReferenceCaption>
   </figure>}
   <div className="anatomy-parts">
    {(!ref?.url||imgStatus==='error')&&<ReferenceUnavailable ref={ref} status={imgStatus} onRetry={()=>{setImgStatus('loading');setAttempt(n=>n+1)}}>Las zonas de daño siguen accesibles.</ReferenceUnavailable>}
    <div className="anatomy-part-list" role="group" aria-label="Partes del monstruo">
     {shownRows.map(({g,r})=>{const v=r.zone[metric+1],tier=weaknessTier(v,metric);return <button key={g.part} type="button" className={'anatomy-part '+tier+(current===g?' selected':'')} aria-pressed={current===g} onClick={()=>onSelect(r.i)}><span className="anatomy-part-label">{ref?.points?.[g.part]&&imgStatus==='ready'&&<MapPin size={13}/>}<span>{partLabel(g.part)}</span>{g.rows.length>1&&<small>×{g.rows.length}</small>}</span><b>{valueLabel(v)}</b><span className="anatomy-part-track" aria-hidden="true"><i style={{width:Math.min(100,Math.max(0,v??0))+'%'}}/></span></button>})}
    </div>
   </div>
  </div>
  <div className="anatomy-legend" aria-label="Escala de vulnerabilidad"><span><i className="high"/>Alta ≥ {metric<3?45:20}</span><span><i className="medium"/>Media ≥ {metric<3?25:10}</span><span><i className="low"/>Baja</span><span><i className="unknown"/>Sin dato</span></div>
  {chosen&&<div className="anatomy-selection">
    <div><small className="muted">Zona seleccionada</small><h3>{partLabel(chosen[0])}</h3>{current?.rows.length>1&&<label className="anatomy-state"><span>Estado / variante</span><select aria-label="Estado de la zona seleccionada" value={selected} onChange={e=>onSelect(+e.target.value)}>{current.rows.map(r=><option key={r.i} value={r.i}>{r.state?partLabel(r.zone[0]):'Normal'}</option>)}</select></label>}</div>
    <div className={'anatomy-score '+weaknessTier(metricValue,metric)}><strong>{valueLabel(metricValue)}</strong><small>{HZ_METRICS[metric]} · {tierNames[weaknessTier(metricValue,metric)]}</small></div>
    <button className="button ghost" type="button" onClick={()=>onDamage(monster[0],selected)}><Calculator size={17}/> Simular daño aquí</button>
    <button className="text-button anatomy-details-toggle" type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'Ocultar valores':'Todos los valores de la zona'}</button>
    {expanded&&<div className="anatomy-zone-values">{HZ_METRICS.map((n,i)=><div key={n}><small>{n}</small><b className={weaknessTier(chosen[i+1],i)}>{valueLabel(chosen[i+1])}</b></div>)}</div>}
  </div>}
 </div>
}
