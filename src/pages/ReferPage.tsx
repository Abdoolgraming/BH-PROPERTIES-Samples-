import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Layout } from '../components/bh/Layout';
import { ReferralWidget } from '../components/bh/ReferralWidget';
import { COMPANY_INFO } from '../config/siteConfig';
import {
  buildWhatsAppLink,
  generateReferralCode,
  saveReferral,
  submitLead,
  trackEvent,
} from '../utils/whatsapp';

export const ReferPage: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [registeredCode, setRegisteredCode] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Refer & Earn 5% | ${COMPANY_INFO.name}`;
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    const code = generateReferralCode(name);
    saveReferral({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      code,
    });
    await submitLead({
      fullName: name.trim(),
      phone: phone.trim(),
      interestedIn: `Referral Partner Registration (${code})`,
      preferredDay: 'Referral Partner',
      preferredTime: 'Direct',
      source: 'refer',
      notes: email.trim() ? `Email: ${email.trim()}` : undefined,
    });
    setRegisteredCode(code);
  };

  return (
    <Layout>
      <section className="bg-white dark:bg-[#111D36] border-b border-[#E6DFD2] dark:border-[#223254] py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-3">
          <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
            BH Properties Ltd · Refer and Earn 5%
          </p>
          <h1 className="font-display text-[36px] sm:text-[44px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] max-w-3xl leading-[1.12] tracking-[-0.02em]">
            Earn 5% when your referred buyer completes a purchase at Hutu Crest Estate
          </h1>
          <p className="text-base sm:text-lg text-[#4A5568] dark:text-slate-300 max-w-2xl leading-relaxed">
            Generate your personalised referral code below, share verified Hutu Crest Estate details
            with prospective buyers, and register your contact details with our Mabushi desk.
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-16">
        {/* How 5% works (Editorial 3-step row, no boxed cards) */}
        <ol className="grid md:grid-cols-3 gap-8 pb-12 border-b border-[#E6DFD2] dark:border-[#223254]">
          {[
            {
              step: '1',
              title: 'Generate & share your code',
              text: 'Create your personalised referral code below and send the pre-written message to a prospective buyer.',
            },
            {
              step: '2',
              title: 'Buyer visits or reserves',
              text: 'Your buyer quotes your code during their guided site inspection, WhatsApp inquiry, or Mabushi office allocation.',
            },
            {
              step: '3',
              title: 'Earn 5% commission',
              text: 'When your referred buyer completes a qualifying purchase at Hutu Crest Estate, your 5% referral commission applies.',
            },
          ].map((item) => (
            <li key={item.step} className="space-y-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0E1A33] dark:bg-[#B8893B] text-[#F7F3EC] dark:text-[#0E1A33] font-bold text-sm tabular-nums">
                {item.step}
              </span>
              <h2 className="font-display font-semibold text-xl text-[#0E1A33] dark:text-[#F7F3EC]">
                {item.title}
              </h2>
              <p className="text-base text-[#4A5568] dark:text-slate-300 leading-relaxed">
                {item.text}
              </p>
            </li>
          ))}
        </ol>

        {/* Live Share Widget */}
        <ReferralWidget />

        {/* Partner Registration Form */}
        <div className="max-w-2xl mx-auto pt-4" data-hide-floating-wa="true">
          {registeredCode ? (
            <div className="rounded-[14px] border border-[#1F8A5B]/35 bg-white dark:bg-[#111D36] p-6 sm:p-8 space-y-4 shadow-[0_8px_30px_rgba(14,26,51,0.08)]">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-7 h-7 text-[#1F8A5B] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                    Referral partner profile saved
                  </h2>
                  <p className="text-base text-[#4A5568] dark:text-slate-300 mt-1.5 leading-relaxed">
                    Your referral code is{' '}
                    <span className="font-bold text-[#9E7430] dark:text-[#B8893B] tabular-nums">
                      {registeredCode}
                    </span>
                    . Send your registration directly to our Abuja desk on WhatsApp to log it with
                    our sales team.
                  </p>
                </div>
              </div>

              <a
                href={buildWhatsAppLink(
                  `Hello BH Properties Ltd, I would like to register as a 5% referral partner.\nName: ${name}\nPhone: ${phone}\nCode: ${registeredCode}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('WhatsAppClick', { source: 'refer_partner_confirm' })}
                className="min-h-[48px] px-6 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base inline-flex items-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send partner details on WhatsApp</span>
              </a>
            </div>
          ) : (
            <form
              onSubmit={handleRegister}
              noValidate
              className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] p-6 sm:p-8 space-y-5 shadow-[0_8px_30px_rgba(14,26,51,0.08)]"
            >
              <div>
                <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B] mb-1">
                  Partner Onboarding
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                  Register as a Referral Partner
                </h2>
                <p className="text-sm text-[#4A5568] dark:text-slate-300 mt-1">
                  Log your contact details so our Abuja sales office can attribute your referred
                  buyers accurately.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="partner-name"
                    className="block text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-1.5"
                  >
                    Your full name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="partner-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Amina Mohammed"
                    className="w-full min-h-[48px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/60 dark:bg-[#0B1427] text-base text-[#0E1A33] dark:text-[#F7F3EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] dark:focus-visible:ring-[#B8893B]"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="partner-phone"
                      className="block text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-1.5"
                    >
                      Phone / WhatsApp <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="partner-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full min-h-[48px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/60 dark:bg-[#0B1427] text-base text-[#0E1A33] dark:text-[#F7F3EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] dark:focus-visible:ring-[#B8893B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="partner-email"
                      className="block text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-1.5"
                    >
                      Email (optional)
                    </label>
                    <input
                      id="partner-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full min-h-[48px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/60 dark:bg-[#0B1427] text-base text-[#0E1A33] dark:text-[#F7F3EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] dark:focus-visible:ring-[#B8893B]"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <p className="text-sm font-medium text-red-700 dark:text-red-400" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base transition cursor-pointer"
              >
                Register Referral Partner
              </button>
            </form>
          )}
        </div>
      </div>
    </Layout>
  );
};
