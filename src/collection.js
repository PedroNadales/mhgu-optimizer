import {PARTS} from './data.js';
export const uniqueId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
export const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
export const meta=s=>({folder:typeof s.folder==='string'?s.folder:'',tags:Array.isArray(s.tags)?s.tags:[],notes:typeof s.notes==='string'?s.notes:'',favorite:!!s.favorite,createdAt:s.createdAt||(typeof s.id==='number'&&s.id>0?new Date(s.id).toISOString():''),updatedAt:s.updatedAt||s.createdAt||'',history:Array.isArray(s.history)?s.history:[]});
const trim=(v,n)=>String(v??'').trim().slice(0,n);
export function editSavedSet(s,patch,action='edited',now=new Date().toISOString()){
 const old=meta(s),updated={...s,...old};
 if(Object.hasOwn(patch,'name'))updated.name=trim(patch.name,120)||s.name;
 if(Object.hasOwn(patch,'folder'))updated.folder=trim(patch.folder,80);
 if(Object.hasOwn(patch,'tags'))updated.tags=[...new Set((Array.isArray(patch.tags)?patch.tags:String(patch.tags).split(',')).map(t=>trim(t,35)).filter(Boolean))].slice(0,12);
 if(Object.hasOwn(patch,'notes'))updated.notes=trim(patch.notes,1500);
 if(Object.hasOwn(patch,'favorite'))updated.favorite=!!patch.favorite;
 return {...updated,createdAt:old.createdAt||now,updatedAt:now,history:[{action,at:now},...old.history].slice(0,30)};
}
export function newSavedSet(result,targets,name,now=new Date().toISOString(),id=uniqueId()){return {id,name:trim(name,120)||'Set',result,targets,folder:'',tags:[],notes:'',favorite:false,createdAt:now,updatedAt:now,history:[{action:'created',at:now}]}}
export function duplicateSavedSet(s,name,now=new Date().toISOString(),id=uniqueId()){return {...s,...meta(s),id,name:trim(name,120)||s.name,createdAt:now,updatedAt:now,history:[{action:'duplicated',at:now}]} }
export function filterSavedSets(saved,{query='',folder='',favorites=false,sort='updated',weaponClass=''}={}){
 const q=norm(query);return saved.filter(s=>{const m=meta(s);return (!favorites||m.favorite)&&(folder===''||folder==='__none__'&&!m.folder||m.folder===folder)&&(!weaponClass||s.result?.weaponClass===weaponClass)&&(!q||norm([s.name,m.folder,...m.tags,m.notes,s.result?.items?.[5]?.name,s.result?.weapon?.[3],...Object.values(s.result?.activated||{}).map(a=>a.name)].join(' ')).includes(q))}).sort((a,b)=>{if(sort==='name')return a.name.localeCompare(b.name);if(sort==='defense')return (b.result?.defense||0)-(a.result?.defense||0);const time=s=>Date.parse(meta(s).updatedAt||meta(s).createdAt)||0;return time(b)-time(a)})
}
export const emptyLook=(gender=0,id=uniqueId())=>({id,name:'',gender,pieces:Object.fromEntries(PARTS.map(p=>[p,null])),notes:'',baseSetId:null});
export const appearanceAllowed=(a,gender)=>!!a&&a[7]>0&&(a[9]===2||a[9]===gender)&&!/^DUMMY/i.test(a[2]);
export function cleanLook(look,data){const g=look?.gender===1?1:0;return {...emptyLook(g,look?.id||uniqueId()),...look,gender:g,pieces:Object.fromEntries(PARTS.map(p=>{const id=look?.pieces?.[p];return [p,data.armors[p].some(a=>a[0]===id&&appearanceAllowed(a,g))?id:null]}))}}
export function lookFromSet(s,data,gender=0){const items=s?.result?.items||[],restricted=items.slice(0,5).find(x=>x.a&&x.a[9]!==2)?.a?.[9];const look=emptyLook(restricted??gender);if(s.result?.weaponClass&&s.result.weapon?.[0])look.visualWeapon={type:s.result.weaponClass,id:s.result.weapon[0]};look.baseSetId=s.id;look.name=s.name;PARTS.forEach((p,i)=>look.pieces[p]=items[i]?.a?.[0]??null);return cleanLook(look,data)}
export function armorViewReference(index,part,id,gender){const page=index?.parts?.[part]?.[id];if(!page)return null;const model=index.sets?.[page]?.[gender===1?1:0];if(!model)return null;return {page:'https://mhgu.kiranico.com/armor/'+page,url:'https://cdn.kiranico.net/file/kiranico/mhgu-web/image/'+(gender===1?'f':'m')+'_armor'+model+'_rotate.png',pageId:page}}
