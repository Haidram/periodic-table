/** Company and legal pages, listed in the footer and on the home page. */
export const SITE_PAGES = [
  {
    href: '/about',
    label: 'About Us',
    blurb: 'Who builds this periodic table, why it exists and where the data comes from.',
  },
  {
    href: '/contact',
    label: 'Contact Us',
    blurb: 'Report a data error, suggest a feature or just say hello.',
  },
  {
    href: '/privacy-policy',
    label: 'Privacy Policy',
    blurb: 'No accounts, no tracking cookies. Exactly what is stored and why.',
  },
  {
    href: '/terms',
    label: 'Terms & Conditions',
    blurb: 'The rules for using the site and its content.',
  },
] as const;

/** Date the legal pages were last reviewed. Update when their text changes. */
export const LEGAL_UPDATED = '2026-12-01';
