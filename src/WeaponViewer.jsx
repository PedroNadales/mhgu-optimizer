import {localizedElement} from './localized-element.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {Rotate3D,RotateCcw,Play,Pause,Plus,Minus,Maximize2,X,ExternalLink,ImageOff,ChevronLeft,ChevronRight} from 'lucide-react';
import {GameIcon} from './GameIcon.jsx';
import {weaponViewReference,spriteFrameCount,wrapFrame,spriteTop,frameAngle} from './weapon-views.js';
import './weapon-viewer.css';

// The image remains at its original source. Only one square frame of the
// existing vertical strip is visible; no textures or meshes are copied.
function WeaponSpin({reference,weaponClass,w,frame,frames,setFrame,zoom,setZoom,playing,setPlaying,status,setStatus,setFrames,attempt,retry,onReset}){
 const drag=useRef(null);
 const ready=status==='ready';
 const shift=delta=>{setPlaying(false);setFrame(f=>wrapFrame(f+delta,frames))};
 const dragStart=e=>{
  if(!ready||!e.isPrimary||e.button!==0)return;
  drag.current={id:e.pointerId,x:e.clientX,frame};
  setPlaying(false);e.currentTarget.setPointerCapture(e.pointerId);
 };
 const dragMove=e=>{
  const d=drag.current;
  if(!d||d.id!==e.pointerId)return;
  setFrame(wrapFrame(d.frame+Math.round((e.clientX-d.x)/5),frames));
 };
 const dragStop=()=>{drag.current=null};
 const load=e=>{
  const n=spriteFrameCount(e.currentTarget.naturalWidth,e.currentTarget.naturalHeight);
  if(!n){setStatus('error');setPlaying(false);return}
  setFrames(n);setFrame(f=>wrapFrame(f,n));setStatus('ready');
 };
 const keyDown=e=>{
  if(!ready)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();shift(e.key==='ArrowLeft'?-1:1);
  }else if(e.key==='Home'){e.preventDefault();onReset()}
 };
 return <>
  <div className={'weapon-spin-stage '+(ready?'ready':'')} tabIndex={ready?0:undefined} aria-label={'Vista rotatoria de '+w[2]+'. Usa las flechas izquierda y derecha para girar.'}
   onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragStop} onPointerCancel={dragStop} onLostPointerCapture={dragStop} onKeyDown={keyDown}>
   {status!=='error'&&<div className="weapon-spin-object" style={{transform:'scale('+zoom+')'}}>
    <img key={attempt} className="weapon-spin-strip" src={reference.url} alt={'Vista de referencia de '+w[2]} referrerPolicy="no-referrer" draggable={false} style={{top:spriteTop(frame,frames)+'%',opacity:ready?1:0}} onLoad={load} onError={()=>{setStatus('error');setPlaying(false)}}/>
   </div>}
   {status==='loading'&&<div className="weapon-spin-message" role="status"><GameIcon name={weaponClass} rarity={w[11]} size={52}/><span>Cargando referencia visual…</span></div>}
   {status==='error'&&<div className="weapon-spin-message" role="status"><ImageOff size={28}/><span>No se ha podido cargar la vista.</span><button type="button" className="button ghost" onClick={retry}>Reintentar</button></div>}
   {ready&&<span className="weapon-spin-hint"><Rotate3D size={15}/> Arrastra para girar</span>}
  </div>
  {ready&&<>
   <div className="weapon-spin-angle">
    <button className="icon-btn" type="button" aria-label="Girar a la izquierda" onClick={()=>shift(-1)}><ChevronLeft size={17}/></button>
    <input type="range" min="0" max={frames-1} step="1" value={frame} aria-label="Ángulo de rotación" aria-valuetext={frameAngle(frame,frames)+' grados'} onChange={e=>{setPlaying(false);setFrame(+e.target.value)}}/>
    <button className="icon-btn" type="button" aria-label="Girar a la derecha" onClick={()=>shift(1)}><ChevronRight size={17}/></button>
    <output>{frameAngle(frame,frames)}°</output>
   </div>
   <div className="weapon-spin-controls">
    <button type="button" className={'weapon-spin-auto '+(playing?'active':'')} aria-pressed={playing} onClick={()=>setPlaying(v=>!v)}>{playing?<Pause size={16}/>:<Play size={16}/>} <span>{playing?'Pausar giro':'Giro automático'}</span></button>
    <div className="weapon-spin-zoom" role="group" aria-label="Zoom de la vista del arma">
     <button type="button" className="icon-btn" aria-label="Alejar arma" disabled={zoom<=1} onClick={()=>setZoom(z=>Math.max(1,Math.round((z-.25)*100)/100))}><Minus size={16}/></button>
     <span>{Math.round(zoom*100)}%</span>
     <button type="button" className="icon-btn" aria-label="Acercar arma" disabled={zoom>=2} onClick={()=>setZoom(z=>Math.min(2,Math.round((z+.25)*100)/100))}><Plus size={16}/></button>
    </div>
    <button type="button" className="icon-btn" aria-label="Restablecer vista del arma" title="Restablecer vista" onClick={onReset}><RotateCcw size={16}/></button>
   </div>
  </>}
 </>;
}

function WeaponViewerContent({reference,weaponClass,w}){
 const [frame,setFrame]=useState(0),[frames,setFrames]=useState(reference.frames),[zoom,setZoom]=useState(1);
 const [playing,setPlaying]=useState(false),[status,setStatus]=useState('loading'),[attempt,setAttempt]=useState(0),[expanded,setExpanded]=useState(false);
 const dialog=useRef(null),expandButton=useRef(null);
 const reset=()=>{setPlaying(false);setFrame(0);setZoom(1)};
 const retry=()=>{reset();setStatus('loading');setAttempt(a=>a+1)};
 useEffect(()=>{
  if(!playing||status!=='ready')return;
  const timer=setInterval(()=>{if(!document.hidden)setFrame(f=>wrapFrame(f+1,frames))},100);
  return()=>clearInterval(timer);
 },[playing,frames,status]);
 useEffect(()=>{
  if(expanded&&dialog.current&&!dialog.current.open)dialog.current.showModal();
 },[expanded]);
 const close=()=>{if(dialog.current?.open)dialog.current.close();setExpanded(false);expandButton.current?.focus()};
 const spinProps={reference,weaponClass,w,frame,frames,setFrame,zoom,setZoom,playing,setPlaying,status,setStatus,setFrames,attempt,retry,onReset:reset};
 const credit=<div className="weapon-spin-caption"><span>Vista de la familia · imágenes de Kiranico</span><a href={reference.page} target="_blank" rel="noreferrer">{reference.sourceLabel} <ExternalLink size={12}/></a></div>;
 return <section className="panel tool-panel weapon-viewer">
  <header className="weapon-viewer-head"><div><h3>Vista del arma</h3><span className="muted small">Rotación de 360°</span></div><button ref={expandButton} className="icon-btn" type="button" aria-label="Ampliar vista del arma" title="Ampliar vista" disabled={status!=='ready'} onClick={()=>setExpanded(true)}><Maximize2 size={18}/></button></header>
  <WeaponSpin {...spinProps}/>
  {credit}
  {expanded&&<dialog className="weapon-viewer-dialog" ref={dialog} aria-label={'Vista ampliada de '+w[2]} onClose={()=>{setExpanded(false);expandButton.current?.focus()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
   <div className="weapon-dialog-content">
    <header className="weapon-viewer-head"><div><h2>{w[2]}</h2><span className="muted small">Vista 360° · Nivel {w[1]}</span></div><button type="button" className="icon-btn" aria-label="Cerrar vista ampliada" onClick={close}><X size={22}/></button></header>
    <WeaponSpin {...spinProps}/>
    {credit}
   </div>
  </dialog>}
 </section>;
}
export function WeaponViewer({weaponClass,w}){
 const reference=w&&weaponViewReference(weaponClass,w[0]);
 if(!w)return null;
 if(!reference)return <section className="panel tool-panel weapon-viewer weapon-viewer-missing"><ImageOff size={22}/><div><h3>Vista del arma</h3><p className="muted small">Aún no hay una vista rotatoria catalogada para esta arma.</p></div></section>;
 return <WeaponViewerContent key={weaponClass+':'+w[0]} {...{weaponClass,w,reference}}/>;
}
