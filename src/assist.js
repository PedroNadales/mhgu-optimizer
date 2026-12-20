import {PARTS} from './data.js';
import {summarizeSet,usedSlots} from './set-model.js';
export const blankAssist=()=>({locked:{},excluded:{},monsters:[],suggest:true});
export function monsterBlocks(rules,monsters){
 const forbidden=new Set(monsters.map(Number));
 const blocked=variants=>variants?.length&&variants.every(v=>v.some(m=>forbidden.has(m)));
 return {armor:Object.fromEntries(PARTS.map(p=>[p,Object.entries(rules?.armor?.[p]||{}).filter(([,v])=>blocked(v)).map(([id])=>+id)])),jewels:Object.entries(rules?.jewels||{}).filter(([,v])=>blocked(v)).map(([id])=>+id)};
}
export function assistConfig(assist,rules){
 const blocked=monsterBlocks(rules,assist.monsters||[]);
 return {lockedArmor:assist.locked||{},excludedArmor:Object.fromEntries(PARTS.map(p=>[p,[...new Set([...(assist.excluded?.[p]||[]),...blocked.armor[p]])]])),excludedJewels:blocked.jewels,assistSuggest:assist.suggest!==false};
}
export function applySuggestion(r,placements,data){
 const items=r.items.map(it=>({...it,jewels:[...it.jewels]}));
 for(const {item,jewel} of placements)items[item].jewels.push(jewel);
 return {...summarizeSet({items,weapon:r.weapon,weaponClass:r.weaponClass,charm:r.charm,mode:r.mode,status:'assisted'},data),time:r.time};
}
const available=(h,v,and,rank,village)=>and?h<=rank&&v<=village:h<=rank||v<=village;
const points=(j,id)=>j[4].find(([s])=>s===id)?.[1]||0;
// Bounded direct-jewel search. Suggestions are independent alternatives,
// never silently remove existing gems or replace a skill already activated.
export function suggestAdditionalSkills(r,data,config,{limit=5,maxNodes=3500}={}){
 if(!r?.items||!r.freeSlots||config.assistSuggest===false)return [];
 const original=r.activated||{},blocked=new Set(config.excludedJewels||[]),stock={};
 r.items.forEach(it=>it.jewels.forEach(j=>stock[j[0]]=(stock[j[0]]||0)+1));
 const all=data.decorations.filter(j=>j[3]>0&&j[3]<=3&&!blocked.has(j[0])&&available(j[6],j[7],j[8],config.rank,config.village)&&(!config.ownedJewels||(config.inventory?.jewels?.[j[0]]||0)>(stock[j[0]]||0)));
 const capacities=r.items.map(it=>it.slots-usedSlots(it));
 const targets=Object.entries(data.skills).flatMap(([id,skill])=>{
  id=+id;if(id>=203)return [];
  const active=original[id]?.points||0,total=r.totals[id]||0;
  const next=skill.active.filter(([n])=>n>Math.max(0,active,total)).sort((a,b)=>a[0]-b[0])[0];
  return next?[{id,next,missing:next[0]-total,total}]:[];
 }).sort((a,b)=>a.missing-b.missing||b.total-a.total);
 const suggestions=[];
 for(const t of targets.slice(0,32)){
  if(suggestions.length>=limit)break;
  const js=all.filter(j=>points(j,t.id)>0).sort((a,b)=>points(b,t.id)/b[3]-points(a,t.id)/a[3]||a[3]-b[3]);
  if(!js.length)continue;
  const slots=capacities.map((n,i)=>({n,i,f:r.items[i].factor||1})).filter(s=>s.n>0).sort((a,b)=>b.f-a.f||b.n-a.n);
  if(slots.reduce((n,s)=>n+s.n*s.f,0)*Math.max(...js.map(j=>points(j,t.id)/j[3]))<t.missing)continue;
  let best=null,visited=0;
  const placements=[],counts={...stock};
  const check=(gain,used)=>{
   if(gain<t.missing||best&&used>=best.slotsUsed)return;
   const candidate=applySuggestion(r,placements,data);
   if((candidate.activated[t.id]?.points||0)<t.next[0])return;
   for(const [id,a] of Object.entries(original))if(a.points>0&&(candidate.activated[id]?.points||0)<a.points)return;
   for(const [id,a] of Object.entries(candidate.activated))if(a.points<0&&(config.preventNegative||a.points<(original[id]?.points||0)))return;
   best={id:t.id,name:candidate.activated[t.id].name,points:candidate.activated[t.id].points,before:t.total,after:candidate.totals[t.id],slotsUsed:used,placements:placements.map(p=>({...p}))};
  };
  function search(si,remaining,minJ,gain,used){
   if(++visited>maxNodes||best&&used>=best.slotsUsed)return;
   if(gain>=t.missing){check(gain,used);return;}
   if(si>=slots.length)return;
   const s=slots[si];
   if(remaining>0){
    for(let k=minJ;k<js.length;k++){
     const j=js[k],id=j[0];if(j[3]>remaining||config.ownedJewels&&(counts[id]||0)>=(config.inventory?.jewels?.[id]||0))continue;
     counts[id]=(counts[id]||0)+1;placements.push({item:s.i,jewel:j});
     search(si,remaining-j[3],k,gain+points(j,t.id)*s.f,used+j[3]);
     placements.pop();counts[id]--;
    }
   }
   search(si+1,slots[si+1]?.n||0,0,gain,used);
  }
  search(0,slots[0]?.n||0,0,0,0);if(best)suggestions.push(best);
 }
 return suggestions.sort((a,b)=>a.slotsUsed-b.slotsUsed||a.name.localeCompare(b.name));
}
