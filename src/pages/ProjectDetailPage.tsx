import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import { BookingForm } from '../components/bh/BookingForm';
import { Layout } from '../components/bh/Layout';
import { PaymentCalculator } from '../components/bh/PaymentCalculator';
import { TowerSelector } from '../components/bh/TowerSelector';
import { COMPANY_INFO, HUTU_COORDINATES, OFFICE_MAP_URL } from '../config/siteConfig';
import { useProjects } from '../context/ProjectsContext';
import { Unit } from '../types/bh';
import { formatNaira, trackEvent } from '../utils/whatsapp';

const Estate3DExplorer = lazy(() =>
  import('../components/three/Estate3DExplorer').then((m) => ({ default: m.Estate3DExplorer }))
);
const EstateVideoTour = lazy(() =>
  import('../components/three/EstateVideoTour').then((m) => ({ default: m.EstateVideoTour }))
);
const Panorama360Viewer = lazy(() =>
  import('../components/three/Panorama360Viewer').then((m) => ({ default: m.Panorama360Viewer }))
);

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { projects } = useProjects();

  const project = useMemo(
    () => projects.find((p) => p.slug === slug) || projects[0],
    [projects, slug]
  );

  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(
    () => project.units.find((u) => u.status === 'available') || project.units[0] || null
  );
  const [activeTypeId, setActiveTypeId] = useState<string>(project.types[0]?.id || '');
  const [galleryIndex, setGalleryIndex] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [bookingInterest, setBookingInterest] = useState<string | undefined>(undefined);

  useEffect(() => {
    setSelectedUnit(
      project.units.find((u) => u.status === 'available') || project.units[0] || null
    );
    setActiveTypeId(project.types[0]?.id || '');
    setGalleryIndex(0);
    setBookingInterest(undefined);
    document.title = `${project.name} | ${COMPANY_INFO.name}`;
    trackEvent('ViewProject', { project: project.slug });
  }, [project.slug, project.name, project.types, project.units]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const activeType =
    project.types.find((t) => t.id === activeTypeId) || project.types[0] || null;
  const minPrice =
    project.types.length > 0 ? Math.min(...project.types.map((t) => t.price)) : 0;
  const availableCount = project.units.filter((u) => u.status === 'available').length;

  const hasValidCoordinates =
    Boolean(HUTU_COORDINATES.lat && HUTU_COORDINATES.lng) &&
    !HUTU_COORDINATES.lat.includes('[REPLACE') &&
    !HUTU_COORDINATES.lng.includes('[REPLACE');

  const handleBookUnit = (unit: Unit) => {
    const unitType = project.types.find((t) => t.id === unit.typeId);
    setSelectedUnit(unit);
    setBookingInterest(
      `${project.name} — ${unit.id} (${unitType?.name || ''} · ${formatNaira(unit.price)})`
    );
    document.getElementById('book-unit')?.scrollIntoView({ behavior: 'smooth' });
  };

  const milestoneBadge = (status: 'on-track' | 'slightly-late' | 'delayed') => {
    if (status === 'on-track') {
      return 'bg-[#1F8A5B]/12 text-[#166E47] dark:text-emerald-300 border-[#1F8A5B]/25';
    }
    if (status === 'slightly-late') {
      return 'bg-[#B8893B]/15 text-[#9E7430] dark:text-[#D9B26F] border-[#B8893B]/30';
    }
    return 'bg-[#F7F3EC] dark:bg-[#0B1427] text-[#4A5568] dark:text-slate-300 border-[#E6DFD2] dark:border-[#223254]';
  };

  const milestoneText = (status: 'on-track' | 'slightly-late' | 'delayed') => {
    if (status === 'on-track') return 'On track';
    if (status === 'slightly-late') return 'Slightly behind';
    return 'Scheduled next';
  };

  const listingJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: project.name,
      description: project.tagline,
      url: `${COMPANY_INFO.website}/developments/${project.slug}`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Abuja',
        addressRegion: 'FCT',
        addressCountry: 'NG',
      },
      offers: project.types.map((t) => ({
        '@type': 'Offer',
        name: t.name,
        price: t.price,
        priceCurrency: 'NGN',
      })),
    }),
    [project]
  );

  return (
    <Layout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listingJsonLd) }}
      />

      {/* Top Project Header */}
      <section className="bg-white dark:bg-[#111D36] border-b border-[#E6DFD2] dark:border-[#223254] py-10 sm:py-12">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A5568] dark:text-slate-300 hover:text-[#9E7430] dark:hover:text-[#B8893B] min-h-[44px] transition"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Hutu Crest Estate overview</span>
            </Link>

            <span className="text-xs font-semibold text-[#4A5568] dark:text-slate-300">
              {COMPANY_INFO.name} · {COMPANY_INFO.registration}
            </span>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{project.location}</span>
              </div>
              <h1 className="font-display text-[36px] sm:text-[44px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] tracking-[-0.02em] leading-[1.12]">
                {project.name}
              </h1>
              <p className="text-base sm:text-lg text-[#4A5568] dark:text-slate-300 max-w-2xl leading-relaxed">
                {project.tagline}
              </p>
            </div>

            {!project.comingSoon && (
              <div className="lg:col-span-4 grid grid-cols-3 divide-x divide-[#E6DFD2] dark:divide-[#223254] bg-[#F7F3EC] dark:bg-[#0B1427] border border-[#E6DFD2] dark:border-[#223254] rounded-[14px]">
                <div className="p-3.5 min-w-0">
                  <p className="text-xs text-[#4A5568] dark:text-slate-300">From</p>
                  <p className="font-bold text-sm text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums truncate mt-0.5">
                    {formatNaira(minPrice)}
                  </p>
                </div>
                <div className="p-3.5 min-w-0">
                  <p className="text-xs text-[#4A5568] dark:text-slate-300">Deposit</p>
                  <p className="font-bold text-sm text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums mt-0.5">
                    {project.paymentTerms.depositPercent}%
                  </p>
                </div>
                <div className="p-3.5 min-w-0">
                  <p className="text-xs text-[#4A5568] dark:text-slate-300">Available</p>
                  <p className="font-bold text-sm text-[#166E47] dark:text-emerald-300 tabular-nums mt-0.5">
                    {availableCount}/{project.units.length}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {project.comingSoon ? (
        <section className="max-w-4xl mx-auto px-5 sm:px-8 py-16 space-y-8">
          <div className="rounded-[14px] overflow-hidden border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] shadow-[0_8px_30px_rgba(14,26,51,0.08)]">
            {project.gallery[0] && (
              <img
                src={project.gallery[0]}
                alt={project.name}
                className="w-full h-64 sm:h-80 object-cover"
              />
            )}
            <div className="p-6 space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-[#F7F3EC] dark:bg-[#0B1427] text-[#9E7430] dark:text-[#B8893B] text-xs font-semibold">
                Early Registration Open
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                Register for early updates on {project.name}
              </h2>
              <p className="text-base text-[#4A5568] dark:text-slate-300 leading-relaxed">
                Leave your details below and our Abuja team will notify you once plot sizes, survey
                maps, and introductory Naira pricing are released.
              </p>
            </div>
          </div>

          <BookingForm defaultInterest={`${project.name} — Early Notice List`} />
        </section>
      ) : (
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 space-y-16 lg:space-y-24">
          {/* 1. Gallery Carousel */}
          {project.gallery.length > 0 && (
            <section className="space-y-3">
              <div className="relative rounded-[14px] overflow-hidden border border-[#E6DFD2] dark:border-[#223254] bg-[#0E1A33] aspect-[16/9] sm:aspect-[16/7] shadow-[0_8px_30px_rgba(14,26,51,0.08)]">
                <img
                  src={project.gallery[galleryIndex]}
                  alt={`${project.name} preview ${galleryIndex + 1}`}
                  className="w-full h-full object-cover"
                />

                <span className="absolute bottom-3 left-3 rounded-full bg-[#0E1A33]/90 px-3 py-1 text-xs font-medium text-[#F7F3EC]">
                  [REPLACE: estate site photographs]
                </span>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open full screen preview"
                  className="absolute top-3 right-3 min-h-[44px] px-3.5 rounded-full bg-[#0E1A33]/85 hover:bg-[#0E1A33] text-[#F7F3EC] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  <span>Expand</span>
                </button>

                {project.gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryIndex(
                          (i) => (i - 1 + project.gallery.length) % project.gallery.length
                        )
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/90 text-[#0E1A33] flex items-center justify-center shadow hover:bg-white cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGalleryIndex((i) => (i + 1) % project.gallery.length)}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/90 text-[#0E1A33] flex items-center justify-center shadow hover:bg-white cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              {project.gallery.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {project.gallery.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setGalleryIndex(idx)}
                      aria-label={`Select gallery image ${idx + 1}`}
                      className={`h-16 w-28 shrink-0 rounded-[14px] overflow-hidden border-2 transition cursor-pointer ${
                        idx === galleryIndex
                          ? 'border-[#B8893B]'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 2. Interactive 3D Plot Explorer OR Tower Floor Selector */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                  Interactive availability
                </p>
                <h2 className="font-display text-[28px] sm:text-[32px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mt-0.5">
                  {project.kind === 'apartments'
                    ? 'Select a floor and wing unit'
                    : 'Inspect plots in 3D & check availability'}
                </h2>
              </div>
              <p className="text-sm text-[#4A5568] dark:text-slate-300">
                {project.kind === 'land-homes'
                  ? '20 plots across 250 sqm, 300 sqm, and 600 sqm sizes.'
                  : 'Select an available wing unit by floor.'}
              </p>
            </div>

            {project.kind === 'apartments' ? (
              <TowerSelector
                project={project}
                onSelectUnit={(u) => setSelectedUnit(u)}
                onBookUnit={handleBookUnit}
              />
            ) : (
              <Suspense
                fallback={
                  <div className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] p-12 text-center text-[#4A5568] dark:text-slate-300">
                    Loading interactive 3D plot map…
                  </div>
                }
              >
                <Estate3DExplorer
                  project={project}
                  onSelectUnit={(u) => setSelectedUnit(u)}
                  onBookUnit={handleBookUnit}
                />
              </Suspense>
            )}
          </section>

          {/* 3. Unit Types & Architectural Floor Plans */}
          {project.types.length > 0 && (
            <section id="floor-plans" className="space-y-6">
              <div>
                <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                  Plot sizes &amp; specifications
                </p>
                <h2 className="font-display text-[28px] sm:text-[32px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mt-0.5">
                  Floor plans &amp; plot types
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {project.types.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTypeId(t.id)}
                    className={`min-h-[44px] px-4 rounded-full text-sm font-semibold transition cursor-pointer ${
                      activeType?.id === t.id
                        ? 'bg-[#B8893B] text-[#0E1A33]'
                        : 'bg-white dark:bg-[#111D36] border border-[#E6DFD2] dark:border-[#223254] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B]'
                    }`}
                  >
                    {t.name} ({t.sizeSqm} sqm)
                  </button>
                ))}
              </div>

              {activeType && (
                <div className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] p-5 sm:p-8 grid lg:grid-cols-12 gap-6 items-center shadow-[0_8px_30px_rgba(14,26,51,0.08)]">
                  <div className="lg:col-span-7 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC] p-3">
                    {activeType.planSvg && (
                      <img
                        src={activeType.planSvg}
                        alt={`${activeType.name} architectural layout`}
                        className="w-full h-auto max-h-72 object-contain mx-auto"
                      />
                    )}
                  </div>
                  <div className="lg:col-span-5 space-y-4">
                    <div>
                      <span className="inline-block rounded-full px-3 py-1 bg-[#F7F3EC] dark:bg-[#0B1427] text-xs text-[#9E7430] dark:text-[#B8893B] font-bold tabular-nums">
                        {activeType.sizeSqm} sqm plot
                      </span>
                      <h3 className="font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mt-2">
                        {activeType.name}
                      </h3>
                      <p className="text-base text-[#4A5568] dark:text-slate-300 mt-2 leading-relaxed">
                        {activeType.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#E6DFD2] dark:border-[#223254] text-sm">
                      <div>
                        <p className="text-xs text-[#4A5568] dark:text-slate-300">Plot price</p>
                        <p className="font-bold text-lg text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums mt-0.5">
                          {formatNaira(activeType.price)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#4A5568] dark:text-slate-300">
                          {project.paymentTerms.depositPercent}% initial deposit
                        </p>
                        <p className="font-bold text-lg text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums mt-0.5">
                          {formatNaira(
                            (activeType.price * project.paymentTerms.depositPercent) / 100
                          )}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-[#4A5568] dark:text-slate-300">
                      Conceptual architectural plan — final drawings and building specifications are
                      confirmed in writing.
                    </p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* 4. 360° Interior Walkthrough */}
          <section className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                360° Interior View
              </p>
              <h2 className="font-display text-[28px] sm:text-[32px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mt-0.5">
                Look around interior room concepts
              </h2>
            </div>
            <Suspense
              fallback={
                <div className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] p-12 text-center text-[#4A5568] dark:text-slate-300">
                  Loading 360° viewer…
                </div>
              }
            >
              <Panorama360Viewer rooms={project.panoramas} projectName={project.name} />
            </Suspense>
          </section>

          {/* 5. Estate Video Tour */}
          <section id="video-tour" className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                Estate Tour
              </p>
              <h2 className="font-display text-[28px] sm:text-[32px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mt-0.5">
                Guided chapter tour of {project.name}
              </h2>
            </div>
            <Suspense
              fallback={
                <div className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] p-12 text-center text-[#4A5568] dark:text-slate-300">
                  Loading guided estate tour…
                </div>
              }
            >
              <EstateVideoTour project={project} />
            </Suspense>
          </section>

          {/* 6. Payment Plan Calculator */}
          <section
            id="payment-calculator"
            className="pt-8 border-t border-[#E6DFD2] dark:border-[#223254] space-y-6"
          >
            <div>
              <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                50% Deposit · 0% Interest
              </p>
              <h2 className="font-display text-[28px] sm:text-[32px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mt-0.5">
                Calculate your payment schedule
              </h2>
            </div>
            <PaymentCalculator project={project} selectedUnit={selectedUnit} />
          </section>

          {/* 7. Location, Landmarks & Amenities (Editorial columns, not bordered card wrappers) */}
          <section className="grid lg:grid-cols-12 gap-10 pt-8 border-t border-[#E6DFD2] dark:border-[#223254]">
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-center gap-2 text-[#0E1A33] dark:text-[#F7F3EC]">
                <MapPin className="w-5 h-5 text-[#B8893B]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-semibold">
                  Location &amp; Nearby Landmarks
                </h2>
              </div>

              <div className="space-y-1.5 text-sm">
                <p className="font-semibold text-[#9E7430] dark:text-[#B8893B]">
                  {project.location}
                </p>
                {hasValidCoordinates ? (
                  <p className="text-[#4A5568] dark:text-slate-300 tabular-nums">
                    GPS Pin: {HUTU_COORDINATES.lat}, {HUTU_COORDINATES.lng}
                  </p>
                ) : (
                  <p className="text-[#4A5568] dark:text-slate-300">
                    Estate GPS coordinates: [REPLACE: confirmed estate coordinates]. Guided site
                    departures leave from{' '}
                    <a
                      href={OFFICE_MAP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-[#0E1A33] dark:text-[#F7F3EC]"
                    >
                      Los Angeles Mall, Mabushi
                    </a>
                    .
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                  Nearby landmarks
                </p>
                <ul className="space-y-2">
                  {project.landmarks.map((lm) => (
                    <li
                      key={lm}
                      className="flex items-center gap-2.5 text-base text-[#0E1A33] dark:text-[#F7F3EC]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B8893B] shrink-0" />
                      <span>{lm}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#E6DFD2] dark:border-[#223254]">
                {project.accessNotes.map((note, idx) => (
                  <p key={idx} className="text-sm text-[#4A5568] dark:text-slate-300 leading-relaxed">
                    {note}
                  </p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                Estate Features &amp; Planning
              </h2>
              <ul className="divide-y divide-[#E6DFD2] dark:divide-[#223254]">
                {project.amenities.map((am) => (
                  <li
                    key={am}
                    className="py-3.5 first:pt-0 flex items-start gap-3 text-base text-[#0E1A33] dark:text-[#F7F3EC]"
                  >
                    <Check
                      className="w-5 h-5 text-[#1F8A5B] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{am}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 8. Progress Milestones (only rendered if entries exist) */}
          {project.progress.length > 0 && (
            <section className="space-y-5 pt-8 border-t border-[#E6DFD2] dark:border-[#223254]">
              <div>
                <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                  Site Milestones
                </p>
                <h2 className="font-display text-[28px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mt-0.5">
                  Infrastructure &amp; Development Updates
                </h2>
              </div>

              <div className="divide-y divide-[#E6DFD2] dark:divide-[#223254]">
                {project.progress.map((ms) => (
                  <div key={ms.name} className="py-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display font-semibold text-lg text-[#0E1A33] dark:text-[#F7F3EC]">
                        {ms.name}
                      </h3>
                      <p className="text-sm text-[#4A5568] dark:text-slate-300 mt-1">{ms.note}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-[#4A5568] dark:text-slate-300 tabular-nums">
                        {ms.date}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full border text-xs font-semibold ${milestoneBadge(
                          ms.status
                        )}`}
                      >
                        {milestoneText(ms.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 9. Book This Property Form (The elevated booking card) */}
          <section
            id="book-unit"
            className="pt-8 border-t border-[#E6DFD2] dark:border-[#223254] grid lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-5 space-y-3">
              <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                Schedule inspection
              </p>
              <h2 className="font-display text-[28px] sm:text-[32px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                Book your guided inspection for {project.name}
              </h2>
              <p className="text-base text-[#4A5568] dark:text-slate-300 leading-relaxed">
                Choose a convenient day and time (Mon–Sat). Your selection is prepared for instant
                confirmation via our Abuja WhatsApp desk.
              </p>
            </div>
            <div className="lg:col-span-7">
              <BookingForm defaultInterest={bookingInterest} />
            </div>
          </section>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen estate image"
          className="fixed inset-0 z-50 bg-[#0E1A33]/95 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image preview"
            className="absolute top-4 right-4 h-11 w-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
          <img
            src={project.gallery[galleryIndex]}
            alt={project.name}
            className="max-w-full max-h-[85vh] rounded-[14px] object-contain"
          />
        </div>
      )}
    </Layout>
  );
};
