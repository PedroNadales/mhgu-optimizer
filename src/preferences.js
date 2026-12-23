export const THEMES=['ember','jade','frost','violet'];
export const DEFAULT_PREFERENCES=Object.freeze({language:'es',theme:'ember',density:'comfortable',motion:'system'});
export function normalizePreferences(value){
 const v=value&&typeof value==='object'?value:{};
 return {language:['es','en'].includes(v.language)?v.language:'es',theme:THEMES.includes(v.theme)?v.theme:'ember',density:['comfortable','compact'].includes(v.density)?v.density:'comfortable',motion:['system','reduced'].includes(v.motion)?v.motion:'system'};
}
export function readPreferences(storage=globalThis.localStorage){
 try{return normalizePreferences(JSON.parse(storage.getItem('forge-preferences')))}catch{return {...DEFAULT_PREFERENCES}}
}
export function applyPreferences(p,root=document.documentElement){
 root.lang=p.language;root.dataset.theme=p.theme;root.dataset.density=p.density;root.dataset.motion=p.motion;
}
