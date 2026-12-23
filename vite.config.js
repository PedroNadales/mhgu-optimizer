import {defineConfig} from 'vite';
export default defineConfig({base:'./',esbuild:{jsxFactory:'localizedElement',jsxFragment:'React.Fragment'},build:{target:'es2022'}});
