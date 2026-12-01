import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import UnoCSS from 'unocss/astro';
import { remarkModifiedTime } from './remark-modified-time.mjs';
import { remarkReadingTime } from './remark-reading-time.mjs';

// https://astro.build/config
export default defineConfig({
  // used to generate images
  site: 'https://www.italiapersonalfinance.it/',
  trailingSlash: 'ignore',
  // short link used in Reddit posts
  redirects: {
    '/flowchart': '/percorso',
  },
  integrations: [
    sitemap(),
    UnoCSS({
      injectReset: true,
    }),
    mdx(),
    react(),
    /*
    TODO waiting for firefox bug resolution
    partytown({
      // Adds dataLayer.push as a forwarding-event.
      config: {
        forward: ["dataLayer.push"],
      },
    }),
    */
  ],
  vite: {
    optimizeDeps: {
      exclude: ['@resvg/resvg-js'],
    },
  },
  // Astro 7 defaults to 'jsx', which strips whitespace between inline elements
  compressHTML: true,
  markdown: {
    // keep the unified (remark) pipeline: our remark plugins depend on it
    processor: unified({
      remarkPlugins: [remarkModifiedTime, remarkReadingTime],
    }),
  },
});
