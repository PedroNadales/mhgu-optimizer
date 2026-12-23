import {dataTranslation} from './locale-data.js';
import skillNames from './skill-en.json' with {type:'json'};
import dictionary from './ui-en.json' with {type:'json'};
let locale='es', game={};
export function setLanguage(language,gameDictionary={}){
 locale=language==='en'?'en':'es'; game=gameDictionary;
}
export const getLanguage=()=>locale;
const lookup=s=>Object.hasOwn(dictionary,s)?dictionary[s]:Object.hasOwn(game,s)?game[s]:Object.hasOwn(skillNames,s)?skillNames[s]:dataTranslation(s);
const prefixes=[
 ['Cargando vista de ','Loading view of '],['Vista de referencia de ','Reference view of '],['Vista ampliada de ','Expanded view of '],['Vista rotatoria de ','Rotating view of '],
 ['Contraer ','Collapse '],['Expandir ','Expand '],['Quitar ','Remove '],['Buscar ','Search '],['Habilidad ','Skill '],
 ['Guardado · ','Saved · '],['Set seleccionado · ','Selected set · '],['Constructor manual · ','Manual builder · '],
 ['Mi inventario · ','My inventory · '],['Potencial teórico · ','Theoretical potential · '],['No se pudo cargar ','Could not load '],
 ['Las joyas superan las ranuras de ','Decorations exceed the slots of '],['Materiales ','Materials '],['Desde ','From '],['Personaje ','Character '],
 ['Monstruo ','Monster '],['Conseguidos ','Obtained '],['Receta ','Recipe '],['Sin mejoras ','Without upgrades '],['Base ','Base '],['Zona ','Area '],['Nivel ','Level '],['Rareza ','Rarity '],['Puntos de ','Points in '],['Artillería +','Artillery +'],['Datos inválidos en la copia: ','Invalid backup data: '],['Faltan datos en la copia: ','Backup data missing: '],['Copia este enlace: ','Copy this link: '],['ATQ/Afinidad/Ranuras/DEF: ','ATK/Affinity/Slots/DEF: '],['Referencia: ','Reference: '],['Para: ','For: ']
];
const suffixes=[[' ranuras libres',' free slots'],[' ranuras necesarias',' slots required'],[' ranuras ocupadas',' occupied slots'],[' ranuras',' slots'],[' talismanes disponibles',' available charms'],[' talismanes',' charms'],[' resultados',' results'],[' habilidades activas',' active skills'],[' materiales distintos',' distinct materials'],[' ATQ final',' final ATK'],[' ATQ',' ATK'],[' ataque',' attack'],['% afinidad','% affinity'],[' grados',' degrees'],[' ocupadas',' used'],[' libres',' free']];
export function translate(value,depth=0,language=locale){
 if(language!=='en'||typeof value!=='string'||!value.trim()||depth>5)return value;
 const text=value.trim(),pad1=value.match(/^\s*/)[0],pad2=value.match(/\s*$/)[0];
 let out=lookup(text);
 if(out==null&&text.includes('Usa las flechas izquierda y derecha para girar.'))out=translate(text.replace(' Usa las flechas izquierda y derecha para girar.',''),depth+1,language)+' Use the left and right arrow keys to rotate.';
 if(out==null&&/^\d+ ranuras, \d+ ocupadas$/.test(text))out=text.replace(' ranuras, ',' slots, ').replace(' ocupadas',' used');
 if(out==null&&/^RC \d+$/.test(text))out=text.replace('RC ','HR ');
 if(out==null&&text.endsWith('.')&&lookup(text.slice(0,-1)))out=lookup(text.slice(0,-1))+'.';
 if(out==null&&text.includes(' · ')){
  out=text.split(' · ').map(s=>translate(s,depth+1,language)).join(' · ');
 }
 if(out==null){
  const m=text.match(/^(.*?)\s+(\d+)(★|%|°)?$/);
  if(m&&lookup(m[1]))out=lookup(m[1])+' '+m[2]+(m[3]||'');
 }
 if(out==null){
  for(const [a,b] of prefixes){if(text.startsWith(a)&&text.length>a.length){out=b+translate(text.slice(a.length),depth+1,language);break}}
 }
 if(out==null){
  for(const [a,b] of suffixes){if(text.endsWith(a)&&text.length>a.length){out=translate(text.slice(0,-a.length),depth+1,language)+b;break}}
 }
 return out==null?value:pad1+out+pad2;
}
export const bilingualText=s=>String(s??'')+' '+translate(String(s??''),0,'en');
