import test from 'node:test';
import assert from 'node:assert/strict';
import {readGallery,localGallery,drawFrame,validKey,fileName} from '../src/turntable.js';
import {checkPublic} from '../scripts/gallery-build.mjs';

test('gallery references are constrained to known slots and local WebP names',()=>{
 const gallery=readGallery({version:1,sheets:{'m734:head':[10,120],'weapon:gaxe025':[30,340]}},n=>n);
 assert.equal(gallery.get('m734:head').src,'m734-head.webp');
 assert.equal(fileName('weapon:gaxe025'),'weapon-gaxe025.webp');
 for(const k of ['../test','m:x.arc','weapon:https://example.org','m734:face','m734:.'])assert.equal(validKey(k),false);
 for(const crop of [[0,0],[1,512],[-2,33],[0.2,6]]){
  assert.throws(()=>readGallery({version:1,sheets:{'f734:arms':crop}},n=>n));
 }
 checkPublic('public');
});
test('local preview never resolves missing sheets through a network fallback',async()=>{
 const manifest={name:'gallery.json',webkitRelativePath:'demo/gallery.json',text:async()=>JSON.stringify({version:1,sheets:{'f041:legs':[120,270]}})};
 const file={type:'image/webp',size:320,webkitRelativePath:'demo/f041-legs.webp'};
 assert.equal((await localGallery([manifest,file])).get('f041:legs').src,file);
 await assert.rejects(localGallery([manifest,{...file,webkitRelativePath:'elsewhere/f041-legs.webp'}]));
});
test('compositing switches weapon order and keeps the far gauntlet behind the body',()=>{
 const calls=[],ctx={clearRect(){},drawImage(...args){calls.push(args)}};
 const sheets=['m734:arms','m734:chest','weapon:gaxe025'].map(key=>({key,image:key,h:100,y:25}));
 drawFrame(ctx,sheets,0);
 assert.deepEqual(calls.map(x=>x[0]),['m734:arms','weapon:gaxe025','m734:chest','m734:arms']);
 assert.equal(calls[0][2],200);
 calls.length=0;drawFrame(ctx,sheets,5);
 assert.deepEqual(calls.map(x=>x[0]),['m734:arms','m734:chest','weapon:gaxe025','m734:arms']);
 assert.equal(calls[3][1],448);assert.equal(calls[3][2],100);
});
