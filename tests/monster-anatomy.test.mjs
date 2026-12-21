import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {anatomyReference,groupZones,activeZone,weaknessTier,HZ_METRICS,splitZone} from '../src/monster-anatomy.js';
const monsters=JSON.parse(readFileSync(new URL('../public/data/damage-monsters.json',import.meta.url)));
test('public reference images and manually inspected coordinates map to existing monster IDs and parts',()=>{
 let images=0,annotated=0;
 for(const [id,,name,zones] of monsters){
  const ref=anatomyReference(id);
  if(!ref)continue;
  images++;
  assert.match(ref.url,/^https:\/\/thehunterpedia\.com\/images\/monster-hunter-generations-ultimate\/[^/]+\.webp$/);
  assert.match(ref.page,/^https:\/\/thehunterpedia\.com\/monster-hunter-generations-ultimate\/monsters\//);
  if(!ref.points)continue;
  annotated++;
  const known=new Set(groupZones(zones).map(g=>g.part));
  for(const [part,point] of Object.entries(ref.points)){
   assert.ok(known.has(part),name+': '+part);
   assert.equal(point.length,2);
   assert.ok(point.every(v=>Number.isFinite(v)&&v>=0&&v<=100));
  }
 }
 assert.equal(images,77);assert.equal(annotated,17);
 assert.equal(anatomyReference(-1),null);
});
test('part groups preserve original damage table row indices and separate states',()=>{
 const zones=monsters.find(x=>x[0]===57)[3];
 const groups=groupZones(zones),head=groups.find(g=>g.part==='Head');
 assert.equal(head.rows.length,2);
 assert.equal(activeZone(head,-1).i,0);
 const charged=head.rows.find(r=>r.state==='Charged');
 assert.equal(activeZone(head,charged.i),charged);
 assert.deepEqual(groups.flatMap(g=>g.rows.map(r=>r.i)).sort((a,b)=>a-b),zones.map((_,i)=>i));
 assert.deepEqual(splitZone('Wing (Enraged)'),{part:'Wing',state:'Enraged'});
});
test('physical and elemental metrics use matching existing column order and thresholds',()=>{
 assert.deepEqual(HZ_METRICS,['Corte','Impacto','Disparo','Fuego','Agua','Hielo','Rayo','Dragón']);
 assert.equal(weaknessTier(45,0),'high');assert.equal(weaknessTier(44,0),'medium');
 assert.equal(weaknessTier(20,5),'high');assert.equal(weaknessTier(19,5),'medium');
 assert.equal(weaknessTier(0,3),'low');assert.equal(weaknessTier(null,0),'unknown');assert.equal(weaknessTier(-1,0),'unknown');
 assert.equal(monsters.find(x=>x[0]===2)[3][0][1],65);
});
