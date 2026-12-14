import React, { useEffect, useState } from 'react';
import { CheckCheck, RotateCcw } from 'lucide-react';
import { COMPANY_INFO } from '../../config/siteConfig';

interface ChatMsg {
  id: number;
  sender: 'buyer' | 'bh';
  text: string;
  time: string;
}

const SAMPLE_THREAD: ChatMsg[] = [
  {
    id: 1,
    sender: 'buyer',
    text: 'Hello BH Properties, I saw Hutu Crest Estate online. Is the 300 sqm semi-detached duplex plot still open?',
    time: '10:14',
  },
  {
    id: 2,
    sender: 'bh',
    text: 'Good morning! Yes, 300 sqm Semi-Detached Duplex plots are available at ₦7,500,000.',
    time: '10:15',
  },
  {
    id: 3,
    sender: 'buyer',
    text: 'What deposit is needed to start, and do you charge interest on the balance?',
    time: '10:16',
  },
  {
    id: 4,
    sender: 'bh',
    text: 'Initial deposit is 50% (₦3,750,000). The remaining 50% balance runs on a non-interest payment plan agreed with you.',
    time: '10:17',
  },
  {
    id: 5,
    sender: 'buyer',
    text: 'Great, please book me for a guided site visit this Friday at 12:00 PM.',
    time: '10:18',
  },
];

export const WhatsAppDemoPhone: React.FC = () => {
  const [visibleCount, setVisibleCount] = useState<number>(SAMPLE_THREAD.length);
  const [replayTrigger, setReplayTrigger] = useState<number>(0);

  useEffect(() => {
    if (replayTrigger === 0) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisibleCount(SAMPLE_THREAD.length);
      return;
    }

    setVisibleCount(1);
    const timers: number[] = [];
    for (let i = 2; i <= SAMPLE_THREAD.length; i++) {
      timers.push(
        window.setTimeout(() => {
          setVisibleCount(i);
        }, (i - 1) * 750)
      );
    }
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [replayTrigger]);

  return (
    <div className="max-w-md mx-auto rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      {/* Top Bar */}
      <div className="bg-[#16183D] text-white px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-9 w-9 rounded-lg bg-white overflow-hidden shrink-0 flex items-center justify-center">
            <img
              src={COMPANY_INFO.logoPath}
              alt="BH Properties"
              className="h-full w-full object-contain"
            />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">BH Properties Ltd</p>
            <p className="text-[11px] text-slate-300 truncate">Example conversation · Mabushi Desk</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setReplayTrigger((n) => n + 1)}
          className="min-h-[36px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay</span>
        </button>
      </div>

      {/* Chat Body */}
      <div className="p-4 space-y-3 bg-slate-50 dark:bg-slate-800/70 min-h-[330px]">
        <div className="text-center">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Example conversation
          </span>
        </div>

        {SAMPLE_THREAD.slice(0, visibleCount).map((msg) => {
          const isBuyer = msg.sender === 'buyer';
          return (
            <div
              key={msg.id}
              className={`flex ${isBuyer ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm border ${
                  isBuyer
                    ? 'bg-[#16183D] dark:bg-slate-700 border-[#16183D] dark:border-slate-600 text-white rounded-br-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                }`}
              >
                <p className="leading-relaxed">{msg.text}</p>
                <div
                  className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                    isBuyer ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  <span>{msg.time}</span>
                  {isBuyer && <CheckCheck className="w-3 h-3 text-slate-300" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
