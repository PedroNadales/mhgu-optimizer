import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DEFAULT_PREFERENCES,normalizePreferences,applyPreferences} from '../src/preferences.js';
import {setLanguage,translate,bilingualText} from '../src/i18n.js';
import {registerData} from '../src/locale-data.js';
import {makeBackup,validateBackup,restoreBackup,backupSummary,BACKUP_KEYS} from '../src/backup.js';
import {auditTables,sampleImages,inspectImages,unpackWeaponStat} from '../src/audit.js';
import {decodeSet} from '../src/share.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../public/data/'+f+'.json',import.meta.url)));
const manifest=get('manifest'),data={manifest,...get('skills'),decorations:get('decorations'),armors:Object.fromEntries(Object.entries(manifest.armor).map(([p,n])=>[p,Array.from({length:n},(_,i)=>get('armor-'+p+'-'+i)).flat()]))};
const load=async c=>Array.from({length:c.chunks},(_,i)=>get('weapon-'+c.key+'-'+i)).flat();
const token='WzEsImNoYXJnZV9ibGFkZSIsNzMsNSwwLFs2MTEsMTEwNiwxMTA2LDEwNzgsMTA4Ml0sWzMsW1s3MSw2XSxbOTAsOV1dXSxbW10sWzI3NjZdLFsyNzc0XSxbMjgwNF0sWzI4MDRdLFsyODA0XSxbMjc3NF1dXQ';
function storage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
test('preferences normalise invalid values, apply root without changing IDs',()=>{
 assert.deepEqual(normalizePreferences({language:'xx',theme:'unknown'}),DEFAULT_PREFERENCES);
 const p=normalizePreferences({language:'en',theme:'frost',density:'compact',motion:'reduced'}),root={dataset:{}};applyPreferences(p,root);
 assert.equal(root.lang,'en');assert.deepEqual(root.dataset,{theme:'frost',density:'compact',motion:'reduced'});
});
test('locale changes labels and catalog names but not canonical weapon data',async()=>{
 const rows=await load(manifest.classes.find(c=>c.key==='charge_blade')),w=rows.find(w=>w[0]===73&&w[1]===5);
 registerData('weapon-charge_blade-2',rows);registerData('skills',data);
 setLanguage('en');assert.equal(translate('Construye tu mejor set'),'Build your best set');assert.equal(translate('Sedimento cerámico'),'Cera Cediment');
 assert.equal(translate('Sedimento cerámico 5'),'Cera Cediment 5');assert.equal(translate('Ranuras libres'),'Free slots');assert.equal(translate('Ajustes de FORGE'),'FORGE settings');
 assert.match(translate('Aumenta la afinidad en un 30%.'),/affinity/i);assert.equal(w[2],'Sedimento cerámico');assert.equal(translate('charge_blade'),'charge_blade');
 setLanguage('es');assert.equal(translate('Ranuras libres'),'Ranuras libres');assert.equal(translate('Sedimento cerámico'),'Sedimento cerámico');assert.match(bilingualText('Sedimento cerámico'),/Cera Cediment/);assert.match(bilingualText('Ojo crítico +3'),/Critical Eye/);
});
test('backup round trips a real shared set, charms, settings and farming without touching other data',async()=>{
 const s=storage(),result=await decodeSet(token,data,load);
 s.setItem('forge-saved',JSON.stringify([{id:1,name:'Mi set',result,targets:[]}]));
 s.setItem('forge-manual',JSON.stringify([{id:'manual-1',slots:3,skills:[[71,6],[90,9]]}]));
 s.setItem('forge-farm-stock',JSON.stringify({'318':40}));s.setItem('forge-farm-plans',JSON.stringify({'sample':{completed:{'weapon-1':true},choices:{},start:0}}));
 s.setItem('forge-preferences',JSON.stringify({...DEFAULT_PREFERENCES,language:'en',theme:'jade'}));
 const backup=makeBackup(s,new Date('2026-01-01'));assert.deepEqual(backupSummary(validateBackup(JSON.stringify(backup))),{sets:1,chars:0,charms:1,plans:1,looks:0});
 const dst=storage();dst.setItem('other-app','keep');dst.setItem('forge-characters','[]');restoreBackup(dst,backup);
 assert.equal(dst.getItem('other-app'),'keep');assert.equal(dst.getItem('forge-characters'),null);for(const k of BACKUP_KEYS){if(backup.data[k]!==null)assert.deepEqual(JSON.parse(dst.getItem('forge-'+k)),backup.data[k])}
 assert.equal(JSON.parse(dst.getItem('forge-saved'))[0].result.items[5].slots,1);
});
test('backup rejects truncation, invalid slots and untrusted keys before modifying storage',()=>{
 const s=storage(),b=makeBackup(s);s.setItem('forge-manual','[]');
 assert.throws(()=>restoreBackup(s,{...b,version:2}));assert.throws(()=>restoreBackup(s,{...b,data:{...b.data,manual:[{id:'q',slots:4,skills:[]}]}}));assert.throws(()=>validateBackup(JSON.parse(JSON.stringify(b).replace('"saved":null','"saved":null,"__proto__":{}'))));assert.equal(s.getItem('forge-manual'),'[]');
});
test('audit checks all game rows and catches a corrupted Cera Cediment slot field',async()=>{
 const weapons=Object.fromEntries(await Promise.all(manifest.classes.map(async c=>[c.key,await load(c)]))),trees=Object.fromEntries(manifest.classes.map(c=>[c.key,get('farm-weapon-'+c.key)])),reference=get('audit-weapon-reference');
 const input={data,weapons,trees,reference,monsters:get('bestiary-index'),materials:get('farm-materials'),locations:get('farm-reference').locations};
 const a=auditTables(input);assert.equal(a.summary.weapons,10911);assert.equal(a.summary.compared,10911);assert.equal(a.issues.filter(i=>i.kind==='error').length,0);
 assert.deepEqual(unpackWeaponStat(reference.charge_blade['73']['5']),{attack:370,affinity:-20,slots:1,defense:0});
 weapons.charge_blade=weapons.charge_blade.map(w=>w[0]===73&&w[1]===5?w.map((v,i)=>i===6?0:v):w);
 const b=auditTables(input);assert.ok(b.issues.some(i=>i.code==='reference-mismatch'&&i.id==='73:5'&&i.scope==='charge_blade'));
 assert.ok(sampleImages(a.images).length<30);
});
test('image audit uses fallback sources and records failures without calling them broken',async()=>{
 const refs=[{scope:'test',id:'1',label:'One',urls:['bad','ok']},{scope:'test',id:'2',label:'Two',urls:['bad']}],seen=[];
 const result=await inspectImages(refs,{probe:async u=>{seen.push(u);return u==='ok'?'ok':'unavailable'}});
 assert.deepEqual(seen,['bad','ok','bad']);assert.deepEqual(result.map(r=>r.status),['ok','unavailable']);
});
