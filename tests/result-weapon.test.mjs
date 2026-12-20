import test from 'node:test';
import assert from 'node:assert/strict';
import {matchSavedWeapon} from '../src/result-weapon.js';
const cera=[73,5,'Sedimento cerámico','Cera Cediment',370,-20,1,0,[],[],'Impact',6];
const groups=[{key:'charge_blade',rows:[cera,[73,2,'Arma cerámica','Cera Strongarm'],[73,3,'Arma cerámica','Cera Strongarm']]},{key:'bow',rows:[[73,5,'Arco','Bow']]}];
const saved=name=>({items:[null,null,null,null,null,{name}]});
test('legacy saved Cera Cediment restores exact class and level for all icon locations',()=>{
 assert.deepEqual(matchSavedWeapon(saved('Sedimento cerámico'),groups),{weapon:cera,weaponClass:'charge_blade'});
});
test('ambiguous weapon levels restore only class, never invent a level',()=>{
 assert.deepEqual(matchSavedWeapon(saved('Arma cerámica'),groups),{weaponClass:'charge_blade'});
 assert.deepEqual(matchSavedWeapon(saved('Inexistente'),groups),{});
});
test('existing weapon with missing class is recovered by exact identity',()=>{
 assert.deepEqual(matchSavedWeapon({weapon:cera},groups),{weapon:cera,weaponClass:'charge_blade'});
});
