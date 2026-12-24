// The public gallery contains only flat, transparent WebP sheets. All pieces
// use the same orthographic projection and are aligned by their vertical crop.
export const WIDTH=448,HEIGHT=512,STEPS=8;
export const fileName=key=>key.replace(':','-')+'.webp';
export function validKey(key){
 return /^(?:[mf]\d{3}:(?:head|chest|arms|waist|legs)|weapon:[a-z]{3,4}\d{3})$/.test(key);
}
export function readGallery(index,resolve){
 if(index?.version!==1||!index.sheets||typeof index.sheets!=='object')throw Error('version');
 const files=new Map();
 for(const [key,crop] of Object.entries(index.sheets)){
  if(!validKey(key)||!Array.isArray(crop)||crop.length!==2||!crop.every(Number.isInteger)||
     crop[0]<0||crop[1]<1||crop[0]+crop[1]>HEIGHT)throw Error('sheet');
  const src=resolve(fileName(key));
  if(!src)throw Error('missing');
  files.set(key,{src,y:crop[0],h:crop[1]});
 }
 if(!files.size)throw Error('empty');
 return files;
}
export async function localGallery(files){
 const manifest=files.find(f=>f.name==='gallery.json');
 if(!manifest||manifest.size>1024*1024)throw Error('index');
 const root=manifest.webkitRelativePath.slice(0,-manifest.name.length);
 const byPath=new Map(files.map(f=>[f.webkitRelativePath,f]));
 return readGallery(JSON.parse(await manifest.text()),name=>{
  const file=byPath.get(root+name);
  if(file?.type==='image/webp'&&file.size<=4000000)return file;
 });
}
export function drawFrame(ctx,sheets,frame){
 ctx.clearRect(0,0,WIDTH,HEIGHT);
 const layers=new Map(sheets.map(s=>[s.key.startsWith('weapon:')?'weapon':s.key.split(':')[1],s]));
 function draw(slot,far=false){
  const sheet=layers.get(slot);
  if(!sheet)return;
  const {image,y,h}=sheet;
  ctx.drawImage(image,(frame%4)*WIDTH,(Math.floor(frame/4)+(far?2:0))*h,WIDTH,h,0,y,WIDTH,h);
 }
 const back=frame>=3&&frame<=5;
 draw('arms',true);
 if(!back)draw('weapon');
 draw('legs');draw('chest');draw('waist');draw('head');
 if(back)draw('weapon');
 draw('arms');
}
