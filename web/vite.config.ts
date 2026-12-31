import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// While developing, the site asks for "/api/cards" and Vite passes it to the Express
// server on port 3000 as "/cards". That way the browser sees one address and CORS is not needed.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
