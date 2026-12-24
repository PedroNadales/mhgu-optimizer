import {PARTS} from './data.js';
import {armorViewReference} from './collection.js';
export const DEFAULT_FIT=Object.freeze({head:38,shoulder:45,waist:55,legs:67,arms:38});
export const FIT_LIMITS=Object.freeze({head:[28,45],shoulder:[34,51],waist:[46,64],legs:[57,80],arms:[29,45]});
export function normalizeFit(fit){
 const clean={};for(const [key,[lo,hi]] of Object.entries(FIT_LIMITS)){const n=fit?.[key];clean[key]=Number.isFinite(n)?Math.min(hi,Math.max(lo,Math.round(n))):DEFAULT_FIT[key]}
 clean.shoulder=Math.max(clean.head+2,clean.shoulder);clean.waist=Math.max(clean.shoulder+2,clean.waist);clean.legs=Math.max(clean.waist+3,clean.legs);
 return clean;
}
function polygon(points){return 'polygon('+points.map(([x,y])=>x+'% '+y+'%').join(',')+')'}
// These regions are editable cuts of already published whole-set renders.
// They deliberately don't claim to be isolated meshes or exact armor boundaries.
export function outfitMasks(fit){
 const {head:h,shoulder:s,waist:w,legs:l,arms:a}=normalizeFit(fit),r=100-a,hip=Math.max(22,a-6),hr=100-hip;
 return {
  head:[polygon([[0,0],[100,0],[100,h],[0,h]])],
  chest:[polygon([[0,h],[100,h],[100,s],[r,s],[r,w],[a,w],[a,s],[0,s]])],
  arms:[polygon([[0,s],[a,s],[a,w],[hip,l],[0,l]]),polygon([[r,s],[100,s],[100,l],[hr,l],[r,w]])],
  waist:[polygon([[a,w],[r,w],[hr,l],[hip,l]])],
  legs:[polygon([[0,l],[100,l],[100,100],[0,100]])]
 };
}
export function outfitReferences(index,selected,gender){
 return PARTS.map((part,i)=>({part,piece:selected[i]||null,ref:selected[i]?armorViewReference(index,part,selected[i][0],gender):null}));
}
export function uniformReference(entries){return entries.length===5&&entries.every(x=>x.piece&&x.ref&&x.ref.url===entries[0].ref?.url)?entries[0].ref:null}
export function spriteGeometry(width,height){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)return null;
 if(height>width&&height%width===0&&height/width<=180)return {count:height/width,direction:'vertical'};
 if(width>height&&width%height===0&&width/height<=180)return {count:width/height,direction:'horizontal'};
 if(width===height)return {count:1,direction:'single'};
 return null;
}
