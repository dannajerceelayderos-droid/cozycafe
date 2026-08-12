import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// One self-contained HTML with the pet game only (no launcher / café / Convex).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: 'dist-pet',
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    rollupOptions: { input: 'pet-standalone.html' },
  },
});
