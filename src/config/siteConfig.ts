export const COMPANY_INFO = {
  name: 'BH Properties Ltd',
  registration: 'RC 9636163',
  tagline: 'More than properties. We build possibilities.',
  office: 'Suit SF9, 4th Floor, Los Angeles Mall, Ahmadu Bello Way, Mabushi, FCT, Abuja',
  website: 'https://www.bhpropertiesltd.com',
  websiteDisplay: 'www.bhpropertiesltd.com',
  email: 'info@bhpropertiesltd.com',
  emailNotice: '[REPLACE: confirm the real address]',
  // [REPLACE: logo file if a higher-resolution version exists]
  logoPath: '/assets/aistudio/IMG-20261213-WA0052_76c43f67.jpg',
  officeHours: 'Monday – Saturday · 9:00 AM – 5:30 PM WAT',
  summary:
    'BH Properties Ltd offers residential land and homes in selected Abuja estates with a 50% initial deposit, 0% interest balance plans, guided site visits, and written payment schedules.',
};

// Configurable single-source WhatsApp / Phone constant. Replace with real digits (e.g. "2348012345678").
export const PHONE_NUMBER = '[REPLACE: official WhatsApp number]';

// Hero background video URL
export const HERO_VIDEO_URL = 'https://youtu.be/ao2dy5CuBv0?si=-Qm73aRvFStVWE4F';

// Configurable social links (shows [REPLACE: social links] in footer while empty).
export const SOCIAL_LINKS = {
  facebook: '',
  instagram: '',
  tiktok: '',
};

// Configurable coordinates for Hutu Crest Estate map pin
export const HUTU_COORDINATES = {
  lat: '[REPLACE: estate latitude]',
  lng: '[REPLACE: estate longitude]',
};

// Configurable office directions link
export const OFFICE_MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=Los+Angeles+Mall+Ahmadu+Bello+Way+Mabushi+Abuja';

// Optional analytics IDs (disabled while empty)
export const ANALYTICS_CONFIG = {
  metaPixelId: '',
  googleAnalyticsId: '',
};

// Client-side gate passcode for /admin (real security requires server-side authentication)
export const ADMIN_PASSCODE = 'BH2026';

export const STATUS_COLORS = {
  available: '#1F8A5B',
  reserved: '#B8893B',
  sold: '#64748B',
} as const;
