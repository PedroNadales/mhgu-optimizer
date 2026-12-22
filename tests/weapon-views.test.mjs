import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {weaponViewReference,spriteFrameCount,wrapFrame,spriteTop,frameAngle} from '../src/weapon-views.js';
const directory=new URL('../public/data/',import.meta.url);
const weapons=readdirSync(directory).filter(n=>/^weapon-charge_blade-\d+\.json$/.test(n)).flatMap(n=>JSON.parse(readFileSync(new URL(n,directory))));
test('all released charge blade families and their upgrades resolve to the checked source page',()=>{
 const bases=weapons.filter(w=>w[1]===1);
 const urls=new Set(),pages=new Set();
 for(const w of bases){
  const ref=weaponViewReference('charge_blade',w[0]);
  if(w[3].includes('(DUMMY)')){assert.equal(ref,null);continue}
  assert.equal(ref.name,w[3]);
  assert.match(ref.url,/^https:\/\/cdn\.kiranico\.net\/file\/kiranico\/mhgu-web\/images\/rotate\/gaxe\d{3}_rotate\.webp$/);
  assert.match(ref.page,/^https:\/\/mhgu\.kiranico\.com\/weapon\/[0-9a-f]{5}$/);
  assert.equal(ref.frames,60);
  assert.ok(!urls.has(ref.url));urls.add(ref.url);
  assert.ok(!pages.has(ref.page));pages.add(ref.page);
 }
 assert.equal(bases.length,80);
 assert.equal(urls.size,79);
 assert.equal(weapons.filter(w=>weaponViewReference('charge_blade',w[0])).length,528);
 const cera=weapons.find(w=>w[3]==='Cera Cediment');
 assert.equal(weaponViewReference('charge_blade',cera[0]).page,'https://mhgu.kiranico.com/weapon/98773');
 assert.match(weaponViewReference('charge_blade',cera[0]).url,/gaxe025_rotate\.webp$/);
 assert.equal(weaponViewReference('great_sword',cera[0]),null);
 assert.equal(weaponViewReference('charge_blade',-1),null);
});
test('sprite layout uses exact square frames and wraps in both directions',()=>{
 assert.equal(spriteFrameCount(270,16200),60);
 for(const [w,h] of [[0,0],[270,270],[270,275],[270,999999],[null,100]])assert.equal(spriteFrameCount(w,h),null);
 assert.equal(wrapFrame(60,60),0);
 assert.equal(wrapFrame(-1,60),59);
 assert.equal(wrapFrame(122,60),2);
 assert.equal(spriteTop(1,60),-100);
 assert.equal(spriteTop(59,60),-5900);
 assert.equal(frameAngle(15,60),90);
 assert.equal(frameAngle(59,60),354);
});
