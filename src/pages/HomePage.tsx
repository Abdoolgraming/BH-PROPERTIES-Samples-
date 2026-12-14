import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  Building2,
  Calculator,
  ChevronDown,
  Compass,
  FileCheck2,
  Film,
  Landmark,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { BookingForm } from '../components/bh/BookingForm';
import { Layout } from '../components/bh/Layout';
import { ReferralWidget } from '../components/bh/ReferralWidget';
import { WhatsAppDemoPhone } from '../components/bh/WhatsAppDemoPhone';
import { Estate3DExplorer } from '../components/three/Estate3DExplorer';
import { APPROVAL_BADGE, COMPANY_INFO, HERO_VIDEO_URL } from '../config/siteConfig';
import { useProjects } from '../context/ProjectsContext';
import { BH_FAQS } from '../data/projects';
import { Unit } from '../types/bh';
import {
  buildWhatsAppLink,
  formatNaira,
  toVideoEmbedUrl,
  trackEvent,
} from '../utils/whatsapp';

export const HomePage: React.FC = () => {
  const { projects } = useProjects();
  const [openFaqId, setOpenFaqId] = useState<string>(BH_FAQS[0]?.id || '');
  const [bookingInterest, setBookingInterest] = useState<string | undefined>(undefined);

  const hutuProject = projects.find((p) => p.slug === 'hutu-crest-estate') || projects[0];
  const heroVideo = toVideoEmbedUrl(HERO_VIDEO_URL, { autoplayHero: true });

  useEffect(() => {
    document.title = 'BH Properties Ltd | More Than Properties. We Build Possibilities.';
  }, []);

  const handleBookFromExplorer = (unit: Unit) => {
    const unitType = hutuProject.types.find((t) => t.id === unit.typeId);
    setBookingInterest(
      `${hutuProject.name} — ${unit.id} (${unitType?.name || ''} · ${formatNaira(unit.price)})`
    );
    document.getElementById('book-visit')?.scrollIntoView({ behavior: 'smooth' });
  };

  const featureTiles = [
    {
      icon: Compass,
      title: 'Live 3D estate plots',
      desc: 'Inspect plot layout, dimensions, and availability status before travelling to site.',
    },
    {
      icon: Calculator,
      title: 'Non-interest calculator',
      desc: 'Model a 50% deposit and spread your remaining balance across 3, 6, or 12 months.',
    },
    {
      icon: Building2,
      title: 'Floor plans & 360° view',
      desc: 'Preview room layouts and drag inside sample living, bedroom, and kitchen scenes.',
    },
    {
      icon: Film,
      title: 'Guided 3D estate tour',
      desc: 'Step through gatehouse, paved boulevard, and plot zones with chapter controls.',
    },
    {
      icon: MessageCircle,
      title: 'Direct WhatsApp desk',
      desc: 'Send your exact chosen plot or calculated payment plan straight to our Abuja team.',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Explore plots in 3D',
      body: 'Open Hutu Crest Estate to compare 250 sqm, 300 sqm, and 600 sqm plots with clear prices.',
    },
    {
      num: '02',
      title: 'Calculate your balance',
      body: 'Start with a 50% initial deposit and plan a non-interest balance schedule that fits you.',
    },
    {
      num: '03',
      title: 'Book a guided site visit',
      body: 'Pick your preferred Monday–Saturday slot online or message us on WhatsApp to confirm.',
    },
    {
      num: '04',
      title: 'Complete documentation',
      body: 'Review official receipts and allocation paperwork directly with BH Properties Ltd in Mabushi.',
    },
  ];

  return (
    <Layout>
      {/* 1. Hero Section with Full-Bleed Background Video + Restored 3D Explorer */}
      <section className="relative overflow-hidden bg-[#0B0F19] pt-10 pb-16 sm:pt-14 sm:pb-20 border-b border-slate-800">
        {/* Background Video Layer */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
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
              className="w-full h-full object-cover opacity-65"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F19]/90 via-[#0B0F19]/75 to-[#0B0F19]/55" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-mono font-medium uppercase tracking-wider text-slate-300">
              Abuja Real Estate · {COMPANY_INFO.registration}
              {APPROVAL_BADGE.enabled ? ` · ${APPROVAL_BADGE.label}` : ''}
            </p>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-white leading-[1.12]">
              {COMPANY_INFO.tagline}
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
              Explore selected Abuja plots and residences at{' '}
              <span className="font-semibold text-white">Hutu Crest Estate</span> — starting from{' '}
              <span className="font-mono font-bold text-white tabular-nums">₦6,500,000</span> with
              a 50% initial deposit and a non-interest payment plan on the balance.
            </p>

            {/* Real pricing snapshot strip */}
            <div className="grid grid-cols-3 divide-x divide-white/15 rounded-xl border border-white/15 bg-slate-950/75">
              {hutuProject.types.map((t) => (
                <div key={t.id} className="p-3 min-w-0">
                  <p className="text-[11px] font-medium text-slate-300 truncate">{t.name}</p>
                  <p className="text-xs font-mono text-slate-300 mt-0.5">{t.sizeSqm} sqm</p>
                  <p className="font-mono font-bold text-xs sm:text-sm text-white tabular-nums mt-0.5 truncate">
                    {formatNaira(t.price)}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/developments/hutu-crest-estate"
                className="min-h-[48px] px-5 rounded-lg bg-white hover:bg-slate-100 text-[#16183D] font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition"
              >
                <span>Explore Hutu Crest Estate</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#book-visit"
                className="min-h-[48px] px-5 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center transition"
              >
                Book Guided Visit
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Estate3DExplorer
              project={hutuProject}
              compactHero
              onBookUnit={handleBookFromExplorer}
            />
          </div>
        </div>
      </section>

      {/* 2. Five-Tile Capability Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {featureTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <div
                key={tile.title}
                className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4"
              >
                <Icon className="w-5 h-5 text-slate-700 dark:text-slate-300 mb-2.5" />
                <h2 className="font-display font-bold text-sm text-[#16183D] dark:text-white">
                  {tile.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  {tile.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. How Buying Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Clear purchase process
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-[#16183D] dark:text-white">
            From online plot review to your Abuja site inspection
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((st) => (
            <div
              key={st.num}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5"
            >
              <span className="font-mono text-xs font-semibold text-slate-400">
                STEP {st.num}
              </span>
              <h3 className="font-display font-bold text-lg text-[#16183D] dark:text-white">
                {st.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {st.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Developments Grid */}
      <section
        id="developments"
        className="bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Abuja developments
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-[#16183D] dark:text-white">
                Explore current estates &amp; interactive samples
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md">
              Sample estates are marked clearly below until real engineering files and photos are
              uploaded.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((proj) => {
              const availableCount = proj.units.filter((u) => u.status === 'available').length;
              const minPrice =
                proj.types.length > 0 ? Math.min(...proj.types.map((t) => t.price)) : 0;

              return (
                <article
                  key={proj.slug}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden border-b border-slate-200 dark:border-slate-800">
                    <img
                      src={proj.gallery[0]}
                      alt={proj.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{proj.location}</span>
                        {proj.badges.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{proj.badges[0]}</span>
                          </>
                        )}
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#16183D] dark:text-white">
                        {proj.name}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {proj.tagline}
                      </p>

                      {proj.landmarks.length > 0 && (
                        <div className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            Nearby:
                          </span>{' '}
                          {proj.landmarks.join(' · ')}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                      {!proj.comingSoon ? (
                        <div className="flex items-center justify-between text-sm">
                          <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">From</p>
                            <p className="font-mono font-bold text-[#16183D] dark:text-white tabular-nums">
                              {formatNaira(minPrice)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {proj.isSample ? 'Sample units' : 'Available plots'}
                            </p>
                            <p className="font-mono font-bold text-[#2E6F5E] dark:text-emerald-400 tabular-nums">
                              {availableCount} / {proj.units.length}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Early registration open — pricing &amp; survey details coming soon.
                        </p>
                      )}

                      <Link
                        to={`/developments/${proj.slug}`}
                        className="w-full min-h-[46px] rounded-lg bg-[#16183D] hover:bg-[#2E3192] dark:bg-white dark:text-[#16183D] dark:hover:bg-slate-200 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition"
                      >
                        <span>
                          {proj.comingSoon ? 'Register Early Interest' : 'View Interactive Project'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Why Buyers Choose BH Properties Ltd */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Built around clarity
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-[#16183D] dark:text-white">
            Why buyers work with BH Properties Ltd
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Landmark,
              title: '50% Deposit, 0% Interest',
              desc: 'Pay a 50% initial deposit to secure your plot and complete the balance on a non-interest schedule.',
            },
            {
              icon: ShieldCheck,
              title: 'Registered Abuja Company',
              desc: `Operate directly with ${COMPANY_INFO.name} (${COMPANY_INFO.registration}) at our Mabushi office.`,
            },
            {
              icon: FileCheck2,
              title: 'Written Documentation',
              desc: 'Every payment, schedule, and allocation step is receipted and confirmed in writing.',
            },
            {
              icon: Users,
              title: 'Refer and Earn 5%',
              desc: 'Share verified Abuja estate details with family or colleagues and earn 5% on qualifying purchases.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#16183D] dark:text-white">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#16183D] dark:text-white">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. WhatsApp Desk Demo */}
      <section className="bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Direct Buyer Support
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16183D] dark:text-white">
              One tap sends your exact plot, size, and payment calculation on WhatsApp
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              No repeating prices or plot numbers. Every calculator, 3D explorer button, and visit
              form formats your exact selection cleanly for our Abuja sales desk.
            </p>
            <div className="pt-2">
              <a
                href={buildWhatsAppLink(
                  'Hello BH Properties Ltd, I would like to ask about available plots at Hutu Crest Estate.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('WhatsAppClick', { source: 'home_demo_section' })}
                className="min-h-[48px] px-5 rounded-lg bg-[#16183D] hover:bg-[#2E3192] dark:bg-white dark:text-[#16183D] text-white font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Start a WhatsApp Conversation</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <WhatsAppDemoPhone />
          </div>
        </div>
      </section>

      {/* 7. Referral Programme */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <ReferralWidget compact />
      </section>

      {/* 8. Book a Guided Site Visit */}
      <section id="book-visit" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Guided inspections
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16183D] dark:text-white">
              Book a guided site visit or Mabushi office meeting
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Inspections run Monday through Saturday. Visit our office at Los Angeles Mall,
              Mabushi, or meet our field coordinator directly at Hutu Crest Estate.
            </p>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-sm">
              <p className="font-semibold text-[#16183D] dark:text-white">Abuja Head Office</p>
              <p className="text-slate-600 dark:text-slate-300">{COMPANY_INFO.office}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{COMPANY_INFO.officeHours}</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <BookingForm defaultInterest={bookingInterest} />
          </div>
        </div>
      </section>

      {/* 9. Frequently Asked Questions */}
      <section className="bg-white dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Questions answered clearly
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-[#16183D] dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {BH_FAQS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="w-full min-h-[54px] px-5 py-3.5 text-left flex items-center justify-between gap-4 font-display font-semibold text-base text-[#16183D] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/70 transition cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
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
