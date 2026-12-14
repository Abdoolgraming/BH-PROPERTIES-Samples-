import React, { useEffect } from 'react';
import { Check, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import { Layout } from '../components/bh/Layout';
import { COMPANY_INFO, OFFICE_MAP_URL } from '../config/siteConfig';

export const AboutPage: React.FC = () => {
  useEffect(() => {
    document.title = `About Us | ${COMPANY_INFO.name}`;
  }, []);

  return (
    <Layout>
      <section className="bg-white dark:bg-[#111D36] border-b border-[#E6DFD2] dark:border-[#223254] py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-4">
          <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
            Corporate Profile · {COMPANY_INFO.registration}
          </p>
          <h1 className="font-display text-[36px] sm:text-[44px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] leading-[1.12] tracking-[-0.02em]">
            About {COMPANY_INFO.name}
          </h1>
          <p className="font-display text-xl text-[#0E1A33] dark:text-[#E6DFD2]">
            {COMPANY_INFO.tagline}
          </p>
          <p className="text-base sm:text-lg text-[#4A5568] dark:text-slate-300 max-w-3xl leading-relaxed">
            {COMPANY_INFO.summary}
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-16">
        {/* Core Commitments & Registered Identity (Editorial columns) */}
        <div className="grid md:grid-cols-2 gap-10 pb-12 border-b border-[#E6DFD2] dark:border-[#223254]">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
              What we focus on in Abuja
            </h2>
            <ul className="space-y-3.5 text-base text-[#4A5568] dark:text-slate-300">
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-[#1F8A5B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Selected residential land and duplex plots starting with Hutu Crest Estate in FCT
                  Abuja.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-[#1F8A5B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Transparent terms: 50% initial deposit with a 0% interest payment plan for the
                  balance, documented in writing.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-[#1F8A5B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Guided Monday–Saturday site inspections, after-sales support, planned property
                  management, and a 5% referral programme.
                </span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
              Registered Office &amp; Corporate Identity
            </h2>
            <dl className="divide-y divide-[#E6DFD2] dark:divide-[#223254] text-base">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#4A5568] dark:text-slate-300">Legal name</dt>
                <dd className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC] text-right">
                  {COMPANY_INFO.name}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#4A5568] dark:text-slate-300">Registration</dt>
                <dd className="font-semibold text-[#9E7430] dark:text-[#B8893B] tabular-nums">
                  {COMPANY_INFO.registration}
                </dd>
              </div>
              <div className="py-3 space-y-1">
                <dt className="text-[#4A5568] dark:text-slate-300">Head office</dt>
                <dd className="font-medium text-[#0E1A33] dark:text-[#F7F3EC] flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#B8893B] shrink-0 mt-1" aria-hidden="true" />
                  <span>{COMPANY_INFO.office}</span>
                </dd>
                <a
                  href={OFFICE_MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] underline underline-offset-4 hover:text-[#9E7430]"
                >
                  Open in Google Maps
                </a>
              </div>
              <div className="py-3 flex flex-wrap justify-between gap-2">
                <dt className="text-[#4A5568] dark:text-slate-300">Email</dt>
                <dd className="font-medium text-[#0E1A33] dark:text-[#F7F3EC]">
                  {COMPANY_INFO.email}{' '}
                  <span className="text-xs text-[#4A5568] dark:text-slate-400">
                    {COMPANY_INFO.emailNotice}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Operations & Client Desks */}
        <div className="space-y-6">
          <div>
            <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
              Abuja Head Office Structure
            </p>
            <h2 className="font-display text-[28px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mt-1">
              How our Mabushi teams support buyers
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-8">
            {[
              {
                role: 'Executive Management',
                desk: 'Corporate Governance',
                detail: 'Oversees corporate compliance, written contract schedules, and estate delivery.',
              },
              {
                role: 'Client Advisory & Sales',
                desk: 'Los Angeles Mall, Mabushi',
                detail: 'Guides buyers on plot availability, 50% deposit terms, and 0% interest schedules.',
              },
              {
                role: 'Site & Allocation Operations',
                desk: 'Hutu Crest Field Team',
                detail: 'Manages Monday–Saturday site inspections, plot pegs, and handover coordination.',
              },
            ].map((member) => (
              <div
                key={member.role}
                className="pt-4 border-t-2 border-[#B8893B] space-y-2"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-[#9E7430] dark:text-[#B8893B]">
                  {member.desk}
                </p>
                <h3 className="font-display font-semibold text-xl text-[#0E1A33] dark:text-[#F7F3EC]">
                  {member.role}
                </h3>
                <p className="text-base text-[#4A5568] dark:text-slate-300 leading-relaxed">
                  {member.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/developments/hutu-crest-estate"
            className="min-h-[48px] px-6 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base inline-flex items-center transition"
          >
            View Hutu Crest Estate
          </Link>
          <Link
            to="/contact"
            className="min-h-[48px] px-6 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] text-[#0E1A33] dark:text-[#F7F3EC] text-base font-semibold inline-flex items-center hover:border-[#B8893B] transition"
          >
            Contact Our Abuja Office
          </Link>
        </div>
      </div>
    </Layout>
  );
};
