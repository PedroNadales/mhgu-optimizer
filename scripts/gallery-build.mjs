import {existsSync,readFileSync,readdirSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {readGallery} from '../src/turntable.js';

// The private export stays outside public/. Only explicitly enabled, indexed
// WebP sheets can be included in the static build.
export function checkPublic(dir){
 for(const f of readdirSync(dir,{withFileTypes:true})){
  const path=join(dir,f.name);
  if(f.isSymbolicLink()||/^FORGE-\d+$|^gallery(?:\.json)?$|\.(arc|tex|mod|glb|gltf)$/i.test(f.name))
   throw Error('Remove private assets from public/ before building: '+f.name);
  if(f.isDirectory())checkPublic(path);
 }
}
export function galleryPlugin(dir){
 return {name:'forge-gallery',apply:'build',buildStart(){
  checkPublic(resolve('public'));
  if(!dir)return;
  const manifest=join(dir,'gallery.json');
  if(!existsSync(manifest)||!lstatSync(manifest).isFile()||lstatSync(manifest).size>1048576)throw Error('Invalid gallery');
  const index=JSON.parse(readFileSync(manifest,'utf8'));
  const files=readGallery(index,name=>name);
  let bytes=0;
  for(const {src:name} of files.values()){
   const file=join(dir,name);
   const stat=lstatSync(file);
   if(!stat.isFile()||stat.size>4000000||(bytes+=stat.size)>900000000)throw Error('Invalid sheet or oversized gallery');
   const source=readFileSync(file);
   if(source.toString('ascii',0,4)!=='RIFF'||source.toString('ascii',8,12)!=='WEBP'||source.readUInt32LE(4)!==source.length-8)throw Error('Expected WebP');
   this.emitFile({type:'asset',fileName:'gallery/'+name,source});
  }
  this.emitFile({type:'asset',fileName:'gallery/gallery.json',source:JSON.stringify({version:1,sheets:index.sheets})});
 }};
}
