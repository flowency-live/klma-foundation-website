import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig, type Plugin } from 'vite';

import { site } from './src/site.config';

/** What the foot of the page says about the company. */
function companyLine(): string {
  const { registered } = site;
  if (!registered) return `${site.name} is registering as a community interest company (CIC).`;
  const { companyName, number, registeredIn, office } = registered;
  return `${companyName} is a limited company and a community interest company, registered in ${registeredIn}. Company number ${number}. Registered office: ${office}.`;
}

/** Opens an email that is ready to fill in. */
function joinLink(): string {
  const body = [
    "I'd like to hear what happens next with KLMA Foundation.",
    '',
    'Name:',
    'Where you are:',
    'Venue, band or someone who turns up:',
  ].join('\r\n');
  return `mailto:${site.contactEmail}?subject=${encodeURIComponent('KLMA Foundation')}&amp;body=${encodeURIComponent(body)}`;
}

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
    SITE_EMAIL: site.contactEmail,
    SITE_JOIN_LINK: joinLink(),
    SITE_COMPANY: companyLine(),
    SITE_BNDY_LINE: site.registered
      ? 'Run by KLMA Foundation.'
      : 'Once it is registered, KLMA Foundation will run bndy.',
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
  plugins: [htmlVars()],
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
