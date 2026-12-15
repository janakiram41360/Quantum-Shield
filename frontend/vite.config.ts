import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const hubTarget = process.env.VITE_HUB_TARGET || 'http://127.0.0.1:8000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: hubTarget,
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
