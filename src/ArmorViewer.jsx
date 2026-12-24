import {localizedElement} from './localized-element.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {ExternalLink,ImageOff,Rotate3D,ChevronLeft,ChevronRight} from 'lucide-react';
import {GameIcon} from './GameIcon.jsx';
import {OutfitPreview} from './OutfitPreview.jsx';
import {PARTS} from './data.js';
import {fetchData} from './data.js';
import {armorViewReference} from './collection.js';
import {wrapFrame,frameAngle} from './weapon-views.js';
// Temporarily disabled while the standalone 3D armor viewer is prepared.
export const ARMOR_PREVIEWS_ENABLED=false;
export function useArmorViews(enabled=true){
 const [index,setIndex]=useState(null);useEffect(()=>{if(!enabled)return;let on=true;fetchData('armor-views').then(v=>on&&setIndex(v)).catch(()=>on&&setIndex({}));return()=>{on=false}},[enabled]);return index;
}
function Spin({reference,a,part,frame,setFrame,compact=false}){
 const [size,setSize]=useState(null),[failed,setFailed]=useState(false);const drag=useRef(null);
 const frames=size?.count||1,f=wrapFrame(frame,frames),move=n=>setFrame(v=>wrapFrame(v+n,frames));
 return <div className={'armor-viewer '+(compact?'compact':'')}><div className={'armor-stage '+(size?'loaded':'')} onPointerDown={e=>{if(!size||frames<2)return;drag.current={x:e.clientX,frame};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(drag.current)setFrame(wrapFrame(drag.current.frame+Math.round((e.clientX-drag.current.x)/5),frames))}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
 {!failed&&<img src={reference.url} alt={'Vista de referencia de '+a[2]} referrerPolicy="no-referrer" draggable={false} onError={()=>setFailed(true)} onLoad={e=>{let w=e.currentTarget.naturalWidth,h=e.currentTarget.naturalHeight;if(!w||!h){setFailed(true);return}let vertical=h>w&&h%w===0&&h/w<=180,horizontal=w>h&&w%h===0&&w/h<=180;setSize({vertical,horizontal,count:vertical?h/w:horizontal?w/h:1,w,h});}} style={size?.vertical?{width:'100%',height:'auto',top:-100*f+'%',left:0}:size?.horizontal?{height:'100%',width:'auto',left:-100*f+'%',top:0}:{width:'100%',height:'100%',objectFit:'contain',inset:0,opacity:size?1:0}}/>}
 {(failed||!size)&&<div className="armor-stage-message">{failed?<ImageOff size={28}/>:<GameIcon name={part} rarity={a[7]} size={48}/>}<span>{failed?'Referencia no disponible':'Cargando referencia visual…'}</span></div>}
 </div>{!compact&&size&&frames>1&&<div className="armor-rotation"><button className="icon-btn" aria-label="Girar a la izquierda" onClick={()=>move(-1)}><ChevronLeft size={17}/></button><input type="range" min="0" max={frames-1} value={f} onChange={e=>setFrame(+e.target.value)} aria-label="Ángulo de rotación"/><output>{frameAngle(f,frames)}°</output><button className="icon-btn" aria-label="Girar a la derecha" onClick={()=>move(1)}><ChevronRight size={17}/></button></div>}</div>
}
export function ArmorReference({index,part,a,gender=0,compact=false,frame:externalFrame,setFrame:externalSetFrame}){
 const [ownFrame,setOwnFrame]=useState(0);const reference=armorViewReference(index,part,a[0],gender),frame=externalFrame??ownFrame,setFrame=externalSetFrame||setOwnFrame;
 return <div className={'armor-reference '+(compact?'compact':'')}>{reference?<><Spin key={reference.url} {...{a,part,reference,frame,setFrame,compact}}/>{!compact&&<div className="armor-source"><span><Rotate3D size={15}/> Vista del conjunto de origen</span><a className="reference-link" href={reference.page} target="_blank" rel="noreferrer">Kiranico <ExternalLink size={14}/></a></div>}</>:<div className="armor-empty-reference"><GameIcon name={part} rarity={a[7]} size={52}/><span>{index?'Sin referencia visual verificada':'Cargando referencia visual…'}</span>{!compact&&<a href={'https://mhgu.kiranico.com/armor?rare='+a[7]} target="_blank" rel="noreferrer">Consultar catálogo <ExternalLink size={14}/></a>}</div>}</div>
}
export function ArmorCatalogViewer({a,part,onAppearance}){
 const index=useArmorViews(ARMOR_PREVIEWS_ENABLED),[gender,setGender]=useState(a[9]===1?1:0),[original,setOriginal]=useState(false),[fit,setFit]=useState(null);
 useEffect(()=>{setGender(a[9]===1?1:0);setOriginal(false);setFit(null)},[a[0],part]);
 return <section className="armor-catalog-view"><div className="armor-catalog-toolbar"><h3>{ARMOR_PREVIEWS_ENABLED?'Vista de armadura':'Transmog'}</h3>{a[9]===2&&<div className="seg"><button className={gender===0?'current':''} onClick={()=>setGender(0)}>Masculino</button><button className={gender===1?'current':''} onClick={()=>setGender(1)}>Femenino</button></div>}</div>{ARMOR_PREVIEWS_ENABLED&&<><div className="armor-catalog-mode"><button className="button ghost" aria-pressed={original} onClick={()=>setOriginal(!original)}>{original?'Ver pieza':'Ver conjunto de origen'}</button></div>{original?<ArmorReference {...{index,a,part,gender}}/>:<OutfitPreview index={index} selected={PARTS.map(p=>p===part?a:null)} gender={gender} fit={fit} onFit={setFit} single/>}</>}<button className="button ghost" onClick={()=>onAppearance(part,a,gender)}>Añadir al transmog</button></section>
}
