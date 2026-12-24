import {localizedElement} from './localized-element.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {Settings2,Palette,Languages,Download,Upload,ShieldCheck,Check,AlertTriangle,X,Database,RefreshCw,Info,Eye,ImageOff} from 'lucide-react';
import {DEFAULT_PREFERENCES,THEMES} from './preferences.js';
import {makeBackup,validateBackup,restoreBackup,backupSummary,MAX_BACKUP_BYTES} from './backup.js';
import {loadWeapons,fetchData,CLASSES} from './data.js';
import {auditTables,imageScopes,sampleImages,inspectImages} from './audit.js';
import {translate,bilingualText} from './i18n.js';

const themes={
 ember:{name:'Ember & Steel',colors:['#101117','#20212a','#f3ad7c']},
 jade:{name:'Jade & Brass',colors:['#101915','#202b23','#c8ae77']},
 frost:{name:'Frost & Silver',colors:['#111824','#1f2c3c','#83c9e8']},
 violet:{name:'Amethyst',colors:['#171320','#292039','#c9a1f5']},
};
const counts=(d)=>backupSummary(d);
function SettingsAppearance({prefs,onChange}){
 const set=(key,value)=>onChange({...prefs,[key]:value});
 return <div className="settings-stack">
  <section className="settings-section"><div className="settings-section-title"><Languages size={21}/><div><h3>Idioma</h3><p>Elige el idioma de la interfaz y del catálogo.</p></div></div><div className="settings-language">{[['es','Español','ES'],['en','English','EN']].map(([value,label,abbr])=><button type="button" className={'settings-choice '+(prefs.language===value?'selected':'')} key={value} aria-pressed={prefs.language===value} onClick={()=>set('language',value)}><b>{abbr}</b><span translate="no">{label}</span>{prefs.language===value&&<Check size={17}/>}</button>)}</div></section>
  <section className="settings-section"><div className="settings-section-title"><Palette size={21}/><div><h3>Tema de color</h3><p>Elige una paleta para toda la web.</p></div></div><div className="theme-grid">{THEMES.map(key=>{const t=themes[key];return <button key={key} type="button" aria-pressed={prefs.theme===key} className={'theme-choice '+(prefs.theme===key?'selected':'')} onClick={()=>set('theme',key)}><div className="theme-preview" style={{'--sample-bg':t.colors[0],'--sample-panel':t.colors[1],'--sample-accent':t.colors[2]}}><i/><span><i/><i/></span><b/></div><span>{t.name}{prefs.theme===key&&<Check size={16}/>}</span></button>})}</div></section>
  <section className="settings-section"><div className="settings-section-title"><Settings2 size={21}/><div><h3>Preferencias visuales</h3><p>Adapta la interfaz a tu pantalla.</p></div></div><label className="setting-row"><span>Densidad de la interfaz</span><select value={prefs.density} onChange={e=>set('density',e.target.value)}><option value="comfortable">Cómoda</option><option value="compact">Compacta</option></select></label><label className="setting-row"><span>Animaciones</span><select value={prefs.motion} onChange={e=>set('motion',e.target.value)}><option value="system">Según el sistema</option><option value="reduced">Reducidas</option></select></label></section>
  <button type="button" className="button ghost settings-reset" onClick={()=>onChange({...DEFAULT_PREFERENCES})}><RefreshCw size={16}/> Restablecer preferencias</button>
 </div>;
}
function BackupPanel(){
 const input=useRef(null),[preview,setPreview]=useState(null),[fileName,setFileName]=useState(''),[confirmed,setConfirmed]=useState(false),[status,setStatus]=useState(''),[error,setError]=useState('');
 let snapshot;try{snapshot=makeBackup(localStorage)}catch{}
 const current=snapshot?counts(snapshot):{sets:0,chars:0,charms:0,plans:0,looks:0};
 function exportFile(){
  try{
   const backup=makeBackup(localStorage);validateBackup(backup);
   const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='forge-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);setStatus('Copia de seguridad descargada.');setError('');
  }catch(e){setError(e.message)}
 }
 async function selectFile(file){
  setPreview(null);setConfirmed(false);setError('');setStatus('');
  if(!file)return;
  try{if(file.size>MAX_BACKUP_BYTES)throw Error('La copia es demasiado grande.');const b=validateBackup(await file.text());setPreview(b);setFileName(file.name)}catch(e){setError(e.message)}
 }
 function restore(){
  if(!confirmed||!preview)return;
  try{restoreBackup(localStorage,preview);location.reload()}catch(e){setError(e.message);setConfirmed(false)}
 }
 return <div className="settings-stack">
  <section className="settings-section"><div className="settings-section-title"><Download size={21}/><div><h3>Exportar copia completa</h3><p>Guarda tus sets, talismanes, personajes importados, borrador, restricciones, progreso de farmeo, aspectos y ajustes en un archivo JSON.</p></div></div>
   <div className="backup-counts">{[['Sets guardados',current.sets],['Talismanes',current.charms],['Personajes',current.chars],['Planes de farmeo',current.plans],['Aspectos',current.looks]].map(([label,n])=><div key={label}><strong>{n}</strong><small>{label}</small></div>)}</div>
   <button className="button primary" onClick={exportFile}><Download size={17}/> Descargar copia de seguridad</button>
   <p className="small muted backup-note"><Info size={15}/> La copia contiene datos de tu inventario y los nombres de tus personajes. No se envía a ningún servidor ni contiene el archivo de partida original.</p>
  </section>
  <section className="settings-section"><div className="settings-section-title"><Upload size={21}/><div><h3>Importar copia</h3><p>Recupera tu espacio de trabajo en este navegador o en otro dispositivo.</p></div></div>
   <input ref={input} type="file" accept=".json,application/json" hidden onChange={e=>{selectFile(e.target.files?.[0]);e.target.value=''}}/>
   <button className="button ghost" onClick={()=>input.current?.click()}><Upload size={17}/> Seleccionar archivo JSON</button>
   {preview&&<div className="backup-preview"><div className="backup-file"><ShieldCheck size={20}/><div><b translate="no">{fileName}</b><small>Copia válida · versión 1</small></div><button className="icon-btn" aria-label="Cancelar importación" onClick={()=>{setPreview(null);setConfirmed(false)}}><X size={16}/></button></div><div className="backup-counts">{[['Sets guardados',counts(preview).sets],['Talismanes',counts(preview).charms],['Personajes',counts(preview).chars],['Planes de farmeo',counts(preview).plans],['Aspectos',counts(preview).looks]].map(([label,n])=><div key={label}><strong>{n}</strong><small>{label}</small></div>)}</div><div className="settings-warning"><AlertTriangle size={18}/><span>Restaurar sustituirá los datos locales de FORGE, incluidos los ajustes. Descarga primero una copia de lo que tienes ahora.</span></div><label className="check"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> Confirmo que quiero reemplazar los datos actuales.</label><button className="button primary" disabled={!confirmed} onClick={restore}><Upload size={17}/> Restaurar copia</button></div>}
  </section>
  {status&&<p role="status" className="positive">{status}</p>}{error&&<p role="alert" className="error">{error}</p>}
 </div>;
}
const issueTypes={error:'Errores',warning:'Avisos',info:'Revisiones'};
const issueNames={'stats':'Estadísticas','reference-mismatch':'Diferencia con referencia','reference-missing':'Sin referencia numérica','translation-missing':'Traducción ausente','translation-same':'Posible traducción pendiente','recipe-missing':'Receta sin vínculo','visual-missing':'Referencia visual ausente','rarity-format':'Formato de rareza'};
function AuditPanel({data}){
 const [report,setReport]=useState(null),[busy,setBusy]=useState(false),[err,setErr]=useState(''),[severity,setSeverity]=useState('error'),[code,setCode]=useState(''),[query,setQuery]=useState(''),[limit,setLimit]=useState(35),[scope,setScope]=useState('sample'),[probes,setProbes]=useState([]),[checking,setChecking]=useState(false);
 const controller=useRef(null),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;controller.current?.abort()}},[]);
 const scopeName=k=>CLASSES[data.manifest.classes.findIndex(c=>c.key===k)]||({head:'Cabeza',chest:'Pecho',arms:'Brazos',waist:'Cintura',legs:'Piernas',skills:'Habilidades',jewels:'Joyas',bestiary:'Bestiario',materials:'Materiales','material-icons':'Iconos de materiales','monster-icons':'Iconos de monstruos','equipment-icons':'Iconos de equipo','armor-views':'Vistas de armadura','map-views':'Referencias de mapas',locations:'Mapas y zonas'}[k]||k);
 async function scan(){
  setErr('');setBusy(true);
  try{
   const [w,t,monsters,materials,reference,loc,armorViews,mapReferences]=await Promise.all([
    Promise.all(data.manifest.classes.map(c=>loadWeapons(c).then(rows=>[c.key,rows]))),
    Promise.all(data.manifest.classes.map(c=>fetchData('farm-weapon-'+c.key).then(rows=>[c.key,rows]))),
    fetchData('bestiary-index'),Promise.all([fetchData('farm-materials'),fetchData('bestiary-items')]).then(([a,b])=>({...b,...a})),
    fetchData('audit-weapon-reference'),fetchData('farm-reference'),fetchData('armor-views'),fetchData('maps-reference')
   ]);
   if(!alive.current)return;
   setReport(auditTables({data,weapons:Object.fromEntries(w),trees:Object.fromEntries(t),monsters,materials,reference,locations:loc.locations,armorViews,mapReferences}));setLimit(35);setProbes([]);
  }catch(e){if(alive.current)setErr(e.message)}finally{if(alive.current)setBusy(false)}
 }
 async function verify(){
  if(!report||checking)return;const ctrl=new AbortController();controller.current=ctrl;setChecking(true);setProbes([]);
  try{await inspectImages(sampleImages(report.images,scope),{signal:ctrl.signal,onProgress:r=>{if(alive.current)setProbes(r)}})}
  finally{if(alive.current)setChecking(false)}
 }
 const normalized=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const filtered=(report?.issues||[]).filter(i=>(!severity||i.kind===severity)&&(!code||code===i.code)&&normalized(bilingualText(i.name)+' '+i.scope+' '+i.id+' '+i.detail).includes(normalized(query)));
 const failures=probes.filter(x=>x.status!=='ok');
 return <div className="settings-stack">
  <section className="settings-section"><div className="settings-section-title"><Database size={21}/><div><h3>Auditoría del catálogo</h3><p>Comprueba ranuras, estadísticas, identificadores, habilidades, recetas y cobertura de traducciones y referencias visuales.</p></div></div><button className="button primary" disabled={busy||checking} onClick={scan}><RefreshCw size={16} className={busy?'spin':''}/>{busy?'Analizando datos…':'Ejecutar auditoría'}</button>
   <p className="small muted backup-note"><Info size={15}/> Las estadísticas de armas se contrastan con una instantánea de la fuente de datos original; no certifican los valores del juego. Los nombres idénticos pueden ser correctos.</p>{err&&<p className="error" role="alert">{err}</p>}
   {report&&<><div className="audit-counts">{[['Armas (niveles)',report.summary.weapons],['Armaduras',report.summary.armor],['Joyas',report.summary.jewels],['Habilidades',report.summary.skills],['Monstruos',report.summary.monsters],['Materiales',report.summary.materials]].map(([label,n])=><div key={label}><b>{n.toLocaleString()}</b><small>{label}</small></div>)}</div><p className="small muted">{report.summary.compared.toLocaleString()} niveles comparados con referencia · {report.summary.visuals.toLocaleString()} referencias visuales catalogadas</p>
   <div className="audit-filters">{Object.entries(issueTypes).map(([v,label])=><button key={v} className={'audit-filter '+v+' '+(severity===v?'selected':'')} aria-pressed={severity===v} onClick={()=>{setSeverity(severity===v?'':v);setLimit(35)}}><strong>{report.issues.filter(i=>i.kind===v).length.toLocaleString()}</strong><span>{label}</span></button>)}</div>
   <div className="audit-controls"><input placeholder="Buscar incidencia o nombre…" value={query} onChange={e=>{setQuery(e.target.value);setLimit(35)}}/><select aria-label="Tipo de incidencia" value={code} onChange={e=>{setCode(e.target.value);setLimit(35)}}><option value="">Todas las incidencias</option>{Object.entries(issueNames).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></div>
   <p className="small muted">{filtered.length.toLocaleString()} resultados</p><div className="audit-issues">{filtered.slice(0,limit).map((i,n)=><article key={i.scope+i.id+i.code+n} className={'audit-issue '+i.kind}><span className="audit-indicator"/><div><b>{i.name}</b><small>{scopeName(i.scope)} · #{i.id} · {issueNames[i.code]}</small><p>{i.detail}</p></div></article>)}{!filtered.length&&<p className="positive"><Check size={16}/> No hay incidencias en este filtro.</p>}</div>{filtered.length>limit&&<button className="button ghost" onClick={()=>setLimit(n=>n+35)}>Ver más</button>}</>}
  </section>
  <section className="settings-section"><div className="settings-section-title"><Eye size={21}/><div><h3>Comprobar imágenes externas</h3><p>Prueba la carga real de las referencias. No se descarga todo el catálogo automáticamente.</p></div></div>
   {!report?<p className="muted small">Ejecuta primero la auditoría del catálogo.</p>:<><label className="tool-field"><span>Grupo de referencias</span><select disabled={checking} value={scope} onChange={e=>{setScope(e.target.value);setProbes([])}}><option value="sample">Muestra de cada grupo</option>{imageScopes(report.images).map(k=><option key={k} value={k}>{scopeName(k)} ({sampleImages(report.images,k).length})</option>)}</select></label><div className="settings-actions"><button className="button primary" disabled={checking||busy} onClick={verify}><Eye size={16}/> Comprobar imágenes</button>{checking&&<button className="button ghost" onClick={()=>controller.current?.abort()}>Cancelar</button>}</div><p className="small muted">{sampleImages(report.images,scope).length} imágenes por comprobar · solicitudes secuenciales</p>{(checking||probes.length>0)&&<><progress className="audit-progress" max={sampleImages(report.images,scope).length} value={probes.length}/><p role="status">{probes.length} / {sampleImages(report.images,scope).length} · {probes.filter(x=>x.status==='ok').length} correctas · {failures.length} sin verificar</p>{failures.length>0&&<div className="audit-issues">{failures.map(x=><article className="audit-issue warning" key={x.scope+x.id}><ImageOff size={17}/><div><b>{x.label}</b><small>{scopeName(x.scope)} · {x.status==='format'?'Formato inesperado':x.status==='timeout'?'Tiempo agotado':'No se pudo cargar'}</small><a className="reference-link" href={x.urls[0]} target="_blank" rel="noreferrer">Abrir referencia</a></div></article>)}</div>}</>}</>}
   <p className="small muted backup-note"><Info size={15}/> Un fallo de carga puede deberse a la conexión o a límites del proveedor, no necesariamente a un enlace roto.</p>
  </section>
 </div>;
}
export function SettingsDialog({prefs,onChange,data,onClose}){
 const dialog=useRef(null),[tab,setTab]=useState('appearance');
 useEffect(()=>{dialog.current?.showModal()},[]);
 return <dialog ref={dialog} className="settings-dialog" aria-label="Ajustes de FORGE" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}><div className="settings-shell"><header className="settings-head"><div className="settings-heading"><span className="settings-heading-icon"><Settings2 size={23}/></span><div><h2>Ajustes de FORGE</h2><p>Personaliza y gestiona tu espacio de trabajo.</p></div></div><button className="icon-btn" aria-label="Cerrar ajustes" onClick={onClose}><X size={22}/></button></header><nav className="settings-tabs" aria-label="Apartados de ajustes">{[['appearance','Apariencia',Palette],['backup','Copias de seguridad',Download],['audit','Auditoría',ShieldCheck]].map(([k,label,Icon])=><button key={k} className={tab===k?'active':''} aria-pressed={tab===k} onClick={()=>setTab(k)}><Icon size={17}/>{label}</button>)}</nav><div className="settings-content">{tab==='appearance'?<SettingsAppearance {...{prefs,onChange}}/>:tab==='backup'?<BackupPanel/>:data?<AuditPanel data={data}/>:<p>Cargando…</p>}</div><footer className="settings-footer"><span><Check size={15}/> Los ajustes se guardan automáticamente.</span><button className="button ghost" onClick={onClose}>Cerrar</button></footer></div></dialog>;
}
