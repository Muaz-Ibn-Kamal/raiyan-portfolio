import { defineConfig } from 'vite';

// `base: './'` keeps every asset path relative, so the build works on any
// host or sub-folder (GitHub Pages, Netlify, Vercel, a plain file server).
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 800,
  },
});
