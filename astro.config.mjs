import { defineConfig, passthroughImageService } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  image: {
    service: passthroughImageService()
  },
  integrations: [react(), mdx()],
  vite: {
    plugins: [tailwindcss()]
  }
});
