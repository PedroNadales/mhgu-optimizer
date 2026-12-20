import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {iconSources,officialIconClip} from '../src/icon-sources.js';
import {PARTS} from '../src/data.js';

test('MHGU references cover all equipment classes and rarity variants',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../public/data/manifest.json',import.meta.url)));
 for(const name of [...PARTS,...manifest.classes.map(c=>c.key),'charm']){
  const urls=iconSources(name,10);
  assert.equal(urls.length,2);
  assert.ok(urls.every(u=>u.endsWith('_r10.png')));
  assert.ok(iconSources(name,11).every(u=>u.endsWith('_rX.png')));
  assert.ok(iconSources(name).every(u=>!/_r(?:\d+|X)\.png$/.test(u)));
 }
});
test('all supported elements, statuses and jewels have an image reference',()=>{
 for(const key of ['fire','water','thunder','ice','dragon','poison','blast','paralysis','sleep','jewel'])
  assert.match(iconSources(key)[0],/^https:\/\//);
 for(const key of ['attack','affinity','defense','health','stamina','sharpness','skills','slots','weapon_unknown'])assert.equal(iconSources(key).length,2);
 assert.deepEqual(iconSources('constructor'),[]);
});

test('opaque official status icons have a distinct non-rectangular clipping region for each source',()=>{
 for(const name of ['attack','affinity','defense']){
  const urls=iconSources(name);
  for(let i=0;i<urls.length;i++)assert.match(officialIconClip(name,i),/^polygon\(evenodd,/);
  assert.notEqual(officialIconClip(name,0),officialIconClip(name,1));
 }
 for(const name of ['charge_blade','jewel','water','charm'])assert.equal(officialIconClip(name),undefined);
});
