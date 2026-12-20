import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {emptyDraft,buildManualSet,draftFromResult,usedSlots} from '../src/set-model.js';
import {estimateDamage,CB_PRESETS} from '../src/damage.js';
import {buildFarmSteps,aggregateMaterials} from '../src/farm.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../public/data/'+f+'.json',import.meta.url)));
const data={...get('skills'),decorations:get('decorations')};
const w=[73,5,'Cera Cediment','Cera Cediment',370,-20,1,0,[],[[0,0,0,0,0,10,0],[0,0,0,0,0,10,0],[0,0,0,0,0,10,0]],'Impact',6];
const armor=(id,sk,slots=1,cls='A')=>[id,'Pieza '+id,'Pieza', [10,20],[1,2,3,4,5],slots,sk,1,cls,2,1,1,0];
test('manual builder shares torso multiplier for chest and its jewels, limits slots, and derives defense',()=>{
 const d=emptyDraft('charge_blade',w);
 d.armor=[armor(1,[[203,1]]),armor(2,[[70,4]]),armor(3,[]),armor(4,[]),armor(5,[])];
 const jewel=[1,'Joya','Jewel',1,[[70,1]],1,1,1,0];
 d.jewels[1]=[jewel,jewel];
 const r=buildManualSet(d,data);
 assert.equal(r.items[1].factor,2);assert.equal(r.totals[70],10);assert.equal(r.activated[70].points,10);assert.equal(usedSlots(r.items[1]),1);assert.equal(r.defense,100);assert.equal(r.complete,true);
 const restored=buildManualSet(draftFromResult(r),data);assert.deepEqual(restored.totals,r.totals);
});
test('manual incompatible armor is excluded and gaps remain incomplete',()=>{const d=emptyDraft('charge_blade',w);d.armor[1]=armor(1,[[70,20]],1,'G');const r=buildManualSet(d,data);assert.equal(r.complete,false);assert.equal(r.items[1].a,null);assert.equal(r.activated[70],undefined)});
test('expected damage uses negative affinity, physical hitzone and impact phials independently',()=>{
 const r=buildManualSet(emptyDraft('charge_blade',w),data);
 const d=estimateDamage(r,{mv:75,hits:1,physical:45,elemental:0,phials:3,phialType:'aed'});
 assert.equal(d.raw,156.59);assert.equal(d.phial,111);assert.equal(d.element,0);assert.equal(d.total,267.59);
 const weak=estimateDamage({...r,activated:{71:{points:10},90:{points:10}}},{physical:40,conditions:{weak:true},phials:1});assert.equal(weak.stats.affinity,-20);assert.equal(weak.phial,24.05);
 assert.equal(CB_PRESETS.find(x=>x.phialType==='aed').mv,75);
});
test('elemental damage uses the matching elemental zone and no impact raw for elemental phials',()=>{
 const weapon=[...w];weapon[8]=[['Ice',40]];weapon[10]='Element';
 const r=buildManualSet(emptyDraft('charge_blade',weapon),data);
 const d=estimateDamage(r,{mv:0,hits:2,physical:0,elemental:25,phials:3,phialType:'aed'});
 assert.equal(d.raw,0);assert.equal(d.element,22.5);assert.equal(d.phial,90);
});
test('farm sums repeated jewels and respects completed pieces, route, recipe alternatives and material stock',()=>{
 const steps=[{key:'a',label:'Armor',count:1,variants:[['Create',[[1,2]]]]},{key:'j',label:'Jewel',count:3,variants:[['Create',[[1,1]]],['Create B',[[2,2]]]]},{key:'w',label:'Weapon',count:1,weapon:true,defaultSkip:true,variants:[['Create',[[1,5]]]]}];
 assert.deepEqual(aggregateMaterials(steps,{j:'Create B'},{a:true},{2:2}).map(x=>[x.id,x.need,x.remaining]),[[2,6,4]]);
 assert.equal(aggregateMaterials(steps,{}, {},{1:1})[0].remaining,4);
});
test('real Cera Cediment recipe has a complete path and excludes previous weapon from material totals',()=>{
 const rows=Array.from({length:3},(_,i)=>get('weapon-charge_blade-'+i)).flat(),weapon=rows.find(x=>x[3]==='Cera Cediment'),r=buildManualSet(emptyDraft('charge_blade',weapon),data);
 const steps=buildFarmSteps(r,{armor:{},jewels:{},weapon:get('farm-weapon-charge_blade')});
 assert.ok(steps.find(x=>x.label.includes('Sedimento cerámico')));
 const materials=aggregateMaterials(steps,{}, {},{}),names=get('farm-materials');
 assert.ok(materials.length>4);assert.ok(materials.every(x=>names[x.id]));
 assert.ok(materials.some(x=>names[x.id][1]==='Hyper Diablos Cortex'));
});
test('monster and farming sources are factual, linked and nonempty',()=>{
 const mon=get('damage-monsters').find(x=>x[1]==='Rathian');assert.equal(mon[3].find(x=>x[0]==='Head')[1],90);
 const material=get('farm-materials'),id=+Object.keys(material).find(k=>material[k][1]==='Hyper Diablos Cortex');assert.ok(get('farm-sources-'+id%32)[id].length);
});
