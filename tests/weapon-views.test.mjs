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
 assert.notEqual(weaponViewReference('great_sword',cera[0])?.url,weaponViewReference('charge_blade',cera[0]).url);
 assert.equal(weaponViewReference('unknown_class',cera[0]),null);
 assert.equal(weaponViewReference('charge_blade',-1),null);
});
const classes={
 bow:['bow',107,735,19,'bow001'],
 dual_blades:['sou',124,839,19,'sou001'],
 great_sword:['two',136,958,31,'two001'],
 gunlance:['gun',114,809,33,'gun001'],
 hammer:['ham',131,885,8,'ham001'],
 heavy_bowgun:['hbg',108,718,31,'hbg001'],
 hunting_horn:['hue',110,796,34,'hue001'],
 insect_glaive:['rod',82,547,18,'rod001'],
 lance:['lan',126,857,10,'lan001'],
 light_bowgun:['lbg',109,703,29,'lbg001'],
 long_sword:['swo',124,865,64,'swo001'],
 sword_and_shield:['one',127,872,11,'one001'],
 switch_axe:['axe',108,765,24,'axe001'],
};
for(const [cl,[prefix,familyCount,levelCount,exampleId,exampleModel]] of Object.entries(classes)){
 test(cl+': every released family and upgrade has a class-specific reference',()=>{
  const all=readdirSync(directory).filter(n=>n.startsWith('weapon-'+cl+'-')&&n.endsWith('.json')).flatMap(n=>JSON.parse(readFileSync(new URL(n,directory))));
  const bases=all.filter(w=>w[1]===1);
  let num=0;
  for(const w of bases){
   const ref=weaponViewReference(cl,w[0]);
   if(w[3].includes('(DUMMY)')){assert.equal(ref,null);continue}
   assert.equal(ref.name,w[3]);
   assert.match(ref.model,new RegExp('^'+prefix+'[0-9]{3}$'));
   assert.equal(ref.url,'https://cdn.kiranico.net/file/kiranico/mhgu-web/images/rotate/'+ref.model+'_rotate.webp');
   assert.match(ref.page,/^https:\/\/github\.com\/RTHKKona\/MHGU-Modding\/wiki\//);
   assert.equal(ref.frames,60);
   num++;
  }
  assert.equal(num,familyCount);
  assert.equal(all.filter(w=>weaponViewReference(cl,w[0])).length,levelCount);
  assert.equal(weaponViewReference(cl,exampleId).model,exampleModel);
  assert.equal(weaponViewReference(cl,-1),null);
 });
}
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
