import {localizedElement} from './localized-element.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Minus,Plus,RotateCcw,Images} from 'lucide-react';
import {WeaponPicker,weaponModel} from './WeaponPicker.jsx';
import {WIDTH,HEIGHT,STEPS,fileName,readGallery,localGallery,validKey,drawFrame} from './turntable.js';
import {PART_NAMES} from './data.js';

async function imageSheet(key,sheet){
 const image=new Image(),local=sheet.src instanceof Blob;
 image.src=local?URL.createObjectURL(sheet.src):sheet.src;
 try{
  await image.decode();
  if(image.naturalWidth!==WIDTH*4||image.naturalHeight!==sheet.h*(key.endsWith(':arms')?4:2))throw Error('dimensions');
  return {...sheet,key,image};
 }finally{if(local)URL.revokeObjectURL(image.src)}
}

function Carousel({gallery,ids}){
 const ref=useRef(null),drag=useRef(null);
 const [step,turn]=useState(0),[zoom,setZoom]=useState(1),[loaded,setLoaded]=useState(null),[error,setError]=useState(false);
 const signature=JSON.stringify(ids);
 useEffect(()=>{
  let live=true;
  setLoaded(null);setError(false);
  Promise.all(JSON.parse(signature).map(k=>imageSheet(k,gallery.get(k))))
   .then(images=>{if(live)setLoaded(images)}).catch(()=>{if(live)setError(true)});
  return()=>{live=false};
 },[gallery,signature]);
 const frame=((step%STEPS)+STEPS)%STEPS;
 useEffect(()=>{
  if(loaded)drawFrame(ref.current.getContext('2d'),loaded,frame);
 },[loaded,frame]);
 const rotate=n=>turn(x=>x+n);
 return <div className="forge-spin">
  <div className="forge-spin-art" tabIndex={0} role="group" aria-label="Vista giratoria" onKeyDown={e=>{
   if(['ArrowRight','ArrowLeft'].includes(e.key)){rotate(e.key==='ArrowRight'?1:-1);e.preventDefault()}
  }} onPointerDown={e=>{drag.current={id:e.pointerId,x:e.clientX,step};e.currentTarget.setPointerCapture(e.pointerId)}}
   onPointerMove={e=>{const d=drag.current;if(d?.id===e.pointerId)turn(d.step+Math.round((d.x-e.clientX)/42))}}
   onLostPointerCapture={()=>{drag.current=null}}>
   <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{opacity:loaded?1:0,transform:'scale('+zoom+')'}}/>
   {!loaded&&<p role="status">{error?'No se pudo leer la vista.':'Cargando…'}</p>}
   <span>{frame*45}°</span>
  </div>
  <div className="forge-camera">
   <button aria-label="Girar a la izquierda" onClick={()=>rotate(-1)}><ChevronLeft size={18}/></button>
   <button aria-label="Alejar" disabled={zoom<=.75} onClick={()=>setZoom(z=>z-.25)}><Minus size={17}/></button>
   <button aria-label="Centrar cámara" onClick={()=>{turn(0);setZoom(1)}}><RotateCcw size={16}/></button>
   <button aria-label="Acercar" disabled={zoom>=2} onClick={()=>setZoom(z=>z+.25)}><Plus size={17}/></button>
   <button aria-label="Girar a la derecha" onClick={()=>rotate(1)}><ChevronRight size={18}/></button>
  </div>
 </div>
}

async function write(dir,name,blob){
 const stream=await (await dir.getFileHandle(name,{create:true})).createWritable();
 try{await stream.write(blob);await stream.close()}catch(e){await stream.abort().catch(()=>{});throw e}
}

export default function Turntable({files,keys,weapon,classes,onWeapon,studio}){
 const [gallery,setGallery]=useState(null),[progress,setProgress]=useState(null),[error,setError]=useState('');
 const input=useRef(null),cancel=useRef(false),alive=useRef(true);
 const weaponKey=weaponModel(weapon);
 const chosen=[...keys,weaponKey?'weapon:'+weaponKey:''];
 const ids=chosen.filter(k=>gallery?.has(k));
 const batch=chosen.filter(k=>validKey(k)&&files.has(k));
 useEffect(()=>{
  alive.current=true;
  if(!studio){
   const base=import.meta.env.BASE_URL+'gallery/';
   fetch(base+'gallery.json').then(r=>r.json()).then(data=>readGallery(data,name=>base+name))
    .then(map=>{if(alive.current)setGallery(map)}).catch(()=>{if(alive.current)setError('No se pudo leer la vista.')});
  }
  return()=>{alive.current=false;cancel.current=true};
 },[studio]);
 async function open(e){
  const files=Array.from(e.target.files);e.target.value='';
  if(!files.length)return;
  try{setGallery(await localGallery(files));setError('')}catch{setError('Selecciona la carpeta que contiene gallery.json y sus imágenes WebP.')}
 }
 async function generate(scope){
  setError('');cancel.current=false;
  let engine;
  try{
   const save=scope!=='preview',all=scope==='all';
   const list=all?[...files.keys()].filter(validKey):batch;
   let dir;
   if(save){
    const root=await window.showDirectoryPicker({mode:'readwrite'});
    const name='FORGE-'+Date.now();
    dir=await root.getDirectoryHandle(name,{create:true});
   }
   const index={version:1,sheets:{}},memory=new Map();
   let done=0,bytes=0,skipped=0;
   setProgress({done,total:list.length,bytes,skipped});
   engine=(await import('./turntable-render.js')).makeStudio();
   for(const key of list){
    if(cancel.current)break;
    let sheet;
    try{sheet=await engine.render(files,key)}
    catch(e){
     if(!all||e.message==='context lost'||e.message==='WebP required')throw e;
     skipped++;
     setProgress({done,total:list.length,bytes,skipped});
     continue;
    }
    const {blob,crop}=sheet;
    if(cancel.current)break;
    if(save)await write(dir,fileName(key),blob);
    else memory.set(fileName(key),blob);
    index.sheets[key]=crop;
    done++;bytes+=blob.size;
    setProgress({done,total:list.length,bytes,skipped});
    if(save&&done%50===0)await write(dir,'gallery.json',JSON.stringify(index));
   }
   if(save&&done)await write(dir,'gallery.json',JSON.stringify(index));
   if(!alive.current)return;
   if(!save&&done&&!cancel.current)setGallery(readGallery(index,name=>memory.get(name)));
   setProgress({done,total:list.length,bytes,skipped,finished:true,folder:dir?.name});
  }catch(e){
   if(alive.current){
    setProgress(null);
    if(e.name!=='AbortError')setError('No se pudo generar la vista. Comprueba los archivos, WebGL y el espacio disponible.');
   }
  }finally{engine?.dispose()}
 }
 const busy=progress&&!progress.finished;
 return <section className="forge-gallery">
  <strong><Images size={17}/>{studio?'Estudio privado':'Vista giratoria'}</strong>
  {studio&&<>
   <small>Las vistas se crean en este dispositivo. Solo se guardan imágenes WebP y su índice al exportar.</small>
   <input type="file" hidden ref={input} multiple webkitdirectory="" onChange={open}/>
   <div className="forge-gallery-actions">
    {!!files.size&&<button className="button primary" disabled={!batch.length||busy} onClick={()=>generate('preview')}>Probar selección</button>}
    <button className="button ghost" disabled={busy} onClick={()=>input.current.click()}>Abrir galería local</button>
   </div>
   {!!files.size&&(window.showDirectoryPicker?<div className="forge-gallery-actions">
    <button className="text-button" disabled={!batch.length||busy} onClick={()=>generate('selection')}>Exportar selección</button>
    <button className="text-button" disabled={busy} onClick={()=>generate('all')}>Exportar todo</button>
   </div>:<small>Para exportar usa Chrome o Edge de escritorio.</small>)}
   {progress&&<div className="forge-gallery-report">
    <progress value={progress.done+progress.skipped} max={progress.total}/>
    <small>{progress.done} / {progress.total} · {(progress.bytes/1048576).toFixed(2)} MiB {progress.folder}</small>
     {!!progress.skipped&&<small>Archivos omitidos · {progress.skipped}</small>}
    {busy&&<button className="text-button"  onClick={()=>{cancel.current=true}}>Detener</button>}
   </div>}
  </>}
  {error&&<p role="alert">{error}</p>}
  {gallery&&<>
   {ids.length?<><Carousel gallery={gallery} ids={ids}/><small>Ocho ángulos · Arrastra para girar. Las superposiciones son aproximadas.</small></>:<small>Elige una pieza disponible en la galería.</small>}
   {chosen.map((key,i)=>key&&!gallery.has(key)&&<small key={i}>{PART_NAMES[i]||'Arma'} · {key==='zero'?'Sin modelo propio':'Sin vista en esta galería'}</small>)}
   {!files.size&&classes&&<WeaponPicker classes={classes} files={gallery} weapon={weapon} onWeapon={onWeapon} gallery/>}
  </>}
 </section>
}
