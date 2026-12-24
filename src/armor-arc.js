import extraModels from './armor-models.json' with {type:'json'};
// Read-only MHGU Switch ARC v17, MOD 212 and TEX. No filesystem/network access.
const slots={helm:'head',body:'chest',arm:'arms',wst:'waist',leg:'legs'};
const check=ok=>{if(!ok)throw new Error('Unsupported or damaged MHGU file')};
const str=(b,p,n)=>new TextDecoder().decode(b.subarray(p,p+n)).split('\0')[0];
function reader(b){
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 return {u:p=>v.getUint32(p,true),h:p=>v.getUint16(p,true),f:p=>v.getFloat32(p,true)};
}
const prefixes={w00:'two',w01:'one',w02:'ham',w03:'lan',w04:'hbg',w06:'lbg',w07:'swo',w08:'axe',w09:'gun',w10:'bow',w11:'sou',w12:'hue',w13:'rod',w14:'gaxe'};
export function localFiles(files){
 const out=new Map();
 for(const file of files){
  const path=(file.webkitRelativePath||file.name).replaceAll('\\','/').toLowerCase();
  const match=path.match(/(?:^|\/)([mf])\/(\d{3})\/(helm|body|arm|wst|leg)\.arc$/);
  const face=path.match(/(?:^|\/)([mf])\/\1_face000\.arc$/);
  const weapon=path.match(/(?:^|\/)(w\d\d)\/(\d{3})\.arc$/);
  if(weapon&&prefixes[weapon[1]])out.set('weapon:'+prefixes[weapon[1]]+weapon[2],file);
  if(match)out.set(match[1]+match[2]+':'+slots[match[3]],file);
  if(face)out.set(face[1]+':face',file);
 }
 return out;
}
// The remaining zero model IDs in armorSeriesData have no dedicated mesh.
export const invisiblePiece=(part,id)=>id===512||(part==='head'&&[613,614,746,747,748,749,750,1098,1099].includes(id));
export function seriesKey(index,part,id){
 return index?.parts?.[part]?.[id]??(extraModels[part]?.[id]||id===512?'series-'+id:null);
}
export function pieceKey(index,part,id,gender){
 const ref=index?.parts?.[part]?.[id],model=index?.sets?.[ref]?.[gender]??extraModels[part]?.[id]?.[gender];
 return model!=null&&/^\d{1,3}$/.test(model)?(gender?'f':'m')+String(model).padStart(3,'0')+':'+part:null;
}
async function inflate(bytes,size){
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
 const r=stream.getReader(),out=new Uint8Array(size);
 let pos=0;
 try{
  for(;;){
   const {done,value}=await r.read();
   if(done)break;
   check(pos+value.length<=size);
   out.set(value,pos);pos+=value.length;
  }
  check(pos===size);return out;
 }finally{await r.cancel().catch(()=>{})}
}
export async function decodeArmor(file){
 check(file.size>12&&file.size<=16*1024*1024);
 const bytes=new Uint8Array(await file.arrayBuffer()),{u,h}=reader(bytes);
 check(u(0)===0x435241&&h(4)===17&&h(6)<=128);
 const textures={},warnings=[];
 const geometry=[];
 let budget=24*1024*1024;
 for(let i=0;i<h(6);i++){
  const p=12+80*i,kind=u(p+64),name=str(bytes,p,64).split('\\').pop().toLowerCase();
  const weaponMap=/^(?:two|one|ham|han|lan|hbg|lbg|swo|axe|gun|bow|sou|hue|rod|gaxe|ken|saya|sld|blade)\w*_bm(?:_\d+)?$|^(?:hbg131|swo168)$/.test(name);
  const hunterMap=/^([mf]_(?:helm|body|arm|wst|leg|face)\d{3}|[mf]_(?:eye|skin))_bm$|^m_helm740$/.test(name);
  if(kind!==0x58a15856&&(kind!==0x241f5deb||!(weaponMap||hunterMap)))continue;
  const start=u(p+76),length=u(p+68),size=u(p+72)&0x3fffffff;
  budget-=size;check(start+length<=bytes.length&&budget>=0&&size>0);
  const b=await inflate(bytes.subarray(start,start+length),size);
  if(kind===0x58a15856)geometry.push(...readModel(b).map(mesh=>({...mesh,component:name})));
  else{
   const key=name.includes('_skin_')?'skin':name.includes('_eye_')?'eye':'base';
   try{textures[key]=readTexture(b)}catch{warnings.push(name)}
  }
 }
 check(geometry?.length);
 return {geometry,textures,warnings};
}
function half(v){
 const e=(v>>10)&31,m=v&1023;
 check(e!==31);
 return (v&32768?-1:1)*(e?(1024+m)*2**(e-25):m*2**-24);
}
const uvOffsets=new Map([[0xcbf6c01a,16],[0x707fb01c,16],[0x1b9a2021,20],[0xa013501f,16],[0xa8fab018,16],[0xc31f201d,16],[0xd877801b,16],[0xb3921020,20],[0x14d40022,20],[0x64593025,20],[0xbb424027,28],[0xcbcf702a,28]]);
export function readModel(b){
 const {u,h,f}=reader(b);
 check(u(0)===0x444f4d&&h(4)===212&&h(6)>0&&h(6)<=256&&h(8)<=256);
 const matrix=u(36)+h(6)*88,scale=Math.hypot(f(matrix),f(matrix+4),f(matrix+8))/32767;
 const origin=[f(80),f(84),f(88)];
 check(scale>0&&scale<1&&origin.every(x=>Math.abs(x)<10000));
 // Accessory chains (e.g. helmet plumes) follow their closest hunter joint.
 const bone=local=>{
  for(let i=0;i<h(6)&&local<h(6);i++){
   const off=u(36)+local*24;
   if(b[off]<20)return b[off];
   local=b[off+1];
  }
  return 0;
 };
 const out=[];
 let budget=500000;
 for(let i=0;i<h(8);i++){
  const p=u(48)+48*i;
  // Skip depth-only duplicates and the hidden body proxy.
  if(b[p+11]===196||h(p)===0xe4c0)continue;
  const n=h(p+2),stride=b[p+10],uv=uvOffsets.get(u(p+20)),base=u(p+12);
  const start=u(52)+u(p+16)+stride*base,offset=u(56)+2*u(p+24),count=u(p+28);
  const material=str(b,u(44)+128*((u(p+4)>>>12)&4095),128).toLowerCase();
  if(material.includes('_make'))continue;
  budget-=n+count;
  check(budget>=0&&uv&&uv+4<=stride&&start+n*stride<=b.length&&offset+count*2<=b.length);
  const positions=new Float32Array(3*n),normals=new Float32Array(3*n),uvs=new Float32Array(2*n);
  const joints=new Uint8Array(n*4),weights=new Float32Array(n*4);
  const format=u(p+20);
  for(let j=0;j<n;j++){
   const k=start+j*stride;
   const s=j*4;
   if(format===0xc31f201d||format===0xb3921020){
    const t=k+(format===0xc31f201d?20:16);
    joints[s]=bone(half(h(t)));joints[s+1]=bone(half(h(t+2)));
    weights[s]=Math.min(1,h(k+6)/32767);weights[s+1]=1-weights[s];
   }else if(format===0x14d40022||format===0x64593025){
    let rest=1;
    for(let i=0;i<4;i++){
     joints[s+i]=bone(b[k+16+i]);
     const w=i===0?h(k+6)/32767:i===3?rest:half(h(k+22+i*2));
     weights[s+i]=Math.min(rest,Math.max(0,w));rest-=weights[s+i];
    }
   }else{
    joints[s]=bone(h(k+6));weights[s]=1;
   }
   for(let c=0;c<3;c++){
    positions[3*j+c]=origin[c]+scale*h(k+c*2);
    normals[3*j+c]=((b[k+8+c]<<24)>>24)/127;
   }
   uvs[2*j]=half(h(k+uv));uvs[2*j+1]=half(h(k+uv+2));
  }
  const indices=[];
  let a=0,d=0,step=0;
  for(let j=0;j<count;j++){
   const raw=h(offset+2*j);
   if(raw===65535){step=0;continue}
   const c=raw-base;check(c>=0&&c<n);
   if(step>=2&&a!==d&&a!==c&&d!==c)indices.push(step%2?d:a,step%2?a:d,c);
   a=d;d=c;step++;
  }
  if(indices.length)out.push({joints,weights,positions,normals,uvs,indices:new Uint16Array(indices),texture:material.includes('_skin')?'skin':material.includes('_eye')?'eye':'base',material});
 }
 return out;
}
// Tegra block-linear addressing. One GOB spans 64 bytes by 8 block rows.
function blockAddress(x,y,rowBytes,bh){
 return Math.floor(y/(8*bh))*Math.ceil(rowBytes/64)*bh*512+
  (x>>6)*bh*512+((y>>3)%bh)*512+((x>>5)&1)*256+((y>>1)&3)*64+((x>>4)&1)*32+(y&1)*16+(x&15);
}
function rgb565(c){return [(c>>11)*255/31,((c>>5)&63)*255/63,(c&31)*255/31]}
export function readTexture(b){
 const {u,h}=reader(b);
 const width=(u(8)>>>6)&8191,height=u(8)>>>19,format=b[13],start=20+4*(b[8]&63);
 check(u(0)===0x584554&&width>0&&height>0&&width<=1024&&height<=1024&&width%4===0&&height%4===0&&[7,19,23].includes(format));
 if(format===7){
  const rgba=new Uint8Array(width*height*4);
  let bh=1;while(bh<16&&8*bh<height)bh*=2;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const p=start+blockAddress(x*4,y,width*4,bh);
   check(p+4<=b.length);
   rgba.set(b.subarray(p,p+4),4*(x+y*width));
  }
  return {width,height,rgba};
 }
 const stride=format===23?16:8,rgba=new Uint8Array(width*height*4);
 // Preserve opaque base colour. Use a separate BC3 channel for reflective surfaces.
 const gloss=stride===16?new Uint8Array(width*height):null;
 let min=255,max=0;
 let bh=1;while(bh<16&&8*bh<height/4)bh*=2;
 for(let y=0;y<height/4;y++)for(let x=0;x<width/4;x++){
  const p=start+blockAddress(x*stride,y,width/4*stride,bh)+stride-8;
  const a=h(p),d=h(p+2),bits=u(p+4),c=rgb565(a),e=rgb565(d);
  const palette=[c,e,c.map((v,k)=>(2*v+e[k])/3),e.map((v,k)=>(2*v+c[k])/3)];
  if(stride===8&&a<=d){palette[2]=c.map((v,k)=>(v+e[k])/2);palette[3]=[0,0,0]}
  const lo=b[p-8],hi=b[p-7];
  for(let i=0;i<16;i++){
   const q=4*((4*y+(i>>2))*width+4*x+(i&3)),index=(bits>>>(2*i))&3;
   rgba.set(palette[index],q);rgba[q+3]=255;
   if(gloss){
    const shift=i*3,byte=p-6+(shift>>3);
    const code=((b[byte]|b[byte+1]<<8)>>(shift&7))&7;
    const alpha=code===0?lo:code===1?hi:lo<=hi&&code>=6?(code===6?0:255):
      Math.round(lo+(hi-lo)*(code-1)/(lo>hi?7:5));
    gloss[q/4]=alpha;min=Math.min(min,alpha);max=Math.max(max,alpha);
   }
  }
 }
 return {width,height,rgba,gloss:max-min>=16?gloss:null};
}
