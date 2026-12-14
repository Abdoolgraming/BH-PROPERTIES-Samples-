import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import { useProjects } from '../../context/ProjectsContext';
import { LeadRecord } from '../../types/bh';
import { buildWhatsAppLink, formatNaira, submitLead, trackEvent } from '../../utils/whatsapp';

interface BookingFormProps {
  defaultInterest?: string;
}

const TIME_SLOTS = ['10:00', '12:00', '14:00', '16:00'] as const;

function getNextSixBusinessDays(): Array<{ value: string; label: string }> {
  const days: Array<{ value: string; label: string }> = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1);

  while (days.length < 6) {
    // 0 = Sunday; exclude Sunday since office hours are Monday - Saturday
    if (cursor.getDay() !== 0) {
      const value = cursor.toISOString().split('T')[0];
      const label = cursor.toLocaleDateString('en-NG', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      days.push({ value, label });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export const BookingForm: React.FC<BookingFormProps> = ({ defaultInterest }) => {
  const { projects } = useProjects();
  const dayOptions = useMemo(() => getNextSixBusinessDays(), []);

  const interestOptions = useMemo(() => {
    const opts: string[] = [];
    projects.forEach((p) => {
      if (p.comingSoon) {
        opts.push(`${p.name} — Early Notice List`);
        return;
      }
      p.types.forEach((t) => {
        opts.push(`${p.name} — ${t.name} (${t.sizeSqm} sqm · ${formatNaira(t.price)})`);
      });
    });
    opts.push('5% Referral Partner Enquiry');
    return opts;
  }, [projects]);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [interestedIn, setInterestedIn] = useState(
    defaultInterest || interestOptions[0] || 'Hutu Crest Estate'
  );
  const [preferredDay, setPreferredDay] = useState(dayOptions[0]?.label || '');
  const [preferredTime, setPreferredTime] = useState<string>(TIME_SLOTS[0]);
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<LeadRecord | null>(null);

  React.useEffect(() => {
    if (defaultInterest) {
      setInterestedIn(defaultInterest);
    }
  }, [defaultInterest]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanDigits = phone.replace(/\D/g, '');
    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanDigits.length < 7) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }

    trackEvent('StartBooking', { interestedIn });
    const saved = await submitLead({
      fullName: cleanName,
      phone: phone.trim(),
      interestedIn,
      preferredDay,
      preferredTime,
      source: 'booking',
    });
    setSubmittedRecord(saved);
  };

  if (submittedRecord) {
    const waMessage = `Hello BH Properties Ltd, I booked a guided site visit:\nName: ${submittedRecord.fullName}\nPhone: ${submittedRecord.phone}\nInterested in: ${submittedRecord.interestedIn}\nPreferred date: ${submittedRecord.preferredDay} at ${submittedRecord.preferredTime}`;

    return (
      <div className="rounded-2xl border border-[#16A394]/40 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-7 h-7 text-[#16A394] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-xl font-bold text-[#16183D] dark:text-white">
              Site visit details ready
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Your request is saved in this browser session. Send it straight to our Abuja desk on
              WhatsApp so an advisor confirms your gate pass and inspection slot.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#E6F0F8]/70 dark:bg-slate-800 p-4 text-sm space-y-1.5">
          <p>
            <span className="font-semibold">Visitor:</span> {submittedRecord.fullName}
          </p>
          <p>
            <span className="font-semibold">Phone / WhatsApp:</span> {submittedRecord.phone}
          </p>
          <p>
            <span className="font-semibold">Property:</span> {submittedRecord.interestedIn}
          </p>
          <p>
            <span className="font-semibold">Slot:</span> {submittedRecord.preferredDay} at{' '}
            {submittedRecord.preferredTime}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={buildWhatsAppLink(waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('WhatsAppClick', { source: 'booking_confirmation' })}
            className="min-h-[46px] px-5 rounded-xl bg-[#1FA855] hover:bg-[#198E47] text-white font-semibold text-sm inline-flex items-center gap-2 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setSubmittedRecord(null)}
            className="min-h-[46px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Edit request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-7 shadow-sm space-y-5"
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="booking-name"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Full name *
          </label>
          <input
            id="booking-name"
            type="text"
            required
            placeholder="e.g. Amina Mohammed"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#16183D] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E3192]"
          />
        </div>

        <div>
          <label
            htmlFor="booking-phone"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Phone or WhatsApp number *
          </label>
          <input
            id="booking-phone"
            type="tel"
            required
            placeholder="e.g. +234 800 000 0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#16183D] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E3192]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="booking-interest"
          className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
        >
          Property or plot of interest
        </label>
        <select
          id="booking-interest"
          value={interestedIn}
          onChange={(e) => setInterestedIn(e.target.value)}
          className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#16183D] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E3192]"
        >
          {defaultInterest && !interestOptions.includes(defaultInterest) && (
            <option value={defaultInterest}>{defaultInterest}</option>
          )}
          {interestOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {/* Day selector */}
      <div>
        <span className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
          <Calendar className="w-4 h-4 text-[#0369A8]" />
          <span>Preferred visit day (Mon – Sat)</span>
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {dayOptions.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => setPreferredDay(d.label)}
              className={`min-h-[44px] px-3 rounded-lg text-xs sm:text-sm font-medium border transition cursor-pointer ${
                preferredDay === d.label
                  ? 'bg-[#2E3192] border-[#2E3192] text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#0369A8]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Time selector */}
      <div>
        <span className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
          <Clock className="w-4 h-4 text-[#0369A8]" />
          <span>Preferred time (WAT)</span>
        </span>
        <div className="grid grid-cols-4 gap-2">
          {TIME_SLOTS.map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => setPreferredTime(slot)}
              className={`min-h-[44px] rounded-lg text-sm font-mono font-semibold border transition cursor-pointer ${
                preferredTime === slot
                  ? 'bg-[#2E3192] border-[#2E3192] text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#0369A8]'
              }`}
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="text-sm font-medium text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="w-full min-h-[48px] rounded-lg bg-[#16183D] hover:bg-[#2E3192] dark:bg-white dark:text-[#16183D] text-white font-semibold text-base transition cursor-pointer"
      >
        Book Guided Site Visit
      </button>
    </form>
  );
};
