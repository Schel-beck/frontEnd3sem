import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    devtools: {
        apply: 'serve',
    },
    plugins: [react()],
    server: {
        proxy: {
            '/api': {
                target: 'https://learning.deployedcode.dk',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api/, '')
            }
        }
    }
});
