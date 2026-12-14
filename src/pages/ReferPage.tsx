import React, { useEffect, useState } from 'react';
import { CheckCircle2, Gift, MessageCircle, Share2, Users } from 'lucide-react';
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
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-3">
          <p className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            BH Properties Ltd · Refer and Earn 5%
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#16183D] dark:text-white">
            Earn 5% when your referred buyer purchases with {COMPANY_INFO.name}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Share verified Abuja land and home listings with friends, colleagues, and diaspora
            contacts. Generate a personal referral code below and register your details.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* How 5% works */}
        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              icon: Share2,
              step: '01',
              title: 'Generate & share your code',
              text: 'Create your referral code and share the pre-written Abuja property message with a prospective buyer.',
            },
            {
              icon: Users,
              step: '02',
              title: 'Buyer visits or reserves',
              text: 'Your buyer mentions your code during their guided visit, WhatsApp inquiry, or Mabushi office allocation.',
            },
            {
              icon: Gift,
              step: '03',
              title: 'Earn 5% commission',
              text: 'Once the buyer completes their qualifying purchase terms with BH Properties Ltd, your 5% reward is processed.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-6 h-6 text-[#2E3192] dark:text-sky-400" />
                  <span className="font-mono text-xs font-bold text-[#0369A8] dark:text-sky-400">
                    STEP {item.step}
                  </span>
                </div>
                <h2 className="font-display font-bold text-lg text-[#16183D] dark:text-white">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>

        {/* Live Share Widget */}
        <ReferralWidget />

        {/* Partner Registration Form */}
        <div className="max-w-2xl mx-auto">
          {registeredCode ? (
            <div className="rounded-2xl border border-[#16A394]/40 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4 shadow-sm">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-7 h-7 text-[#16A394] shrink-0" />
                <div>
                  <h2 className="font-display text-xl font-bold text-[#16183D] dark:text-white">
                    Referral partner profile saved
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Your local referral code is{' '}
                    <span className="font-mono font-bold text-[#2E3192] dark:text-sky-300">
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
                className="min-h-[46px] px-5 rounded-xl bg-[#1FA855] hover:bg-[#198E47] text-white font-semibold text-sm inline-flex items-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send partner details on WhatsApp</span>
              </a>
            </div>
          ) : (
            <form
              onSubmit={handleRegister}
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4 shadow-sm"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-[#16183D] dark:text-white">
                  Register as a Referral Partner
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Log your contact details so our Abuja sales office can attribute your referred
                  buyers accurately.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Full name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Chinedu Okafor"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Email (optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-600 dark:text-red-400" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#2E3192] hover:bg-[#232675] text-white font-semibold text-base transition cursor-pointer"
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
