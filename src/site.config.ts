/**
 * Single source of truth for anything that changes when the site moves,
 * gets renamed, or goes live on a different domain.
 *
 * Change the domain HERE and nowhere else. index.html, the sitemap,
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
  title: 'KLMA Foundation: Keep LIVE Music ALIVE',
  description:
    'KLMA Foundation is here to keep small live music venues open: pubs, clubs, social clubs and back rooms across the UK.',

  /** The one line that must never be shortened or paraphrased. */
  strapline: 'Keep LIVE Music ALIVE',

  /*
    Where the "Email us" button sends people.

    This is the address the public sees, and it must stay a klma.foundation
    one. It is an ALIAS: mail to it forwards to hey@bndy.co.uk, which is where
    it is actually read. Set that forwarding up before going live, because a mailto to
    an address nobody reads is the one way this page can fail silently.

    Do not put the bndy address here. A mailto: exposes its target in the href,
    on hover, and in the visitor's mail client; the forwarding has to happen at
    the mail layer, where nobody sees it. See DEPLOY.md.
  */
  contactEmail: 'join@klma.foundation',

  locale: 'en_GB',
  themeColor: '#0b0b0b',

  /**
   * The registered company. Leave it null until Companies House has registered
   * the CIC. Then fill in all four: the foot of the page changes by itself. A
   * company must show these on its website (Company, LLP and Business Names and
   * Trading Disclosures Regulations 2015, regulation 25).
   */
  registered: null as null | {
    /** The exact name on the certificate. */
    companyName: string;
    number: string;
    /** The part of the UK, such as 'England and Wales'. */
    registeredIn: string;
    office: string;
  },

  /** Domains that 301 to `url`. Documented in DEPLOY.md, enforced in Cloudflare. */
  redirectDomains: ['klma.co.uk', 'keeplivemusicalive.co.uk', 'keepinglivemusicalive.co.uk'],
} as const;

export type Site = typeof site;
