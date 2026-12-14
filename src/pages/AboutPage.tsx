import React, { useEffect } from 'react';
import { Building2, CheckCircle2, MapPin, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { Layout } from '../components/bh/Layout';
import { COMPANY_INFO } from '../config/siteConfig';

export const AboutPage: React.FC = () => {
  useEffect(() => {
    document.title = `About Us | ${COMPANY_INFO.name}`;
  }, []);

  return (
    <Layout>
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-4">
          <p className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Corporate Profile · {COMPANY_INFO.registration}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#16183D] dark:text-white">
            About {COMPANY_INFO.name}
          </h1>
          <p className="text-lg text-slate-700 dark:text-slate-200 font-display font-semibold">
            {COMPANY_INFO.tagline}
          </p>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            {COMPANY_INFO.summary}
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Core Commitments */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-3">
            <Building2 className="w-6 h-6 text-[#2E3192] dark:text-sky-400" />
            <h2 className="font-display text-xl font-bold text-[#16183D] dark:text-white">
              What we focus on in Abuja
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A394] shrink-0 mt-0.5" />
                <span>
                  Selected residential land and duplex plots starting with Hutu Crest Estate in FCT
                  Abuja.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A394] shrink-0 mt-0.5" />
                <span>
                  Transparent terms: 50% initial deposit with a non-interest payment plan for the
                  balance.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A394] shrink-0 mt-0.5" />
                <span>
                  Planned after-sales and property management support alongside our 5% referral
                  programme.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-3">
            <ShieldCheck className="w-6 h-6 text-[#16A394]" />
            <h2 className="font-display text-xl font-bold text-[#16183D] dark:text-white">
              Registered Office &amp; Corporate Identity
            </h2>
            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <p>
                <span className="font-semibold text-[#16183D] dark:text-white">Legal Name:</span>{' '}
                {COMPANY_INFO.name}
              </p>
              <p>
                <span className="font-semibold text-[#16183D] dark:text-white">Registration:</span>{' '}
                <span className="font-mono">{COMPANY_INFO.registration}</span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#0369A8] shrink-0 mt-1" />
                <span>{COMPANY_INFO.office}</span>
              </p>
              <p>
                <span className="font-semibold text-[#16183D] dark:text-white">Email:</span>{' '}
                {COMPANY_INFO.email}
              </p>
            </div>
          </div>
        </div>

        {/* Leadership Placeholders (never inventing bios) */}
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#16183D] dark:text-white">
              Leadership &amp; Advisory Team
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Team profiles and photographs can be inserted below directly from verified company
              records.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { role: 'Managing Director', slot: '[PLACEHOLDER — Name & Bio]' },
              { role: 'Head of Sales & Client Advisory', slot: '[PLACEHOLDER — Name & Bio]' },
              { role: 'Project & Site Operations', slot: '[PLACEHOLDER — Name & Bio]' },
            ].map((member) => (
              <div
                key={member.role}
                className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-2"
              >
                <div className="w-11 h-11 rounded-full bg-[#E6F0F8] dark:bg-slate-800 flex items-center justify-center text-[#2E3192] dark:text-sky-400">
                  <UserRound className="w-5 h-5" />
                </div>
                <p className="font-display font-bold text-base text-[#16183D] dark:text-white">
                  {member.role}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{member.slot}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/developments/hutu-crest-estate"
            className="min-h-[46px] px-5 rounded-xl bg-[#2E3192] hover:bg-[#232675] text-white font-semibold text-sm inline-flex items-center"
          >
            View Hutu Crest Estate
          </Link>
          <Link
            to="/contact"
            className="min-h-[46px] px-5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold inline-flex items-center hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Contact Our Abuja Office
          </Link>
        </div>
      </div>
    </Layout>
  );
};
