import {EMPTY_CHARM,generateCharms} from './charms.js';
export const PARTS=['head','chest','arms','waist','legs'];
export const available=(h,v,and,rank,village)=>and?h<=rank&&v<=village:h<=rank||v<=village;
const sum=(list,fn)=>list.reduce((v,x)=>v+fn(x),0);
const pts=(skills,id)=>skills.find(([s])=>s===id)?.[1]||0;
export function buildModel(g,data,config,mode){
  const {targets,rank,village,gender,weapon,weaponClass,preventNegative,inventory,ownedArmor,ownedJewels,goal}=config;
  const relevant=new Set(targets.map(t=>t.id)),providers=new Map();
  for(const [id,levels] of Object.entries(data.souls))for(const [p,granted] of Object.entries(levels)){
    const eligible=targets.filter(t=>granted.some(([s,x])=>s===t.id&&x>=t.points));
    if(eligible.length){relevant.add(+id);for(const t of eligible){const k=t.id+':'+t.points;if(!providers.has(k))providers.set(k,[]);providers.get(k).push([+id,+p]);}}
  }
  const penalties=Object.entries(data.skills).filter(([,s])=>s.active.some(a=>a[0]<0)).map(([id,s])=>[+id,Math.max(...s.active.filter(a=>a[0]<0).map(a=>a[0]))]);
  const tracked=new Set([...relevant,...(preventNegative?penalties.map(([id])=>id):[])]);
  const vars=[],all=[],binaries=[],generals=[],bounds=[],constraints=[],objective=[],bySkill=new Map(),byName=new Map();
  const coeff=(name,coef)=>({name,coef});
  function addVar(name,{scores=[],obj=0,bin=false,max=20,meta}={}){
    const v={name,meta};vars.push(v);byName.set(name,v);
    if(bin)binaries.push(name);else{generals.push(name);bounds.push({name,type:g.GLP_DB,lb:0,ub:max});}
    if(obj)objective.push(coeff(name,obj));
    for(const [id,p] of scores)if(p&&tracked.has(id)){if(!bySkill.has(id))bySkill.set(id,[]);bySkill.get(id).push(coeff(name,p));}
    return v;
  }
  let rid=0;
  function row(items,type,lb=0,ub=0){
    const map=new Map();for(const {name,coef:c} of items)map.set(name,(map.get(name)||0)+c);
    constraints.push({name:'r'+rid++,vars:[...map].filter(([,c])=>c).map(([name,coef])=>({name,coef})),bnds:{type,lb,ub}});
  }
  const blade=!['bow','light_bowgun','heavy_bowgun'].includes(weaponClass),armorGroups=[];
  const armorFilter=a=>a[7]>0&&(a[9]===2||a[9]===gender)&&available(a[10],a[11],a[12],rank,village)&&!a[6].some(([s])=>s===204||s===205);
  for(const part of PARTS){
    const filtered=data.armors[part].filter(a=>armorFilter(a)&&(part==='head'||a[8]==='A'||(blade?a[8]==='B':a[8]==='G'))&&(!ownedArmor||inventory?.armor?.some(x=>x.part===part&&x.id===a[0])));
    if(!filtered.length)throw Error('No hay piezas disponibles para '+part+'. Revisa rango, género e inventario.');
    // Preserve all coefficients that can affect this search; discard exact equivalents with inferior defense.
    const distinct=new Map();
    for(const a of filtered){
      const key=JSON.stringify([a[5],a[6].filter(([s])=>tracked.has(s)||s===203).sort((a,b)=>a[0]-b[0])]);
      if(!distinct.has(key)||distinct.get(key)[3][1]<a[3][1])distinct.set(key,a);
    }
    // Safe dominance: same potential torso behavior, at least as many slots/defense/points.
    const pool=[...distinct.values()];
    const scores=a=>[...tracked].map(s=>pts(a[6],s));
    const vectors=pool.map(a=>({a,sc:scores(a),torso:a[6].some(([s])=>s===203)}));
    const candidates=vectors.filter((x,i)=>!vectors.some((y,j)=>j!==i&&x.torso===y.torso&&y.a[5]>=x.a[5]&&y.a[3][1]>=x.a[3][1]&&y.sc.every((p,k)=>p>=x.sc[k])&&(y.a[5]>x.a[5]||y.a[3][1]>x.a[3][1]||y.sc.some((p,k)=>p>x.sc[k])))).map(x=>x.a);
    const group=[];
    let i=0;
    for(const a of candidates)for(const factor of part==='chest'?[1,2,3,4,5]:[1]){
      const v=addVar('a'+PARTS.indexOf(part)+'_'+i++,{bin:true,scores:a[6].map(([s,p])=>[s,p*factor]),obj:goal==='slots'?a[5]*2000+a[3][1]:a[3][1]*10+a[5],meta:{type:'armor',part,a,factor}});
      group.push(v);all.push(v);
    }
    row(group.map(v=>coeff(v.name,1)),g.GLP_FX,1,1);armorGroups.push(group);
  }
  const chest=armorGroups[1],non=armorGroups.flatMap((a,i)=>i===1?[]:a);
  row([...non.filter(v=>v.meta.a[6].some(([s])=>s===203)).map(v=>coeff(v.name,1)),...chest.map(v=>coeff(v.name,-(v.meta.factor-1)))],g.GLP_FX,0,0);
  const own=inventory?.charms||[];
  const charmCandidates=[EMPTY_CHARM,...own,...(mode==='ideal'?generateCharms(data.charms,relevant,rank):[])];
  const unique=new Map();
  for(const c of charmCandidates){
    const key=JSON.stringify([c.slots,c.skills.filter(([s])=>tracked.has(s)).sort((a,b)=>a[0]-b[0])]);
    if(!unique.has(key))unique.set(key,c);
  }
  const charms=[...unique.values()].map((c,i)=>addVar('c'+i,{bin:true,scores:c.skills,obj:goal==='slots'?2000*c.slots:c.slots,meta:{type:'charm',c}}));
  row(charms.map(v=>coeff(v.name,1)),g.GLP_FX,1,1);
  const decos=data.decorations.filter(d=>available(d[6],d[7],d[8],rank,village)&&d[3]>0&&d[3]<=3&&d[4].some(([s,p])=>tracked.has(s)&&p>0)&&(!ownedJewels||inventory?.jewels?.[d[0]]>0));
  const nonJ=[],chestJ=[[],[],[],[],[]];
  for(let i=0;i<decos.length;i++){
    const d=decos[i],j=[];
    for(let f=0;f<=5;f++){
      const v=addVar('j'+i+'_'+f,{max:f?3:Math.min(18,ownedJewels?(inventory?.jewels?.[d[0]]||0):18),scores:d[4].map(([s,p])=>[s,p*(f||1)]),obj:-d[3]*(goal==='slots'?2000:1),meta:{type:'jewel',d,f}});
      (f?chestJ[f-1]:nonJ).push(v);j.push(v);
    }
    if(ownedJewels)row(j.map(v=>coeff(v.name,1)),g.GLP_UP,0,inventory.jewels[d[0]]);
  }
  // Exact packing for jewel sizes 1/2/3, and dedicated chest decorations for Torso Up.
  for(let f=1;f<=5;f++)row([...chestJ[f-1].map(v=>coeff(v.name,v.meta.d[3])),...chest.filter(v=>v.meta.factor===f).map(v=>coeff(v.name,-v.meta.a[5]))],g.GLP_UP,0,0);
  const ws=weapon?.[6]||0;
  for(let min=3;min>=1;min--){
    const slots=x=>min===1?x:x>=min?1:0;
    row([...nonJ.map(v=>coeff(v.name,min===1?v.meta.d[3]:v.meta.d[3]>=min?1:0)),...non.map(v=>coeff(v.name,-slots(v.meta.a[5]))),...charms.map(v=>coeff(v.name,-slots(v.meta.c.slots)))],g.GLP_UP,0,slots(ws));
  }
  const triggers=new Map();
  for(const pairs of providers.values())for(const [id,p] of pairs){
    const k=id+':'+p;if(triggers.has(k))continue;
    const z=addVar('z'+triggers.size,{bin:true});triggers.set(k,z);
    row([...(bySkill.get(id)||[]),coeff(z.name,-300)],g.GLP_LO,p-300,0);
    row([...(bySkill.get(id)||[]),coeff(z.name,-300)],g.GLP_UP,0,p-1);
  }
  for(const [i,t] of targets.entries()){
    const raw=bySkill.get(t.id)||[],z=addVar('t'+i,{bin:true,obj:t.optional?1000000:0});
    const ps=providers.get(t.id+':'+t.points)||[];
    row([...raw,...ps.map(([s,p])=>coeff(triggers.get(s+':'+p).name,300)),coeff(z.name,-300)],g.GLP_LO,t.points-300,0);
    if(!t.optional)row([coeff(z.name,1)],g.GLP_FX,1,1);
  }
  if(preventNegative)for(const [id,p] of penalties)if(bySkill.has(id))row(bySkill.get(id),g.GLP_LO,p+1,0);
  return {lp:{name:'mhgu',objective:{direction:g.GLP_MAX,name:'score',vars:objective},subjectTo:constraints,binaries,generals,bounds},vars,byName,mode};
}
export function decodeSolution(g,model,response,config,data){
  const r=response.result;
  if(![g.GLP_OPT,g.GLP_FEAS].includes(r.status))return {status:r.status===g.GLP_NOFEAS?'infeasible':'timeout',mode:model.mode};
  const selected=model.vars.filter(v=>(r.vars[v.name]||0)>.5&&v.meta);
  const armor=PARTS.map(part=>{const a=selected.find(v=>v.meta.type==='armor'&&v.meta.part===part)?.meta;if(!a)throw Error('Resultado incompleto');return {...a,jewels:[],slots:a.a[5],name:a.a[1],skills:a.a[6]};});
  const charm=selected.find(v=>v.meta.type==='charm').meta.c;
  const items=[...armor,{type:'weapon',name:config.weapon[3],slots:config.weapon[6],skills:[],factor:1,jewels:[]},{type:'charm',name:charm.id==='none'?'Sin talismán':charm.id.startsWith('ideal')?'Talismán teórico':'Talismán de tu inventario',slots:charm.slots,skills:charm.skills,factor:1,jewels:[]}];
  const gems=selected.filter(v=>v.meta.type==='jewel').flatMap(v=>Array.from({length:Math.round(r.vars[v.name])},()=>v.meta)).sort((a,b)=>b.d[3]-a.d[3]);
  const free=x=>x.slots-sum(x.jewels,j=>j[3]);
  for(const j of gems){const item=j.f?items[1]:items.filter((_,i)=>i!==1).find(x=>free(x)>=j.d[3]);if(!item||free(item)<j.d[3])throw Error('No se pudieron distribuir las joyas');item.jewels.push(j.d);}
  const matrix={};
  items.forEach((v,i)=>{for(const [s,p] of [...v.skills,...v.jewels.flatMap(j=>j[4])]){if(!p)continue;matrix[s]??=Array(7).fill(0);matrix[s][i]+=p*v.factor;}});
  const totals=Object.fromEntries(Object.entries(matrix).map(([s,a])=>[s,sum(a,x=>x)]));
  const activated={};
  for(const [id,s] of Object.entries(data.skills)){const p=totals[id]||0;const level=s.active.filter(([n])=>n>0?p>=n:n<0&&p<=n).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]))[0];if(level)activated[id]={points:level[0],name:level[1],desc:level[2],via:null};}
  for(const [id,levels] of Object.entries(data.souls))for(const [p,granted] of Object.entries(levels))if((totals[id]||0)>=+p)for(const [s,n] of granted){if((activated[s]?.points||0)>=n)continue;const level=data.skills[s]?.active.find(x=>x[0]===n);if(level)activated[s]={points:n,name:level[1],desc:level[2],via:data.skills[id]?.n};}
  const missing=config.targets.filter(t=>!t.optional&&(activated[t.id]?.points||0)<t.points);if(missing.length)throw Error('Validación de habilidades fallida');
  return {status:r.status===g.GLP_OPT?'optimal':'feasible',mode:model.mode,weapon:config.weapon,weaponClass:config.weaponClass,charm,items,matrix,totals,activated,defense:sum(armor,x=>x.a[3][1])+(config.weapon[7]||0),baseDefense:sum(armor,x=>x.a[3][0])+(config.weapon[7]||0),freeSlots:sum(items,free),res:[0,1,2,3,4].map(i=>sum(armor,x=>x.a[4][i])),time:response.time};
}
export async function solveSet(g,data,config,mode,seconds=25){
  const model=buildModel(g,data,config,mode);
  const result=await g.solve(model.lp,{tmlim:seconds,presol:true,msglev:g.GLP_MSG_OFF,mipgap:0});
  return decodeSolution(g,model,result,config,data);
}
