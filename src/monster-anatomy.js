import reference from './monster-anatomy-index.json' with {type:'json'};

// Coordinates refer to visible anatomical landmarks on the credited public
// reference view, not collision-volume boundaries or extracted hitboxes.
export const anatomyReference=id=>reference[id]||null;
export const HZ_METRICS=['Corte','Impacto','Disparo','Fuego','Agua','Hielo','Rayo','Dragón'];
export function splitZone(label){
 const index=label.indexOf(' (');
 return index<0?{part:label,state:''}:{part:label.slice(0,index),state:label.slice(index+2).replace(/\)$/,'')};
}
export function groupZones(zones){
 const byPart=new Map();
 zones.forEach((zone,i)=>{
  const {part,state}=splitZone(zone[0]);
  if(!byPart.has(part))byPart.set(part,{part,rows:[]});
  byPart.get(part).rows.push({zone,i,state});
 });
 return [...byPart.values()];
}
export function activeZone(group,selected){
 return group?.rows.find(r=>r.i===selected)||group?.rows.find(r=>!r.state)||group?.rows[0];
}
export function weaknessTier(value,metric){
 if(value==null||value<0)return 'unknown';
 return value>=(metric<3?45:20)?'high':value>=(metric<3?25:10)?'medium':'low';
}
