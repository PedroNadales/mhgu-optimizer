import test from 'node:test';
import assert from 'node:assert/strict';
import {createFolderConnections,scanFolder} from '../src/armor-folders.js';
import {localFiles} from '../src/armor-arc.js';

const dir=(name,entries=[])=>({name,kind:'directory',async *values(){yield* entries}});
const file=(name)=>({name,kind:'file',getFile(){throw Error('must not read the file during indexing')}});
const equipment=dir('com',[dir('m',[file('m_face000.arc'),dir('041',[file('helm.arc'),file('body.arc'),file('unrelated.arc')])]),dir('f',[dir('734',[file('arm.arc')])]),dir('other',[file('unrelated.arc')])]);
const weaponRoot=dir('weapon',[dir('w14',[file('025.arc'),file('file.txt')]),dir('w11',[file('002.arc')]),dir('other',[file('000.arc')])]);
test('directory handles index only recognized equipment paths and never read file bytes',async()=>{
 assert.deepEqual([...localFiles(await scanFolder(equipment,false)).keys()],['m:face','m041:head','m041:chest','f734:arms']);
 assert.deepEqual([...localFiles(await scanFolder(weaponRoot,true)).keys()],['weapon:gaxe025','weapon:sou002']);
 assert.equal((await scanFolder(equipment,true)).length,0);
 assert.equal((await scanFolder(weaponRoot,false)).length,0);
 assert.deepEqual([...localFiles(await scanFolder(dir('f',[dir('734',[file('arm.arc')])]),false)).keys()],['f734:arms']);
});
function harness(entries=[],permit='granted'){
 const saved=new Map(entries),connected=new Map(),calls=[];
 const make=(root=equipment,access=permit)=>Object.assign({...root},{
  queryPermission:async()=>access,
  requestPermission:async()=>{calls.push('requested');return 'granted'}
 });
 const create=()=>createFolderConnections({
  supported:()=>true,store:{get:async k=>saved.get(k),set:async(k,h)=>h?saved.set(k,h):saved.delete(k)},
  select:async kind=>make(kind==='armor'?equipment:weaponRoot),
  connect:(files,weapons)=>{const map=localFiles(files),kind=weapons?'weapons':'armor';if(!map.size)return false;connected.set(kind,map);return true},
  disconnect:()=>connected.clear()
 });
 return {saved,connected,calls,make,create};
}
test('both folders are remembered separately and restored without a permission prompt when granted',async()=>{
 const h=harness(),first=h.create();await first.choose('armor');await first.choose('weapons');
 assert.equal(h.saved.size,2);assert.equal(h.connected.size,2);
 h.connected.clear();
 const refreshed=h.create();await refreshed.restore();
 assert.equal(h.connected.size,2);assert.deepEqual(h.calls,[]);
 assert.equal(refreshed.getState().armor.remembered,true);
 assert.equal(refreshed.getState().weapons.remembered,true);
});
test('restore never prompts automatically; explicit reconnect requests permission',async()=>{
 const h=harness();h.saved.set('armor',h.make(equipment,'prompt'));
 const app=h.create();await app.restore();
 assert.equal(h.connected.size,0);assert.equal(app.getState().armor.remembered,true);assert.deepEqual(h.calls,[]);
 await app.reconnect('armor');assert.deepEqual(h.calls,['requested']);assert.ok(h.connected.has('armor'));
 await app.clear();assert.equal(h.saved.size,0);assert.equal(h.connected.size,0);
 assert.equal(app.getState().armor.remembered,false);
});
test('session-only selection removes only that remembered folder; wrong folders preserve both connections',async()=>{
 const h=harness(),app=h.create();await app.choose('armor');await app.choose('weapons');
 app.useFiles('armor',[{webkitRelativePath:'other/nope.txt'}]);
 assert.equal(app.getState().armor.error,'wrong-folder');assert.equal(h.saved.size,2);
 app.useFiles('armor',[{webkitRelativePath:'com/m/041/helm.arc'}]);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(h.saved.has('armor'),false);assert.equal(h.saved.has('weapons'),true);assert.equal(h.connected.size,2);
});
test('disconnect prevents an in-progress scan from reconnecting afterward',async()=>{
 const h=harness();const handle=h.make();
 let finish;
 const app=createFolderConnections({
  supported:()=>true,store:{get:async k=>h.saved.get(k),set:async(k,v)=>v?h.saved.set(k,v):h.saved.delete(k)},
  select:async()=>handle,scan:()=>new Promise(resolve=>{finish=resolve}),
  connect:()=>{throw Error('stale selection was connected')},disconnect:()=>{}
 });
 const task=app.choose('armor');await Promise.resolve();
 await app.clear();finish([{webkitRelativePath:'com/m/041/helm.arc'}]);await task;
 assert.equal(h.saved.size,0);assert.equal(app.getState().armor.remembered,false);
});
