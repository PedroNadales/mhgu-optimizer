import {useSyncExternalStore} from 'react';
import {decodeArmor,localFiles} from './armor-arc.js';

// File objects stay in this tab, outside the serialized hunter profile.
let collection=new Map();
const listeners=new Set(),cache=new Map();
const subscribe=fn=>{listeners.add(fn);return ()=>listeners.delete(fn)};
export const useArmorFiles=()=>useSyncExternalStore(subscribe,()=>collection);
export function connectArmor(files,weapons=false){
 const next=localFiles(files);
 if(files.length){
  if(![...next.keys()].some(k=>k.startsWith('weapon:')===weapons&&!k.endsWith(':face')))return false;
  // Replacing either folder preserves the other selection.
  for(const [key,file] of collection)if(key.startsWith('weapon:')!==weapons&&!next.has(key))next.set(key,file);
 }
 collection=next;cache.clear();listeners.forEach(fn=>fn());
 return true;
}
export function readPiece(file){
 if(!cache.has(file)){
  if(cache.size>=14)cache.delete(cache.keys().next().value);
  cache.set(file,decodeArmor(file).catch(error=>{cache.delete(file);throw error}));
 }
 return cache.get(file);
}
