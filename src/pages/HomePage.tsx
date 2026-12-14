import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileSpreadsheet,
  MapPin,
  MessageCircle,
  Play,
  ReceiptText,
  ShieldCheck,
} from 'lucide-react';
import { BookingForm } from '../components/bh/BookingForm';
import type { EstateTourTab } from '../components/bh/LazyEstateTourSection';
import { Layout } from '../components/bh/Layout';
import { PaymentCalculator } from '../components/bh/PaymentCalculator';
import { Reveal } from '../components/bh/Reveal';
import { COMPANY_INFO, HERO_VIDEO_URL, OFFICE_MAP_URL } from '../config/siteConfig';
import { useProjects } from '../context/ProjectsContext';
import { BH_FAQS, createArchitecturalLinePlate } from '../data/projects';
import { Unit } from '../types/bh';
import { buildWhatsAppLink, formatNaira, toVideoEmbedUrl, trackEvent } from '../utils/whatsapp';

const Estate3DExplorer = lazy(() =>
  import('../components/three/Estate3DExplorer').then((m) => ({ default: m.Estate3DExplorer }))
);
const LazyEstateTourSection = lazy(() => import('../components/bh/LazyEstateTourSection'));

export const HomePage: React.FC = () => {
  const { projects } = useProjects();
  const hutuProject = projects.find((p) => p.slug === 'hutu-crest-estate') || projects[0];

  const [selectedPlotTypeId, setSelectedPlotTypeId] = useState<string>(
    hutuProject.types[0]?.id || 'terrace'
  );
  const [bookingInterest, setBookingInterest] = useState<string | undefined>(undefined);
  const [openFaqId, setOpenFaqId] = useState<string>(BH_FAQS[0]?.id || '');

  const [tourActive, setTourActive] = useState<boolean>(true);
  const [tourTab, setTourTab] = useState<EstateTourTab>('tour');
  const [tourTypeFilter, setTourTypeFilter] = useState<string | undefined>(undefined);
  const [showPhotoFallback, setShowPhotoFallback] = useState<boolean>(false);

  const availablePlotsCount = hutuProject.units.filter((u) => u.status === 'available').length;
  const totalPlotsCount = hutuProject.units.length;
  const minPrice =
    hutuProject.types.length > 0
      ? Math.min(...hutuProject.types.map((t) => t.price))
      : 6500000;

  const heroBackdropPlate =
    hutuProject.gallery[0] ||
    createArchitecturalLinePlate('Hutu Crest Estate', 'Abuja Land & Homes', 'hero');
  const heroVideo = toVideoEmbedUrl(HERO_VIDEO_URL, { autoplayHero: true });

  useEffect(() => {
    document.title = 'Land for Sale in Abuja | Hutu Crest Estate | BH Properties Ltd';
  }, []);

  const handleCalculateType = (typeId: string) => {
    setSelectedPlotTypeId(typeId);
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleViewTypeIn3D = (typeId: string) => {
    setTourTypeFilter(typeId);
    setTourTab('map');
    setShowPhotoFallback(false);
    setTourActive(true);
    document.getElementById('estate-tour')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookFromTour = (unit: Unit) => {
    const unitType = hutuProject.types.find((t) => t.id === unit.typeId);
    setBookingInterest(
      `${hutuProject.name} — ${unit.id} (${unitType?.name || ''} · ${formatNaira(unit.price)})`
    );
    document.getElementById('book-visit')?.scrollIntoView({ behavior: 'smooth' });
  };

  const openFaqAndScroll = (faqId: string) => {
    setOpenFaqId(faqId);
    document.getElementById(faqId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const howItWorksSteps = [
    {
      num: '1',
      title: 'Choose your plot size',
      desc: 'Compare 250 sqm, 300 sqm, and 600 sqm plots at Hutu Crest Estate with published pricing.',
    },
    {
      num: '2',
      title: 'Plan 50% deposit + 0% balance',
      desc: 'Use our payment calculator to model your 3, 6, or 12-month non-interest schedule.',
    },
    {
      num: '3',
      title: 'Take a guided site visit',
      desc: 'Inspect the estate Monday to Saturday with our team from our Mabushi, Abuja office.',
    },
    {
      num: '4',
      title: 'Receive written documentation',
      desc: 'Collect official BH Properties Ltd payment receipts and your written payment schedule.',
    },
  ];

  const documentChecklist = [
    'Official payment receipt issued by BH Properties Ltd (RC 9636163) for every tranche',
    'Written 50% deposit and 0% interest balance schedule signed with our Mabushi office',
    'Physical site inspection and plot beacon verification before completing paperwork',
    '[REPLACE: exact documents you issue, for example allocation letter, survey plan, deed of assignment]',
  ];

  return (
    <Layout>
      {/* 2. HERO (Video Background + Trust-first Copy + Interactive 3D Estate) */}
      <section className="relative overflow-hidden bg-[#0E1A33] text-[#F7F3EC]">
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <img
            src={heroBackdropPlate}
            alt=""
            className="w-full h-full object-cover opacity-35"
          />
          {heroVideo?.type === 'iframe' ? (
            <iframe
              src={heroVideo.src}
              title="BH Properties Ltd Hero Background Video"
              tabIndex={-1}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 min-w-full min-h-full w-[177.78vh] h-[56.25vw] border-0 opacity-65"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          ) : heroVideo?.type === 'video' ? (
            <video
              src={heroVideo.src}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-65"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E1A33]/92 via-[#0E1A33]/80 to-[#0E1A33]/55" />
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 min-w-0">
            <p className="text-sm font-semibold tracking-wide text-[#B8893B]">
              Hutu Crest Estate · Abuja
            </p>

            <h1 className="mt-3 font-display text-[36px] sm:text-[44px] lg:text-[50px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#F7F3EC]">
              Own land in Abuja. Pay 50% now, the rest with 0% interest.
            </h1>

            <p className="mt-4 text-base sm:text-lg text-[#E6DFD2] leading-relaxed">
              Registered Abuja company. Clear payment plans, guided site visits, and written
              schedules.
            </p>

            <div className="mt-7 flex flex-wrap gap-3.5">
              <a
                href="#book-visit"
                className="min-h-[48px] px-6 py-3 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base inline-flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E1A33]"
              >
                <span>Book a guided site visit</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={buildWhatsAppLink(
                  'Hello BH Properties Ltd, I would like details on available plots at Hutu Crest Estate, Abuja.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('WhatsAppClick', { source: 'hero_cta' })}
                className="min-h-[48px] px-6 py-3 rounded-[14px] border border-[#F7F3EC]/70 bg-[#0E1A33]/40 text-[#F7F3EC] hover:bg-[#F7F3EC]/10 font-semibold text-base inline-flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8893B]"
              >
                <MessageCircle className="w-4 h-4 text-[#B8893B]" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            {/* 3-item Facts Strip */}
            <dl className="mt-8 pt-6 border-t border-[#F7F3EC]/15 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm sm:text-base">
              <div className="flex items-center gap-2">
                <dt className="sr-only">Starting price</dt>
                <dd className="font-semibold text-[#F7F3EC] tabular-nums">
                  From {formatNaira(minPrice)}
                </dd>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#1F8A5B]" aria-hidden="true" />
                <dt className="sr-only">Availability</dt>
                <dd className="font-semibold text-[#F7F3EC] tabular-nums">
                  {availablePlotsCount} of {totalPlotsCount} plots available
                </dd>
              </div>
              <div>
                <dt className="sr-only">Office location</dt>
                <dd className="text-[#E6DFD2]">Mabushi office, Abuja</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <Suspense
              fallback={
                <div className="min-h-[340px] rounded-[14px] border border-[#E6DFD2]/30 bg-[#0E1A33]/80 flex items-center justify-center text-sm text-[#E6DFD2]">
                  Loading 3D Hutu Crest Estate…
                </div>
              }
            >
              <Estate3DExplorer
                project={hutuProject}
                compactHero
                onBookUnit={handleBookFromTour}
              />
            </Suspense>
          </div>
        </div>
      </section>

      {/* 3. TRUST BAR */}
      <section
        aria-label="Company verification and payment assurances"
        className="bg-white dark:bg-[#111D36] border-b border-[#E6DFD2] dark:border-[#223254]"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            <Link
              to="/about"
              className="group flex items-start gap-3 text-sm font-medium text-[#0E1A33] dark:text-[#F7F3EC] hover:text-[#9E7430] dark:hover:text-[#B8893B] transition"
            >
              <ShieldCheck
                className="w-5 h-5 text-[#B8893B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>Registered company, {COMPANY_INFO.registration}</span>
            </Link>

            <a
              href={OFFICE_MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 text-sm font-medium text-[#0E1A33] dark:text-[#F7F3EC] hover:text-[#9E7430] dark:hover:text-[#B8893B] transition"
            >
              <MapPin className="w-5 h-5 text-[#B8893B] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Office: Mabushi, Abuja (map)</span>
            </a>

            <a
              href="#calculator"
              className="group flex items-start gap-3 text-sm font-medium text-[#0E1A33] dark:text-[#F7F3EC] hover:text-[#9E7430] dark:hover:text-[#B8893B] transition"
            >
              <FileSpreadsheet
                className="w-5 h-5 text-[#B8893B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>Written payment schedules</span>
            </a>

            <button
              type="button"
              onClick={() => openFaqAndScroll('faq-receipts')}
              className="group flex items-start gap-3 text-left text-sm font-medium text-[#0E1A33] dark:text-[#F7F3EC] hover:text-[#9E7430] dark:hover:text-[#B8893B] transition cursor-pointer"
            >
              <ReceiptText
                className="w-5 h-5 text-[#B8893B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>Receipts and documents issued after payment</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4. HUTU CREST PLOT TYPES */}
      <section
        id="plot-types"
        className="bg-[#F7F3EC] dark:bg-[#0B1427] py-16 lg:py-24 overflow-x-hidden"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                  {hutuProject.location}
                </p>
                <h2 className="mt-1.5 font-display text-[28px] sm:text-[34px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#0E1A33] dark:text-[#F7F3EC]">
                  Choose your plot at Hutu Crest Estate
                </h2>
              </div>
              <Link
                to={`/developments/${hutuProject.slug}`}
                className="text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] hover:text-[#9E7430] dark:hover:text-[#B8893B] inline-flex items-center gap-1.5"
              >
                <span>Full estate details</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          {/* Horizontal scroll-snap carousel on mobile, 3-col grid on desktop */}
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 -mx-5 px-5 pb-3 md:grid md:grid-cols-3 md:gap-6 md:mx-0 md:px-0 md:pb-0 md:overflow-visible">
            {hutuProject.types.map((t) => {
              const typeUnits = hutuProject.units.filter((u) => u.typeId === t.id);
              const totalTypeUnits = typeUnits.length;
              const availTypeUnits = typeUnits.filter((u) => u.status === 'available').length;
              const availPercent =
                totalTypeUnits > 0 ? Math.round((availTypeUnits / totalTypeUnits) * 100) : 0;

              return (
                <article
                  key={t.id}
                  className="w-[82vw] max-w-[340px] md:w-auto md:max-w-none shrink-0 snap-center rounded-[14px] bg-white dark:bg-[#111D36] border border-[#E6DFD2] dark:border-[#223254] shadow-[0_8px_30px_rgba(14,26,51,0.08)] overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-[#F7F3EC] dark:bg-[#0B1427] border-b border-[#E6DFD2] dark:border-[#223254]">
                    <img
                      src={t.imageUrl || hutuProject.gallery[1] || heroBackdropPlate}
                      alt={`${t.sizeSqm} sqm ${t.name}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 right-2 rounded-full bg-[#0E1A33]/85 px-2.5 py-0.5 text-[11px] font-medium text-[#F7F3EC]">
                      [REPLACE: photo per plot type]
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#9E7430] dark:text-[#B8893B] tabular-nums">
                          {t.sizeSqm} sqm
                        </span>
                        <span className="text-xs font-semibold text-[#166E47] dark:text-emerald-300 tabular-nums">
                          {availTypeUnits} of {totalTypeUnits} available
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-display text-xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                        {t.name}
                      </h3>

                      <p className="mt-2 text-2xl font-bold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
                        {formatNaira(t.price)}
                      </p>

                      <p className="mt-2 text-sm text-[#4A5568] dark:text-slate-300 leading-relaxed">
                        {t.description}
                      </p>

                      {/* Emerald availability progress bar */}
                      <div className="mt-4">
                        <div className="h-2 w-full rounded-full bg-[#E6DFD2] dark:bg-[#223254] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#1F8A5B] transition-all"
                            style={{ width: `${availPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => handleViewTypeIn3D(t.id)}
                        className="min-h-[44px] px-3 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC] dark:bg-[#0B1427] hover:border-[#B8893B] text-xs sm:text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] transition cursor-pointer"
                      >
                        View in 3D
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCalculateType(t.id)}
                        className="min-h-[44px] px-3 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-xs sm:text-sm font-bold text-[#0E1A33] transition cursor-pointer"
                      >
                        Calculate payment
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. PAYMENT CALCULATOR */}
      <section
        id="calculator"
        className="bg-white dark:bg-[#111D36] border-y border-[#E6DFD2] dark:border-[#223254] py-16 lg:py-24"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                50% Initial Deposit · 0% Interest
              </p>
              <h2 className="mt-1.5 font-display text-[28px] sm:text-[34px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#0E1A33] dark:text-[#F7F3EC]">
                See your payment plan before you talk to anyone.
              </h2>
            </div>

            <PaymentCalculator
              project={hutuProject}
              controlledTypeId={selectedPlotTypeId}
              onTypeChange={setSelectedPlotTypeId}
            />
          </Reveal>
        </div>
      </section>

      {/* 6. HOW IT WORKS (Connected timeline, NO boxed cards) */}
      <section id="how-it-works" className="bg-[#F7F3EC] dark:bg-[#0B1427] py-16 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                Step-by-step purchase process
              </p>
              <h2 className="mt-1.5 font-display text-[28px] sm:text-[34px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#0E1A33] dark:text-[#F7F3EC]">
                From online planning to site verification in Abuja
              </h2>
            </div>

            <div className="relative">
              {/* Horizontal connector on desktop */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-5 left-5 right-5 h-[2px] bg-[#B8893B]/45"
              />
              {/* Vertical connector on mobile */}
              <div
                aria-hidden="true"
                className="lg:hidden absolute top-5 bottom-12 left-5 w-[2px] bg-[#B8893B]/45"
              />

              <ol className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-6 relative">
                {howItWorksSteps.map((step) => (
                  <li key={step.num} className="relative pl-14 lg:pl-0 lg:pt-14">
                    <span className="absolute left-0 top-0 lg:left-0 w-10 h-10 rounded-full bg-[#0E1A33] dark:bg-[#B8893B] text-[#F7F3EC] dark:text-[#0E1A33] border-2 border-[#B8893B] font-bold text-sm flex items-center justify-center tabular-nums">
                      {step.num}
                    </span>
                    <h3 className="font-display text-xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-base text-[#4A5568] dark:text-slate-300 leading-relaxed">
                      {step.desc}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. 3D ESTATE TOUR (The ONE Deep Navy section; Three.js loads ONLY on tap) */}
      <section
        id="estate-tour"
        className="bg-[#0E1A33] text-[#F7F3EC] py-16 lg:py-24"
        data-hide-floating-wa={tourActive ? 'true' : undefined}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#B8893B]">Virtual Inspection</p>
              <h2 className="mt-1.5 font-display text-[28px] sm:text-[34px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#F7F3EC]">
                Explore Hutu Crest Estate in 3D
              </h2>
              <p className="mt-2 text-base text-[#E6DFD2]">
                Step through the gatehouse, paved central boulevard, plot zones, and conceptual floor
                plans from your phone.
              </p>
            </div>

            {tourActive && (
              <button
                type="button"
                onClick={() => {
                  setTourActive(false);
                  setShowPhotoFallback(true);
                }}
                className="text-sm font-semibold text-[#E6DFD2] underline underline-offset-4 hover:text-[#B8893B] cursor-pointer"
              >
                Skip 3D, view photos instead
              </button>
            )}
          </div>

          {!tourActive ? (
            showPhotoFallback ? (
              <div className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  {hutuProject.gallery.map((imgSrc, idx) => (
                    <div
                      key={idx}
                      className="rounded-[14px] overflow-hidden border border-[#223254] bg-[#111D36]"
                    >
                      <img
                        src={imgSrc}
                        alt={`${hutuProject.name} view ${idx + 1}`}
                        className="w-full aspect-[16/10] object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <p className="text-sm text-[#E6DFD2]">
                    [REPLACE: estate site photos for photo-only preview]
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPhotoFallback(false);
                      setTourActive(true);
                    }}
                    className="min-h-[44px] px-5 rounded-full bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>Load interactive 3D tour instead</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-[14px] border border-[#223254] bg-[#111D36] min-h-[340px] sm:min-h-[420px] flex items-center justify-center">
                <img
                  src={heroBackdropPlate}
                  alt="Hutu Crest Estate 3D architectural preview poster"
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
                <div className="relative z-10 p-6 sm:p-10 text-center max-w-lg space-y-5">
                  <button
                    type="button"
                    onClick={() => {
                      setTourTab('tour');
                      setTourActive(true);
                    }}
                    className="min-h-[54px] px-7 py-3.5 rounded-full bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base inline-flex items-center justify-center gap-2.5 shadow-lg transition cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                    <span>Load 3D Estate Tour &amp; Map</span>
                  </button>

                  <p className="text-sm text-[#E6DFD2]">3D loads on tap to save your data.</p>

                  <div>
                    <button
                      type="button"
                      onClick={() => setShowPhotoFallback(true)}
                      className="text-sm font-medium text-[#E6DFD2] underline underline-offset-4 hover:text-[#B8893B] cursor-pointer"
                    >
                      Skip 3D, view photos instead
                    </button>
                  </div>
                </div>
              </div>
            )
          ) : (
            <Suspense
              fallback={
                <div className="rounded-[14px] border border-[#223254] bg-[#111D36] p-12 text-center text-[#E6DFD2]">
                  Loading Hutu Crest Estate 3D tour…
                </div>
              }
            >
              <LazyEstateTourSection
                project={hutuProject}
                activeTab={tourTab}
                onTabChange={setTourTab}
                preferredTypeId={tourTypeFilter}
                onBookUnit={handleBookFromTour}
              />
            </Suspense>
          )}
        </div>
      </section>

      {/* 8. DOCUMENTS AND TRANSPARENCY (Plain checklist, NO boxed cards) */}
      <section
        id="documents"
        className="bg-white dark:bg-[#111D36] border-b border-[#E6DFD2] dark:border-[#223254] py-16 lg:py-24"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                  Documentation &amp; Clarity
                </p>
                <h2 className="mt-1.5 font-display text-[28px] sm:text-[34px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#0E1A33] dark:text-[#F7F3EC]">
                  Written records at every stage of payment
                </h2>
                <p className="mt-3 text-base text-[#4A5568] dark:text-slate-300 leading-relaxed">
                  You can verify company registration ({COMPANY_INFO.registration}) and review our
                  published documentation directly at our Mabushi office before making any deposit.
                </p>
                <button
                  type="button"
                  onClick={() => openFaqAndScroll('faq-receipts')}
                  className="mt-5 text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] underline underline-offset-4 hover:text-[#9E7430] dark:hover:text-[#B8893B] cursor-pointer"
                >
                  Read receipts &amp; documents FAQ
                </button>
              </div>

              <ul className="lg:col-span-7 divide-y divide-[#E6DFD2] dark:divide-[#223254]">
                {documentChecklist.map((item) => (
                  <li key={item} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1F8A5B]/12 text-[#1F8A5B]">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="text-base text-[#0E1A33] dark:text-[#F7F3EC] leading-relaxed">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. REFER AND EARN (Compact editorial banner, NOT a card stack) */}
      <section id="refer" className="bg-[#F7F3EC] dark:bg-[#0B1427] py-14 lg:py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 py-4 border-y border-[#E6DFD2] dark:border-[#223254]">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                Referral Partner Programme
              </p>
              <h2 className="mt-1 font-display text-[26px] sm:text-[32px] font-semibold leading-tight text-[#0E1A33] dark:text-[#F7F3EC]">
                Refer a buyer and earn 5%.
              </h2>
              <p className="mt-2 text-base text-[#4A5568] dark:text-slate-300">
                Create your personalised referral code and earn a 5% commission when a referred
                buyer completes a qualifying purchase at Hutu Crest Estate.{' '}
                <button
                  type="button"
                  onClick={() => openFaqAndScroll('faq-referral')}
                  className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC] underline underline-offset-4 hover:text-[#9E7430] cursor-pointer"
                >
                  Terms apply
                </button>
                .
              </p>
            </div>

            <Link
              to="/refer"
              className="min-h-[48px] px-6 py-3 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base inline-flex items-center justify-center gap-2 shrink-0 transition"
            >
              <span>Open referral partner page</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 10. BOOKING FORM (The ONE large elevated card for lead capture) */}
      <section
        id="book-visit"
        className="bg-white dark:bg-[#111D36] border-y border-[#E6DFD2] dark:border-[#223254] py-16 lg:py-24"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
                Guided Site Visits
              </p>
              <h2 className="font-display text-[28px] sm:text-[34px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#0E1A33] dark:text-[#F7F3EC]">
                Book your guided site visit.
              </h2>
              <p className="text-base text-[#4A5568] dark:text-slate-300 leading-relaxed">
                Site inspections and Mabushi office consultations run Monday to Saturday. Choose a
                date and time slot in WAT, then confirm straight on WhatsApp.
              </p>

              <div className="pt-4 border-t border-[#E6DFD2] dark:border-[#223254] space-y-2 text-sm">
                <p className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                  Mabushi Office, Abuja
                </p>
                <p className="text-[#4A5568] dark:text-slate-300">{COMPANY_INFO.office}</p>
                <p className="font-medium text-[#9E7430] dark:text-[#B8893B]">
                  {COMPANY_INFO.officeHours}
                </p>
                <a
                  href={OFFICE_MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0E1A33] dark:text-[#F7F3EC] underline underline-offset-4 hover:text-[#9E7430]"
                >
                  <MapPin className="w-4 h-4 text-[#B8893B]" aria-hidden="true" />
                  <span>Open Mabushi office in Google Maps</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <BookingForm defaultInterest={bookingInterest} />
            </div>
          </div>
        </div>
      </section>

      {/* 11. FAQ (Simple accessible divider list, NO boxed cards) */}
      <section id="faq" className="bg-[#F7F3EC] dark:bg-[#0B1427] py-16 lg:py-24">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="mb-10">
            <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
              Questions answered clearly
            </p>
            <h2 className="mt-1.5 font-display text-[28px] sm:text-[34px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#0E1A33] dark:text-[#F7F3EC]">
              Frequently asked questions
            </h2>
          </div>

          <div className="divide-y divide-[#E6DFD2] dark:divide-[#223254] border-y border-[#E6DFD2] dark:border-[#223254]">
            {BH_FAQS.map((item) => {
              const isOpen = openFaqId === item.id;
              const panelId = `${item.id}-panel`;
              return (
                <div key={item.id} id={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="w-full min-h-[56px] py-4 text-left flex items-center justify-between gap-4 font-display font-semibold text-lg text-[#0E1A33] dark:text-[#F7F3EC] hover:text-[#9E7430] dark:hover:text-[#B8893B] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8893B]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#B8893B]' : 'text-[#4A5568] dark:text-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      className="pb-5 text-base text-[#4A5568] dark:text-slate-300 leading-relaxed"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </Layout>
  );
};
