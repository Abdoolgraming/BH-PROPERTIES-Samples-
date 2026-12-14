import React, { useState } from 'react';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { COMPANY_INFO } from '../../config/siteConfig';
import { buildWhatsAppLink, generateReferralCode, trackEvent } from '../../utils/whatsapp';

export const ReferralWidget: React.FC = () => {
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);

  const hasName = name.trim().length >= 2;
  const code = hasName ? generateReferralCode(name) : 'BH-YOURNAME-26';
  const siteUrl =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : COMPANY_INFO.website;

  const shareMessage = `Hello! I recommend checking out ${COMPANY_INFO.name} in Abuja (Hutu Crest Estate — plots from ₦6,500,000 with 50% initial deposit and 0% interest balance). Use my referral code ${code} when you speak with their team or visit ${siteUrl}.`;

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
    <div className="grid lg:grid-cols-12 gap-8 items-start border-y border-[#E6DFD2] dark:border-[#223254] py-8">
      <div className="lg:col-span-5 space-y-3">
        <h2 className="font-display text-2xl sm:text-[1.875rem] font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
          Create your referral code
        </h2>
        <p className="text-base text-[#4A5568] dark:text-slate-300 leading-relaxed">
          Enter your name to generate a personalised code, then copy or share your message on
          WhatsApp. When a referred buyer completes a qualifying purchase at Hutu Crest Estate, you
          earn 5% commission.
        </p>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div>
          <label
            htmlFor="ref-name-input"
            className="block text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-1.5"
          >
            Your full name
          </label>
          <input
            id="ref-name-input"
            type="text"
            placeholder="e.g. Amina Mohammed"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-[48px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] text-[#0E1A33] dark:text-[#F7F3EC] text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-[#0E1A33] text-[#F7F3EC] px-4 py-3.5">
          <span className="text-sm text-slate-300">Personalised referral code</span>
          <span className="text-lg font-bold tracking-wide text-[#D9B26F] tabular-nums">
            {code}
          </span>
        </div>

        <div className="rounded-[14px] bg-white dark:bg-[#111D36] border border-[#E6DFD2] dark:border-[#223254] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#4A5568] dark:text-slate-400 mb-1.5">
            Message preview
          </p>
          <p className="text-sm text-[#0E1A33] dark:text-[#F7F3EC] leading-relaxed break-words">
            {shareMessage}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[48px] px-4 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 whitespace-nowrap transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2"
          >
            {copied ? (
              <Check className="w-4 h-4 shrink-0 text-[#0E1A33]" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4 shrink-0 text-[#0E1A33]" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy message'}</span>
          </button>

          <a
            href={buildWhatsAppLink(shareMessage)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('WhatsAppClick', { source: 'referral_widget' })}
            className="min-h-[48px] px-4 rounded-[14px] border border-[#0E1A33] dark:border-[#E6DFD2] text-[#0E1A33] dark:text-[#F7F3EC] hover:bg-white dark:hover:bg-[#111D36] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Share</span>
          </a>
        </div>
      </div>
    </div>
  );
};
