import React, { useState } from 'react';
import { Check, Copy, Gift, MessageCircle } from 'lucide-react';
import { Link } from 'react-router';
import { COMPANY_INFO } from '../../config/siteConfig';
import { buildWhatsAppLink, generateReferralCode, trackEvent } from '../../utils/whatsapp';

interface ReferralWidgetProps {
  compact?: boolean;
}

export const ReferralWidget: React.FC<ReferralWidgetProps> = ({ compact = false }) => {
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);

  const code = name.trim().length >= 2 ? generateReferralCode(name) : 'BH2026';
  const shareMessage = `Hello! I recommend checking out ${COMPANY_INFO.name} in Abuja (Hutu Crest Estate — plots from ₦6,500,000 with 50% deposit and non-interest balance). Use my referral code ${code} when you speak with their team or visit ${COMPANY_INFO.website}.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-xl bg-[#16183D] text-white p-6 sm:p-8 border border-slate-800">
      <div className="grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 space-y-3">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
            <Gift className="w-4 h-4 text-slate-300" />
            <span>Refer and earn 5%</span>
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
            Share Abuja opportunities and earn a 5% referral reward
          </h3>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Introduce a buyer to BH Properties Ltd. When they reserve and complete a qualifying
            purchase at Hutu Crest Estate, you earn 5% referral commission.
          </p>
          {compact && (
            <div className="pt-1">
              <Link
                to="/refer"
                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white hover:text-slate-200 underline underline-offset-4"
              >
                Open full referral partner page &rarr;
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 rounded-xl bg-white/5 border border-white/10 p-4 sm:p-5 space-y-3.5">
          <div>
            <label
              htmlFor="ref-name-input"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
            >
              Your name (creates your sample code)
            </label>
            <input
              id="ref-name-input"
              type="text"
              placeholder="Enter your full name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-lg bg-white text-[#16183D] text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>

          <div className="flex items-center justify-between bg-slate-950/60 rounded-lg px-3.5 py-2.5 border border-white/10">
            <span className="text-xs text-slate-300">Your Referral Code</span>
            <span className="font-mono text-lg font-bold tracking-wider text-white">{code}</span>
          </div>

          <p className="text-xs text-slate-300 bg-black/25 rounded-lg p-3 leading-relaxed">
            {shareMessage}
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 min-h-[44px] px-4 rounded-lg bg-white text-[#16183D] hover:bg-slate-100 font-semibold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#2E6F5E]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Message copied' : 'Copy my message'}</span>
            </button>

            <a
              href={buildWhatsAppLink(shareMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('WhatsAppClick', { source: 'referral_widget' })}
              className="min-h-[44px] px-4 rounded-lg border border-white/25 hover:bg-white/10 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
