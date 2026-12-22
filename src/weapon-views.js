import references from './weapon-views-index.json' with {type:'json'};

// Model references are scoped by the database's class and series ID. A single
// Kiranico reference belongs to a series, not an individual upgrade level.
export function weaponViewReference(weaponClass,seriesId){
 const entry=references.classes[weaponClass]?.[String(seriesId)];
 if(!entry)return null;
 const [name,model,pageId]=entry;
 return {
  name,
  model,
  page:pageId?'https://mhgu.kiranico.com/weapon/'+pageId:references.sources[weaponClass],
  sourceLabel:pageId?'Kiranico':'Catálogo de modelos',
  url:'https://cdn.kiranico.net/file/kiranico/mhgu-web/images/rotate/'+model+'_rotate.webp',
  frames:60,
 };
}
export function spriteFrameCount(width,height){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<=0||height%width!==0)return null;
 const count=height/width;
 return count>=2&&count<=180?count:null;
}
export function wrapFrame(frame,count){
 const n=Math.max(1,count||1);
 return ((Math.round(frame)%n)+n)%n;
}
export function spriteTop(frame,count){
 return -100*wrapFrame(frame,count);
}
export function frameAngle(frame,count){
 return Math.round(360*wrapFrame(frame,count)/Math.max(1,count||1));
}
