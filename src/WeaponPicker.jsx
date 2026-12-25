import {localizedElement} from './localized-element.jsx';
import React,{useEffect,useState} from 'react';
import {Swords} from 'lucide-react';
import {getLanguage} from './i18n.js';
import {CLASSES,loadWeapons} from './data.js';
import {ArmorFolderControl} from './ArmorFolderControl.jsx';
import refs from './weapon-views-index.json' with {type:'json'};

export function weaponModel(weapon){
 return refs.classes[weapon?.type]?.[weapon?.id]?.[1]||'';
}
export function WeaponPicker({classes,weapon,onWeapon,files,gallery=false}){
 const [rows,setRows]=useState(null);
 const available=Array.from(files.keys()).some(k=>k.startsWith('weapon:'));
 const active=classes.find(c=>c.key===weapon?.type)??classes.find(c=>c.key==='charge_blade');
 useEffect(()=>{
  if(!available)return;
  let live=true;
  setRows(null);
  loadWeapons(active).then(data=>{
   if(!live)return;
   const families=new Map();
   for(const w of data)if((families.get(w[0])?.[1]??-1)<w[1])families.set(w[0],w);
   setRows([...families.values()].sort((a,b)=>a[2].localeCompare(b[2])));
  }).catch(()=>{if(live)setRows([])});
  return()=>{live=false};
 },[active,available]);
 if(gallery&&!available)return null;
 return <div className="forge-weapon">
  <div className="forge-3d-info"><strong><Swords size={16}/> Arma visual</strong>
   {!gallery&&<ArmorFolderControl kind="weapons" connected={available}/>}
  </div>
  {!available&&<code translate="no">romfs/nativeNX/arc/weapon</code>}
  {available&&<>
   <div className="forge-weapon-fields">
    <select aria-label="Clase de arma" value={active.key} onChange={e=>onWeapon({type:e.target.value,id:0})}>
     {classes.map((c,i)=><option key={c.key} value={c.key}>{CLASSES[i]}</option>)}
    </select>
    <select aria-label="Arma visual" disabled={!rows?.length} value={weapon?.id||0} onChange={e=>onWeapon({type:active.key,id:+e.target.value})}>
     <option value="0">{rows?'Sin arma':'Cargando…'}</option>
     {rows?.map(w=>{
      const key=weaponModel({type:active.key,id:w[0]});
      return <option key={w[0]} value={w[0]} disabled={!files.has('weapon:'+key)}>{w[2]}{getLanguage()!=='en'&&w[2]!==w[3]?' · ':''}{getLanguage()!=='en'&&w[2]!==w[3]?w[3]:''}{!files.has('weapon:'+key)?' (sin archivo)':''}</option>
     })}
    </select>
   </div>
   {rows?.length===0?<p role="alert">No se pudo cargar el catálogo de armas.</p>:<small>Se muestra el nombre de la última mejora de cada familia.</small>}
  </>}
 </div>
}

