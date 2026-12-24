import {registerData} from './locale-data.js';
export const PARTS=['head','chest','arms','waist','legs'];
export const PART_NAMES=['Cabeza','Pecho','Brazos','Cintura','Piernas'];
export const CLASSES=['Gran espada','Espada larga','Espada y escudo','Espadas dobles','Martillo','Cornamusa','Lanza','Lanza pistola','Hacha espada','Hacha cargada','Glaive insecto','Arco','Ballesta ligera','Ballesta pesada'];
const cache=new Map();
export async function fetchData(file){
  if(!cache.has(file))cache.set(file,fetch(import.meta.env.BASE_URL+'data/'+file+'.json'+(file==='maps-reference'?'?v=2':'')).then(r=>{if(!r.ok)throw Error('No se pudo cargar '+file);return r.json().then(data=>registerData(file,data));}).catch(e=>{cache.delete(file);throw e;}));
  return cache.get(file);
}
const extraClasses=new Set(['light_bowgun','heavy_bowgun','hunting_horn','bow','gunlance','insect_glaive']);
export async function loadWeapons(c){
  const [shards,extra]=await Promise.all([Promise.all(Array.from({length:c.chunks},(_,i)=>fetchData('weapon-'+c.key+'-'+i))),extraClasses.has(c.key)?fetchData('extra-'+c.key).catch(()=>({})):Promise.resolve({})]);
  return shards.flat().map(w=>extra[w[0]+':'+w[1]]?[...w,extra[w[0]+':'+w[1]]]:w);
}
export async function loadData(){
  const [manifest,s,decorations,charms]=await Promise.all(['manifest','skills','decorations','charms'].map(fetchData));
  const armors=Object.fromEntries(await Promise.all(PARTS.map(async p=>[p,(await Promise.all(Array.from({length:manifest.armor[p]},(_,i)=>fetchData('armor-'+p+'-'+i)))).flat()])));
  return {manifest,...s,decorations,charms,armors};
}
