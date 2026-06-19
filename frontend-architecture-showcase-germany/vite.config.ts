import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@config-engine': path.resolve(__dirname, 'config-engine'),
      '@multi-tenant': path.resolve(__dirname, 'multi-tenant'),
      '@feature-flags': path.resolve(__dirname, 'feature-flags'),
      '@i18n': path.resolve(__dirname, 'i18n'),
      '@rbac-ui': path.resolve(__dirname, 'rbac-ui'),
      '@assets': path.resolve(__dirname, 'assets'),
    },
  },
});
