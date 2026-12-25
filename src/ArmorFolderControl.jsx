import {localizedElement} from './localized-element.jsx';
import React,{useRef} from 'react';
import {FolderOpen,RefreshCw} from 'lucide-react';
import {folderConnections,useArmorFolders} from './armor-session.js';
import {supportsFolders} from './armor-folders.js';

export function ArmorFolderControl({kind,connected,primary=false}){
 const picker=useRef(null),state=useArmorFolders()[kind];
 const supported=supportsFolders(),busy=state.phase==='loading';
 const label=kind==='armor'?(connected?'Cambiar carpeta':'Elegir carpeta'):(connected?'Cambiar carpeta de armas':'Conectar armas');
 const reconnect=state.remembered&&!connected;
 function choose(e){folderConnections.useFiles(kind,e.target.files);e.target.value=''}
 function pick(){if(supported)folderConnections.choose(kind);else picker.current.click()}
 const error=state.error==='wrong-folder'?(kind==='armor'?'No se encontraron piezas. Selecciona la carpeta com que contiene m y f.':'Selecciona la carpeta weapon que contiene w00, w01 y las demás clases.'):state.error==='access'?'No se pudo acceder a la carpeta. Comprueba los permisos o elige otra.':state.error==='storage'?'No se pudo guardar o borrar el permiso en este navegador.':'';
 return <div className="forge-folder-control">
  <input hidden ref={picker} type="file" multiple webkitdirectory="" onChange={choose}/>
  <div className="forge-folder-actions">
   {reconnect?<><button className={primary?'button primary':'text-button'} disabled={busy} onClick={()=>folderConnections.reconnect(kind)}><RefreshCw size={15}/>{busy?'Leyendo carpeta…':'Reconectar carpeta'}</button>
    <button className="text-button" disabled={busy} onClick={pick}>Elegir otra carpeta</button></>:<button className={primary?'button primary':'text-button'} disabled={busy} onClick={pick}><FolderOpen size={15}/>{busy?'Leyendo carpeta…':label}</button>}
   {supported&&(!connected||!state.remembered||!!error)&&<button className="text-button forge-folder-fallback" disabled={busy} onClick={()=>picker.current.click()}>Usar solo en esta sesión</button>}
  </div>
  {connected&&state.remembered&&<small>Carpeta recordada</small>}
  {error&&<p role="alert">{error}</p>}
 </div>
}
