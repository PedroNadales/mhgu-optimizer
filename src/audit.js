import {weaponViewReference} from './weapon-views.js';
import {anatomyReference} from './monster-anatomy.js';
import {materialIconData} from './material-icons.js';
import {iconSources} from './icon-sources.js';
import {PARTS} from './data.js';
import {armorViewReference} from './collection.js';
import {areaImage,mapOverviewUrl,mapOverviewPoints} from './maps.js';
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const exists=x=>typeof x==='string'&&x.trim().length>0;
const dummy=w=>/\(DUMMY\)/i.test(w[3]);
const packed=w=>w[4]*1000000+(w[5]+100)*1000+w[6]*100+w[7];
const safeURL=x=>typeof x==='string'&&/^https:\/\//.test(x);
export function unpackWeaponStat(p){return {attack:Math.floor(p/1000000),affinity:Math.floor(p/1000)%1000-100,slots:Math.floor(p/100)%10,defense:p%100}}
export function auditTables({data,weapons,trees,monsters,materials,reference,locations={},armorViews=null,mapReferences=null}){
 const translationSeen=new Set();
 const issues=[],summary={weapons:0,armor:0,jewels:0,skills:0,monsters:0,materials:0,compared:0,visuals:0},images=[];
 const push=(kind,code,scope,id,name,detail)=>issues.push({kind,code,scope,id:String(id),name,detail});
 const numeric=(ok,scope,id,name,detail)=>{if(!ok)push('error','stats',scope,id,name,detail)};
 const pair=(es,en,scope,id)=>{const key=scope+'|'+es+'|'+en;if(translationSeen.has(key))return;translationSeen.add(key);if(!exists(es)||!exists(en))push('warning','translation-missing',scope,id,es||en||String(id),'Falta un nombre en español o inglés.');else if(es===en)push('info','translation-same',scope,id,es,'Nombre idéntico en ambos idiomas; puede ser un nombre propio o una traducción pendiente.')};
 const pointList=(list,scope,id,name)=>numeric(Array.isArray(list)&&list.every(([s,p])=>Object.hasOwn(data.skills,s)&&integer(p,-100,100)),scope,id,name,'Puntos o identificadores de habilidad fuera de rango.');
 const addImage=(scope,id,label,urls,sprite=false)=>{const valid=urls.filter(safeURL);if(!valid.length){push('warning','visual-missing',scope,id,label,'No hay una referencia visual válida.');return}images.push({scope,id:String(id),label,urls:valid,sprite});summary.visuals++};
 for(const c of data.manifest.classes){
  const rows=weapons[c.key]||[],tree=trees[c.key],seen=new Set(),families=new Set();
  for(const w of rows){
   const id=w[0]+':'+w[1],name=w[3];summary.weapons++;
   numeric(!seen.has(id),c.key,id,name,'Identificador de nivel duplicado.');seen.add(id);
   numeric(integer(w[4],0,9999)&&integer(w[5],-100,100)&&integer(w[6],0,3)&&integer(w[7],0,999),c.key,id,name,'Ataque, afinidad, ranuras o defensa fuera de rango.');
   numeric(integer(w[11],0,11)||w[11]==='X',c.key,id,name,'Rareza no reconocida.');
   numeric(Array.isArray(w[8])&&w[8].every(e=>Array.isArray(e)&&exists(e[0])&&integer(e[1],0,999)),c.key,id,name,'Elemento o estado no válido.');
   if(w[9]?.length)numeric(Array.isArray(w[9])&&w[9].every(b=>Array.isArray(b)&&b.length===7&&b.every(n=>integer(n,0,500))),c.key,id,name,'Barra de afilado no válida.');
   const expected=reference?.[c.key]?.[w[0]]?.[w[1]];
   if(Number.isInteger(expected)){
    summary.compared++;
    if(packed(w)!==expected){const e=unpackWeaponStat(expected);push('error','reference-mismatch',c.key,id,name,'ATQ/Afinidad/Ranuras/DEF: '+[w[4],w[5],w[6],w[7]].join('/')+' · Referencia: '+[e.attack,e.affinity,e.slots,e.defense].join('/'))}
   }else if(!dummy(w))push('warning','reference-missing',c.key,id,name,'Sin estadística de referencia.');
   if(!dummy(w)){pair(w[2],w[3],c.key,id);if(!tree?.map?.[id])push('warning','recipe-missing',c.key,id,name,'Sin cruce de receta verificado.')}
   if(w[11]==='X')push('info','rarity-format',c.key,id,name,'Rareza X conservada en la tabla de origen.');
   if(w[1]===1&&!dummy(w)&&!families.has(w[0])){families.add(w[0]);const ref=weaponViewReference(c.key,w[0]);addImage(c.key,w[0],name,ref?[ref.url]:[],true)}
  }
 }
 for(const p of PARTS){const seen=new Set();for(const a of data.armors[p]||[]){summary.armor++;numeric(!seen.has(a[0]),p,a[0],a[1],'Identificador de pieza duplicado.');seen.add(a[0]);numeric(integer(a[5],0,3)&&Array.isArray(a[3])&&a[3].length===2&&a[3].every(n=>integer(n,0,9999))&&a[3][0]<=a[3][1]&&a[4]?.length===5&&a[4].every(n=>integer(n,-100,100)),p,a[0],a[1],'Ranuras, defensa o resistencias no válidas.');pointList(a[6],p,a[0],a[1]);pair(a[1],a[2],p,a[0])}}
 const decoIds=new Set();for(const d of data.decorations){summary.jewels++;numeric(!decoIds.has(d[0])&&integer(d[3],1,3),'jewels',d[0],d[1],'Identificador o ranuras de joya no válidos.');decoIds.add(d[0]);pointList(d[4],'jewels',d[0],d[1]);pair(d[1],d[2],'jewels',d[0])}
 for(const [id,s] of Object.entries(data.skills)){summary.skills++;pair(s.n,s.en,'skills',id);for(const [p,n,d] of s.active||[])if(!exists(n)||!exists(d))push('warning','translation-missing','skills',id,s.n,'Falta el nombre o la descripción de una habilidad activa.')}
 for(const m of monsters){summary.monsters++;pair(m[1],m[2],'bestiary',m[0]);if(m[3]!==1){const ref=anatomyReference(m[0]);addImage('bestiary',m[0],m[1],ref?[ref.url]:[])}if(m[4])addImage('monster-icons',m[0],m[1],['https://raw.githubusercontent.com/JoeLago/MHGUDB-iOS/master/'+m[4]])}
 for(const [id,m] of Object.entries(materials)){summary.materials++;pair(m[0],m[1],'materials',id);const icon=materialIconData(id);if(icon)addImage('material-icons',id,m[0],icon.sources);else if(!/Materials$/i.test(m[1]||''))push('info','visual-missing','material-icons',id,m[0],'No hay icono específico catalogado.')}
 for(const [id,name] of Object.entries(locations))push('info','translation-missing','locations',id,name,'La tabla de localizaciones solo conserva un idioma; falta confirmar la pareja bilingüe.');
 if(armorViews){const seen=new Set();for(const p of PARTS)for(const a of data.armors[p]||[]){const refs=[0,1].filter(g=>a[9]===2||a[9]===g).map(g=>armorViewReference(armorViews,p,a[0],g)).filter(Boolean);if(refs.length){for(const ref of refs){if(seen.has(ref.url))continue;seen.add(ref.url);addImage('armor-views',p+':'+a[0]+':'+ref.url.split('/').at(-1),a[1],[ref.url])}}else if(a[7]>0)push('info','visual-missing','armor-views',p+':'+a[0],a[1],'Sin vista de armadura verificada.');}}
 if(mapReferences)for(const [id,ref] of Object.entries(mapReferences)){const overview=mapOverviewUrl(ref);if(overview){addImage('map-views',id+':overview',ref.en,[overview]);numeric(mapOverviewPoints(ref,ref.areas||[]).length===Object.keys(ref.overview.points).length,'map-views',id,ref.en,'Marcadores de mapa fuera de rango.')}for(const area of ref.areas||[]){const url=areaImage(ref,area);if(url)addImage('map-views',id+':'+area,ref.en+' · '+area,[url]);}}
 for(const name of [...PARTS,...data.manifest.classes.map(c=>c.key),'charm','attack','defense','affinity','fire','water','thunder','ice','dragon','health','stamina','sharpness','skills','slots'])addImage('equipment-icons',name,name,iconSources(name,4));
 return {summary,issues,images};
}
export function imageScopes(images){return [...new Set(images.map(x=>x.scope))]}
export function sampleImages(images,scope='sample'){
 if(scope!=='sample'){const seen=new Set();return images.filter(x=>{if(x.scope!==scope)return false;const key=x.urls.join('|');if(seen.has(key))return false;seen.add(key);return true})}
 // One per class/category, not every remote image by default.
 return imageScopes(images).map(k=>images.find(x=>x.scope===k));
}
export function probeImage(url,{timeout=10000,sprite=false,signal}={}){
 return new Promise(resolve=>{
  if(signal?.aborted){resolve('cancelled');return}
  const img=new Image();let done=false;
  const finish=status=>{if(done)return;done=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);img.onload=img.onerror=null;img.removeAttribute('src');resolve(status)};
  const cancel=()=>finish('cancelled'),timer=setTimeout(()=>finish('timeout'),timeout);
  signal?.addEventListener('abort',cancel,{once:true});img.referrerPolicy='no-referrer';
  img.onload=()=>finish(sprite&&(!(img.naturalWidth>0)||img.naturalHeight%img.naturalWidth!==0||img.naturalHeight/img.naturalWidth<2)?'format':'ok');
  img.onerror=()=>finish('unavailable');img.src=url;
 });
}
export async function inspectImages(images,{signal,onProgress=()=>{},probe=probeImage}={}){
 const results=[];
 // Sequential requests with a pause to avoid bursting third-party hosts.
 for(const item of images){
  if(signal?.aborted)break;
  let status='unavailable';
  for(const url of item.urls){
   status=await probe(url,{sprite:item.sprite,signal});
   if(status==='ok'||status==='cancelled')break;
  }
  if(status==='cancelled')break;
  results.push({...item,status});onProgress(results.slice());
  if(results.length<images.length&&!signal?.aborted)await new Promise(r=>setTimeout(r,150));
 }
 return results;
}
