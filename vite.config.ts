import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

// Static build for GitHub Pages. No API key is baked in: AI features read a visitor-supplied
// key at runtime (public/byok.js + src/lib/gemini.ts) and fall back to built-in text.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
  server: { hmr: process.env.DISABLE_HMR !== 'true' },
});
