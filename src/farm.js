import {PARTS} from './data.js';
// Build a list of independent equipment steps. No recipes inferred from unknown names.
export function buildFarmSteps(r,tables){
 const out=[];
 function add(key,label,node,preferred='Create',count=1){
  const recipes=node?.[2]||{};
  const variants=Object.entries(recipes).filter(([k,v])=>v.length&&k.startsWith(preferred));
  out.push({key,label,count,variants});
 }
 for(let i=0;i<5;i++){const it=r.items[i];if(it?.a)add('armor-'+PARTS[i]+'-'+it.a[0],it.name,tables.armor[PARTS[i]]?.[it.a[0]]);}
 const jewels=new Map();
 for(const it of r.items)for(const j of it.jewels||[]){const old=jewels.get(j[0]);jewels.set(j[0],{j,count:(old?.count||0)+1});}
 for(const [id,{j,count}] of jewels)add('jewel-'+id,j[1],tables.jewels[id],'Create',count);
 const w=r.weapon;
 if(w){
  const id=tables.weapon?.map?.[w[0]+':'+w[1]],nodes=tables.weapon?.nodes||{};
  if(!id)add('weapon-unknown',w[3],null);
  else{
   const chain=[],seen=new Set();let p=id;
   while(p&&!seen.has(p)&&nodes[p]){seen.add(p);chain.unshift([p,nodes[p]]);p=nodes[p][1];}
   // A direct craft route can start at any craftable ancestor. Choose nearest to target by default.
   let start=0;
   for(let i=0;i<chain.length;i++)if(Object.entries(chain[i][1][2]||{}).some(([k,v])=>k.startsWith('Create')&&v.length))start=i;
   for(let i=0;i<chain.length;i++){
    const [wid,node]=chain[i];const recipes=node[2],mode=i===start?(Object.entries(recipes||{}).find(([k,v])=>k.startsWith('Create')&&v.length)?.[0]||'Improve'):'Improve';
    // earlier nodes available for alternative path; selected start determined in UI.
    const options=Object.entries(recipes||{}).filter(([,v])=>v.length);
    out.push({key:'weapon-'+wid,label:node[0]||w[3],count:1,variants:options,weapon:true,defaultSkip:i<start,preferred:mode,chainIndex:i,parent:node[1]});
   }
  }
 }
 return out;
}
export function aggregateMaterials(steps,choices={},completed={},inventory={}){
 const totals={};
 for(const s of steps){
  if(completed[s.key]||s.weapon&&(choices[s.key]==='skip'||choices[s.key]==null&&s.defaultSkip))continue;
  const variant=s.variants.find(([k])=>k===(choices[s.key]||s.preferred))||s.variants[0];
  if(!variant)continue;
  for(const [id,n] of variant[1]){totals[id]??={id,need:0,from:[]};totals[id].need+=n*s.count;totals[id].from.push(s.label);}
 }
 return Object.values(totals).map(t=>({...t,have:Math.max(0,Number(inventory[t.id])||0),remaining:Math.max(0,t.need-(Number(inventory[t.id])||0))})).sort((a,b)=>b.remaining-a.remaining||a.id-b.id);
}
