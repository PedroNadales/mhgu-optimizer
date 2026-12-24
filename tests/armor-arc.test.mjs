import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {Vector3} from "three";
import {localFiles,invisiblePiece,seriesKey,pieceKey,decodeArmor,readModel,readTexture} from '../src/armor-arc.js';
import {makeArmorGroup} from '../src/armor-scene.js';
import {connectArmor,readPiece} from '../src/armor-session.js';

// Synthetic square with restart markers. No game files are included.
function makeModel(){
 const b=Buffer.alloc(800);
 b.write('MOD');b.writeUInt16LE(212,4);b.writeUInt16LE(1,6);b.writeUInt16LE(1,8);
 b.writeUInt32LE(132,36);b.writeUInt32LE(300,44);b.writeUInt32LE(440,48);
 b.writeUInt32LE(500,52);b.writeUInt32LE(700,56);
 b.writeFloatLE(-20,80);b.writeFloatLE(40,84);b.writeFloatLE(40,220);
 b.writeUInt16LE(4,442);b[450]=20;b[451]=4;
 b.writeUInt32LE(0xa8fab018,460);b.writeUInt32LE(7,468);
 for(let i=0;i<4;i++){
  const k=500+20*i;
  b.writeUInt16LE((i%2)*32767,k);b.writeUInt16LE((i>>1)*32767,k+2);b[k+10]=127;
  b.writeUInt16LE(0x3800,k+16);b.writeUInt16LE(0x3800,k+18);
 }
 ;[0,1,2,65535,1,3,2].forEach((v,i)=>b.writeUInt16LE(v,700+i*2));
 return b;
}
function makeTexture(){
 const b=Buffer.alloc(536);b.write('TEX');b.writeUInt32LE(1+(4<<6)+(4<<19),8);
 b[13]=23;b.writeUInt16LE(0xf800,32);return b;
}
function makeArchive(){
 const head=Buffer.alloc(172);head.write('ARC');head.writeUInt16LE(17,4);head.writeUInt16LE(2,6);
 const entries=[makeModel(),makeTexture()],parts=[head];
 for(const [i,entry] of entries.entries()){
  const p=12+80*i,packed=deflateSync(entry);
  head.write(i?'m_helm041_BM':'m_helm041',p);
  head.writeUInt32LE(i?0x241f5deb:0x58a15856,p+64);
  head.writeUInt32LE(packed.length,p+68);head.writeUInt32LE(entry.length+0x40000000,p+72);
  head.writeUInt32LE(parts.reduce((s,b)=>s+b.length,0),p+76);parts.push(packed);
 }
 return Buffer.concat(parts);
}
test('local armor connects only supported relative paths and respects gender and slot',()=>{
 const list=['com/m/041/helm.arc','com/f/041/helm.arc','com/m/041/body.arc','com/m/m_face000.arc','com/m/041/readme.txt','com/f/other/helm.arc'].map(webkitRelativePath=>({webkitRelativePath}));
 assert.deepEqual([...localFiles(list).keys()],['m041:head','f041:head','m041:chest','m:face']);
 const index=JSON.parse(readFileSync('public/data/armor-views.json'));
 const id=Object.keys(index.parts.head).find(i=>index.parts.head[i]==='59bb6');
 assert.equal(pieceKey(index,'head',id,0),'m734:head');
 assert.equal(pieceKey(index,'head',id,1),'f734:head');
 assert.equal(pieceKey(index,'head',-1,0),null);
 assert.equal(connectArmor(list),true);assert.equal(connectArmor(list.slice(-2)),false);connectArmor([]);
});
test('decode compressed mesh, original coordinates, texture, triangle restart and build scene',async()=>{
 const file=new Blob([makeArchive()]);
 const first=readPiece(file);assert.equal(first,readPiece(file));
 const parsed=await first,mesh=parsed.geometry[0];
 assert.deepEqual([...mesh.positions.slice(0,6)],[-20,40,0,20,40,0]);
 assert.deepEqual([...mesh.uvs.slice(0,2)],[.5,.5]);
 assert.deepEqual([...mesh.indices],[0,1,2,1,3,2]);
 assert.deepEqual([...parsed.textures.base.rgba.slice(0,4)],[255,0,0,255]);
 const group=makeArmorGroup([parsed,parsed]);
 assert.equal(group.children.filter(m=>m.isSkinnedMesh).length,2);assert.equal(group.children[0].material.map.image.width,4);
 group.userData.release();
 if(process.env.FORGE_FIXTURE_DIR){
  const {mkdirSync,writeFileSync}=await import('node:fs');
  for(const gender of ['m','f'])for(const id of ['041','734']){
   const dir=process.env.FORGE_FIXTURE_DIR+'/'+gender+'/'+id;
   mkdirSync(dir,{recursive:true});
   for(const name of ['helm','body','wst','arm','leg'])writeFileSync(dir+'/'+name+'.arc',makeArchive());
  }
 }
});
test('malformed, oversized and out-of-bounds inputs are rejected',async()=>{
 const b=makeArchive();b.writeUInt32LE(0x7fffffff,84);
 await assert.rejects(decodeArmor(new Blob([b])));
 await assert.rejects(decodeArmor(new Blob(['invalid'])));
 const m=makeModel();m.writeUInt16LE(900,700);
 assert.throws(()=>readModel(m));assert.throws(()=>readTexture(Buffer.alloc(24)));
});
test('every wearable slot has a model or a verified zero model ID',()=>{
 const get=name=>JSON.parse(readFileSync('public/data/'+name+'.json'));
 const index=get('armor-views');
 let linked=0,zero=0,added=0;
 for(const [part,chunks] of Object.entries(get('manifest').armor)){
  for(let i=0;i<chunks;i++)for(const a of get('armor-'+part+'-'+i)){
   if(!a[7])continue;
   if(invisiblePiece(part,a[0])){zero++;continue}
   for(const g of [0,1])if(a[9]===2||a[9]===g){
    assert.ok(pieceKey(index,part,a[0],g),a[1]+' '+part+' '+g);
   }
   if(!index.parts[part][a[0]])added++;
   linked++;
  }
 }
 assert.deepEqual({linked,zero,added},{linked:5623,zero:14,added:365});
 assert.equal(pieceKey(index,'head',684,0),null);
 assert.equal(pieceKey(index,'head',684,1),'f566:head');
 assert.equal(seriesKey(index,'legs',512),seriesKey(index,'head',512));
});
test('arm pivots and weighted movement follow the shared skeleton without mutating buffer data',()=>{
 const b=makeModel();b[132]=6;
 const geometry=readModel(b),mesh=geometry[0];
 mesh.positions.set([46,37,-2]);
 const group=makeArmorGroup([{geometry,textures:{}}]);
 const vertex=()=>group.children[0].getVertexPosition(0,new Vector3());
 assert.ok(vertex().y<15);
 group.userData.pose('bind');
 assert.ok(vertex().distanceTo(new Vector3(46,37,-2))<.001);
 group.userData.pose('idle',1);
 const idle=vertex();
 group.userData.pose('look',1);
 assert.ok(vertex().distanceTo(idle)>1);
 assert.deepEqual([...mesh.positions.slice(0,3)],[46,37,-2]);
 group.userData.release();
});
test('weapon folders and multiple components stay separate from the hunter',async()=>{
 const files=localFiles(['weapon/w14/025.arc','weapon/w11/002.arc','weapon/w05/000.arc','weapon/w03/readme.txt'].map(webkitRelativePath=>({webkitRelativePath})));
 assert.deepEqual([...files.keys()],['weapon:gaxe025','weapon:sou002']);
 const archive=makeArchive();
 archive.fill(0,92,156);archive.write('gaxe025_BM',92);
 const model=await decodeArmor(new Blob([archive]));
 assert.ok(model.textures.base);
 model.weapon='gaxe025';
 model.geometry.push({...model.geometry[0],component:'sld025'});
 for(const solo of [false,true]){
  const group=makeArmorGroup([model],{solo});
  const meshes=[];group.traverse(m=>{if(m.isMesh)meshes.push(m)});
  assert.equal(meshes.length,2);
  assert.notEqual(meshes[0].parent,meshes[1].parent);
  assert.equal(meshes[0].material.map,meshes[1].material.map);
  group.userData.release();
 }
});
test('BC3 mask preserves separate gloss and opaque albedo',()=>{
 const tex=makeTexture();tex[24]=255;tex[25]=0;tex[26]=8;
 const decoded=readTexture(tex);
 assert.deepEqual([...decoded.gloss.slice(0,2)],[255,0]);
 assert.equal(decoded.rgba[7],255);
});
