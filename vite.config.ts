import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

import { site } from './src/site.config';

const root = path.dirname(fileURLToPath(import.meta.url));

/**
 * Substitutes %SITE_*% placeholders in index.html from src/site.config.ts, so
 * the domain, title and description live in exactly one file. Runs `pre` so
 * it lands before Vite's own %ENV% handling.
 *
 * Any placeholder left unresolved fails the build rather than shipping a
 * literal "%SITE_URL%" into a canonical tag, which is the sort of thing
 * nobody notices until a link preview looks broken.
 */
function htmlVars(): Plugin {
  const values: Record<string, string> = {
    SITE_URL: site.url,
    SITE_NAME: site.name,
    SITE_TITLE: site.title,
    SITE_DESCRIPTION: site.description,
    SITE_LOCALE: site.locale,
    SITE_THEME_COLOR: site.themeColor,
  };

  return {
    name: 'klma:html-vars',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const out = html.replace(/%SITE_([A-Z_]+)%/g, (match, key: string) => {
          const value = values[`SITE_${key}`];
          if (value === undefined) {
            throw new Error(
              `index.html references ${match}, which site.config.ts does not define.`,
            );
          }
          return value;
        });
        return out;
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), htmlVars()],
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // The whole site is one page; a chunk-splitting strategy would only add
    // round trips. Warn late so the build stays quiet unless something grows.
    chunkSizeWarningLimit: 800,
  },
  server: {
    port: 5173,
    // `npm run dev` serves the page only. The /api routes need Workers, so
    // use `npm run dev:functions` when you are changing anything in functions/.
    open: false,
  },
});
