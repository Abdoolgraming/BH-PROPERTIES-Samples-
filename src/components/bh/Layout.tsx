import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, MessageCircle, Moon, Sun, X } from 'lucide-react';
import { COMPANY_INFO, SOCIAL_LINKS } from '../../config/siteConfig';
import { useTheme } from '../../context/ThemeContext';
import { buildWhatsAppLink, getNormalizedPhone, isPhoneConfigured, trackEvent } from '../../utils/whatsapp';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hideFloatingWa, setHideFloatingWa] = useState(false);
  const location = useLocation();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const generalWaUrl = buildWhatsAppLink(
    'Hello BH Properties Ltd, I would like more information about Hutu Crest Estate in Abuja.'
  );

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Hide floating WhatsApp button whenever booking form or active 3D viewer is on screen
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const visibleMap = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleMap.set(entry.target, entry.isIntersecting);
        });
        const anyVisible = Array.from(visibleMap.values()).some(Boolean);
        setHideFloatingWa(anyVisible);
      },
      { threshold: 0.08 }
    );

    const observeTargets = () => {
      document.querySelectorAll('[data-hide-floating-wa="true"]').forEach((el) => {
        if (!visibleMap.has(el)) {
          visibleMap.set(el, false);
          io.observe(el);
        }
      });
    };

    observeTargets();
    const mo = new MutationObserver(observeTargets);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const sheetLinks = [
    { label: 'Hutu Crest Estate', to: '/developments/hutu-crest-estate' },
    { label: 'Payment Calculator', to: '/#calculator' },
    { label: 'How It Works', to: '/#how-it-works' },
    { label: '3D Tour', to: '/#estate-tour' },
    { label: 'Refer & Earn', to: '/refer' },
    { label: 'FAQ', to: '/#faq' },
    { label: 'About', to: '/about' },
    { label: 'Contact & Map', to: '/contact' },
  ];

  const handleLinkClick = (to: string) => {
    setMenuOpen(false);
    if (to.startsWith('/#') && location.pathname === '/') {
      const targetId = to.replace('/#', '');
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    }
  };

  const hasAnySocial = Boolean(
    SOCIAL_LINKS.facebook || SOCIAL_LINKS.instagram || SOCIAL_LINKS.tiktok
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F3EC] dark:bg-[#0B1427] text-[#0E1A33] dark:text-[#F7F3EC] overflow-x-hidden">
      {/* Slim 64px Sticky Header */}
      <header
        className={`sticky top-0 z-40 h-16 transition-colors duration-200 ${
          scrolled
            ? 'bg-[#F7F3EC]/90 dark:bg-[#0B1427]/90 backdrop-blur-md border-b border-[#E6DFD2] dark:border-[#223254]'
            : 'bg-[#F7F3EC] dark:bg-[#0B1427] border-b border-transparent'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 h-full flex items-center justify-between gap-3">
          {/* Left: Existing Logo */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2.5 min-w-0 shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] dark:focus-visible:ring-[#B8893B] focus-visible:ring-offset-2"
          >
            <img
              src={COMPANY_INFO.logoPath}
              alt="BH Properties Ltd logo"
              width={40}
              height={40}
              className="h-10 w-10 rounded-lg object-contain bg-white border border-[#E6DFD2] dark:border-[#223254] shrink-0"
            />
            <span className="font-display font-semibold text-base sm:text-lg tracking-tight text-[#0E1A33] dark:text-[#F7F3EC] whitespace-nowrap">
              BH Properties Ltd
            </span>
          </Link>

          {/* Right: Brass "WhatsApp us" + Theme Toggle + Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('WhatsAppClick', { source: 'header' })}
              className="min-h-[44px] px-4 rounded-full bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-sm inline-flex items-center gap-1.5 transition whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>WhatsApp us</span>
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="h-11 w-11 inline-flex items-center justify-center rounded-full border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] dark:focus-visible:ring-[#B8893B] focus-visible:ring-offset-2"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="site-menu-sheet"
              className="h-11 px-3 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B] font-semibold text-sm transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] dark:focus-visible:ring-[#B8893B] focus-visible:ring-offset-2"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Menu Sheet */}
      {menuOpen && (
        <div
          id="site-menu-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-50 bg-[#0E1A33] text-[#F7F3EC] flex flex-col justify-between overflow-y-auto px-5 sm:px-8 py-6"
        >
          <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between">
            <span className="font-display font-semibold text-lg text-[#F7F3EC]">
              BH Properties Ltd · {COMPANY_INFO.registration}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="h-12 w-12 rounded-full border border-white/25 inline-flex items-center justify-center text-white hover:border-[#B8893B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8893B]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Full screen menu"
            className="max-w-[1200px] w-full mx-auto my-8 grid sm:grid-cols-2 gap-x-10 gap-y-1 divide-y sm:divide-y-0 divide-white/10"
          >
            {sheetLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => handleLinkClick(item.to)}
                className="min-h-[56px] py-3 flex items-center justify-between font-display text-2xl sm:text-3xl text-[#F7F3EC] hover:text-[#B8893B] border-b border-white/10 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8893B]"
              >
                <span>{item.label}</span>
                <span aria-hidden="true" className="text-[#B8893B] text-lg">
                  &rarr;
                </span>
              </Link>
            ))}
          </nav>

          <div className="max-w-[1200px] w-full mx-auto pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-300">
            <p>{COMPANY_INFO.office}</p>
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('WhatsAppClick', { source: 'menu_sheet' })}
              className="min-h-[48px] px-6 rounded-full bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold inline-flex items-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#0E1A33] text-[#F7F3EC] border-t border-[#223254] pb-24 sm:pb-12">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 pt-16 pb-10 grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={COMPANY_INFO.logoPath}
                alt="BH Properties Ltd logo"
                width={44}
                height={44}
                className="h-11 w-11 rounded-lg bg-white object-contain shrink-0"
              />
              <div>
                <p className="font-display font-semibold text-white text-lg">
                  BH Properties Ltd
                </p>
                <p className="text-sm text-[#D9B26F]">{COMPANY_INFO.registration}</p>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{COMPANY_INFO.summary}</p>
          </div>

          <div className="lg:col-span-2 space-y-3 text-sm">
            <h2 className="font-display font-semibold text-base text-white">Hutu Crest Estate</h2>
            <ul className="space-y-2.5 text-slate-300">
              <li>
                <Link
                  to="/#plot-types"
                  onClick={() => handleLinkClick('/#plot-types')}
                  className="hover:text-[#D9B26F] transition"
                >
                  Plot sizes &amp; pricing
                </Link>
              </li>
              <li>
                <Link
                  to="/#calculator"
                  onClick={() => handleLinkClick('/#calculator')}
                  className="hover:text-[#D9B26F] transition"
                >
                  Payment calculator
                </Link>
              </li>
              <li>
                <Link
                  to="/#estate-tour"
                  onClick={() => handleLinkClick('/#estate-tour')}
                  className="hover:text-[#D9B26F] transition"
                >
                  3D estate tour
                </Link>
              </li>
              <li>
                <Link to="/developments/hutu-crest-estate" className="hover:text-[#D9B26F] transition">
                  Full estate overview
                </Link>
              </li>
              <li>
                <Link to="/refer" className="hover:text-[#D9B26F] transition">
                  Refer &amp; earn 5%
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3 text-sm">
            <h2 className="font-display font-semibold text-base text-white">Company</h2>
            <ul className="space-y-2.5 text-slate-300">
              <li>
                <Link to="/about" className="hover:text-[#D9B26F] transition">
                  About BH Properties Ltd
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#D9B26F] transition">
                  Office &amp; directions
                </Link>
              </li>
              <li>
                <Link
                  to="/#faq"
                  onClick={() => handleLinkClick('/#faq')}
                  className="hover:text-[#D9B26F] transition"
                >
                  Questions answered
                </Link>
              </li>
              <li>
                <Link
                  to="/#book-visit"
                  onClick={() => handleLinkClick('/#book-visit')}
                  className="hover:text-[#D9B26F] transition"
                >
                  Book a guided site visit
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3 text-sm">
            <h2 className="font-display font-semibold text-base text-white">Contact</h2>
            <p className="text-slate-300 leading-relaxed">{COMPANY_INFO.office}</p>
            <p className="text-slate-200">
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="underline underline-offset-4 hover:text-[#D9B26F] transition"
              >
                {COMPANY_INFO.email}
              </a>{' '}
              <span className="text-xs text-slate-400">{COMPANY_INFO.emailNotice}</span>
            </p>
            <p className="text-slate-300">
              WhatsApp:{' '}
              {isPhoneConfigured() ? (
                <span className="tabular-nums font-semibold text-white">
                  +{getNormalizedPhone()}
                </span>
              ) : (
                <span className="text-slate-400">[REPLACE: official WhatsApp number]</span>
              )}
            </p>
            {hasAnySocial ? (
              <div className="flex flex-wrap gap-4 pt-1 text-sm">
                {SOCIAL_LINKS.facebook && (
                  <a
                    href={SOCIAL_LINKS.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#D9B26F]"
                  >
                    Facebook
                  </a>
                )}
                {SOCIAL_LINKS.instagram && (
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#D9B26F]"
                  >
                    Instagram
                  </a>
                )}
                {SOCIAL_LINKS.tiktok && (
                  <a
                    href={SOCIAL_LINKS.tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#D9B26F]"
                  >
                    TikTok
                  </a>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400">[REPLACE: social links]</p>
            )}
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 px-5 sm:px-6 text-xs sm:text-sm text-slate-300">
          <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p>
              {COMPANY_INFO.name}, {COMPANY_INFO.registration} · {COMPANY_INFO.officeHours}
            </p>
            <p>Prices and availability are subject to change. Final terms are confirmed in writing.</p>
          </div>
        </div>
      </footer>

      {/* Single 56px Floating WhatsApp Button — Hidden when Booking Form or 3D Viewer is in view */}
      <a
        href={generalWaUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('WhatsAppClick', { source: 'floating_button' })}
        aria-label="Chat with BH Properties Ltd on WhatsApp"
        aria-hidden={hideFloatingWa}
        tabIndex={hideFloatingWa ? -1 : 0}
        className={`fixed bottom-5 right-5 z-30 h-14 w-14 rounded-full bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] inline-flex items-center justify-center shadow-[0_8px_30px_rgba(14,26,51,0.24)] transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2 ${
          hideFloatingWa
            ? 'opacity-0 pointer-events-none translate-y-3'
            : 'opacity-100 translate-y-0'
        }`}
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
      </a>
    </div>
  );
};
