import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {calculateStats,getCombatConditions} from '../src/stats.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../public/data/'+f+'.json',import.meta.url)));
const weapon=Array.from({length:3},(_,i)=>get('weapon-charge_blade-'+i)).flat().find(w=>w[3]==='Cera Cediment');
const fake=(ability,wp=weapon)=>({weapon:wp,weaponClass:'charge_blade',activated:Object.fromEntries(Object.entries(ability).map(([id,points])=>[id,{points,name:'skill '+id}])),baseDefense:400,defense:800,res:[5,-7,0,10,-10]});
test('Cera Cediment Critical Eye +2 cancels -20% base affinity',()=>{
 const s=calculateStats(fake({70:15}));assert.equal(s.baseAttack,370);assert.equal(s.baseAffinity,-20);assert.equal(s.affinity,0);assert.equal(s.attack,370);
});
test('weakness exploit, challenger and crit boost are conditional and affinity caps',()=>{
 const r=fake({70:15,71:10,94:15,75:10,40:10});
 assert.equal(calculateStats(r).affinity,0);assert.equal(calculateStats(r).attack,370);
 const s=calculateStats(r,weapon,{weak:true,rage:true});assert.equal(s.affinity,65);assert.equal(s.attack,390);assert.equal(s.positiveCrit,1.4);
 assert.equal(calculateStats(r,weapon,{weak:true,draw:true}).affinity,100);assert.ok(getCombatConditions(r).some(c=>c.id==='weak'));
});
test('handicraft uses correct stored sharpness bar, defense and resistances include active skills',()=>{
 const r=fake({35:15,18:20,19:20,22:10,25:-10});
 const s=calculateStats(r);assert.deepEqual(s.sharpness,weapon[9][2]);assert.equal(s.attack,390);assert.equal(s.defense,865);assert.equal(s.resistances[1].value,8);assert.equal(s.resistances[4].value,-30);
});
test('element modifiers and phial modifiers do not inflate raw affinity or attack',()=>{
 const s=calculateStats(fake({27:15,32:10,90:15},[...weapon.slice(0,8),[['Fire',40]],...weapon.slice(9)]));
 assert.equal(s.elements[0].value,54);assert.equal(s.artilleryBonus,35);assert.equal(s.attack,370);assert.equal(s.affinity,-20);
});
test('negative affinity and Bitter Affinity use signed expectation',()=>{
 assert.ok(calculateStats(fake({76:10})).effectiveRaw>calculateStats(fake({})).effectiveRaw);
});
