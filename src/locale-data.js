const names=new Map(),ambiguous=new Set();
export function dataTranslation(s){return ambiguous.has(s)?null:names.get(s)??null}
export function registerName(es,en){
 if(typeof es!=='string'||typeof en!=='string'||!es.trim()||!en.trim()||es===en)return;
 if(names.has(es)&&names.get(es)!==en){ambiguous.add(es);return}
 names.set(es,en);
}
export function registerData(file,value){
 const pair=(a,b)=>registerName(a,b);
 if(file==='skills'){for(const s of Object.values(value.skills))pair(s.n,s.en)}
 else if(/^weapon-[a-z_]+-\d+$/.test(file)){for(const w of value){pair(w[2],w[3]);pair(w[2]+' '+w[1],w[3]+' '+w[1])}}
 else if(file==='decorations'||/^armor-[a-z]+-\d+$/.test(file)||file==='bestiary-index'||file==='damage-monsters'){for(const row of value)pair(row[1],row[2])}
 else if(file==='farm-materials'||file==='bestiary-items'){for(const row of Object.values(value))pair(row[0],row[1])}
 else if(file==='farm-reference'){for(const row of [...Object.values(value.monsters),...Object.values(value.quests)])pair(row[0],row[1])}
 return value;
}
