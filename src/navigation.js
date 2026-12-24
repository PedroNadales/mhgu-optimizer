export const GROUPS=[
 {id:'workshop',label:'Taller',pages:[['builder','Optimizador'],['manual','Constructor'],['compare','Comparador'],['set','Set activo']]},
 {id:'hunt',label:'Caza',pages:[['damage','Daño'],['farm','Farmeo']]},
 {id:'library',label:'Enciclopedia',pages:[['bestiary','Bestiario'],['tree','Armas'],['armor','Armaduras'],['skills','Habilidades'],['jewels','Joyas'],['materials','Materiales'],['maps','Mapas']]},
 {id:'hunter',label:'Mi cazador',pages:[['inventory','Inventario'],['saved','Sets guardados'],['transmog','Transmog']]}
];
export const groupFor=page=>GROUPS.find(g=>g.pages.some(([p])=>p===page))||GROUPS[0];
const allowed=new Set(GROUPS.flatMap(g=>g.pages.map(([p])=>p)));
export function parseRoute(hash){
 try{const [path='',query='']=hash.replace(/^#\/?/,'').split('?');const p=new URLSearchParams(query),page=path==='catalog'?'skills':allowed.has(path)?path:'builder';return {page,kind:p.get('class')||'',id:p.get('id')||'',level:p.get('level')||'',part:p.get('part')||'',set:p.get('s')||'',area:p.get('area')||'',material:p.get('material')||'',rank:p.get('rank')||''};}catch{return {page:'builder',kind:'',id:'',level:'',part:'',set:'',area:'',material:'',rank:''}}
}
export function routeHash(page,params={}){
 const q=new URLSearchParams(Object.entries(params).filter(([,v])=>v!=null&&v!==''));return '#/'+(allowed.has(page)?page:'builder')+(q.size?'?'+q:'');
}
