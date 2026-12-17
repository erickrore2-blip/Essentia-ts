import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const run = process.env.GITHUB_RUN_NUMBER || '0';
export default defineConfig({
  base: './',
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify(`1.0.${run}`) },
});
