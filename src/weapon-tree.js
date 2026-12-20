// The relationship is the database parent_id, not a guessed name or level.
export function makeWeaponTree(table,rows){
 const nodes=Object.fromEntries(Object.entries(table?.nodes||{}).map(([id,n])=>[id,{id,name:n[0],parent:String(n[1]||''),recipes:n[2]||{},children:[],weapon:null}]));
 const unmapped=[];
 for(const w of rows){
  const id=String(table?.map?.[w[0]+':'+w[1]]||'');
  if(nodes[id])nodes[id].weapon=w;else unmapped.push(w);
 }
 const roots=[];
 for(const n of Object.values(nodes)){
  if(n.parent&&nodes[n.parent]&&n.parent!==n.id){
   // A bad upstream cycle must not make the UI recurse forever.
   let p=n.parent,seen=new Set([n.id]),cycle=false;
   while(nodes[p]){if(seen.has(p)){cycle=true;break;}seen.add(p);p=nodes[p].parent;}
   if(!cycle){nodes[n.parent].children.push(n.id);continue;}
  }
  n.parent='';roots.push(n.id);
 }
 const sort=(a,b)=>nodes[a].name.localeCompare(nodes[b].name,'es',{numeric:true});
 roots.sort(sort);for(const n of Object.values(nodes))n.children.sort(sort);
 return {nodes,roots,unmapped};
}
export function lineage(tree,id){
 const ids=[],seen=new Set();
 while(tree.nodes[id]&&!seen.has(id)){seen.add(id);ids.unshift(id);id=tree.nodes[id].parent;}
 return ids;
}
export function descendants(tree,id){
 const out=[],seen=new Set();
 function visit(x){if(seen.has(x)||!tree.nodes[x])return;seen.add(x);out.push(x);tree.nodes[x].children.forEach(visit);}
 visit(id);return out;
}
