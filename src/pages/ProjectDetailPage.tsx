import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Maximize2,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BookingForm } from '../components/bh/BookingForm';
import { Layout } from '../components/bh/Layout';
import { PaymentCalculator } from '../components/bh/PaymentCalculator';
import { TowerSelector } from '../components/bh/TowerSelector';
import { Estate3DExplorer } from '../components/three/Estate3DExplorer';
import { EstateVideoTour } from '../components/three/EstateVideoTour';
import { Panorama360Viewer } from '../components/three/Panorama360Viewer';
import { APPROVAL_BADGE, COMPANY_INFO, HUTU_COORDINATES } from '../config/siteConfig';
import { useProjects } from '../context/ProjectsContext';
import { Unit } from '../types/bh';
import { buildWhatsAppLink, formatNaira, trackEvent } from '../utils/whatsapp';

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
  }, [project.slug]);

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
    HUTU_COORDINATES.lat !== '[LAT]' &&
    HUTU_COORDINATES.lng !== '[LNG]' &&
    Boolean(HUTU_COORDINATES.lat && HUTU_COORDINATES.lng);

  const hasApprovalUrl =
    APPROVAL_BADGE.documentsLink &&
    APPROVAL_BADGE.documentsLink !== '[APPROVAL_DOCUMENTS_LINK]';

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
      return 'bg-[#2E6F5E]/10 text-[#2E6F5E] dark:text-emerald-400 border-[#2E6F5E]/25';
    }
    if (status === 'slightly-late') {
      return 'bg-[#9A7B4F]/10 text-[#9A7B4F] dark:text-amber-400 border-[#9A7B4F]/25';
    }
    return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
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
      url: `https://${COMPANY_INFO.website}/developments/${project.slug}`,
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

  const generalProjectWa = buildWhatsAppLink(
    `Hello BH Properties Ltd, I am viewing ${project.name}${
      selectedUnit ? ` (Unit/Plot ${selectedUnit.id})` : ''
    } and would like full details.`
  );

  return (
    <Layout hideMobileFloatingWhatsApp={!project.comingSoon}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listingJsonLd) }}
      />

      {/* Top Project Header */}
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#16183D] dark:hover:text-white min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to all developments</span>
            </Link>

            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-500 dark:text-slate-400">
              {project.isSample && <span>Sample Data</span>}
              {!project.isSample && APPROVAL_BADGE.enabled && (
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-[#2E6F5E]" />
                  <span>{APPROVAL_BADGE.label}</span>
                  {hasApprovalUrl && (
                    <a
                      href={APPROVAL_BADGE.documentsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline inline-flex items-center gap-0.5 ml-1"
                    >
                      <span>Docs</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </span>
              )}
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{project.location}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#16183D] dark:text-white tracking-tight">
                {project.name}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl">
                {project.tagline}
              </p>
            </div>

            {!project.comingSoon && (
              <div className="lg:col-span-4 grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 bg-[#FAFAF9] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                <div className="p-3.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">From</p>
                  <p className="font-mono font-bold text-sm text-[#16183D] dark:text-white tabular-nums">
                    {formatNaira(minPrice)}
                  </p>
                </div>
                <div className="p-3.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Deposit</p>
                  <p className="font-mono font-bold text-sm text-[#16183D] dark:text-white">
                    {project.paymentTerms.depositPercent}%
                  </p>
                </div>
                <div className="p-3.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Available</p>
                  <p className="font-mono font-bold text-sm text-[#2E6F5E] dark:text-emerald-400 tabular-nums">
                    {availableCount}/{project.units.length}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {project.comingSoon ? (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">
            <img
              src={project.gallery[0]}
              alt={project.name}
              className="w-full h-64 sm:h-80 object-cover"
            />
            <div className="p-6 space-y-3">
              <span className="inline-block px-2.5 py-1 rounded-md bg-[#6A6FB0] text-white text-xs font-semibold">
                Coming Soon · Sample Placeholder
              </span>
              <h2 className="font-display text-2xl font-bold text-[#16183D] dark:text-white">
                Register for early updates on {project.name}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                Leave your details below and our Abuja team will notify you once plot sizes, survey
                maps, and introductory Naira pricing are released.
              </p>
            </div>
          </div>

          <BookingForm defaultInterest={`${project.name} — Early Notice List`} />
        </section>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-16 pb-24 md:pb-16">
          {/* 1. Gallery Carousel */}
          {project.gallery.length > 0 && (
            <section className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 aspect-[16/8] sm:aspect-[16/7]">
                <img
                  src={project.gallery[galleryIndex]}
                  alt={`${project.name} preview ${galleryIndex + 1}`}
                  className="w-full h-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open full screen preview"
                  className="absolute top-3 right-3 min-h-[40px] px-3 rounded-lg bg-[#16183D]/80 hover:bg-[#16183D] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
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
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/90 text-[#16183D] flex items-center justify-center shadow hover:bg-white cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryIndex((i) => (i + 1) % project.gallery.length)
                      }
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/90 text-[#16183D] flex items-center justify-center shadow hover:bg-white cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {project.gallery.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {project.gallery.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setGalleryIndex(idx)}
                      className={`h-16 w-28 shrink-0 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                        idx === galleryIndex
                          ? 'border-[#2E3192] dark:border-sky-400'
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
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0369A8] dark:text-sky-400">
                  Interactive availability
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16183D] dark:text-white mt-0.5">
                  {project.kind === 'apartments'
                    ? 'Select a floor and wing unit'
                    : 'Inspect plots in 3D & check availability'}
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {project.kind === 'land-homes'
                  ? 'Sample plot layout grid (P-01 to P-20) matching BH published plot sizes & prices.'
                  : 'Sample 8-floor apartment stack (+2.5% per floor).'}
              </p>
            </div>

            {project.kind === 'apartments' ? (
              <TowerSelector
                project={project}
                onSelectUnit={(u) => setSelectedUnit(u)}
                onBookUnit={handleBookUnit}
              />
            ) : (
              <Estate3DExplorer
                project={project}
                onSelectUnit={(u) => setSelectedUnit(u)}
                onBookUnit={handleBookUnit}
              />
            )}
          </section>

          {/* 3. Unit Types & Architectural Floor Plans */}
          {project.types.length > 0 && (
            <section id="floor-plans" className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Property options &amp; dimensions
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16183D] dark:text-white mt-0.5">
                  Floor plans &amp; unit specifications
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {project.types.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTypeId(t.id)}
                    className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold transition cursor-pointer ${
                      activeType?.id === t.id
                        ? 'bg-[#16183D] dark:bg-white dark:text-[#16183D] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {t.name} ({t.sizeSqm} sqm)
                  </button>
                ))}
              </div>

              {activeType && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-6 grid lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 p-3">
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
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400 font-semibold">
                        {activeType.sizeSqm} SQM ALLOCATION
                      </span>
                      <h3 className="font-display text-2xl font-bold text-[#16183D] dark:text-white mt-1">
                        {activeType.name}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                        {activeType.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 dark:bg-slate-800 p-4 rounded-lg">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Outright price</p>
                        <p className="font-mono font-bold text-lg text-[#16183D] dark:text-white tabular-nums">
                          {formatNaira(activeType.price)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {project.paymentTerms.depositPercent}% initial deposit
                        </p>
                        <p className="font-mono font-bold text-lg text-[#16183D] dark:text-white tabular-nums">
                          {formatNaira(
                            (activeType.price * project.paymentTerms.depositPercent) / 100
                          )}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Illustrative floor plan guide — architectural drawings may be adapted per site
                      engineering approval.
                    </p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* 4. 360° Interior Walkthrough */}
          <section className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                360° Interior View
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16183D] dark:text-white mt-0.5">
                Look around sample interior rooms
              </h2>
            </div>
            <Panorama360Viewer rooms={project.panoramas} projectName={project.name} />
          </section>

          {/* 5. Estate Video Tour */}
          <section id="video-tour" className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Estate Video Walkthrough
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16183D] dark:text-white mt-0.5">
                Guided chapter tour of {project.name}
              </h2>
            </div>
            <EstateVideoTour project={project} />
          </section>

          {/* 6. Payment Plan Calculator */}
          <section id="payment-calculator">
            <PaymentCalculator project={project} selectedUnit={selectedUnit} />
          </section>

          {/* 7. Location, Landmarks & Amenities */}
          <section className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#16183D] dark:text-white">
                <MapPin className="w-5 h-5" />
                <h2 className="font-display text-xl font-bold">
                  Location &amp; Nearby Landmarks
                </h2>
              </div>

              <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-4 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <p className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {project.location}
                </p>
                {hasValidCoordinates ? (
                  <p className="font-mono text-xs text-slate-700 dark:text-slate-300">
                    GPS Pin: {HUTU_COORDINATES.lat}, {HUTU_COORDINATES.lng}
                  </p>
                ) : (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Direct guided departure from BH Properties Ltd office, Los Angeles Mall,
                    Mabushi, FCT Abuja.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Recognisable neighbours &amp; landmarks
                </p>
                <ul className="space-y-2">
                  {project.landmarks.map((lm) => (
                    <li
                      key={lm}
                      className="flex items-center gap-2.5 text-sm font-medium text-[#16183D] dark:text-white"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0" />
                      <span>{lm}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                {project.accessNotes.map((note, idx) => (
                  <p key={idx} className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {note}
                  </p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#16183D] dark:text-white">
                Estate Amenities &amp; Planning
              </h2>
              <ul className="grid sm:grid-cols-2 gap-3">
                {project.amenities.map((am) => (
                  <li
                    key={am}
                    className="flex items-start gap-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 p-3 text-sm text-slate-700 dark:text-slate-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#2E6F5E] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{am}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 8. Build Watch Progress Timeline */}
          {project.progress.length > 0 && (
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Build Watch
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16183D] dark:text-white mt-0.5">
                    Infrastructure &amp; Site Milestones (Sample)
                  </h2>
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Sample progress log until field photo upload
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {project.progress.map((ms) => (
                  <div
                    key={ms.name}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
                  >
                    {ms.photos[0] && (
                      <img
                        src={ms.photos[0]}
                        alt={ms.name}
                        className="w-full h-36 object-cover border-b border-slate-200 dark:border-slate-800"
                      />
                    )}
                    <div className="p-4 space-y-2 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-base text-[#16183D] dark:text-white">
                          {ms.name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${milestoneBadge(
                            ms.status
                          )}`}
                        >
                          {milestoneText(ms.status)}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {ms.date}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ms.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 9. Book This Property Form */}
          <section id="book-unit" className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Schedule inspection
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16183D] dark:text-white">
                Book your guided inspection for {project.name}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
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
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image preview"
            className="absolute top-4 right-4 h-11 w-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={project.gallery[galleryIndex]}
            alt={project.name}
            className="max-w-full max-h-[85vh] rounded-xl object-contain"
          />
        </div>
      )}

      {/* Sticky Mobile Bottom Action Bar (<= 64px height, hidden on md+) */}
      {!project.comingSoon && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 px-3 flex items-center gap-2.5">
          <a
            href={generalProjectWa}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent('WhatsAppClick', { source: 'mobile_sticky_bar', project: project.slug })
            }
            className="flex-1 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#16183D] dark:text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
          <a
            href="#book-unit"
            className="flex-1 min-h-[44px] rounded-lg bg-[#16183D] dark:bg-white dark:text-[#16183D] text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5"
          >
            <Calendar className="w-4 h-4" />
            <span>Book a visit</span>
          </a>
        </div>
      )}
    </Layout>
  );
};
