export type Status = 'available' | 'reserved' | 'sold';

export interface UnitType {
  id: string;
  name: string;
  sizeSqm: number;
  bedrooms?: number;
  bathrooms?: number;
  price: number;
  planSvg?: string;
  imageUrl?: string;
  description?: string;
}

export interface Unit {
  id: string;
  typeId: string;
  status: Status;
  price: number;
  floor?: number;
  unitLetter?: string;
  dimensions?: string;
  roadAccess?: string;
  x?: number;
  z?: number;
  width?: number;
  depth?: number;
}

export interface Milestone {
  name: string;
  status: 'on-track' | 'slightly-late' | 'delayed';
  date: string;
  note: string;
  photos: string[];
}

export interface PanoramaRoom {
  room: string;
  url: string;
}

export interface Project {
  slug: string;
  name: string;
  kind: 'land-homes' | 'apartments';
  tagline: string;
  location: string;
  isSample: boolean;
  comingSoon?: boolean;
  badges: string[];
  landmarks: string[];
  accessNotes: string[];
  amenities: string[];
  paymentTerms: {
    depositPercent: number;
    interestFree: boolean;
    balanceMonthsOptions: number[];
    floorIncrementPercent?: number;
  };
  referralPercent: number;
  types: UnitType[];
  units: Unit[];
  gallery: string[];
  videoUrl?: string;
  panoramas?: PanoramaRoom[];
  progress: Milestone[];
}

export interface LeadRecord {
  id: string;
  createdAt: string;
  fullName: string;
  phone: string;
  interestedIn: string;
  preferredDay: string;
  preferredTime: string;
  source: 'booking' | 'refer';
  notes?: string;
}

export interface ReferralRecord {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  code: string;
}
