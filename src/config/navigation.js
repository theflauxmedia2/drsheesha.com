import { SITE } from './site';
import { blogPosts } from '../data/blog';

/** Primary navigation — Menu opens digital menu (external) */
export const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  {
    label: 'Menu',
    href: SITE.menuUrl,
    external: true,
    sameTab: true,
  },
  { to: '/events', label: 'Events' },
  { to: '/gallery', label: 'Gallery' },
  // Shown only once there is something to read.
  ...(blogPosts.length ? [{ to: '/blog', label: 'Blog' }] : []),
  { to: '/contact', label: 'Contact' },
];
