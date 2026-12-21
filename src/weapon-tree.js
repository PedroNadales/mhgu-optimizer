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

// A weapon series owns its numbered levels. Real branch edges retain the exact
// originating parent level; internal upgrades are no longer visual branches.
export function groupWeaponTree(tree){
 const groups={},membership={};
 for(const n of Object.values(tree.nodes)){
  const id=n.weapon?'w'+n.weapon[0]:'n'+n.id;
  (groups[id]??={id,levels:[],children:[],parent:null,from:null,to:null}).levels.push(n.id);
  membership[n.id]=id;
 }
 for(const g of Object.values(groups)){
  g.levels.sort((a,b)=>(tree.nodes[a].weapon?.[1]||0)-(tree.nodes[b].weapon?.[1]||0));
  g.name=tree.nodes[g.levels[0]].name.replace(/\s+\d+$/,'');
  for(const id of g.levels){
   const p=tree.nodes[id].parent,other=membership[p];
   if(other&&other!==g.id){g.parent=other;g.from=p;g.to=id;groups[other].children.push(g.id);break;}
  }
 }
 for(const g of Object.values(groups))g.children.sort((a,b)=>(tree.nodes[groups[a].from]?.weapon?.[1]||0)-(tree.nodes[groups[b].from]?.weapon?.[1]||0)||groups[a].name.localeCompare(groups[b].name,'es'));
 return {groups,membership,roots:Object.values(groups).filter(g=>!g.parent).map(g=>g.id).sort((a,b)=>groups[a].name.localeCompare(groups[b].name,'es'))};
}
export function craftingRoute(tree,id,startId){
 const chain=lineage(tree,id);
 const starts=chain.filter(id=>Object.entries(tree.nodes[id].recipes).some(([k,v])=>k.startsWith('Create')&&v.length));
 const start=starts.includes(startId)?startId:starts.at(-1)||chain[0];
 return {starts,start,steps:chain.slice(Math.max(0,chain.indexOf(start))).map((id,i)=>{
  const n=tree.nodes[id],recipes=Object.entries(n.recipes).filter(([k,v])=>v.length&&(i===0?k.startsWith('Create'):k==='Improve'));
  return {id,node:n,recipes};
 })};
}
export const isPointMaterial=names=>/^(LR|HR|G) .+ Materials$/i.test(names?.[1]||'');
export function materialLabel(names,id){if(!names)return 'Material '+id;if(!isPointMaterial(names))return names[0];const [rank,...rest]=names[0].split(' ');return 'Materiales '+rest.slice(0,-1).join(' ')+' · '+({LR:'bajo',HR:'alto',G:'G'}[rank]||rank)}
