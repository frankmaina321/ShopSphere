// Import Vite's configuration helper.
import { defineConfig } from 'vite';

//Import the react plugin for jsx support
import react from '@vitejs/plugin-react';

//Import the tailwindcss vite plugin
import tailwindcss from '@tailwindcss/vite';

// Configure the Vite development environment
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],

  //Forward frontend API requests to our Express backend
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:500',
        changeOrigin: true
      }
    }
  }
});
