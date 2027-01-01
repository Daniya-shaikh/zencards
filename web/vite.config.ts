import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// While developing, Vite passes every request for "/api/..." to the Express server on
// port 3000. That way the browser sees one address, cookies just work, and CORS is not needed.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
