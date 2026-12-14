import { Project, Status, Unit } from '../types/bh';

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export const BH_FAQS: FaqEntry[] = [
  {
    id: 'faq-plans',
    question: 'How do the payment plans work at Hutu Crest Estate?',
    answer:
      'You pay a 50% initial deposit to allocate your chosen plot, then spread the remaining 50% balance over 3, 6, or 12 months with 0% interest. Exact monthly schedules are documented in writing with BH Properties Ltd.',
  },
  {
    id: 'faq-visit-first',
    question: 'Do I need to visit the estate in person before reserving a plot?',
    answer:
      'No, though we encourage a guided site visit. You can inspect the 3D plot layout, compare plot sizes and prices online, message our Mabushi office on WhatsApp, and visit the land before completing documentation.',
  },
  {
    id: 'faq-abroad',
    question: 'Can Nigerians living abroad buy land or homes from BH Properties Ltd?',
    answer:
      'Yes. Diaspora buyers can review available plots online, appoint a representative to attend a guided inspection, and receive copies of payment receipts and agreed documents electronically and in hard copy.',
  },
  {
    id: 'faq-receipts',
    question: 'What receipts and documents are issued after payment?',
    answer:
      'Every payment is receipted by BH Properties Ltd (RC 9636163) alongside a written payment schedule. Allocation and estate documentation depend on the stage and terms agreed in writing. Visit our Mabushi office to verify documents before paying.',
  },
  {
    id: 'faq-final-prices',
    question: 'Are the prices shown on the website final?',
    answer:
      'Current Hutu Crest Estate plot prices (₦6,500,000 for 250 sqm, ₦7,500,000 for 300 sqm, and ₦12,500,000 for 600 sqm) reflect our published price sheet. Final availability and any statutory fees are confirmed in writing before payment.',
  },
  {
    id: 'faq-referral',
    question: 'How does the "Refer and earn 5%" programme work?',
    answer:
      'Generate your personalised referral code on our referral page and share it with a prospective buyer. When your referred buyer completes a qualifying purchase at Hutu Crest Estate, you earn a 5% referral commission.',
  },
];

// Clean architectural SVG floorplan generator for crisp, zero-404 blueprints
function createPlanSvg(label: string, sqm: number, beds: number, baths: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" width="360" height="220">
    <rect width="360" height="220" fill="#F7F3EC"/>
    <rect x="16" y="16" width="328" height="188" fill="#FFFFFF" stroke="#0E1A33" stroke-width="2"/>
    <line x1="180" y1="16" x2="180" y2="140" stroke="#4A5568" stroke-width="1.25"/>
    <line x1="16" y1="140" x2="344" y2="140" stroke="#4A5568" stroke-width="1.25"/>
    <line x1="255" y1="140" x2="255" y2="204" stroke="#4A5568" stroke-width="1.25"/>
    <rect x="16" y="166" width="164" height="38" fill="#F7F3EC" stroke="#B8893B" stroke-width="1"/>
    <text x="28" y="42" font-family="sans-serif" font-size="11" font-weight="700" fill="#0E1A33">${label}</text>
    <text x="28" y="58" font-family="sans-serif" font-size="10" fill="#4A5568">${sqm} sqm · ${beds} Bed · ${baths} Bath</text>
    <text x="28" y="110" font-family="sans-serif" font-size="10" fill="#4A5568">MAIN LIVING / DINING</text>
    <text x="194" y="44" font-family="sans-serif" font-size="10" fill="#4A5568">PRIMARY BEDROOM</text>
    <text x="194" y="96" font-family="sans-serif" font-size="10" fill="#4A5568">${beds > 1 ? 'BEDROOM SUITE(S)' : 'STUDY / BALCONY'}</text>
    <text x="28" y="189" font-family="sans-serif" font-size="10" fill="#0E1A33">FRONT PORCH / PARKING</text>
    <text x="266" y="176" font-family="sans-serif" font-size="10" fill="#4A5568">KITCHEN</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Quiet navy-to-ivory architectural line illustration (no blobs, no fake photography)
export function createArchitecturalLinePlate(
  title: string,
  subtitle: string,
  variant: 'hero' | 'terrace' | 'semi' | 'detached' = 'hero'
): string {
  const isHero = variant === 'hero';
  const bg = isHero ? '#0E1A33' : '#F7F3EC';
  const ground = isHero ? '#132242' : '#EBE4D7';
  const strokeMain = isHero ? '#E6DFD2' : '#0E1A33';
  const strokeAccent = '#B8893B';
  const fillVolume = isHero ? '#16284D' : '#FFFFFF';
  const textMain = isHero ? '#F7F3EC' : '#0E1A33';
  const textMuted = isHero ? '#CBD5E1' : '#4A5568';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
    <rect width="800" height="500" fill="${bg}"/>
    <rect x="0" y="365" width="800" height="135" fill="${ground}"/>
    <g stroke="${strokeMain}" stroke-opacity="0.16" stroke-width="1">
      <line x1="0" y1="395" x2="800" y2="395"/>
      <line x1="0" y1="435" x2="800" y2="435"/>
      <line x1="120" y1="365" x2="35" y2="500"/>
      <line x1="295" y1="365" x2="255" y2="500"/>
      <line x1="505" y1="365" x2="545" y2="500"/>
      <line x1="680" y1="365" x2="765" y2="500"/>
    </g>
    <g fill="${fillVolume}" stroke="${strokeMain}" stroke-opacity="0.45" stroke-width="1.5">
      ${
        variant === 'terrace'
          ? `<rect x="135" y="195" width="160" height="170"/><rect x="295" y="185" width="160" height="180"/><rect x="455" y="195" width="160" height="170"/><line x1="135" y1="265" x2="615" y2="265" stroke="${strokeAccent}" stroke-width="1.5"/>`
          : variant === 'semi'
          ? `<rect x="155" y="180" width="230" height="185"/><rect x="385" y="180" width="230" height="185"/><polygon points="140,180 385,120 630,180" fill="none" stroke="${strokeAccent}" stroke-width="1.5"/>`
          : variant === 'detached'
          ? `<rect x="145" y="165" width="300" height="200"/><rect x="445" y="215" width="210" height="150"/><polygon points="130,165 295,105 460,165" fill="none" stroke="${strokeAccent}" stroke-width="1.5"/>`
          : `<rect x="110" y="215" width="175" height="150"/><polygon points="95,215 197,155 300,215" fill="none" stroke="${strokeAccent}" stroke-width="1.5"/><rect x="315" y="150" width="170" height="215"/><rect x="515" y="185" width="180" height="180"/>`
      }
    </g>
    ${
      !isHero
        ? `<rect x="44" y="42" width="44" height="3" fill="${strokeAccent}"/>
           <text x="44" y="80" font-family="sans-serif" font-size="24" font-weight="700" fill="${textMain}">${title}</text>
           <text x="44" y="106" font-family="sans-serif" font-size="14" fill="${textMuted}">${subtitle}</text>`
        : ''
    }
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 20 plots at Hutu Crest Estate across a 5-column x 4-row estate grid (12 of 20 available)
function buildHutuPlots(): Unit[] {
  const layout: Array<{
    id: string;
    typeId: string;
    status: Status;
    price: number;
    col: number;
    row: number;
  }> = [
    { id: 'P-01', typeId: 'terrace', status: 'sold', price: 6500000, col: 0, row: 0 },
    { id: 'P-02', typeId: 'terrace', status: 'available', price: 6500000, col: 1, row: 0 },
    { id: 'P-03', typeId: 'terrace', status: 'available', price: 6500000, col: 2, row: 0 },
    { id: 'P-04', typeId: 'semi-detached', status: 'reserved', price: 7500000, col: 3, row: 0 },
    { id: 'P-05', typeId: 'fully-detached', status: 'available', price: 12500000, col: 4, row: 0 },

    { id: 'P-06', typeId: 'terrace', status: 'available', price: 6500000, col: 0, row: 1 },
    { id: 'P-07', typeId: 'semi-detached', status: 'sold', price: 7500000, col: 1, row: 1 },
    { id: 'P-08', typeId: 'semi-detached', status: 'available', price: 7500000, col: 2, row: 1 },
    { id: 'P-09', typeId: 'semi-detached', status: 'available', price: 7500000, col: 3, row: 1 },
    { id: 'P-10', typeId: 'fully-detached', status: 'reserved', price: 12500000, col: 4, row: 1 },

    { id: 'P-11', typeId: 'terrace', status: 'reserved', price: 6500000, col: 0, row: 2 },
    { id: 'P-12', typeId: 'terrace', status: 'available', price: 6500000, col: 1, row: 2 },
    { id: 'P-13', typeId: 'semi-detached', status: 'available', price: 7500000, col: 2, row: 2 },
    { id: 'P-14', typeId: 'fully-detached', status: 'sold', price: 12500000, col: 3, row: 2 },
    { id: 'P-15', typeId: 'fully-detached', status: 'available', price: 12500000, col: 4, row: 2 },

    { id: 'P-16', typeId: 'terrace', status: 'available', price: 6500000, col: 0, row: 3 },
    { id: 'P-17', typeId: 'semi-detached', status: 'reserved', price: 7500000, col: 1, row: 3 },
    { id: 'P-18', typeId: 'semi-detached', status: 'available', price: 7500000, col: 2, row: 3 },
    { id: 'P-19', typeId: 'fully-detached', status: 'available', price: 12500000, col: 3, row: 3 },
    { id: 'P-20', typeId: 'fully-detached', status: 'sold', price: 12500000, col: 4, row: 3 },
  ];

  const colX = [-9.5, -4.8, 0, 4.8, 10.2];
  const rowZ = [-7.8, -3.2, 3.2, 7.8];

  return layout.map((item) => {
    const isLarge = item.typeId === 'fully-detached';
    const isMed = item.typeId === 'semi-detached';
    const width = isLarge ? 4.2 : isMed ? 3.5 : 3.1;
    const depth = isLarge ? 3.6 : 3.2;
    const dimensions = isLarge
      ? '20m × 30m (600 sqm)'
      : isMed
      ? '15m × 20m (300 sqm)'
      : '12.5m × 20m (250 sqm)';
    const roadAccess =
      item.row === 1 || item.row === 2
        ? 'Central Estate Boulevard (12m paved)'
        : item.row === 0
        ? 'North Perimeter Drive'
        : 'South Gate Access Road';

    return {
      id: item.id,
      typeId: item.typeId,
      status: item.status,
      price: item.price,
      x: colX[item.col],
      z: rowZ[item.row],
      width,
      depth,
      dimensions,
      roadAccess,
    };
  });
}

export const INITIAL_PROJECTS: Project[] = [
  {
    slug: 'hutu-crest-estate',
    name: 'Hutu Crest Estate',
    kind: 'land-homes',
    tagline:
      'Selected Abuja plots with a 50% initial deposit and a 0% interest payment plan on the balance.',
    location: 'Hutu Axis, FCT, Abuja',
    isSample: false,
    badges: ['50% Deposit · 0% Interest'],
    landmarks: [
      'Hutu Exclusive by Mshel and Aiben',
      'Omnia Prime by Fool Stool',
    ],
    accessNotes: [
      'Located along the Hutu residential corridor in FCT, Abuja.',
      'Guided estate inspections depart from our Mabushi office or meet directly at the estate gate.',
    ],
    amenities: [
      'Gated perimeter and controlled access',
      'Planned internal road network and drainage',
      'Residential plots for 250 sqm, 300 sqm, and 600 sqm homes',
      '50% initial deposit with written 0% interest balance schedule',
    ],
    paymentTerms: {
      depositPercent: 50,
      interestFree: true,
      balanceMonthsOptions: [3, 6, 12],
    },
    referralPercent: 5,
    types: [
      {
        id: 'terrace',
        name: 'Terrace Duplex plot',
        sizeSqm: 250,
        bedrooms: 4,
        bathrooms: 4,
        price: 6500000,
        planSvg: createPlanSvg('Terrace Duplex Plot', 250, 4, 4),
        description: '250 sqm residential plot suited for a 4-bedroom terrace duplex.',
        imageUrl: createArchitecturalLinePlate(
          '250 sqm Terrace Duplex Plot',
          'Starting from ₦6,500,000',
          'terrace'
        ),
      },
      {
        id: 'semi-detached',
        name: 'Semi-Detached Duplex plot',
        sizeSqm: 300,
        bedrooms: 4,
        bathrooms: 5,
        price: 7500000,
        planSvg: createPlanSvg('Semi-Detached Duplex Plot', 300, 4, 5),
        description: '300 sqm residential plot with side setback and private parking.',
        imageUrl: createArchitecturalLinePlate(
          '300 sqm Semi-Detached Duplex Plot',
          '₦7,500,000 · 50% Initial Deposit',
          'semi'
        ),
      },
      {
        id: 'fully-detached',
        name: 'Fully Detached Duplex plot',
        sizeSqm: 600,
        bedrooms: 5,
        bathrooms: 6,
        price: 12500000,
        planSvg: createPlanSvg('Fully Detached Duplex Plot', 600, 5, 6),
        description: '600 sqm spacious residential plot for a detached family residence.',
        imageUrl: createArchitecturalLinePlate(
          '600 sqm Fully Detached Plot',
          '₦12,500,000 · Spacious Avenue Plot',
          'detached'
        ),
      },
    ],
    units: buildHutuPlots(),
    gallery: [
      createArchitecturalLinePlate(
        'Hutu Crest Estate',
        'Abuja Land & Homes · Architectural Site Elevation',
        'hero'
      ),
      createArchitecturalLinePlate(
        '250 sqm Terrace Plot',
        '₦6,500,000 · 50% Deposit + 0% Interest Balance',
        'terrace'
      ),
      createArchitecturalLinePlate(
        '300 & 600 sqm Duplex Plots',
        'Near Hutu Exclusive & Omnia Prime',
        'semi'
      ),
    ],
    panoramas: [
      { room: 'Living room', url: '' },
      { room: 'Bedroom', url: '' },
      { room: 'Kitchen', url: '' },
    ],
    progress: [],
  },
];
