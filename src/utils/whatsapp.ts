import { ANALYTICS_CONFIG, PHONE_NUMBER } from '../config/siteConfig';
import { LeadRecord, ReferralRecord } from '../types/bh';

const LEADS_KEY = 'bh_properties_leads_v1';
const REFERRALS_KEY = 'bh_properties_referrals_v1';

export type AnalyticsEventName =
  | 'ViewProject'
  | 'SelectUnit'
  | 'StartBooking'
  | 'SubmitLead'
  | 'WhatsAppClick';

export function trackEvent(eventName: AnalyticsEventName, payload?: Record<string, string | number>): void {
  if (typeof window === 'undefined') return;
  const win = window as unknown as {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  };
  if (ANALYTICS_CONFIG.metaPixelId && typeof win.fbq === 'function') {
    win.fbq('trackCustom', eventName, payload || {});
  }
  if (ANALYTICS_CONFIG.googleAnalyticsId && typeof win.gtag === 'function') {
    win.gtag('event', eventName, payload || {});
  }
}

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function getNormalizedPhone(): string {
  const digits = PHONE_NUMBER.replace(/\D/g, '');
  return digits;
}

export function isPhoneConfigured(): boolean {
  return getNormalizedPhone().length >= 7;
}

export function buildWhatsAppLink(message: string): string {
  const encoded = encodeURIComponent(message);
  const digits = getNormalizedPhone();
  if (!digits) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${digits}?text=${encoded}`;
}

// Note: UI components link directly with <a href={buildWhatsAppLink(msg)} target="_blank" rel="noopener noreferrer">

// Single backend-replaceable submission helper (swap localStorage for Firebase/Supabase later)
export async function submitLead(
  lead: Omit<LeadRecord, 'id' | 'createdAt'>
): Promise<LeadRecord> {
  const record: LeadRecord = {
    ...lead,
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };

  try {
    const existing = getLeads();
    localStorage.setItem(LEADS_KEY, JSON.stringify([record, ...existing]));
  } catch {
    // Ignore storage quota errors
  }

  trackEvent('SubmitLead', {
    interestedIn: record.interestedIn,
    source: record.source,
  });

  return record;
}

export function getLeads(): LeadRecord[] {
  try {
    const raw = localStorage.getItem(LEADS_KEY);
    return raw ? (JSON.parse(raw) as LeadRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveReferral(referral: Omit<ReferralRecord, 'id' | 'createdAt'>): ReferralRecord {
  const record: ReferralRecord = {
    ...referral,
    id: `ref-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  try {
    const raw = localStorage.getItem(REFERRALS_KEY);
    const existing: ReferralRecord[] = raw ? (JSON.parse(raw) as ReferralRecord[]) : [];
    localStorage.setItem(REFERRALS_KEY, JSON.stringify([record, ...existing]));
  } catch {
    // Ignore storage quota errors
  }
  return record;
}

export function generateReferralCode(fullName: string): string {
  const clean = fullName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z\s]/g, '');
  const parts = clean.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`
      : (parts[0] || 'BH').slice(0, 2).padEnd(2, 'H');

  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) % 9000;
  }
  const digits = String(1000 + (hash || 4281)).slice(0, 4);
  return `${initials}${digits}`;
}

export function toVideoEmbedUrl(
  rawUrl: string | undefined,
  options?: { autoplayHero?: boolean }
): { type: 'iframe' | 'video'; src: string } | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let ytId = '';

    if (host === 'youtu.be') {
      ytId = parsed.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        ytId = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        ytId = parsed.pathname.split('/')[2] || '';
      } else {
        ytId = parsed.searchParams.get('v') || '';
      }
    }

    if (ytId) {
      const params = new URLSearchParams({
        rel: '0',
        modestbranding: '1',
        playsinline: '1',
      });
      if (options?.autoplayHero) {
        params.set('autoplay', '1');
        params.set('mute', '1');
        params.set('loop', '1');
        params.set('playlist', ytId);
        params.set('controls', '0');
        params.set('iv_load_policy', '3');
        params.set('disablekb', '1');
      }
      return {
        type: 'iframe',
        src: `https://www.youtube.com/embed/${ytId}?${params.toString()}`,
      };
    }

    if (host === 'vimeo.com') {
      const vimeoId = parsed.pathname.split('/').filter(Boolean)[0] || '';
      if (vimeoId) {
        const suffix = options?.autoplayHero ? '?autoplay=1&muted=1&loop=1' : '';
        return {
          type: 'iframe',
          src: `https://player.vimeo.com/video/${vimeoId}${suffix}`,
        };
      }
    }
  } catch {
    // Fall back to treating as direct relative/absolute video path
  }

  return { type: 'video', src: trimmed };
}

