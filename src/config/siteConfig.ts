export const COMPANY_INFO = {
  name: 'BH Properties Ltd',
  registration: 'RC 9636163',
  tagline: 'More than properties. We build possibilities.',
  office: 'Suit SF9, 4th Floor, Los Angeles Mall, Ahmadu Bello Way, Mabushi, FCT, Abuja',
  website: 'www.bhpropertiesltd.com',
  email: 'bhpropertiesltd099@gmail.com',
  logoPath: '/assets/aistudio/IMG-20261213-WA0052_76c43f67.jpg',
  officeHours: 'Monday – Saturday · 9:00 AM – 5:30 PM WAT',
  summary:
    'BH Properties Ltd sells land and homes in selected Abuja estates, with clear payment plans, guided site visits, a 5% referral programme, and planned after-sales and property management support.',
};

// Configurable Hero Section YouTube or MP4 video URL
export const HERO_VIDEO_URL = 'https://youtu.be/ao2dy5CuBv0?si=-Qm73aRvFStVWE4F';

// Configurable single-source WhatsApp / Phone constant. Replace with real digits (e.g. "2348012345678").
export const PHONE_NUMBER = '[PHONE_NUMBER]';

// Configurable social links (automatically hidden in the UI while empty).
export const SOCIAL_LINKS = {
  facebook: '',
  instagram: '',
  tiktok: '',
};

// Configurable FCDA approval badge (set enabled: false to hide, or replace documentsLink with real PDF/drive URL).
export const APPROVAL_BADGE = {
  enabled: true,
  label: 'FCDA approved',
  documentsLink: '[APPROVAL_DOCUMENTS_LINK]',
};

// Configurable coordinates for Hutu Crest Estate map pin
export const HUTU_COORDINATES = {
  lat: '[LAT]',
  lng: '[LNG]',
};

// Optional analytics IDs (disabled while empty)
export const ANALYTICS_CONFIG = {
  metaPixelId: '',
  googleAnalyticsId: '',
};

// Client-side demo gate passcode for /admin (real security requires server-side authentication)
export const ADMIN_PASSCODE = 'BH2026';

export const STATUS_COLORS = {
  available: '#2E6F5E',
  reserved: '#9A7B4F',
  sold: '#64748B',
} as const;
