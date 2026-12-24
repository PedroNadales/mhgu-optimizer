import * as THREE from 'three';

// Bind pivots in MOD coordinates. The pieces already share a common origin.
export function makeHunterRig(female){
 const bones=Array.from({length:20},()=>new THREE.Bone());
 function link(index,parent,x=0,y=0,z=0){
  bones[parent].add(bones[index]);
  bones[index].position.set(x,y,z);
 }
 link(1,0);link(2,1,0,15.4);link(3,2,0,22.7,-5.5);link(4,3,0,12.8,3.5);
 link(13,0);
 for(const side of [1,-1]){
  const arm=side===1?5:9,leg=side===1?14:17;
  link(arm,2,side*(female?3:4),19.6,-2);
  link(arm+1,arm,side*(female?13.5:14.5),2);
  link(arm+2,arm+1,side*27.5);
  link(arm+3,arm+2,side*26);
  link(leg,0,side*10,-18.6);link(leg+1,leg,0,-40);link(leg+2,leg+1,0,-36);
 }
 bones[0].updateMatrixWorld(true);
 const skeleton=new THREE.Skeleton(bones);
 function pose(mode,t=0){
  const relaxed=mode!=='bind',breath=mode==='idle'||mode==='look'?Math.sin(t*1.65):0;
  const turn=mode==='look'?Math.sin(t*.92):0;
  bones[2].rotation.set(-breath*.024,turn*.12,0);
  bones[2].position.y=15.4+breath*.45;
  bones[4].rotation.set(relaxed ? .055+breath*.016:0,turn*.54,turn*.045);
  for(const side of [1,-1]){
   const arm=side===1?6:10;
   bones[arm].rotation.set(0,0,relaxed?-side*(1.22+breath*.014):0);
   bones[arm+1].rotation.set(0,relaxed?-side*.27:0,relaxed?-side*.115:0);
   bones[arm+2].rotation.set(0,0,relaxed?side*.075:0);
  }
  bones[0].updateMatrixWorld(true);
 }
 return {skeleton,pose};
}

// Organize multi-model archives without changing any cached vertex data.
export function mountWeapon(components,rig,solo,modelKey){
 const rack=new THREE.Group();
 const short=/^(one|sou)/.test(modelKey);
 let n=0;
 for(const [name,part] of components){
  const box=new THREE.Box3().setFromObject(part);
  const pivot=new THREE.Group();
  part.position.copy(box.getCenter(new THREE.Vector3())).negate();
  pivot.add(part);
  const shield=/^(sld|shield|tate)/.test(name);
  pivot.rotation.x=-Math.PI/2;
  if(shield){
   pivot.position.set(solo?89:0,0,solo?0:-38);
  }else if(n++){
   pivot.position.x=short?-44:42;
  }else if(short)pivot.position.x=22;
  rack.add(pivot);
 }
 const bounds=new THREE.Box3().setFromObject(rack);
 const size=bounds.getSize(new THREE.Vector3());
 const slot=new THREE.Group();
 rack.position.copy(bounds.getCenter(new THREE.Vector3())).negate();
 slot.add(rack);
 slot.rotation.z=solo?-.52:-.68;
 if(!solo){
  const scale=Math.min(1.05,(short?100:178)/Math.max(size.x,size.y,size.z,1));
  slot.scale.setScalar(scale);
  slot.position.set(0,-2,-23-size.z*scale*.5);
  rig.skeleton.bones[2].add(slot);
 }
 return slot;
}

