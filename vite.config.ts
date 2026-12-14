import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'firebase-firestore',
                test: /node_modules[\\/]@?firebase[\\/]firestore/,
                priority: 30,
              },
              {
                name: 'firebase-auth',
                test: /node_modules[\\/]@?firebase[\\/]auth/,
                priority: 25,
              },
              {
                name: 'firebase-core',
                test: /node_modules[\\/]@?firebase/,
                priority: 20,
              },
              {
                name: 'motion-vendor',
                test: /node_modules[\\/](motion|framer-motion)/,
                priority: 18,
              },
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)/,
                priority: 15,
              },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
