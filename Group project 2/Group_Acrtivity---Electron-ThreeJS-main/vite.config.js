import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src',          // index.html inside /src
  base: './',           // important for file:// URLs in Electron
  build: {
    outDir: '../dist',  // output folder
    emptyOutDir: true,  // clear output directory before build
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  publicDir: '../static', // serve static assets from static folder
  resolve: {
    alias: {
      '@': '/src',
      '@static': '/static'
    }
  }
});