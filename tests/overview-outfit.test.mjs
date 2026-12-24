import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mapOverviewUrl,mapOverviewPoints,mapSource} from '../src/maps.js';
import {DEFAULT_FIT,FIT_LIMITS,normalizeFit,outfitMasks,uniformReference,outfitReferences,spriteGeometry} from '../src/outfit-preview.js';
import {PARTS} from '../src/data.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../public/data/'+f+'.json',import.meta.url)));
test('15 full maps use the source diagram positions; night maps reuse the same terrain',()=>{
 const maps=get('maps-reference'),all=Object.values(maps).filter(m=>mapOverviewUrl(m));
 assert.equal(all.length,15);
 for(const m of all){
  assert.match(mapOverviewUrl(m),/^https:\/\/raw\.githubusercontent\.com\/jestar719\/mhgu\/[0-9a-f]{40}\/.+\.gif$/);
  const pts=mapOverviewPoints(m,m.areas);
  assert.equal(pts.length,Object.keys(m.overview.points).length);
  assert.ok(pts.some(p=>p.area===0));assert.equal(new Set(pts.map(p=>p.x+':'+p.y)).size,pts.length);
  assert.ok(pts.every(p=>p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100));
  assert.deepEqual(mapOverviewPoints(m,[99]),[]);
 }
 assert.equal(mapOverviewUrl(mapSource(maps,101)),mapOverviewUrl(maps[1]));
 assert.equal(mapOverviewUrl(maps[9]),null);
 assert.deepEqual(mapOverviewPoints({overview:{points:{1:[-5,10],2:[50,200],3:['10',20]}}},[1,2,3]),[]);
});
test('mixed outfit references are independently resolved; only a complete identical reference may render uncut',()=>{
 const index=get('armor-views'),mk=id=>[+id];
 const head=Object.entries(index.parts.head).find(([,id])=>index.sets[id]?.[0]),same=PARTS.map(p=>Object.entries(index.parts[p]).find(([,id])=>id===head[1]));
 const selected=same.map(x=>x?mk(x[0]):null),entries=outfitReferences(index,selected,0);
 assert.equal(entries[0].ref.pageId,head[1]);
 assert.equal(uniformReference(outfitReferences(index,[selected[0],null,null,null,null],0)),null);
 const other=Object.entries(index.parts.chest).find(([,id])=>index.sets[id]?.[0]&&index.sets[id][0]!==index.sets[head[1]][0]);
 const mixed=outfitReferences(index,[selected[0],mk(other[0]),null,null,null],0);
 assert.notEqual(mixed[0].ref.url,mixed[1].ref.url);assert.equal(mixed[2].ref,null);assert.equal(uniformReference(mixed),null);
 const uniform=PARTS.map(part=>({part,piece:[1],ref:entries[0].ref}));
 assert.equal(uniformReference(uniform),entries[0].ref);
});
test('outfit masks separate five body regions, with two arm regions, and sanitize crop settings',()=>{
 const masks=outfitMasks(DEFAULT_FIT);assert.deepEqual(Object.keys(masks),PARTS);
 assert.equal(masks.arms.length,2);assert.equal(Object.values(masks).flat().length,6);
 assert.ok(Object.values(masks).flat().every(p=>p.startsWith('polygon(')&&!p.includes('NaN')));
 const fit=normalizeFit({head:900,shoulder:-50,waist:'evil',legs:NaN,arms:-5});
 for(const [k,v] of Object.entries(fit))assert.ok(v>=FIT_LIMITS[k][0]&&v<=FIT_LIMITS[k][1]);
 assert.ok(fit.head<fit.shoulder&&fit.shoulder<fit.waist&&fit.waist<fit.legs);
 assert.deepEqual(spriteGeometry(270,16200),{count:60,direction:'vertical'});
 assert.deepEqual(spriteGeometry(16200,270),{count:60,direction:'horizontal'});
 assert.equal(spriteGeometry(200,491),null);
});
