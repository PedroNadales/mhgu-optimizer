import {localizedElement} from './localized-element.jsx';
import React,{useMemo,useState} from 'react';
import {Eye,RotateCcw,SlidersHorizontal,ImageOff,Shirt,Info} from 'lucide-react';
import {PART_NAMES,PARTS} from './data.js';
import {GameIcon} from './GameIcon.jsx';
import {DEFAULT_FIT,FIT_LIMITS,normalizeFit,outfitMasks,outfitReferences,uniformReference,spriteGeometry} from './outfit-preview.js';
import {wrapFrame} from './weapon-views.js';

const adjustmentNames={head:'Altura del casco',shoulder:'Límite de hombros',waist:'Límite del torso',legs:'Límite de la cintura',arms:'Anchura del torso'};
function SpriteLayer({reference,clip,angle,report}){
 const [geometry,setGeometry]=useState(null),[failed,setFailed]=useState(false);
 const f=geometry?wrapFrame(angle*geometry.count/360,geometry.count):0;
 const style=geometry?.direction==='vertical'?{width:'100%',height:'auto',top:-100*f+'%',left:0}:geometry?.direction==='horizontal'?{height:'100%',width:'auto',left:-100*f+'%',top:0}:{width:'100%',height:'100%',objectFit:'contain',inset:0};
 return <div className="outfit-sprite-region" style={clip?{clipPath:clip}:undefined} aria-hidden="true">{!failed&&<img src={reference.url} alt="" draggable={false} referrerPolicy="no-referrer" onLoad={e=>{const g=spriteGeometry(e.currentTarget.naturalWidth,e.currentTarget.naturalHeight);if(g){setGeometry(g);report(reference.url,'ready')}else{setFailed(true);report(reference.url,'failed')}}} onError={()=>{setFailed(true);report(reference.url,'failed')}} style={{...style,opacity:geometry?1:0}}/>}</div>
}
export function OutfitPreview({index,selected,gender,fit,onFit,single=false}){
 const entries=useMemo(()=>outfitReferences(index,selected,gender),[index,selected,gender]);
 const uniform=uniformReference(entries),visible=entries.filter(e=>e.ref),chosen=entries.filter(e=>e.piece),masks=outfitMasks(fit);
 const [angle,setAngle]=useState(0),[statuses,setStatuses]=useState({}),[adjust,setAdjust]=useState(false);
 const loaded=visible.filter(e=>statuses[e.ref.url]==='ready').length,missing=chosen.filter(e=>!e.ref||statuses[e.ref.url]==='failed').length;
 const report=(url,status)=>setStatuses(old=>old[url]===status?old:{...old,[url]:status});
 const currentFit=normalizeFit(fit),currentAngle=uniform?angle:(angle<90||angle>=270?0:180);
 const layers=uniform?[{key:uniform.url,ref:uniform,clip:null}]:visible.flatMap(e=>masks[e.part].map((clip,i)=>({key:e.ref.url+':'+e.part+':'+i,ref:e.ref,clip})));
 return <div className="combined-outfit">
 <div className="combined-outfit-heading"><div><h3>{single?'Vista de la pieza':'Vista combinada'}</h3><span>{uniform?'Conjunto de origen completo':'Montaje visual 2D'} · {loaded} / {chosen.length} piezas con imagen</span></div><div className="seg"><button className={currentAngle===0?'current':''} aria-pressed={currentAngle===0} onClick={()=>setAngle(0)}>Frente</button><button className={currentAngle===180?'current':''} aria-pressed={currentAngle===180} onClick={()=>setAngle(180)}>Espalda</button></div></div>
 {chosen.length?<><div className="combined-outfit-stage" role="img" aria-label="Vista aproximada de las piezas de armadura elegidas">{layers.map(l=><SpriteLayer key={l.key} reference={l.ref} clip={l.clip} angle={currentAngle} report={report}/>)}{!loaded&&<div className="combined-outfit-loading">{!index?'Cargando referencias visuales…':missing===chosen.length?<><ImageOff size={28}/><span>Las piezas seleccionadas no tienen imagen disponible.</span></>:<span>Cargando referencias visuales…</span>}</div>}</div>{uniform&&<div className="combined-outfit-angle"><label htmlFor="combined-angle">Ángulo de rotación</label><input id="combined-angle" type="range" min="0" max="354" step="6" value={currentAngle} onChange={e=>setAngle(+e.target.value)}/><output>{currentAngle}°</output></div>}
 <div className="combined-outfit-parts">{entries.filter(e=>e.piece).map(e=><span key={e.part} className={'combined-part '+(!e.ref||statuses[e.ref.url]==='failed'?'unavailable':'')} title={e.piece[1]}><GameIcon name={e.part} rarity={e.piece[7]} size={20}/><span>{PART_NAMES[PARTS.indexOf(e.part)]}</span>{(!e.ref||statuses[e.ref.url]==='failed')&&<ImageOff size={13}/>}</span>)}</div>
 {missing>0&&<p className="note small"><ImageOff size={15}/> {missing} piezas sin referencia visual disponible. Sus regiones quedan vacías.</p>}</>:<div className="outfit-placeholder large"><Shirt size={50}/><h3>Elige una pieza visual</h3><span>Selecciona una parte y busca una armadura.</span></div>}
 {chosen.length>0&&!uniform&&<><p className="combined-disclaimer"><Info size={15}/> Vista 2D aproximada a partir de recortes de los conjuntos originales. No reproduce las superposiciones ni las uniones exactas del juego.</p><div className="combined-adjust"><button className="button ghost" aria-expanded={adjust} onClick={()=>setAdjust(!adjust)}><SlidersHorizontal size={16}/> Ajustar recortes</button>{adjust&&<button className="button ghost" onClick={()=>onFit({...DEFAULT_FIT})}><RotateCcw size={15}/> Restablecer</button>}</div>{adjust&&<div className="combined-fit-fields">{Object.entries(FIT_LIMITS).map(([key,[lo,hi]])=><label key={key}><span>{adjustmentNames[key]} <output>{currentFit[key]}%</output></span><input aria-label={adjustmentNames[key]} type="range" min={lo} max={hi} value={currentFit[key]} onChange={e=>onFit(normalizeFit({...currentFit,[key]:+e.target.value}))}/></label>)}</div>}</>}
 </div>
}
