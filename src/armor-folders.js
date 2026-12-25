// Directory handles are kept on this origin in IndexedDB. No file contents,
// absolute paths or handles are included in FORGE's backup or network traffic.
const DB='forge-local-equipment',STORE='directories';
const permission={mode:'read'};
export const folderKinds=['armor','weapons'];
export const supportsFolders=()=>typeof globalThis.showDirectoryPicker==='function'&&!!globalThis.indexedDB;

async function storage(kind,operation,handle){
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB,1);
  req.onupgradeneeded=()=>req.result.createObjectStore(STORE);
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
  req.onblocked=()=>reject(Error('Folder database unavailable'));
 });
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction(STORE,operation==='get'?'readonly':'readwrite'),store=tx.objectStore(STORE);
   const request=operation==='get'?store.get(kind):operation==='put'?store.put(handle,kind):store.delete(kind);
   tx.oncomplete=()=>resolve(request.result);
   tx.onabort=tx.onerror=()=>reject(tx.error||Error('Folder storage unavailable'));
  });
 }finally{db.close()}
}
export const folderStorage={
 get:kind=>storage(kind,'get'),
 set:(kind,handle)=>storage(kind,handle?'put':'delete',handle)
};

export async function scanFolder(root,weapons){
 const files=[];
 const add=(handle,path)=>files.push({webkitRelativePath:path,getFile:()=>handle.getFile()});
 async function weaponDir(dir){
  for await(const entry of dir.values())if(entry.kind==='file'&&/^\d{3}\.arc$/i.test(entry.name))add(entry,dir.name+'/'+entry.name);
 }
 async function genderDir(dir){
  for await(const entry of dir.values()){
   if(entry.kind==='file'&&entry.name.toLowerCase()===dir.name.toLowerCase()+'_face000.arc')add(entry,dir.name+'/'+entry.name);
   if(entry.kind!=='directory'||!/^\d{3}$/.test(entry.name))continue;
   for await(const piece of entry.values())if(piece.kind==='file'&&/^(helm|body|arm|wst|leg)\.arc$/i.test(piece.name))add(piece,dir.name+'/'+entry.name+'/'+piece.name);
  }
 }
 if(weapons){
  if(/^w\d\d$/i.test(root.name))await weaponDir(root);
  else for await(const dir of root.values())if(dir.kind==='directory'&&/^w\d\d$/i.test(dir.name))await weaponDir(dir);
 }else{
  if(/^[mf]$/i.test(root.name))await genderDir(root);
  else for await(const dir of root.values())if(dir.kind==='directory'&&/^[mf]$/i.test(dir.name))await genderDir(dir);
 }
 return files;
}

// The controller is independent of React and keeps stale permission requests
// from reconnecting a folder after the user has disconnected it.
export function createFolderConnections({supported=supportsFolders,store=folderStorage,scan=scanFolder,connect,disconnect,select=kind=>globalThis.showDirectoryPicker({id:'forge-'+kind,mode:'read'})}){
 const handles={},generation={armor:0,weapons:0},listeners=new Set();
 const blank=()=>({phase:'idle',remembered:false,error:''});
 let state={armor:blank(),weapons:blank()},started=false,writes=Promise.resolve();
 const update=(kind,next)=>{state={...state,[kind]:{...state[kind],...next}};listeners.forEach(f=>f())};
 const persist=(kind,handle)=>{
  const task=writes.then(()=>store.set(kind,handle));
  writes=task.catch(()=>{});
  return task;
 };
 const live=(kind,token)=>generation[kind]===token;
 async function useHandle(kind,handle,token){
  const files=await scan(handle,kind==='weapons');
  if(!live(kind,token))return;
  if(!connect(files,kind==='weapons'))throw Error('wrong-folder');
  handles[kind]=handle;
  try{await persist(kind,handle)}catch{
   if(live(kind,token))update(kind,{phase:'idle',remembered:false,error:'storage'});
   return;
  }
  if(live(kind,token))update(kind,{phase:'idle',remembered:true,error:''});
 }
 function fail(kind,token,error){
  if(!live(kind,token))return;
  update(kind,{phase:'idle',error:error?.name==='AbortError'?'':error?.message==='wrong-folder'?'wrong-folder':'access'});
 }
 async function restore(){
  if(started||!supported())return;
  started=true;
  await Promise.all(folderKinds.map(async kind=>{
   const token=generation[kind];
   try{
    await writes;
    const handle=await store.get(kind);
    if(!handle||!live(kind,token))return;
    handles[kind]=handle;update(kind,{remembered:true,error:''});
    if(await handle.queryPermission(permission)!=='granted'||!live(kind,token))return;
    update(kind,{phase:'loading'});
    await useHandle(kind,handle,token);
   }catch(e){fail(kind,token,e)}
  }));
 }
 async function choose(kind){
  const token=++generation[kind];
  update(kind,{phase:'loading',error:''});
  try{
   const handle=await select(kind);
   if(live(kind,token))await useHandle(kind,handle,token);
  }catch(e){fail(kind,token,e)}
 }
 async function reconnect(kind){
  const handle=handles[kind];if(!handle)return choose(kind);
  const token=++generation[kind];
  update(kind,{phase:'loading',error:''});
  try{
   // Invoke directly in the click's activation, without awaiting storage first.
   if(await handle.requestPermission(permission)!=='granted')throw Error('permission');
   if(live(kind,token))await useHandle(kind,handle,token);
  }catch(e){fail(kind,token,e)}
 }
 function useFiles(kind,files){
  if(!files?.length)return;
  ++generation[kind];
  if(!connect(files,kind==='weapons')){
   update(kind,{phase:'idle',error:'wrong-folder'});return;
  }
  delete handles[kind];update(kind,{phase:'idle',remembered:false,error:''});
  if(supported())persist(kind,null).catch(()=>update(kind,{error:'storage'}));
 }
 async function clear(){
  for(const kind of folderKinds){
   ++generation[kind];delete handles[kind];update(kind,blank());
  }
  disconnect();
  if(supported())await Promise.all(folderKinds.map(kind=>persist(kind,null).catch(()=>update(kind,{error:'storage'}))));
 }
 return {getState:()=>state,subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},restore,choose,reconnect,useFiles,clear};
}
