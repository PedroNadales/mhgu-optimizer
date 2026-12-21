import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {materialIconData} from '../src/material-icons.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../public/data/'+f+'.json',import.meta.url)));
test('every unique recipe or hunting material has a verified reference and recorded color',()=>{
 const ids=new Set([...Object.keys(get('farm-materials')),...Object.keys(get('bestiary-items'))]);
 assert.equal(ids.size,2286);
 const types=new Set();
 for(const id of ids){
  const icon=materialIconData(id);assert.ok(icon,'missing '+id);types.add(icon.name);
  assert.match(icon.color,/^#[0-9a-f]{6}$/);assert.equal(icon.sources.length,2);
  assert.ok(icon.sources.every(url=>url.startsWith('https://raw.githubusercontent.com/')&&url.endsWith(icon.name+'.png')));
 }
 assert.equal(types.size,42);
 assert.equal(materialIconData('unmapped'),null);
});
test('material IDs preserve recorded item shape and color rather than using rarity or text guesses',()=>{
 const rathian=materialIconData(1172),rathalos=materialIconData(1202);
 assert.equal(rathian.name,'icon_scale');assert.equal(rathalos.name,'icon_scale');
 assert.equal(rathian.color,'#70c888');assert.equal(rathalos.color,'#f85858');
 assert.equal(materialIconData(1425).name,'icon_shell');assert.equal(materialIconData(1430).name,'icon_fang');
 assert.equal(materialIconData(1425).color,'#e2a626');
 assert.equal(materialIconData(325).name,'icon_ore');
 assert.equal(materialIconData(417).name,'icon_bone');
 assert.equal(materialIconData(358).name,'icon_quest_mark');
 assert.equal(materialIconData(1966381).name,'icon_fang');
});
