import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

import {makeHunterRig,mountWeapon} from './hunter-rig.js';
export function makeArmorGroup(models,{gender=0,mode='rest',solo=false}={}){
 const rig=makeHunterRig(gender===1),components=new Map();
 const weapon=models.find(m=>m.weapon);
 const identity=new THREE.Matrix4();
 const group=new THREE.Group();
 const skin=models.find(m=>m.textures.skin)?.textures.skin;
 const textures=new Map();
 function mapFor(source){
  if(!source)return null;
  if(!textures.has(source)){
   const tex=new THREE.DataTexture(source.rgba,source.width,source.height);
   tex.colorSpace=THREE.SRGBColorSpace;
   tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
   tex.magFilter=THREE.LinearFilter;
   tex.minFilter=THREE.LinearMipmapLinearFilter;
   tex.generateMipmaps=true;tex.anisotropy=4;
   tex.needsUpdate=true;
   textures.set(source,tex);
  }
  return textures.get(source);
 }
 function glossFor(mask){
  if(!mask?.gloss)return null;
  if(!textures.has(mask.gloss)){
   const tex=new THREE.DataTexture(mask.gloss,mask.width,mask.height,THREE.RedFormat);
   tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
   tex.magFilter=THREE.LinearFilter;
   tex.minFilter=THREE.LinearMipmapLinearFilter;
   tex.generateMipmaps=true;tex.needsUpdate=true;
   textures.set(mask.gloss,tex);
  }
  return textures.get(mask.gloss);
 }
 for(const model of models)for(const part of model.geometry){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(part.positions,3));
  geo.setAttribute('normal',new THREE.BufferAttribute(part.normals,3));
  geo.setAttribute('uv',new THREE.BufferAttribute(part.uvs,2));
  geo.setIndex(new THREE.BufferAttribute(part.indices,1));
  const map=mapFor(model.textures[part.texture]||(part.texture==='skin'?skin:null));
  const metal=part.material.includes('env'),glow=part.material.includes('emi');
  const mat=new THREE.MeshPhongMaterial({
   map,color:map?0xffffff:part.texture==='skin'?0xd19c7a:0xb1a99e,
   side:THREE.DoubleSide,specular:metal?0x615e59:part.texture==='skin'?0x14100e:0x191818,
   specularMap:metal?glossFor(model.textures[part.texture]):null,
   shininess:metal?42:14,emissive:glow?0xffffff:0,emissiveMap:glow?map:null,emissiveIntensity:.42
  });
  if(model.weapon){
   if(!components.has(part.component))components.set(part.component,new THREE.Group());
   components.get(part.component).add(new THREE.Mesh(geo,mat));
  }else{
   geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(part.joints,4));
   geo.setAttribute('skinWeight',new THREE.BufferAttribute(part.weights,4));
   const mesh=new THREE.SkinnedMesh(geo,mat);
   mesh.bind(rig.skeleton,identity);
   mesh.frustumCulled=false;
   group.add(mesh);
  }
 }
 group.add(rig.skeleton.bones[0]);
 if(weapon){
  const mount=mountWeapon(components,rig,solo,weapon.weapon);
  if(solo)group.add(mount);
 }
 group.userData.pose=rig.pose;
 rig.pose(mode);
 group.userData.release=()=>{
  rig.skeleton.dispose();
  group.traverse(mesh=>{if(mesh.isMesh){mesh.geometry.dispose();mesh.material.dispose()}});
  textures.forEach(texture=>texture.dispose());
 };
 return group;
}

export function mountScene(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,0.2,4000);
 camera.position.set(0,0,350);
 const controls=new OrbitControls(camera,canvas);
 controls.minPolarAngle=0.07;
 controls.maxPolarAngle=Math.PI-0.07;
 controls.zoomSpeed=0.85;
 const {fill,key,front}=studioLights(scene);
 let group=null,dist=340,center=new THREE.Vector3(),frame=0,dirty=false;
 let weaponOnly=false,mode='rest',visible=true,start=0,last=0;
 function draw(){
  if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render);
 }
 function render(now){
  frame=0;
  if(!visible||document.hidden)return;
  if(group&&(mode==='idle'||mode==='look')){
   draw();
   if(now-last<32)return;
   last=now;
   group.userData.pose(mode,(now-start)/1000);
  }
  renderer.render(scene,camera);
 }
 const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;draw()});
 visibility.observe(canvas);
 document.addEventListener('visibilitychange',draw);
 function fit(){
  if(!group)return;
  const box=new THREE.Box3().setFromObject(group);
  const size=box.getSize(new THREE.Vector3());
  box.getCenter(center);
  const half=Math.tan(camera.fov*Math.PI/360);
  dist=Math.max(size.y,size.x/camera.aspect,size.z/camera.aspect,1)*0.58/half+size.z/2;
  controls.minDistance=dist*0.09;
  controls.maxDistance=dist*3;
  camera.far=Math.max(4000,dist*5);
  camera.updateProjectionMatrix();
 }
 function reset(){
  dirty=false;controls.target.copy(center);
  camera.position.copy(center).add(new THREE.Vector3(0,0,dist));
  controls.update();draw();
 }
 function resize(){
  const {clientWidth:w,clientHeight:h}=canvas;
  if(!w||!h)return;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();fit();
  if(!dirty)reset();else draw();
 }
 const observer=new ResizeObserver(resize);
 observer.observe(canvas);
 controls.addEventListener('change',draw);
 controls.addEventListener('start',()=>{dirty=true});
 resize();
 return {
  pose(next){
   mode=next;start=performance.now();
   if(!group)return;
   group.userData.pose(mode);
   group.traverse(mesh=>{if(mesh.isSkinnedMesh)mesh.boundingBox=null});
   fit();if(!dirty)reset();else draw();
  },
  show(models,gender,solo){
   if(weaponOnly!==solo){dirty=false;weaponOnly=solo}
   if(group){scene.remove(group);group.userData.release();group=null}
   if(models.length){group=makeArmorGroup(models,{mode,gender,solo});scene.add(group);fit();if(!dirty)reset()}
   draw();
  },
  rotate(angle){
   dirty=true;
   camera.position.sub(controls.target).applyAxisAngle(new THREE.Vector3(0,1,0),angle).add(controls.target);
   controls.update();draw();
  },
  zoom(factor){
   dirty=true;
   camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
   controls.update();draw();
  },
  light(amount){key.intensity=2.1*amount;fill.intensity=1.7*amount;front.intensity=0.65*amount;draw()},
  reset,
  dispose(){
   visible=false;visibility.disconnect();document.removeEventListener('visibilitychange',draw);
   observer.disconnect();controls.dispose();group?.userData.release();
   cancelAnimationFrame(frame);renderer.dispose();
  }
 };
}

export function studioLights(scene){
 const fill=new THREE.HemisphereLight(0xfff6eb,0xbcc9ef,1.7);
 const key=new THREE.DirectionalLight(0xffead5,2.1);
 key.position.set(4,7,5);
 const rim=new THREE.DirectionalLight(0xb9dbff,1.8);
 rim.position.set(-5,3,-4);
 const front=new THREE.DirectionalLight(0xffffff,0.65);
 front.position.set(-2,1,5);
 scene.add(fill,key,rim,front);
 return {fill,key,front};
}
