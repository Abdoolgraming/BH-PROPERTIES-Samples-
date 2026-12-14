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
      'You start with a 50% initial deposit to allocate your chosen plot, then spread the remaining 50% balance across our non-interest payment plan. Exact monthly schedules are documented in writing with BH Properties Ltd.',
  },
  {
    id: 'faq-visit-first',
    question: 'Do I need to visit the estate in person before reserving a plot?',
    answer:
      'No, though we always encourage a guided site visit. You can inspect the 3D plot layout, compare plot dimensions and prices here, chat with our Mabushi office on WhatsApp, and visit the land before final documentation.',
  },
  {
    id: 'faq-abroad',
    question: 'Can Nigerians living abroad buy land or homes from BH Properties Ltd?',
    answer:
      'Yes. Diaspora buyers can review available plots online, appoint a representative to attend a guided inspection on their behalf, and receive copies of payment receipts and allocation documents electronically and in hard copy.',
  },
  {
    id: 'faq-receipts',
    question: 'What receipts and documents are issued after payment?',
    answer:
      'Every payment is receipted by BH Properties Ltd (RC 9636163). Allocation and title documentation depend on the estate stage and terms agreed in your contract of sale. Visit our Mabushi office or request document verification before paying.',
  },
  {
    id: 'faq-final-prices',
    question: 'Are the prices shown on the website final?',
    answer:
      'Hutu Crest Estate plot prices (₦6,500,000 for 250 sqm, ₦7,500,000 for 300 sqm, and ₦12,500,000 for 600 sqm) reflect our current published price sheet. Final availability and any statutory fees are confirmed in writing before payment.',
  },
  {
    id: 'faq-referral',
    question: 'How does the "Refer and earn 5%" programme work?',
    answer:
      'Generate your referral code on our Refer page or home section and share it with a friend or family member. When your referred buyer completes their qualifying purchase with BH Properties Ltd, you earn a 5% referral reward.',
  },
  {
    id: 'faq-sample',
    question: 'Which projects on this platform use sample data?',
    answer:
      'Hutu Crest Estate uses our real published unit types, sizes, landmarks, and payment terms, while individual plot numbers (P-01 to P-20) and Build Watch updates are marked Sample until the final survey upload. Sample Tower and Sample Villas are demonstration projects.',
  },
];

// Clean architectural SVG floorplan generator for crisp, zero-404 blueprints
function createPlanSvg(label: string, sqm: number, beds: number, baths: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" width="360" height="220">
    <rect width="360" height="220" fill="#FAFAF9"/>
    <rect x="16" y="16" width="328" height="188" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>
    <line x1="180" y1="16" x2="180" y2="140" stroke="#64748B" stroke-width="1.25"/>
    <line x1="16" y1="140" x2="344" y2="140" stroke="#64748B" stroke-width="1.25"/>
    <line x1="255" y1="140" x2="255" y2="204" stroke="#64748B" stroke-width="1.25"/>
    <rect x="16" y="166" width="164" height="38" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1"/>
    <text x="28" y="42" font-family="sans-serif" font-size="11" font-weight="700" fill="#0F172A">${label}</text>
    <text x="28" y="58" font-family="monospace" font-size="10" fill="#475569">${sqm} sqm · ${beds} Bed · ${baths} Bath</text>
    <text x="28" y="110" font-family="monospace" font-size="10" fill="#64748B">MAIN LIVING / DINING</text>
    <text x="194" y="44" font-family="monospace" font-size="10" fill="#64748B">PRIMARY BEDROOM</text>
    <text x="194" y="96" font-family="monospace" font-size="10" fill="#64748B">${beds > 1 ? 'BEDROOM SUITE(S)' : 'STUDY / BALCONY'}</text>
    <text x="28" y="189" font-family="monospace" font-size="10" fill="#1E293B">FRONT PORCH / PARKING</text>
    <text x="266" y="176" font-family="monospace" font-size="10" fill="#64748B">KITCHEN</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Quiet editorial architectural elevation plates (no bright gradients)
function createArchitecturalPlate(title: string, subtitle: string, _accentHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
    <rect width="800" height="500" fill="#F4F3EF"/>
    <rect x="0" y="370" width="800" height="130" fill="#E6E4DD"/>
    <g stroke="#CBD5E1" stroke-width="1">
      <line x1="0" y1="398" x2="800" y2="398"/>
      <line x1="0" y1="432" x2="800" y2="432"/>
      <line x1="120" y1="370" x2="40" y2="500"/>
      <line x1="300" y1="370" x2="260" y2="500"/>
      <line x1="500" y1="370" x2="540" y2="500"/>
      <line x1="680" y1="370" x2="760" y2="500"/>
    </g>
    <g fill="#FFFFFF" stroke="#1E293B" stroke-opacity="0.32" stroke-width="1.5">
      <rect x="110" y="215" width="170" height="155"/>
      <polygon points="95,215 195,155 295,215" fill="#16183D" fill-opacity="0.08"/>
      <rect x="315" y="145" width="160" height="225"/>
      <rect x="505" y="185" width="185" height="185"/>
    </g>
    <rect x="44" y="42" width="48" height="3" fill="#16183D"/>
    <text x="44" y="82" font-family="sans-serif" font-size="28" font-weight="700" fill="#16183D">${title}</text>
    <text x="44" y="110" font-family="sans-serif" font-size="15" fill="#475569">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Generate 20 plots for Hutu Crest Estate across a 5-column x 4-row estate grid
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

  // Coordinates place plots along two clean estate avenues with central road divider
  const colX = [-9.5, -4.8, 0, 4.8, 10.2];
  const rowZ = [-7.8, -3.2, 3.2, 7.8];

  return layout.map((item) => {
    const isLarge = item.typeId === 'fully-detached';
    const isMed = item.typeId === 'semi-detached';
    const width = isLarge ? 4.2 : isMed ? 3.5 : 3.1;
    const depth = isLarge ? 3.6 : 3.2;
    const dimensions = isLarge ? '20m × 30m (600 sqm)' : isMed ? '15m × 20m (300 sqm)' : '12.5m × 20m (250 sqm)';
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

// Generate 32 units for Sample Tower (8 floors x 4 units A-D)
function buildSampleTowerUnits(): Unit[] {
  const letters = ['A', 'B', 'C', 'D'] as const;
  const typeByCol = ['apt-1br', 'apt-2br', 'apt-2br', 'apt-3br'];
  const basePriceByType: Record<string, number> = {
    'apt-1br': 18500000,
    'apt-2br': 26000000,
    'apt-3br': 35000000,
  };
  const floorIncrement = 0.025; // +2.5% per floor above floor 1

  const units: Unit[] = [];
  for (let floor = 1; floor <= 8; floor++) {
    letters.forEach((letter, idx) => {
      const typeId = typeByCol[idx];
      const base = basePriceByType[typeId];
      const price = Math.round((base * (1 + (floor - 1) * floorIncrement)) / 50000) * 50000;
      const seed = (floor * 5 + idx * 7) % 9;
      let status: Status = 'available';
      if (seed === 1 || seed === 6) status = 'sold';
      else if (seed === 3) status = 'reserved';

      units.push({
        id: `${floor}${letter}`,
        typeId,
        status,
        price,
        floor,
        unitLetter: letter,
        roadAccess: `Floor ${floor} · Wing ${letter}`,
      });
    });
  }
  return units;
}

export const INITIAL_PROJECTS: Project[] = [
  {
    slug: 'hutu-crest-estate',
    name: 'Hutu Crest Estate',
    kind: 'land-homes',
    tagline: 'Selected Abuja plots and duplex homes with 50% initial deposit and non-interest balance.',
    location: 'Hutu Axis, FCT, Abuja',
    isSample: false,
    badges: ['FCDA approved'],
    landmarks: [
      'Hutu Exclusive by Mshel and Aiben',
      'Omnia Prime by Fool Stool',
    ],
    accessNotes: [
      'Direct access corridor off the Hutu residential axis in FCT, Abuja.',
      'Approximately 20–30 minutes drive from central Abuja districts depending on traffic.',
      'Guided estate inspections depart from our Mabushi office or meet directly at the estate gate.',
    ],
    amenities: [
      'Gated estate perimeter and controlled entry',
      'Graded & paved internal road network',
      'Surface storm-water drainage channels',
      'Power distribution corridor planned',
      'Dedicated residential plots for Terrace, Semi-Detached & Detached Duplexes',
      'Non-interest balance payment plan after 50% deposit',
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
        name: 'Terrace Duplex',
        sizeSqm: 250,
        bedrooms: 4,
        bathrooms: 4,
        price: 6500000,
        planSvg: createPlanSvg('Terrace Duplex', 250, 4, 4),
        description: 'Compact 250 sqm residential plot designed for a 4-bedroom terrace duplex.',
      },
      {
        id: 'semi-detached',
        name: 'Semi-Detached Duplex',
        sizeSqm: 300,
        bedrooms: 4,
        bathrooms: 5,
        price: 7500000,
        planSvg: createPlanSvg('Semi-Detached Duplex', 300, 4, 5),
        description: 'Well-proportioned 300 sqm plot with generous side setback and private parking.',
      },
      {
        id: 'fully-detached',
        name: 'Fully Detached Duplex (Spacious)',
        sizeSqm: 600,
        bedrooms: 5,
        bathrooms: 6,
        price: 12500000,
        planSvg: createPlanSvg('Fully Detached Duplex', 600, 5, 6),
        description: 'Expansive 600 sqm corner or avenue plot for a spacious detached family residence.',
      },
    ],
    units: buildHutuPlots(),
    gallery: [
      createArchitecturalPlate('Hutu Crest Estate', 'Abuja Land & Duplex Plots · Sample 3D Render Preview', '#16A394'),
      createArchitecturalPlate('250 sqm Terrace Plots', '₦6,500,000 · 50% Deposit + Interest-Free Balance', '#0369A8'),
      createArchitecturalPlate('300 & 600 sqm Duplex Plots', 'Near Hutu Exclusive & Omnia Prime · Sample Visual', '#E39A22'),
    ],
    panoramas: [
      { room: 'Living room', url: '' },
      { room: 'Bedroom', url: '' },
      { room: 'Kitchen', url: '' },
    ],
    progress: [
      {
        name: 'Site clearing',
        status: 'on-track',
        date: 'Sample Update · Q1',
        note: 'Sample milestone: Initial perimeter and main avenue clearing preview.',
        photos: [createArchitecturalPlate('Build Watch · Site Clearing', 'Sample milestone preview awaiting field photo upload', '#16A394')],
      },
      {
        name: 'Roads',
        status: 'on-track',
        date: 'Sample Update · Q2',
        note: 'Sample milestone: Main boulevard grading and curb alignment.',
        photos: [createArchitecturalPlate('Build Watch · Internal Roads', 'Sample milestone preview awaiting field photo upload', '#0369A8')],
      },
      {
        name: 'Drainage',
        status: 'on-track',
        date: 'Sample Update · Q2',
        note: 'Sample milestone: Storm-water channel excavation along central road.',
        photos: [createArchitecturalPlate('Build Watch · Drainage', 'Sample milestone preview awaiting field photo upload', '#16A394')],
      },
      {
        name: 'Power',
        status: 'slightly-late',
        date: 'Sample Update · Q3',
        note: 'Sample milestone: Conduit trenching and transformer pad preparation.',
        photos: [createArchitecturalPlate('Build Watch · Power Corridor', 'Sample milestone preview awaiting field photo upload', '#E39A22')],
      },
      {
        name: 'Fencing and gate',
        status: 'on-track',
        date: 'Sample Update · Q3',
        note: 'Sample milestone: Perimeter blockwork and main gatehouse framing.',
        photos: [createArchitecturalPlate('Build Watch · Gatehouse', 'Sample milestone preview awaiting field photo upload', '#2E3192')],
      },
      {
        name: 'Show house',
        status: 'delayed',
        date: 'Sample Update · Q4',
        note: 'Sample milestone: Demonstration duplex foundation and blockwork.',
        photos: [createArchitecturalPlate('Build Watch · Show House', 'Sample milestone preview awaiting field photo upload', '#6A6FB0')],
      },
    ],
  },
  {
    slug: 'sample-tower',
    name: 'Sample Tower',
    kind: 'apartments',
    tagline: 'Sample 8-floor apartment development showing floor-by-floor unit availability and plans.',
    location: 'Abuja Sample District (Sample Data)',
    isSample: true,
    badges: ['Sample Project'],
    landmarks: [
      'Sample Landmark North (5 mins)',
      'Sample Central Mall (8 mins)',
    ],
    accessNotes: [
      'Sample access notes: Demonstration apartment tower with 8 floors and 4 units per floor (A–D).',
      'Floor pricing rule: +2.5% per floor above Level 1.',
    ],
    amenities: [
      '8 residential levels with elevator core (Sample)',
      'Dedicated resident parking bays (Sample)',
      '24-hour security gatehouse & facility desk (Sample)',
      'Backup power & treated water supply (Sample)',
    ],
    paymentTerms: {
      depositPercent: 50,
      interestFree: true,
      balanceMonthsOptions: [3, 6, 12],
      floorIncrementPercent: 2.5,
    },
    referralPercent: 5,
    types: [
      {
        id: 'apt-1br',
        name: '1-Bedroom Apartment (Sample)',
        sizeSqm: 95,
        bedrooms: 1,
        bathrooms: 1,
        price: 18500000,
        planSvg: createPlanSvg('1-Bedroom Suite (Sample)', 95, 1, 1),
        description: 'Sample 1-bedroom apartment layout (Wing A).',
      },
      {
        id: 'apt-2br',
        name: '2-Bedroom Apartment (Sample)',
        sizeSqm: 140,
        bedrooms: 2,
        bathrooms: 2,
        price: 26000000,
        planSvg: createPlanSvg('2-Bedroom Suite (Sample)', 140, 2, 2),
        description: 'Sample 2-bedroom apartment layout (Wings B & C).',
      },
      {
        id: 'apt-3br',
        name: '3-Bedroom Apartment (Sample)',
        sizeSqm: 195,
        bedrooms: 3,
        bathrooms: 3,
        price: 35000000,
        planSvg: createPlanSvg('3-Bedroom Suite (Sample)', 195, 3, 3),
        description: 'Sample 3-bedroom corner apartment layout (Wing D).',
      },
    ],
    units: buildSampleTowerUnits(),
    gallery: [
      createArchitecturalPlate('Sample Tower', '8 Floors × 4 Units (A–D) · Demonstration Project', '#2E3192'),
      createArchitecturalPlate('1, 2 & 3-Bedroom Suites', 'Floor-by-Floor Pricing & SVG Layouts (Sample)', '#0369A8'),
    ],
    panoramas: [
      { room: 'Living room', url: '' },
      { room: 'Bedroom', url: '' },
      { room: 'Kitchen', url: '' },
    ],
    progress: [
      {
        name: 'Site clearing',
        status: 'on-track',
        date: 'Sample Update',
        note: 'Sample milestone for apartment tower foundation preparation.',
        photos: [createArchitecturalPlate('Sample Tower · Site Clearing', 'Sample progress placeholder', '#16A394')],
      },
      {
        name: 'Show house',
        status: 'on-track',
        date: 'Sample Update',
        note: 'Sample milestone for model 2-bedroom show apartment.',
        photos: [createArchitecturalPlate('Sample Tower · Model Suite', 'Sample progress placeholder', '#0369A8')],
      },
    ],
  },
  {
    slug: 'sample-villas',
    name: 'Sample Villas',
    kind: 'land-homes',
    tagline: 'Upcoming residential villa enclave in Abuja. Register interest for early notice.',
    location: 'Abuja · Coming Soon (Sample)',
    isSample: true,
    comingSoon: true,
    badges: ['Coming soon', 'Sample'],
    landmarks: ['Abuja Growth Corridor (Sample)'],
    accessNotes: ['Coming soon — contact BH Properties Ltd for early briefing.'],
    amenities: ['Private gated enclave (Sample)'],
    paymentTerms: {
      depositPercent: 50,
      interestFree: true,
      balanceMonthsOptions: [3, 6, 12],
    },
    referralPercent: 5,
    types: [],
    units: [],
    gallery: [
      createArchitecturalPlate('Sample Villas', 'Coming Soon · Placeholder for Next BH Development', '#6A6FB0'),
    ],
    progress: [],
  },
];
