import React, { useEffect } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BookingForm } from '../components/bh/BookingForm';
import { Layout } from '../components/bh/Layout';
import { COMPANY_INFO, HUTU_COORDINATES } from '../config/siteConfig';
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
    HUTU_COORDINATES.lat !== '[LAT]' &&
    HUTU_COORDINATES.lng !== '[LNG]' &&
    Boolean(HUTU_COORDINATES.lat && HUTU_COORDINATES.lng);

  return (
    <Layout>
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-3">
          <p className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Mabushi · FCT Abuja
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#16183D] dark:text-white">
            Visit or message {COMPANY_INFO.name}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            Meet our team at Los Angeles Mall, Mabushi, or schedule a guided site visit to Hutu
            Crest Estate.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#16183D] dark:text-white">
              Abuja Office Details
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#2E3192] dark:text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#16183D] dark:text-white">Address</p>
                  <p className="text-slate-600 dark:text-slate-300">{COMPANY_INFO.office}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#2E3192] dark:text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#16183D] dark:text-white">Email</p>
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="text-[#0369A8] dark:text-sky-400 hover:underline"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>

              {isPhoneConfigured() && (
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#2E3192] dark:text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#16183D] dark:text-white">Phone / WhatsApp</p>
                    <p className="font-mono text-slate-600 dark:text-slate-300">
                      +{getNormalizedPhone()}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#2E3192] dark:text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#16183D] dark:text-white">Hours</p>
                  <p className="text-slate-600 dark:text-slate-300">{COMPANY_INFO.officeHours}</p>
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
              className="w-full min-h-[46px] rounded-lg bg-[#16183D] hover:bg-[#2E3192] dark:bg-white dark:text-[#16183D] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          {/* Static Abuja Mabushi Location Card */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Location Reference
            </p>
            <p className="font-display font-bold text-[#16183D] dark:text-white">
              Los Angeles Mall · Ahmadu Bello Way, Mabushi
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Suite SF9 on the 4th Floor. Guided departures to Hutu Crest Estate (near Hutu
              Exclusive by Mshel and Aiben, and Omnia Prime by Fool Stool) leave from here on
              appointment.
            </p>
            {hasCoords && (
              <p className="font-mono text-xs text-[#2E3192] dark:text-sky-300 pt-1">
                Hutu Site Coordinates: {HUTU_COORDINATES.lat}, {HUTU_COORDINATES.lng}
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
