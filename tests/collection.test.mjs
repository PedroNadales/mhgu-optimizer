import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PARTS} from '../src/data.js';
import {newSavedSet,editSavedSet,duplicateSavedSet,filterSavedSets,emptyLook,lookFromSet,cleanLook,armorViewReference,appearanceAllowed} from '../src/collection.js';
import {gatheringRows,areaId,areaImage,mapSource,mapAreas,materialAreas,ranks,methods} from '../src/maps.js';
import {routeHash,parseRoute,groupFor} from '../src/navigation.js';
import {decodeSet} from '../src/share.js';
import {makeBackup,restoreBackup,validateBackup,backupSummary} from '../src/backup.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../public/data/'+f+'.json',import.meta.url)));
const manifest=get('manifest'),data={manifest,...get('skills'),decorations:get('decorations'),armors:Object.fromEntries(Object.entries(manifest.armor).map(([p,n])=>[p,Array.from({length:n},(_,i)=>get('armor-'+p+'-'+i)).flat()]))};
const load=async c=>Array.from({length:c.chunks},(_,i)=>get('weapon-'+c.key+'-'+i)).flat();
const token='WzEsImNoYXJnZV9ibGFkZSIsNzMsNSwwLFs2MTEsMTEwNiwxMTA2LDEwNzgsMTA4Ml0sWzMsW1s3MSw2XSxbOTAsOV1dXSxbW10sWzI3NjZdLFsyNzc0XSxbMjgwNF0sWzI4MDRdLFsyODA0XSxbMjc3NF1dXQ';
const now='2026-12-24T11:00:00Z';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
test('saved set metadata and duplication leave equipment intact and filter correctly',async()=>{
 const result=await decodeSet(token,data,load),s=newSavedSet(result,[],'Cera',now,'original');
 const edited=editSavedSet(s,{name:'Diablos',folder:'Hachas',tags:'raw, G4, raw',notes:'Caza rápida',favorite:true},'edited',now);
 assert.equal(edited.id,s.id);assert.equal(edited.result,result);assert.deepEqual(edited.tags,['raw','G4']);assert.equal(edited.history[0].action,'edited');assert.equal(s.name,'Cera');
 const copy=duplicateSavedSet(edited,'Duplicado',now,'copy');assert.equal(copy.id,'copy');assert.equal(copy.result,result);assert.equal(copy.history.length,1);
 assert.deepEqual(filterSavedSets([s,edited,copy],{query:'caza rapida',folder:'Hachas',favorites:true}).map(s=>s.id),['original','copy']);
 assert.equal(filterSavedSets([edited],{weaponClass:'bow'}).length,0);
});
test('looks copy only armor identifiers, preserve gender compatibility and never alter base set stats',async()=>{
 const result=await decodeSet(token,data,load),s=newSavedSet(result,[],'Cera',now,'base'),before=JSON.stringify(result);
 let l=lookFromSet(s,data,0);assert.equal(l.baseSetId,'base');assert.deepEqual(PARTS.map(p=>l.pieces[p]),result.items.slice(0,5).map(x=>x.a?.[0]??null));
 const female=data.armors.head.find(a=>a[9]===1&&appearanceAllowed(a,1));l=cleanLook({...l,gender:0,pieces:{...l.pieces,head:female[0]}},data);assert.equal(l.pieces.head,null);assert.equal(JSON.stringify(result),before);
});
test('armor reference index resolves exact known local pieces for original sets',()=>{
 const index=get('armor-views');let n=0;
 for(const p of PARTS){for(const [id,page] of Object.entries(index.parts[p])){assert.ok(data.armors[p].some(a=>a[0]===+id));assert.match(page,/^[a-f0-9]+$/);assert.ok(index.sets[page]);n++}}
 assert.equal(n,5258);
 const male=data.armors.head.find(a=>a[2]==='Neset Helm'),ref=armorViewReference(index,'head',male[0],0);assert.equal(ref.page,'https://mhgu.kiranico.com/armor/59bb6');assert.match(ref.url,/m_armor\d+_rotate\.png$/);assert.equal(armorViewReference(index,'head',-1,0),null);
});
test('maps retain every gathering source row without combining separate probabilities',()=>{
 const g=get('maps-gathering'),ref=get('maps-reference');let expected=0;
 for(let i=0;i<32;i++)for(const [id,rows] of Object.entries(get('farm-sources-'+i)))for(const r of rows.filter(r=>r[0]==='g')){expected++;assert.ok(g[r[1]].some(x=>x[0]===+id&&ranks[x[1]]===r[2]&&x[2]===areaId(r[3])&&methods[x[3]]===r[4]&&x[4]===r[5]&&x[5]===r[6]));}
 assert.equal(expected,9250);assert.equal(Object.values(g).flat().length,expected);assert.equal(Object.keys(ref).length,27);assert.equal(areaImage(ref[1],0),'https://thehunterpedia.com/images/monster-hunter-generations-ultimate/jurassic-frontier-1-map-monster-hunter-generations-ultimate.webp');assert.equal(areaImage(ref[1],99),null);assert.equal(mapSource(ref,101),ref[1]);assert.ok(mapAreas(ref[1],g,1).includes(99));assert.deepEqual(gatheringRows(g,101),[]);const rows=gatheringRows(g,1,{rank:'LR',method:'Mine',area:3});assert.ok(rows.every(r=>r[1]===0&&r[2]===3&&r[3]===1));assert.ok(Object.keys(materialAreas(g,1,{})).length>0);
});
test('map routes round trip location, area, material, and rank',()=>{
 const route=parseRoute(routeHash('maps',{id:1,area:0,material:272,rank:'G'}));assert.equal(route.page,'maps');assert.equal(route.area,'0');assert.equal(route.material,'272');assert.equal(route.rank,'G');assert.equal(groupFor('transmog').id,'hunter');
});
test('workspace backups preserve looks and old v1 files do not wipe new looks',()=>{
 const s=store(),l={...emptyLook(0,'look'),name:'Neset',pieces:{head:1,chest:null,arms:null,waist:null,legs:null}};s.setItem('forge-looks',JSON.stringify([l]));s.setItem('forge-look-draft',JSON.stringify(l));const b=makeBackup(s,new Date(now));assert.equal(backupSummary(validateBackup(b)).looks,1);
 const dst=store();restoreBackup(dst,b);assert.deepEqual(JSON.parse(dst.getItem('forge-looks')),[l]);const old={...b,data:{...b.data}};delete old.data.looks;delete old.data['look-draft'];restoreBackup(dst,old);assert.deepEqual(JSON.parse(dst.getItem('forge-looks')),[l]);assert.throws(()=>validateBackup({...b,data:{...b.data,looks:[{...l,pieces:{...l.pieces,head:-1}}]}}));
});
