export const WEBSITE_PAGES = [
  { key: 'home', label: 'Homepage', path: '/' },
  { key: 'homeAbout', label: 'Homepage · Hospital tour', path: '/' },
  { key: 'about', label: 'About', path: '/about' },
  { key: 'services', label: 'Services', path: '/services' },
  { key: 'doctors', label: 'Doctors', path: '/doctors' },
  { key: 'facilities', label: 'Facilities', path: '/facilities' },
  { key: 'journey', label: 'Journey', path: '/journey' },
  { key: 'contact', label: 'Contact', path: '/contact' },
  { key: 'pathology', label: 'Pathology', path: '/pathology-lab' },
  { key: 'gallery', label: 'Gallery', path: '/gallery' },
  { key: 'testimonials', label: 'Testimonials', path: '/testimonials' },
] as const;

export const GALLERY_BUCKET = 'website-gallery';
export const GALLERY_FILE_LIMIT = 5 * 1024 * 1024;
export const GALLERY_PHOTO_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};
