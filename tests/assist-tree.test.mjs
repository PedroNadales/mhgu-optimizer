import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import GLPK from 'glpk.js/node';
import {solveSet,buildModel} from '../src/solver.js';
import {summarizeSet} from '../src/set-model.js';
import {monsterBlocks,assistConfig,applySuggestion,suggestAdditionalSkills,blankAssist} from '../src/assist.js';
import {makeWeaponTree,lineage,descendants} from '../src/weapon-tree.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../public/data/'+f+'.json',import.meta.url)));
const manifest=get('manifest'),data={...get('skills'),charms:get('charms'),decorations:get('decorations'),armors:Object.fromEntries(Object.entries(manifest.armor).map(([p,n])=>[p,Array.from({length:n},(_,i)=>get('armor-'+p+'-'+i)).flat()]))};
const config={rank:8,village:10,gender:0,weapon:get('weapon-charge_blade-0')[0],weaponClass:'charge_blade',targets:[{id:90,points:10,optional:false},{id:18,points:10,optional:false}],preventNegative:true,inventory:{charms:[{id:'sample',skills:[[90,6]],slots:2}]},ownedArmor:false,ownedJewels:false,goal:'defense'};
test('assisted solver pins an exact piece and excludes competing pieces before optimization',async()=>{
 const g=await GLPK(),baseline=await solveSet(g,data,config,'owned',10);
 assert.ok(baseline.items);
 const head=baseline.items[0].a[0],chest=baseline.items[1].a[0];
 const locked={...config,lockedArmor:{head},excludedArmor:{chest:[chest]}};
 const result=await solveSet(g,data,locked,'owned',10);
 assert.ok(result.items);assert.equal(result.items[0].a[0],head);assert.notEqual(result.items[1].a[0],chest);
 assert.throws(()=>buildModel(g,data,{...locked,excludedArmor:{head:[head]}},'owned'),/pieza fijada/);
});
test('monster exclusions require every recipe alternative to contain a forbidden specific source',()=>{
 const rules={armor:{head:{1:[[7],[8]],2:[[7,8]],3:[[7],[]],4:[[7],[7,9]]}},jewels:{50:[[7]]}};
 assert.deepEqual(monsterBlocks(rules,[7]).armor.head,[2,4]);assert.deepEqual(monsterBlocks(rules,[7,8]).armor.head,[1,2,4]);
 const a=assistConfig({...blankAssist(),monsters:[7],locked:{head:9},excluded:{head:[3]}},rules);
 assert.deepEqual(a.excludedArmor.head,[3,2,4]);assert.deepEqual(a.excludedJewels,[50]);assert.equal(a.lockedArmor.head,9);
 assert.ok(Object.values(monsterBlocks(get('assist-monster-recipes'),[7]).armor).flat().length>0);
});
test('suggestions fill only free slots, use torso multiplier, preserve positive skills and honor inventory',()=>{
 const d={skills:{1:{active:[[10,'Extra','']]},2:{active:[[10,'Required',''],[-10,'Penalty','']]}},souls:{},decorations:[[1,'Good','Good',1,[[1,1]],0,1,1,0],[2,'Bad','Bad',1,[[1,2],[2,-1]],0,1,1,0]]};
 const items=Array.from({length:7},(_,i)=>({name:'slot '+i,skills:i===1?[[1,4],[2,5]]:[],jewels:[],slots:i===1?1:0,factor:i===1?2:1}));
 const r=summarizeSet({items,weapon:null,weaponClass:'charge_blade',charm:{id:'none'}},d);
 const cfg={rank:13,village:10,preventNegative:true,assistSuggest:true};
 const suggestions=suggestAdditionalSkills(r,d,cfg);assert.equal(suggestions.length,1);assert.equal(suggestions[0].placements[0].jewel[0],1);
 const applied=applySuggestion(r,suggestions[0].placements,d);assert.equal(applied.freeSlots,0);assert.equal(applied.activated[1].points,10);assert.equal(applied.activated[2].points,10);
 assert.deepEqual(suggestAdditionalSkills(r,d,{...cfg,excludedJewels:[1]}),[]);
 assert.deepEqual(suggestAdditionalSkills(r,d,{...cfg,ownedJewels:true,inventory:{jewels:{}}}),[]);
});
test('all weapon classes have a complete acyclic tree and Cera Cediment follows recorded parents',()=>{
 for(const c of manifest.classes){
  const rows=Array.from({length:c.chunks},(_,i)=>get('weapon-'+c.key+'-'+i)).flat(),table=get('farm-weapon-'+c.key),tree=makeWeaponTree(table,rows);
  assert.ok(tree.roots.length>0);const visited=tree.roots.flatMap(id=>descendants(tree,id));assert.equal(visited.length,Object.keys(tree.nodes).length);assert.equal(new Set(visited).size,visited.length);
  assert.equal(Object.values(tree.nodes).filter(n=>n.weapon).length+tree.unmapped.length,rows.length);
  if(c.key==='charge_blade'){const n=Object.values(tree.nodes).find(n=>n.weapon?.[3]==='Cera Cediment');assert.ok(n?.weapon);const path=lineage(tree,n.id);assert.ok(path.length>1);for(let i=1;i<path.length;i++)assert.equal(tree.nodes[path[i]].parent,path[i-1]);}
 }
});
test('bestiary index and details match existing hitzones and quest/material IDs',()=>{
 const index=get('bestiary-index'),zones=get('damage-monsters'),items=get('bestiary-items'),ref=get('farm-reference');
 assert.equal(index.length,129);assert.equal(index.filter(m=>m[7]).length,93);
 for(const m of index){assert.ok(m[4]);const d=get('bestiary-detail-'+m[0]%8)[m[0]];assert.ok(d);for(const row of d.drops)assert.ok(items[row[0]]);for(const row of d.quests)assert.ok(ref.quests[row[0]]);if(m[7])assert.ok(zones.some(z=>z[0]===m[0]));}
});
