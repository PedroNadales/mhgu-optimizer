import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

// Keep each piece in the shared bind pose. Center the camera, never the individual meshes.
export function makeArmorGroup(models){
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
   tex.generateMipmaps=true;
   tex.needsUpdate=true;
   textures.set(source,tex);
  }
  return textures.get(source);
 }
 for(const model of models)for(const part of model.geometry){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(part.positions,3));
  geo.setAttribute('normal',new THREE.BufferAttribute(part.normals,3));
  geo.setAttribute('uv',new THREE.BufferAttribute(part.uvs,2));
  geo.setIndex(new THREE.BufferAttribute(part.indices,1));
  const map=mapFor(model.textures[part.texture]||(part.texture==='skin'?skin:null));
  const mat=new THREE.MeshPhongMaterial({
   map,color:map?0xffffff:part.texture==='skin'?0xd19c7a:0xb1a99e,
   side:THREE.DoubleSide,specular:part.material.includes('_env')?0x35312d:0x101010,shininess:22
  });
  group.add(new THREE.Mesh(geo,mat));
 }
 group.userData.release=()=>{
  group.children.forEach(mesh=>{mesh.geometry.dispose();mesh.material.dispose()});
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
 const fill=new THREE.HemisphereLight(0xfff6eb,0xbcc9ef,1.7);
 const key=new THREE.DirectionalLight(0xffead5,2.1);
 key.position.set(4,7,5);
 const rim=new THREE.DirectionalLight(0xb9dbff,1.8);
 rim.position.set(-5,3,-4);
 const front=new THREE.DirectionalLight(0xffffff,0.65);
 front.position.set(-2,1,5);
 scene.add(fill,key,rim,front);
 let group=null,dist=340,center=new THREE.Vector3(),frame=0,dirty=false;
 function draw(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;renderer.render(scene,camera)});
 }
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
  show(models){
   if(group){scene.remove(group);group.userData.release();group=null}
   if(models.length){group=makeArmorGroup(models);scene.add(group);fit();if(!dirty)reset()}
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
   observer.disconnect();controls.dispose();group?.userData.release();
   cancelAnimationFrame(frame);renderer.dispose();
  }
 };
}
