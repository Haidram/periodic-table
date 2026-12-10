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

/**
 * Official social profiles, shown as icons in the footer. Only entries with a
 * URL are rendered, so fill one in only once the official profile exists.
 */
export const SOCIAL_LINKS: { platform: 'youtube' | 'quora' | 'reddit' | 'github' | 'x' | 'instagram'; label: string; href: string }[] = [
  { platform: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@siddiquisaahab28' },
  { platform: 'quora', label: 'Quora', href: 'https://www.quora.com/profile/Rameez-Siddiqui-57' },
  { platform: 'reddit', label: 'Reddit', href: 'https://www.reddit.com/user/siddiquisaahab/' },
  { platform: 'github', label: 'GitHub', href: '' },
  { platform: 'x', label: 'X', href: '' },
  { platform: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/indian.content.creator/' },
];

/** Date the legal pages were last reviewed. Update when their text changes. */
export const LEGAL_UPDATED = '2026-12-09';
