import {localizedElement} from './localized-element.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {Box,FolderOpen,RotateCcw,Minus,Plus,ChevronLeft,ChevronRight,Sun,Unplug,Maximize2,Minimize2} from 'lucide-react';
import {PARTS,PART_NAMES,fetchData} from './data.js';
import {WeaponPicker,weaponModel} from './WeaponPicker.jsx';
import {pieceKey,invisiblePiece} from './armor-arc.js';
import {connectArmor,readPiece,useArmorFiles} from './armor-session.js';
import './armor-3d.css';
const Turntable=React.lazy(()=>import('./Turntable.jsx'));
const studio=new URLSearchParams(location.search).get('estudio')==='1';

export function useArmorViews(){
 const [index,setIndex]=useState(null);
 useEffect(()=>{
  let on=true;
  fetchData('armor-views').then(v=>on&&setIndex(v)).catch(()=>on&&setIndex({}));
  return()=>{on=false};
 },[]);
 return index;
}

function Stage({models,gender,solo,single}){
 const [pose,setPose]=useState('rest');
 const mode=single||solo?'bind':pose;
 const canvas=useRef(null),scene=useRef(null),panel=useRef(null);
 const [failed,setFailed]=useState(false),[ready,setReady]=useState(false);
 const [light,setLight]=useState(100),[bg,setBg]=useState('slate'),[large,setLarge]=useState(false);
 useEffect(()=>{
  let live=true;
  import('./armor-scene.js').then(({mountScene})=>{
   if(live){scene.current=mountScene(canvas.current);setReady(true)}
  }).catch(()=>{if(live)setFailed(true)});
  return()=>{live=false;scene.current?.dispose();scene.current=null};
 },[]);
 useEffect(()=>{if(ready)scene.current.show(models,gender,solo)},[ready,models,gender,solo]);
 useEffect(()=>{if(ready)scene.current.pose(mode)},[ready,mode]);
 useEffect(()=>{if(ready)scene.current.light(light/100)},[ready,light]);
 useEffect(()=>{
  if(!large)return;
  const dialog=panel.current;
  dialog.close();dialog.showModal();
  const old=document.body.style.overflow;
  document.body.style.overflow='hidden';
  return()=>{dialog.close();dialog.open=true;document.body.style.overflow=old};
 },[large]);
 function keyPress(e){
  const s=scene.current;if(!s)return;
  const keys={ArrowLeft:()=>s.rotate(-.25),ArrowRight:()=>s.rotate(.25),'+':()=>s.zoom(.82),'-':()=>s.zoom(1.22),Home:s.reset};
  if(Object.hasOwn(keys,e.key)){e.preventDefault();keys[e.key]()}
 }
 return <dialog open ref={panel} onCancel={e=>{e.preventDefault();setLarge(false)}} aria-label="Visor 3D" className={'forge-stage '+bg+(large?' expanded':'')}>
  <canvas tabIndex={0} aria-label="Armadura en 3D" onKeyDown={keyPress} ref={canvas} onWebGLContextLost={e=>{e.preventDefault();setFailed(true)}}/>
  {(!ready||failed)&&<p className="forge-3d-error" role="status">{failed?'No se pudo iniciar el visor. Comprueba WebGL 2 y vuelve a abrir la vista.':'Cargando visor 3D…'}</p>}
  <button className="icon-btn forge-expand" aria-label={large?'Reducir visor':'Ampliar visor'} onClick={()=>setLarge(v=>!v)}>{large?<Minimize2 size={18}/>:<Maximize2 size={18}/>}</button>
  {!single&&!solo&&<select className="forge-pose" aria-label="Postura y movimiento" value={pose} onChange={e=>setPose(e.target.value)}>
   <option value="rest">En reposo</option>
   <option value="idle">Respirar</option>
   <option value="look">Mirar alrededor</option>
   <option value="bind">Pose en T</option>
  </select>}
  <div className="forge-camera">
   <button aria-label="Girar a la izquierda" onClick={()=>scene.current?.rotate(-Math.PI/6)}><ChevronLeft size={18}/></button>
   <button aria-label="Alejar" onClick={()=>scene.current?.zoom(1.22)}><Minus size={17}/></button>
   <button aria-label="Centrar cámara" onClick={()=>scene.current?.reset()}><RotateCcw size={16}/></button>
   <button aria-label="Acercar" onClick={()=>scene.current?.zoom(.82)}><Plus size={17}/></button>
   <button aria-label="Girar a la derecha" onClick={()=>scene.current?.rotate(Math.PI/6)}><ChevronRight size={18}/></button>
  </div>
  <div className="forge-light">
   <Sun size={16}/><input aria-label="Iluminación" type="range" min="45" max="190" value={light} onChange={e=>setLight(+e.target.value)}/>
   {['slate','sand','ice'].map((name,i)=><button key={name} className={name} aria-label={['Fondo oscuro','Fondo arena','Fondo claro'][i]} aria-pressed={bg===name} onClick={()=>setBg(name)}/>)}
  </div>
 </dialog>
}

export function Armor3D({index,selected,gender,single=false,weapon,onWeapon,classes}){
 const files=useArmorFiles(),picker=useRef(null);
 const [error,setError]=useState(''),[result,setResult]=useState(null);
 const [face,setFace]=useState(true);
 const [soloWeapon,setSoloWeapon]=useState(false);
 const modelKey=weaponModel(weapon);
 const armed=!!modelKey&&files.has('weapon:'+modelKey);
 const keys=selected.map((a,i)=>a?invisiblePiece(PARTS[i],a[0])?'zero':pieceKey(index,PARTS[i],a[0],gender)||'?':'');
 const solo=armed&&(soloWeapon||!keys.some(k=>k&&k!=='zero'));
 const signature=JSON.stringify([keys,gender,face,single,armed?modelKey:'',solo]);
 const count=keys.filter(Boolean).length+Number(armed);
 useEffect(()=>{
  if(!files.size||!index||!count){setResult(null);return}
  let live=true;
  const [ids,g,withFace,catalog,weaponId,onlyWeapon]=JSON.parse(signature);
  const prefix=g?'f':'m';
  const faceNeeded=!onlyWeapon&&!catalog&&withFace&&(ids[0]==='zero'||files.has(ids[0]));
  const inputs=[...ids.map(k=>onlyWeapon?null:files.get(k)),faceNeeded?files.get(prefix+':face'):null,files.get('weapon:'+weaponId)];
  const read=file=>file?readPiece(file).catch(()=>null):null;
  Promise.all(inputs.map(read)).then(async items=>{
   if(!live)return;
   const missing=onlyWeapon?[]:ids.flatMap((id,i)=>id&&!items[i]?[[PART_NAMES[i],id==='zero'?'Sin modelo propio':id==='?'?'Sin referencia':inputs[i]?'Archivo incompatible o dañado':'Falta el archivo local',id]]:[]);
   const models=items.slice(0,5).filter(Boolean);
   if(items[5]&&(items[0]||ids[0]==='zero'))models.push(items[5]);
   if(items[6])models.push({...items[6],weapon:weaponId});
   else if(weaponId)missing.push(['Arma','Archivo incompatible o dañado',weaponId]);
   if(!models.some(m=>m.textures.skin)&&models.some(m=>m.geometry.some(p=>p.texture==='skin'))){
    const base=await read(files.get(prefix+'001:chest'));
    if(base?.textures.skin)models.push({textures:{skin:base.textures.skin},warnings:[],geometry:[]});
   }
   if(!live)return;
   const sharedSkin=models.some(m=>m.textures.skin);
   const degraded=models.some(m=>m.warnings.length||m.geometry.some(p=>!m.textures[p.texture]&&!(sharedSkin&&p.texture==='skin')));
   setResult({signature,files,models,missing,degraded,faceMissing:faceNeeded&&!items[5],gender:g,solo:onlyWeapon||models.every(m=>m.weapon)});
  });
  return()=>{live=false};
 },[signature,files,index,count]);
 const current=result?.signature===signature&&result?.files===files?result:null;
 function choose(e){
  const list=e.target.files;
  if(list?.length)setError(connectArmor(list)?'':'No se encontraron piezas. Selecciona la carpeta com que contiene m y f.');
  e.target.value='';
 }
 const connected=files.size>0;
 const shown=current||(result?.files===files?result:null);
 return <section className="forge-3d">
  <div className="forge-3d-title"><Box size={18}/><h3>Visor 3D</h3>
   {connected&&<button className="icon-btn" title="Desconectar carpeta" aria-label="Desconectar carpeta" onClick={()=>{connectArmor([]);setError('')}}><Unplug size={15}/></button>}
  </div>
  {!single&&(studio||(!connected&&__FORGE_GALLERY__))&&<React.Suspense fallback={<small>Cargando…</small>}>
   <Turntable {...{files,keys,weapon,classes,onWeapon,studio}}/>
  </React.Suspense>}
  <input hidden ref={picker} type="file" multiple webkitdirectory="" onChange={choose}/>
  {!connected?<div className="forge-connect">
   {__FORGE_GALLERY__&&!single?<p>Opcional · Conecta tus archivos para usar el 3D libre.</p>:<p>Selecciona la carpeta de armaduras de MHGU en tu dispositivo.</p>}
   <code translate="no">romfs/nativeNX/arc/player/com</code>
   <button className="button primary" onClick={()=>picker.current.click()}><FolderOpen size={16}/> Elegir carpeta</button>
   <small>Los archivos se leen en esta pestaña. Al recargar tendrás que volver a elegir la carpeta.</small>
  </div>:<>
   {!index?<p>Cargando…</p>:!index.parts?<p>No se pudo cargar el índice de armaduras.</p>:!count?<p>Elige una pieza para verla en 3D.</p>:<>
    {shown?.models.length>0&&<Stage models={shown.models} gender={shown.gender} solo={shown.solo} single={single}/>}
    {!current&&<p role="status">Cargando piezas…</p>}
    {current?.missing.map(([part,reason,id])=><p role="status" key={part}><strong>{part}</strong> · {reason} {id!=='?'&&id!=='zero'&&<code translate="no">{id}</code>}</p>)}
    {current?.degraded&&<p>Algunos materiales usan un color aproximado.</p>}
    {current?.faceMissing&&<p>No se encontró la cara base.</p>}
   </>}
   <div className="forge-3d-info">
    <button className="text-button" onClick={()=>picker.current.click()}><FolderOpen size={15}/> Cambiar carpeta</button>
    {!single&&keys[0]&&<label className="check"><input type="checkbox" checked={face} onChange={e=>setFace(e.target.checked)}/> Cara base</label>}
   </div>
   {!!current?.models.length&&<small>Arrastra para girar y usa dos dedos o la rueda para acercar.</small>}
   {!single&&<WeaponPicker classes={classes} files={files} weapon={weapon} onWeapon={w=>{setSoloWeapon(false);onWeapon(w)}}/>}
   {armed&&keys.some(k=>k&&k!=='zero')&&<div className="seg">
    <button className={!solo?'current':''} aria-pressed={!solo} onClick={()=>setSoloWeapon(false)}>Conjunto</button>
    <button className={solo?'current':''} aria-pressed={solo} onClick={()=>setSoloWeapon(true)}>Solo arma</button>
   </div>}
   {modelKey&&!armed&&[...files.keys()].some(k=>k.startsWith('weapon:'))&&<p role="status">Falta el archivo local del arma.</p>}
  </>}
  {error&&<p role="alert">{error}</p>}
 </section>
}

export function ArmorCatalogViewer({a,part,onAppearance}){
 const index=useArmorViews(),[gender,setGender]=useState(a[9]===1?1:0);
 return <section className="armor-catalog-view">
  {a[9]===2&&<div className="seg"><button className={gender===0?'current':''} onClick={()=>setGender(0)}>Masculino</button><button className={gender===1?'current':''} onClick={()=>setGender(1)}>Femenino</button></div>}
  <Armor3D index={index} selected={PARTS.map(p=>p===part?a:null)} gender={gender} single/>
  <button className="button ghost" onClick={()=>onAppearance(part,a,gender)}>Añadir al transmog</button>
 </section>
}
