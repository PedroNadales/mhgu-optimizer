import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {groupWeaponTree,makeWeaponTree,craftingRoute,lineage,isPointMaterial,materialLabel} from '../src/weapon-tree.js';
import {parseRoute,routeHash,groupFor} from '../src/navigation.js';
import {encodeSet,decodeSet} from '../src/share.js';
import {buildManualSet,emptyDraft} from '../src/set-model.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../public/data/'+f+'.json',import.meta.url)));
const manifest=get('manifest'),data={manifest,...get('skills'),decorations:get('decorations'),armors:Object.fromEntries(Object.entries(manifest.armor).map(([p,n])=>[p,Array.from({length:n},(_,i)=>get('armor-'+p+'-'+i)).flat()]))};
const load=async c=>Array.from({length:c.chunks},(_,i)=>get('weapon-'+c.key+'-'+i)).flat();
test('grouped tree preserves every level and exact cross-family parent in 14 weapon classes',async()=>{
 for(const c of manifest.classes){
  const tree=makeWeaponTree(get('farm-weapon-'+c.key),await load(c)),g=groupWeaponTree(tree);
  assert.equal(Object.values(g.groups).flatMap(x=>x.levels).length,Object.keys(tree.nodes).length);
  for(const n of Object.values(tree.nodes)){
   const parent=tree.nodes[n.parent];if(!parent)continue;
   const a=g.membership[n.id],b=g.membership[parent.id];
   if(a!==b){assert.equal(g.groups[a].parent,b);assert.equal(g.groups[a].from,parent.id);assert.equal(g.groups[a].to,n.id)}
   else assert.ok(g.groups[a].levels.includes(parent.id));
  }
  assert.ok(g.roots.length);
 }
});
test('Cera Cediment route starts at direct level 2, not bone chain, and points remain points',async()=>{
 const c=manifest.classes.find(c=>c.key==='charge_blade'),tree=makeWeaponTree(get('farm-weapon-charge_blade'),await load(c)),n=Object.values(tree.nodes).find(n=>n.weapon?.[3]==='Cera Cediment');
 const route=craftingRoute(tree,n.id);
 assert.equal(tree.nodes[route.start].weapon[1],2);assert.equal(route.steps.length,4);assert.equal(route.steps[0].recipes[0][0],'Create');
 const mats=get('farm-materials');assert.ok(route.steps.at(-1).recipes.flatMap(x=>x[1]).some(([id,q])=>q===12&&isPointMaterial(mats[id])));
 assert.equal(materialLabel(mats[1966381],1966381),'Materiales Diablos · G');
});
test('hash routes preserve entity identity and legacy catalog links',()=>{
 const r=parseRoute(routeHash('tree',{class:'charge_blade',id:73,level:5}));assert.equal(r.page,'tree');assert.equal(r.kind,'charge_blade');assert.equal(r.id,'73');assert.equal(r.level,'5');assert.equal(groupFor(r.page).id,'library');assert.equal(parseRoute('#/catalog').page,'skills');assert.equal(parseRoute('#/unknown').page,'builder');
});
test('shared set reloads canonical data without character or charm identifiers',async()=>{
 const c=manifest.classes.find(c=>c.key==='charge_blade'),w=(await load(c)).find(w=>w[3]==='Cera Cediment'),draft=emptyDraft(c.key,w);
 draft.charm={id:'private-character-id',slots:2,skills:[[18,5]]};const r=buildManualSet(draft,data),token=encodeSet(r),decoded=await decodeSet(token,data,load);
 assert.equal(decoded.weapon[3],'Cera Cediment');assert.equal(decoded.charm.id,'custom');assert.deepEqual(decoded.charm.skills,r.charm.skills);assert.deepEqual(decoded.totals,r.totals);assert.equal(decoded.freeSlots,r.freeSlots);
 assert.ok(!atob(token.replace(/-/g,'+').replace(/_/g,'/')).includes('private-character-id'));
 await assert.rejects(decodeSet('bad!',data,load));
 const invalid=btoa(JSON.stringify([1,c.key,w[0],w[1],0,[null,null,null,null,null],[4,[]],[[],[],[],[],[],[],[]]])).replace(/=+$/g,'');await assert.rejects(decodeSet(invalid,data,load));
});
