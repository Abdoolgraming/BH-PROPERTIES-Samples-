import React, { useEffect } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BookingForm } from '../components/bh/BookingForm';
import { Layout } from '../components/bh/Layout';
import { COMPANY_INFO, HUTU_COORDINATES, OFFICE_MAP_URL } from '../config/siteConfig';
import {
  buildWhatsAppLink,
  getNormalizedPhone,
  isPhoneConfigured,
  trackEvent,
} from '../utils/whatsapp';

export const ContactPage: React.FC = () => {
  useEffect(() => {
    document.title = `Contact Office | ${COMPANY_INFO.name}`;
  }, []);

  const hasCoords =
    Boolean(HUTU_COORDINATES.lat && HUTU_COORDINATES.lng) &&
    !HUTU_COORDINATES.lat.includes('[REPLACE') &&
    !HUTU_COORDINATES.lng.includes('[REPLACE');

  return (
    <Layout>
      <section className="bg-white dark:bg-[#111D36] border-b border-[#E6DFD2] dark:border-[#223254] py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-3">
          <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
            Mabushi · FCT Abuja
          </p>
          <h1 className="font-display text-[36px] sm:text-[44px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] leading-[1.12] tracking-[-0.02em]">
            Visit or message {COMPANY_INFO.name}
          </h1>
          <p className="text-base sm:text-lg text-[#4A5568] dark:text-slate-300 max-w-2xl leading-relaxed">
            Meet our team at Los Angeles Mall, Mabushi, or schedule a guided site visit to Hutu
            Crest Estate.
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
              Abuja Office Details
            </h2>

            <div className="space-y-4 text-base">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#B8893B] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">Address</p>
                  <p className="text-[#4A5568] dark:text-slate-300">{COMPANY_INFO.office}</p>
                  <a
                    href={OFFICE_MAP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1 text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] underline underline-offset-4 hover:text-[#9E7430]"
                  >
                    Open Mabushi office on Google Maps
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#B8893B] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">Email</p>
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="text-[#0E1A33] dark:text-slate-200 underline underline-offset-4 hover:text-[#9E7430]"
                  >
                    {COMPANY_INFO.email}
                  </a>
                  <p className="text-xs text-[#4A5568] dark:text-slate-400 mt-0.5">
                    {COMPANY_INFO.emailNotice}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#B8893B] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                    Phone / WhatsApp
                  </p>
                  {isPhoneConfigured() ? (
                    <p className="text-[#4A5568] dark:text-slate-300 tabular-nums">
                      +{getNormalizedPhone()}
                    </p>
                  ) : (
                    <p className="text-sm text-[#4A5568] dark:text-slate-400">
                      [REPLACE: official WhatsApp number]
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#B8893B] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">Hours</p>
                  <p className="text-[#4A5568] dark:text-slate-300">{COMPANY_INFO.officeHours}</p>
                </div>
              </div>
            </div>

            <a
              href={buildWhatsAppLink(
                'Hello BH Properties Ltd, I would like to schedule an office meeting or site visit.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('WhatsAppClick', { source: 'contact_page' })}
              className="w-full sm:w-auto min-h-[48px] px-6 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base inline-flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div className="pt-6 border-t border-[#E6DFD2] dark:border-[#223254] space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#9E7430] dark:text-[#B8893B]">
              Site Departure Point
            </p>
            <p className="font-display font-semibold text-lg text-[#0E1A33] dark:text-[#F7F3EC]">
              Los Angeles Mall · Ahmadu Bello Way, Mabushi
            </p>
            <p className="text-sm text-[#4A5568] dark:text-slate-300 leading-relaxed">
              Suite SF9 on the 4th Floor. Guided departures to Hutu Crest Estate (near Hutu
              Exclusive by Mshel and Aiben, and Omnia Prime by Fool Stool) leave from here on
              appointment.
            </p>
            {hasCoords ? (
              <p className="text-xs font-semibold text-[#9E7430] dark:text-[#B8893B] tabular-nums pt-1">
                Hutu Site Coordinates: {HUTU_COORDINATES.lat}, {HUTU_COORDINATES.lng}
              </p>
            ) : (
              <p className="text-xs text-[#4A5568] dark:text-slate-400 pt-1">
                Hutu Site Coordinates: [REPLACE: confirmed estate latitude and longitude]
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <BookingForm />
        </div>
      </div>
    </Layout>
  );
};
