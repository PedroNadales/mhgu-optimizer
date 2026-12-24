export const ranks=['LR','HR','G'],methods=['Gather','Mine','Bug'];
export const mapSource=(references,id)=>references?.[+id>=101?+id-100:id];
export const areaName=a=>a===0?'Campamento':a===99?'Zona secreta':'Zona '+a;
export const areaId=x=>x==='Base Camp'?0:x==='Secret'?99:typeof x==='string'&&x.startsWith('Area ')?Number(x.slice(5)):x==null||x===''?null:Number(x);
export const areaImage=(ref,area)=>ref?.areas?.includes(area)?'https://thehunterpedia.com/images/monster-hunter-generations-ultimate/'+ref.slug+'-'+(area+1)+'-map-monster-hunter-generations-ultimate.webp':null;
export function gatheringRows(all,id,{rank='',method='',material=null,area=null}={}){
 return (all?.[id]||[]).filter(r=>(rank===''||ranks[r[1]]===rank)&&(method===''||methods[r[3]]===method)&&(material==null||r[0]===+material)&&(area==null||r[2]===+area));
}
export function mapAreas(ref,all,id){return [...new Set([...(ref?.areas||[]),...(all?.[id]||[]).map(r=>r[2])])].sort((a,b)=>a-b)}
export function materialAreas(all,id,filter){const result={};for(const r of gatheringRows(all,id,filter)){(result[r[2]]??=new Set()).add(r[0])}return result}
const overviewBase='https://raw.githubusercontent.com/jestar719/mhgu/fb8878ea2e0ff4c2848d7d9599ceb2f1279700ff/app/src/main/assets/mhxx/images/map/';
export function mapOverviewUrl(ref){const file=ref?.overview?.file;return typeof file==='string'&&/^[a-z0-9_]+\.gif$/.test(file)?overviewBase+file:null}
export function mapOverviewPoints(ref,areas){
 return areas.flatMap(area=>{const xy=ref?.overview?.points?.[area];return Array.isArray(xy)&&xy.length===2&&xy.every(n=>Number.isFinite(n)&&n>=0&&n<=100)?[{area,x:xy[0],y:xy[1]}]:[]});
}
