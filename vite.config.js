import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.VITE_POLAR_ORG_ID': JSON.stringify(env.VITE_POLAR_ORG_ID || ''),
      'process.env.VITE_POLAR_PRODUCT_ID': JSON.stringify(env.VITE_POLAR_PRODUCT_ID || ''),
      'process.env.VITE_POLAR_CHECKOUT_URL': JSON.stringify(env.VITE_POLAR_CHECKOUT_URL || ''),
    },
  };
});
