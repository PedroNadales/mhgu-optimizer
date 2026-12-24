import * as THREE from 'three';
import {makeArmorGroup,studioLights} from './armor-scene.js';
import {readPiece} from './armor-session.js';
import {WIDTH,HEIGHT,STEPS,validKey} from './turntable.js';

// One reusable WebGL context. Only a colour canvas is encoded, never geometry,
// texture maps, skeletons or the depth buffer.
export function makeStudio(){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
 renderer.setSize(WIDTH,HEIGHT,false);
 const camera=new THREE.OrthographicCamera(-112,112,128,-128,1,1000);
 const scene=new THREE.Scene();
 studioLights(scene);
 const strip=document.createElement('canvas'),ctx=strip.getContext('2d');
 const center=-9;
 async function render(files,key){
  if(!validKey(key)||!files.has(key))throw Error('unrecognized');
  const female=key[0]==='f',weapon=key.startsWith('weapon:'),arms=key.endsWith(':arms');
  const model=await readPiece(files.get(key));
  const models=[weapon?{...model,weapon:key.slice(7)}:model];
  if(key.endsWith(':head')&&files.has(key[0]+':face'))models.push(await readPiece(files.get(key[0]+':face')));
  if(!weapon&&!model.textures.skin&&model.geometry.some(p=>p.texture==='skin')){
   const file=files.get(key[0]+'001:chest');
   const skin=file&&(await readPiece(file)).textures.skin;
   if(skin)models.push({textures:{skin},geometry:[]});
  }
  const group=makeArmorGroup(models,{gender:Number(female)});
  scene.add(group);
  try{
   group.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(group);
   const top=Math.max(0,Math.floor(HEIGHT/2+(center-bounds.max.y)*2)-3);
   const bottom=Math.min(HEIGHT,Math.ceil(HEIGHT/2+(center-bounds.min.y)*2)+3);
   const h=bottom-top;
   if(!Number.isFinite(h)||h<1)throw Error('bounds');
   strip.width=WIDTH*4;strip.height=h*(arms?4:2);
   for(let i=0;i<STEPS;i++){
    const a=2*Math.PI*i/STEPS;
    camera.position.set(Math.sin(a)*400,center,Math.cos(a)*400);
    camera.lookAt(0,center,0);
    // Split the gauntlets left/right for side views so the torso hides the far arm.
    const split=arms&&i%4!==0;
    for(let pass=0;pass<=(split?1:0);pass++){
     renderer.clippingPlanes=split?[new THREE.Plane(new THREE.Vector3(Math.sign(Math.sin(a))*(pass?-1:1),0,0),0)]:[];
     renderer.render(scene,camera);
     ctx.drawImage(renderer.domElement,0,top,WIDTH,h,(i%4)*WIDTH,(Math.floor(i/4)+pass*2)*h,WIDTH,h);
    }
   }
   if(renderer.getContext().isContextLost())throw Error('context lost');
   const blob=await new Promise(resolve=>strip.toBlob(resolve,'image/webp',.86));
   if(blob?.type!=='image/webp')throw Error('WebP required');
   return {blob,crop:[top,h]};
  }finally{scene.remove(group);group.userData.release()}
 }
 return {render,dispose:()=>{renderer.dispose();renderer.forceContextLoss()}};
}
