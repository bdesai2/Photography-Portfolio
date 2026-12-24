import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The variable names already set in Netlify start with REACT_APP_.
  envPrefix: ['REACT_APP_'],
  build: { outDir: 'build', manifest: true },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
    setupFiles: './src/test/setup.js',
  },
});
