import {normalizePreferences,DEFAULT_PREFERENCES} from './preferences.js';
import {PARTS} from './data.js';
import {FIT_LIMITS} from './outfit-preview.js';
const keys=['saved','manual','characters','character','manual-draft','builder-settings','assist','farm-stock','farm-plans','preferences','looks','look-draft'];
const optionalKeys=new Set(['looks','look-draft']);
export const BACKUP_KEYS=Object.freeze(keys);
export const MAX_BACKUP_BYTES=16*1024*1024;
const classes=['great_sword','long_sword','sword_and_shield','dual_blades','hammer','hunting_horn','lance','gunlance','switch_axe','charge_blade','insect_glaive','bow','light_bowgun','heavy_bowgun'];
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const int=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isInteger(n)&&n>=min&&n<=max;
const text=(s,max=500)=>typeof s==='string'&&s.length<=max;
const array=(x,max,fn)=>Array.isArray(x)&&x.length<=max&&x.every(fn);
const slots=n=>int(n,0,3);
const points=x=>array(x,205,p=>Array.isArray(p)&&p.length===2&&int(p[0],1,205)&&int(p[1],-100,100));
const charm=x=>record(x)&&text(x.id,200)&&slots(x.slots)&&array(x.skills,2,p=>Array.isArray(p)&&p.length===2&&int(p[0],1,205)&&int(p[1],-100,100));
const jewel=x=>Array.isArray(x)&&x.length>=6&&int(x[0],1)&&text(x[1])&&text(x[2])&&int(x[3],1,3)&&points(x[4]);
const armor=(x,p)=>x===null||Array.isArray(x)&&x.length>=10&&int(x[0],1)&&text(x[1])&&text(x[2])&&Array.isArray(x[3])&&x[3].length===2&&x[3].every(n=>int(n,0,9999))&&Array.isArray(x[4])&&x[4].length===5&&x[4].every(n=>int(n,-100,100))&&slots(x[5])&&points(x[6])&&int(x[7],0,11)&&['A','B','G'].includes(x[8])&&int(x[9],0,2);
const weapon=x=>x===null||Array.isArray(x)&&x.length>=12&&int(x[0],1)&&int(x[1],1,99)&&text(x[2])&&text(x[3])&&int(x[4],0,9999)&&int(x[5],-100,100)&&slots(x[6])&&int(x[7],0,9999)&&Array.isArray(x[8])&&Array.isArray(x[9])&&text(x[10])&&(int(x[11],0,11)||x[11]==='X');
const target=x=>record(x)&&int(x.id,1,205)&&int(x.points,1,100)&&typeof x.optional==='boolean';
const item=(x,i)=>record(x)&&text(x.name)&&slots(x.slots)&&points(x.skills)&&int(x.factor,1,5)&&array(x.jewels,3,jewel)&&x.jewels.reduce((s,j)=>s+j[3],0)<=x.slots&&(i>=5||armor(x.a??null));
const numericMap=(x,max=99999999)=>record(x)&&Object.entries(x).every(([k,v])=>/^\d+$/.test(k)&&int(v,0,max));
function result(r){
 return record(r)&&(!r.weaponClass||classes.includes(r.weaponClass))&&(!r.weapon||weapon(r.weapon))&&Array.isArray(r.items)&&r.items.length===7&&r.items.every(item)&&record(r.matrix)&&Object.values(r.matrix).every(v=>Array.isArray(v)&&v.length===7&&v.every(n=>int(n,-9999,9999)))&&record(r.totals)&&Object.values(r.totals).every(v=>int(v,-9999,9999))&&record(r.activated)&&Object.values(r.activated).every(v=>record(v)&&int(v.points,-9999,9999)&&text(v.name)&&text(v.desc??'',3000))&&int(r.defense,0,99999)&&int(r.freeSlots,0,21)&&Array.isArray(r.res)&&r.res.length===5&&r.res.every(v=>int(v,-999,999))&&(!r.charm||charm(r.charm));
}
function draft(d){
 return record(d)&&classes.includes(d.weaponClass)&&weapon(d.weapon)&&[0,1].includes(d.gender)&&Array.isArray(d.armor)&&d.armor.length===5&&d.armor.every(armor)&&charm(d.charm)&&Array.isArray(d.jewels)&&d.jewels.length===7&&d.jewels.every(js=>array(js,3,jewel));
}
const character=c=>record(c)&&text(c.name,200)&&int(c.rank,0,65535)&&int(c.slot,1,3)&&array(c.charms,2000,charm)&&array(c.armor,2000,a=>record(a)&&PARTS.includes(a.part)&&int(a.id,1)&&int(a.level,1,32))&&array(c.weapons,2000,w=>record(w)&&int(w.kind,7,21)&&int(w.id,1)&&int(w.level,1,32))&&numericMap(c.jewels);
const nullable=(v,f)=>v===null||f(v);
const previewFit=x=>record(x)&&Object.entries(x).every(([k,v])=>Object.hasOwn(FIT_LIMITS,k)&&int(v,...FIT_LIMITS[k]));
const look=x=>record(x)&&(text(x.id,200)||int(x.id))&&text(x.name,120)&&[0,1].includes(x.gender)&&record(x.pieces)&&Object.keys(x.pieces).length===5&&PARTS.every(p=>Object.hasOwn(x.pieces,p)&&(x.pieces[p]===null||int(x.pieces[p],1)))&&text(x.notes??'',1500)&&(x.baseSetId==null||text(x.baseSetId,200)||int(x.baseSetId))&&(x.updatedAt==null||text(x.updatedAt,50))&&(x.visualWeapon==null||(record(x.visualWeapon)&&classes.includes(x.visualWeapon.type)&&int(x.visualWeapon.id,0,1000)))&&(x.previewFit==null||previewFit(x.previewFit));
const savedMeta=s=>(s.folder==null||text(s.folder,80))&&(s.notes==null||text(s.notes,1500))&&(s.tags==null||array(s.tags,12,t=>text(t,35)))&&(s.favorite==null||typeof s.favorite==='boolean')&&(s.createdAt==null||text(s.createdAt,50))&&(s.updatedAt==null||text(s.updatedAt,50))&&(s.history==null||array(s.history,30,h=>record(h)&&['created','edited','favorite','duplicated'].includes(h.action)&&text(h.at,50)));
const valid={
 saved:x=>array(x,10000,s=>record(s)&&(int(s.id)||text(s.id,200))&&text(s.name)&&result(s.result)&&array(s.targets||[],205,target)&&savedMeta(s)),
 looks:x=>array(x,10000,l=>look(l)&&l.name.trim().length>0),'look-draft':look,
 manual:x=>array(x,10000,charm),characters:x=>array(x,3,character),character:x=>int(x,0,2),'manual-draft':draft,
 'builder-settings':x=>record(x)&&classes.includes(x.weaponClass)&&Array.isArray(x.weapon)&&x.weapon.length===2&&int(x.weapon[0],1)&&int(x.weapon[1],1,99)&&int(x.rank,1,13)&&int(x.village,0,10)&&[0,1].includes(x.gender)&&array(x.targets,205,target)&&typeof x.preventNegative==='boolean'&&['defense','slots'].includes(x.goal),
 assist:x=>record(x)&&record(x.locked)&&Object.entries(x.locked).every(([k,v])=>PARTS.includes(k)&&(v==null||int(v,1)))&&record(x.excluded)&&Object.entries(x.excluded).every(([k,v])=>PARTS.includes(k)&&array(v,10000,n=>int(n,1)))&&array(x.monsters,10000,n=>int(n,1))&&typeof x.suggest==='boolean',
 'farm-stock':x=>numericMap(x,9999),
 'farm-plans':x=>record(x)&&Object.entries(x).every(([k,v])=>text(k,3000)&&record(v)&&(v.start==null||int(v.start,0,100))&&(v.choices==null||record(v.choices)&&Object.values(v.choices).every(s=>text(s,80)))&&(v.completed==null||record(v.completed)&&Object.values(v.completed).every(b=>typeof b==='boolean'))),
 preferences:x=>record(x)&&Object.entries(normalizePreferences(x)).every(([k,v])=>x[k]===v)
};
function checkTree(x,depth=0){
 if(depth>32)throw Error('La copia contiene una estructura demasiado profunda.');
 if(x===null||['boolean','string'].includes(typeof x))return;
 if(typeof x==='number'&&Number.isFinite(x))return;
 if(!x||typeof x!=='object')throw Error('La copia contiene datos no válidos.');
 for(const k of Object.keys(x)){
  if(['__proto__','prototype','constructor'].includes(k))throw Error('La copia contiene una clave no permitida.');
  checkTree(x[k],depth+1);
 }
}
export function makeBackup(storage,now=new Date()){
 const data=Object.fromEntries(keys.map(k=>[k,storage.getItem('forge-'+k)==null?null:JSON.parse(storage.getItem('forge-'+k))]));
 if(data.preferences==null)data.preferences={...DEFAULT_PREFERENCES};
 return {format:'forge-mhgu-backup',version:1,createdAt:now.toISOString(),data};
}
export function validateBackup(input){
 if(typeof input==='string'){if(input.length>MAX_BACKUP_BYTES)throw Error('La copia es demasiado grande.');try{input=JSON.parse(input)}catch{throw Error('El archivo no contiene JSON válido.')}}
 if(!record(input)||input.format!=='forge-mhgu-backup'||input.version!==1||!record(input.data))throw Error('Formato de copia no compatible.');
 checkTree(input);
 if(Object.keys(input.data).some(k=>!keys.includes(k)))throw Error('La copia contiene datos desconocidos.');
 const data={};
 for(const k of keys){
  if(!Object.hasOwn(input.data,k)){if(optionalKeys.has(k))continue;throw Error('Faltan datos en la copia: '+k);}
  const v=input.data[k];
  if(!nullable(v,valid[k]))throw Error('Datos inválidos en la copia: '+k);
  data[k]=v;
 }
 const chars=data.characters||[];
 if((data.character??0)>=Math.max(1,chars.length))throw Error('Personaje seleccionado no válido.');
 return {format:input.format,version:1,createdAt:text(input.createdAt,50)?input.createdAt:'',data};
}
export function backupSummary(backup){
 const d=backup.data;
 return {sets:d.saved?.length||0,chars:d.characters?.length||0,charms:(d.manual?.length||0)+(d.characters||[]).reduce((sum,c)=>sum+c.charms.length,0),plans:Object.keys(d['farm-plans']||{}).length,looks:d.looks?.length||0};
}
export function restoreBackup(storage,input){
 const b=validateBackup(input),old=new Map(keys.map(k=>[k,storage.getItem('forge-'+k)]));
 try{
  for(const k of keys){if(!Object.hasOwn(b.data,k))continue;const key='forge-'+k,v=b.data[k];if(v===null)storage.removeItem(key);else storage.setItem(key,JSON.stringify(v))}
 }catch(e){
  for(const [k,v] of old)try{const key='forge-'+k;if(v===null)storage.removeItem(key);else storage.setItem(key,v)}catch{}
  throw Error('No se pudo restaurar la copia. Comprueba el espacio de almacenamiento del navegador.');
 }
 return backupSummary(b);
}
