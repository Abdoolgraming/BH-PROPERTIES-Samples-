import React, { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, MessageCircle, Moon, Sun, X } from 'lucide-react';
import { COMPANY_INFO, SOCIAL_LINKS } from '../../config/siteConfig';
import { useTheme } from '../../context/ThemeContext';
import { buildWhatsAppLink, getNormalizedPhone, isPhoneConfigured, trackEvent } from '../../utils/whatsapp';

interface LayoutProps {
  children: React.ReactNode;
  hideMobileFloatingWhatsApp?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  hideMobileFloatingWhatsApp = false,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const generalWaUrl = buildWhatsAppLink(
    `Hello BH Properties Ltd, I would like more information about your Abuja developments.`
  );

  const navLinks = [
    { label: 'Developments', to: '/#developments' },
    { label: 'Video Tour', to: '/developments/hutu-crest-estate#video-tour' },
    { label: 'Apartments', to: '/developments/sample-tower' },
    { label: 'Book Visit', to: '/#book-visit' },
    { label: 'Refer & Earn', to: '/refer' },
  ];

  const handleNavClick = (to: string) => {
    setMobileMenuOpen(false);
    if (to.startsWith('/#') && location.pathname === '/') {
      const targetId = to.replace('/#', '');
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const hasAnySocial = Boolean(
    SOCIAL_LINKS.facebook || SOCIAL_LINKS.instagram || SOCIAL_LINKS.tiktok
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-[#16183D] dark:text-slate-100 overflow-x-hidden">
      {/* Top Sticky Bar — Strictly 3 Zones */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Zone 1: Logo & Company Name */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 min-w-0 shrink-0"
          >
            <span className="h-10 w-10 rounded-lg bg-white border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
              <img
                src={COMPANY_INFO.logoPath}
                alt="BH Properties Ltd logo"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#16183D] dark:text-white whitespace-nowrap">
                BH Properties Ltd
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                {COMPANY_INFO.registration}
              </span>
            </span>
          </Link>

          {/* Zone 2: Single-line Primary Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => handleNavClick(item.to)}
                className="hover:text-[#16183D] dark:hover:text-white hover:underline underline-offset-4 transition whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Theme Toggle + Primary CTA + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="hidden sm:inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('WhatsAppClick', { source: 'header' })}
              className="min-h-[44px] px-4 rounded-lg bg-[#16183D] hover:bg-[#2E3192] dark:bg-white dark:text-[#16183D] dark:hover:bg-slate-200 text-white font-semibold text-sm inline-flex items-center gap-2 transition whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Chat on WhatsApp</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden h-11 w-11 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-[#16183D] dark:text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-2">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => handleNavClick(item.to)}
                className="min-h-[44px] px-3 rounded-lg flex items-center text-base font-medium text-[#16183D] dark:text-slate-100 hover:bg-[#E6F0F8] dark:hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] px-3 rounded-lg flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                About BH
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] px-3 rounded-lg flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Contact Office
              </Link>
            </div>
            <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
              <span className="text-sm text-slate-600 dark:text-slate-400">Appearance</span>
              <button
                type="button"
                onClick={toggleTheme}
                className="min-h-[44px] px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium flex items-center gap-2 cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#16183D] text-slate-200 border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="h-11 w-11 rounded-lg bg-white overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src={COMPANY_INFO.logoPath}
                  alt="BH Properties Ltd logo"
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <p className="font-display font-bold text-white text-lg">BH Properties Ltd</p>
                <p className="text-xs font-mono text-sky-300">{COMPANY_INFO.registration}</p>
              </div>
            </div>
            <p className="text-sm text-slate-300">{COMPANY_INFO.tagline}</p>
            <p className="text-xs text-slate-400 leading-relaxed">{COMPANY_INFO.summary}</p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-display font-semibold text-white">Developments</p>
            <ul className="space-y-2 text-slate-300">
              <li>
                <Link to="/developments/hutu-crest-estate" className="hover:text-white transition">
                  Hutu Crest Estate (Abuja)
                </Link>
              </li>
              <li>
                <Link to="/developments/sample-tower" className="hover:text-white transition">
                  Sample Tower (Sample)
                </Link>
              </li>
              <li>
                <Link to="/developments/sample-villas" className="hover:text-white transition">
                  Sample Villas (Coming soon)
                </Link>
              </li>
              <li>
                <Link to="/refer" className="hover:text-white transition">
                  Refer &amp; Earn 5%
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-display font-semibold text-white">Company &amp; Office</p>
            <p className="text-slate-300 leading-relaxed">{COMPANY_INFO.office}</p>
            <p className="text-slate-300">
              <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-white underline-offset-2 hover:underline">
                {COMPANY_INFO.email}
              </a>
            </p>
            {isPhoneConfigured() && (
              <p className="font-mono text-slate-200">+{getNormalizedPhone()}</p>
            )}
            <p className="text-xs text-slate-400">{COMPANY_INFO.website}</p>
            {hasAnySocial && (
              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                {SOCIAL_LINKS.facebook && (
                  <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" className="underline">
                    Facebook
                  </a>
                )}
                {SOCIAL_LINKS.instagram && (
                  <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className="underline">
                    Instagram
                  </a>
                )}
                {SOCIAL_LINKS.tiktok && (
                  <a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noopener noreferrer" className="underline">
                    TikTok
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3 text-sm">
            <p className="font-display font-semibold text-white">Pages &amp; Preferences</p>
            <ul className="space-y-2 text-slate-300">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About BH Properties Ltd
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact &amp; Map
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition">
                  Admin Console
                </Link>
              </li>
            </ul>
            <button
              type="button"
              onClick={toggleTheme}
              className="mt-2 min-h-[44px] px-3.5 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
            </button>
          </div>
        </div>

        <div className="border-t border-slate-800 py-4 px-4 sm:px-6 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
            <p>
              &copy; {new Date().getFullYear()} {COMPANY_INFO.name} ({COMPANY_INFO.registration}). Demo data shown where marked.
            </p>
            <p>{COMPANY_INFO.officeHours}</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Quick Button */}
      <a
        href={generalWaUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('WhatsAppClick', { source: 'floating_button' })}
        aria-label="Chat with BH Properties Ltd on WhatsApp"
        className={`${
          hideMobileFloatingWhatsApp ? 'hidden md:inline-flex' : 'inline-flex'
        } fixed bottom-5 right-5 z-30 min-h-[46px] px-4 rounded-full bg-[#16183D] hover:bg-[#2E3192] dark:bg-white dark:text-[#16183D] text-white font-semibold text-sm items-center gap-2 shadow-lg border border-slate-700/20 transition`}
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp Desk</span>
      </a>
    </div>
  );
};
