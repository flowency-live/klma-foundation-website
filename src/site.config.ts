/**
 * Single source of truth for anything that changes when the site moves,
 * gets renamed, or goes live on a different domain.
 *
 * Change the domain HERE and nowhere else — index.html, the sitemap,
 * robots.txt and the OG tags are all generated from these values by
 * `npm run assets`.
 */

export const site = {
  /** Canonical origin. No trailing slash. */
  url: 'https://klma.foundation',

  name: 'KLMA Foundation',
  shortName: 'KLMA',

  /**
   * Used verbatim in <title>, meta description and OG tags.
   * Keep it under ~155 characters so search engines don't truncate it.
   */
  title: 'KLMA Foundation — Keep LIVE Music ALIVE',
  description:
    'A not-for-profit forming to protect grassroots live music — the pubs, clubs and back rooms where bands play to thirty people on a Tuesday.',

  /** The one line that must never be shortened or paraphrased. */
  strapline: 'Keep LIVE Music ALIVE',

  locale: 'en_GB',
  themeColor: '#0e0e10',

  /** Domains that 301 to `url`. Documented in DEPLOY.md, enforced in Cloudflare. */
  redirectDomains: ['klma.co.uk', 'keeplivemusicalive.co.uk', 'keepinglivemusicalive.co.uk'],
} as const;

export type Site = typeof site;
