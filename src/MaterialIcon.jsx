import {localizedElement} from './localized-element.jsx';
import React,{useState} from 'react';
import {materialIconData} from './material-icons.js';
import './material-icons.css';
function LinkedMaterialIcon({meta,size,className}){
 const [attempt,setAttempt]=useState(0),[loaded,setLoaded]=useState(false);
 const url=meta.sources[attempt];
 if(!url)return <span className={'game-icon material-icon material-icon-missing '+className} style={{width:size,height:size}} aria-hidden="true" title="Icono no disponible">·</span>;
 const asset=`url("${url}")`;
 return <span aria-hidden="true" className={'game-icon material-icon '+className} style={{width:size,height:size}} data-icon={meta.name} data-color={meta.colorId}>
  <img key={url} src={url} alt="" width={size} height={size} loading="lazy" decoding="async" draggable={false} referrerPolicy="no-referrer" className="material-icon-loader" onLoad={()=>setLoaded(true)} onError={()=>{setLoaded(false);setAttempt(i=>i+1)}}/>
  {loaded&&<span className="material-icon-art" style={{backgroundColor:meta.color,backgroundImage:asset,maskImage:asset,WebkitMaskImage:asset}}/>}
 </span>
}
export function MaterialIcon({id,size=30,className=''}){
 const meta=materialIconData(id);
 return meta?<LinkedMaterialIcon key={String(id)} {...{meta,size,className}}/>:<span className={'game-icon material-icon material-icon-missing '+className} style={{width:size,height:size}} aria-hidden="true" title="Icono no disponible">·</span>
}
