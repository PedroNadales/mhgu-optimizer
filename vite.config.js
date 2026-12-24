import {defineConfig} from 'vite';
import {galleryPlugin} from './scripts/gallery-build.mjs';
export default defineConfig(({command})=>{
 const gallery=command==='build'?process.env.FORGE_GALLERY_DIR:null;
 return {base:'./',plugins:[galleryPlugin(gallery)],
  define:{__FORGE_GALLERY__:JSON.stringify(!!gallery)},
  esbuild:{jsxFactory:'localizedElement',jsxFragment:'React.Fragment'},build:{target:'es2022'}};
});
