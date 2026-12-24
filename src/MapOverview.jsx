import {localizedElement} from './localized-element.jsx';
import React,{useState} from 'react';
import {MapPin,ImageOff,Minus,Plus,Maximize2,ArrowDown} from 'lucide-react';
import {areaName,areaImage,mapOverviewUrl,mapOverviewPoints} from './maps.js';

function RegionMap({reference,areas,area,counts,onSelect,locationName}){
 const overview=mapOverviewUrl(reference),points=mapOverviewPoints(reference,areas),positioned=new Set(points.map(p=>p.area));
 const [failed,setFailed]=useState(false),[zoom,setZoom]=useState(1);
 const fallback=!overview||failed;
 const separate=fallback?areas:areas.filter(a=>!positioned.has(a));
 const previewArea=area!==null?area:reference?.areas?.find(a=>a!==0)??reference?.areas?.[0];
 const preview=areaImage(reference,previewArea);
 const [failedDetail,setFailedDetail]=useState('');
 const count=a=>counts[a]?.size||0;
 const zoneButton=a=><button key={a} className={'map-zone-chip '+(area===a?'selected':'')+(count(a)?' has-records':'')} aria-pressed={area===a} onClick={()=>onSelect(a)}><MapPin size={14}/><b>{areaName(a)}</b><span>{count(a)}</span></button>;
 return <div className="region-map">
 {!fallback?<><div className="region-map-toolbar"><span><MapPin size={16}/> <span>Plano de la región</span></span><div className="region-zoom"><button className="icon-btn" aria-label="Alejar mapa" disabled={zoom<=1} onClick={()=>setZoom(z=>Math.max(1,z-.25))}><Minus size={17}/></button><output>{Math.round(zoom*100)}%</output><button className="icon-btn" aria-label="Acercar mapa" disabled={zoom>=1.75} onClick={()=>setZoom(z=>Math.min(1.75,z+.25))}><Plus size={17}/></button><button className="icon-btn" aria-label="Restablecer zoom" title="Restablecer zoom" onClick={()=>setZoom(1)}><Maximize2 size={16}/></button></div></div>
 <div className="region-map-scroll"><div className="region-map-image" style={{width:zoom*100+'%'}}><img src={overview} alt={'Plano completo de '+locationName} onError={()=>setFailed(true)} draggable={false} referrerPolicy="no-referrer"/>{points.map(p=><button key={p.area} style={{left:p.x+'%',top:p.y+'%'}} className={'region-marker '+(p.area===area?'selected':'')+(count(p.area)?' has-records':'')} onClick={()=>onSelect(p.area)} aria-label={areaName(p.area)+' · '+count(p.area)+' materiales'} aria-pressed={p.area===area} title={areaName(p.area)+' · '+count(p.area)+' materiales'}><span>{p.area===0?'BC':p.area}</span></button>)}</div></div>
 <div className="region-map-legend"><span><i/> Con materiales del filtro</span><span><i/> Sin coincidencias</span><span><i/> Zona seleccionada</span><a href={overview} target="_blank" rel="noreferrer">Plano de referencia</a></div>
 </>:<div className="region-map-fallback"><div className="region-map-fallback-image">{preview&&preview!==failedDetail?<img key={preview} src={preview} alt={areaName(previewArea)} onError={()=>setFailedDetail(preview)} referrerPolicy="no-referrer"/>:<ImageOff size={44}/>}</div><div><b>{previewArea!==undefined?areaName(previewArea):'Referencia no disponible'}</b><p>El plano completo de esta localización no está disponible. Selecciona una zona para ver su referencia y materiales.</p></div></div>}
 {separate.length>0&&<div className="region-map-extra"><span>{fallback?'Seleccionar zona':'Zonas no representadas en el plano'}</span><div>{separate.map(zoneButton)}</div></div>}
 {!fallback&&<details className="map-zone-access"><summary>Lista de zonas</summary><div>{areas.map(zoneButton)}</div></details>}
 {area!==null&&<div className="region-selected"><div><b>{areaName(area)}</b><small>{count(area)} materiales</small></div><button className="button ghost" onClick={()=>document.getElementById('map-gathering-details')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}>Ver materiales <ArrowDown size={16}/></button></div>}
 </div>
}
export function MapOverview(props){return <RegionMap key={props.mapId} {...props}/>}
