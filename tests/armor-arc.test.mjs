import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {localFiles,pieceKey,decodeArmor,readModel,readTexture} from '../src/armor-arc.js';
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
 assert.equal(group.children.length,2);assert.equal(group.children[0].material.map.image.width,4);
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
