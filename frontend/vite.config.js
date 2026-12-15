
// Import Vite's configuration helper.
import { defineConfig } from 'vite';

// Import the React plugin.
import react from '@vitejs/plugin-react';

// Import the Tailwind CSS Vite plugin.
import tailwindcss from '@tailwindcss/vite';

// Configure the Vite development environment.
export default defineConfig({
    plugins: [
        react(),
        tailwindcss()
    ],

    // Forward frontend API requests to Express.
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:5000',
                changeOrigin: true
            }
        }
    }
});
