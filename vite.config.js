import {defineConfig} from 'vite';
import {galleryPlugin} from './scripts/gallery-build.mjs';
export default defineConfig({base:'./',plugins:[galleryPlugin()],
 esbuild:{jsxFactory:'localizedElement',jsxFragment:'React.Fragment'},build:{target:'es2022'}});
