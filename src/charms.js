// The seed transitions and roll thresholds follow Athena's documented MHGU charm generation.
const next=n=>n===0?176:(n*176)%65363;
const prev=n=>(n*7799)%65363;
export const EMPTY_CHARM={id:'none',slots:0,skills:[]};
export function rollCharm(t,tier,n,m){
  const [a,lo,hi]=t.skill1[n%t.skill1.length];
  n=next(n); const p=lo+(n^m)%(hi-lo+1);
  n=next(n);m=next(m);
  let b=0,q=0,max=1;
  if(t.skill2.length&&(n^m)%100>=[100,35,25,20][tier]){
    m=next(m);let min;[b,min,max]=t.skill2[m%t.skill2.length];
    if(min>0){n=next(n);m=next(m);q=min+(n^m)%(max-min+1);}
    else {n=next(n);const positive=n%2===1;n=next(n);m=next(m);q=positive?1+(n^m)%max:min<0?min+(n^m)%(-min):0;}
    if(a===b)return null;
  }
  const fill=Math.max(1,Math.min(t.slots.length,Math.floor(p*10/hi+(q>0?q*10/max:0))));
  n=next(n);let r;if(n&128){n=next(n);r=n%100;}else{m=next(m);r=m%100;}
  const [,s1,s2,s3]=t.slots[fill-1],slots=r>=s3?3:r>=s2?2:r>=s1?1:0;
  return {skills:[[a,p],...(b&&q?[[b,q]]:[])],slots,tier};
}
export function generateCharms(tables,relevant,rank){
  const keys=['mystery','shining','ancient','enduring'];
  const maxTier=rank>=10?3:rank>=5?2:rank>=3?1:0;
  const best=new Map();
  function add(c){
    if(!c||!c.slots&&!c.skills.some(([s,p])=>relevant.has(s)&&p>0)||c.skills.some(([,p])=>p<0))return;
    const projection=c.skills.filter(([s])=>relevant.has(s)).sort((a,b)=>a[0]-b[0]);
    const key=JSON.stringify(projection)+'/'+c.slots;
    if(!best.has(key))best.set(key,{...c,id:'ideal-'+best.size});
  }
  for(let tier=0;tier<=maxTier;tier++){
    const t=tables[keys[tier]],a=t.skill1.length,b=t.skill2.length;
    // Deterministic sweep for each relevant first/second skill and targeted pairs.
    for(let i=0;i<20000;i++){add(rollCharm(t,tier,1+(i*8191)%65362,1+(i*24281+101)%65362));}
    for(let ia=0;ia<a;ia++){
      if(!relevant.has(t.skill1[ia][0]))continue;
      for(let k=0;k<Math.min(65536/a,300);k++){
        const n=ia+k*a;
        for(let l=0;l<12;l++)add(rollCharm(t,tier,n,1+(k*3019+l*5971+ia*151)%65362));
      }
      for(let ib=0;ib<b;ib++){
        if(!relevant.has(t.skill2[ib][0]))continue;
        for(let k=0;k<Math.min(65536/a,120);k++){
          for(let l=0;l<Math.min(65536/b,36);l++){
            const n=ia+k*a,m=prev(prev(ib+((k*17+l*13)%Math.floor(65362/b))*b));
            add(rollCharm(t,tier,n,m));
          }
        }
      }
    }
    for(let ib=0;ib<b;ib++)if(relevant.has(t.skill2[ib][0])){
      for(let k=0;k<1800;k++)add(rollCharm(t,tier,1+(k*6151)%65362,prev(prev(ib+(k%Math.floor(65362/b))*b))));
    }
  }
  const arr=[...best.values()];
  // Retain every non-dominated roll for the requested skill projections.
  return arr.filter((c,i)=>!arr.some((d,j)=>j!==i&&d.slots>=c.slots&&c.skills.filter(([s])=>relevant.has(s)).every(([s,p])=>(d.skills.find(([id])=>id===s)?.[1]||0)>=p)&&(d.slots>c.slots||d.skills.some(([s,p])=>relevant.has(s)&&p>(c.skills.find(([id])=>id===s)?.[1]||0)))));
}
