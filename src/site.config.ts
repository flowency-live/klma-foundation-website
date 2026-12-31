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

  name: 'Keeping Live Music Alive CIC',
  shortName: 'KLMA',

  /**
   * Used verbatim in <title>, meta description and OG tags.
   * Keep it under ~155 characters so search engines don't truncate it.
   */
  title: 'Keeping Live Music Alive CIC',
  description:
    'Keeping Live Music Alive CIC supports the pubs, clubs and social clubs that put on live music across the UK. It runs bndy, a free map of grassroots live music.',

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
   * The registered company, for the foot of the page. A
   * company must show these on its website (Company, LLP and Business Names and
   * Trading Disclosures Regulations 2015, regulation 25).
   */
  registered: {
    companyName: 'Keeping Live Music Alive CIC',
    number: '17660194',
    /** The part of the UK. */
    registeredIn: 'England and Wales',
    /** From the Companies House register, 31/12/2026. */
    office: 'Bank Chambers, St. Petersgate, Stockport, SK1 1AR',
  },

  /** Domains that 301 to `url`. Documented in DEPLOY.md, enforced in Cloudflare. */
  redirectDomains: ['klma.co.uk', 'keeplivemusicalive.co.uk', 'keepinglivemusicalive.co.uk'],
} as const;

export type Site = typeof site;
