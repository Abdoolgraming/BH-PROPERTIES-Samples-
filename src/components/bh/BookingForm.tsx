import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import { useProjects } from '../../context/ProjectsContext';
import { LeadRecord } from '../../types/bh';
import { buildWhatsAppLink, formatNaira, submitLead, trackEvent } from '../../utils/whatsapp';

interface BookingFormProps {
  defaultInterest?: string;
}

const TIME_SLOTS = ['10:00', '12:00', '14:00', '16:00'] as const;

interface WatDayOption {
  value: string;
  label: string;
  isToday: boolean;
  availableTimes: string[];
}

function getWatNow(): { year: number; month: number; day: number; hour: number } {
  const now = new Date();
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Lagos',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const map: Record<string, string> = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    return {
      year: Number(map.year),
      month: Number(map.month),
      day: Number(map.day),
      hour: Number(map.hour === '24' ? '0' : map.hour),
    };
  } catch {
    const utcPlus1 = new Date(now.getTime() + 60 * 60 * 1000);
    return {
      year: utcPlus1.getUTCFullYear(),
      month: utcPlus1.getUTCMonth() + 1,
      day: utcPlus1.getUTCDate(),
      hour: utcPlus1.getUTCHours(),
    };
  }
}

function getNextSixWatBusinessDays(): WatDayOption[] {
  const wat = getWatNow();
  const days: WatDayOption[] = [];
  let offset = 0;

  while (days.length < 6 && offset < 21) {
    const candidate = new Date(Date.UTC(wat.year, wat.month - 1, wat.day + offset, 12, 0, 0));
    const dayOfWeek = candidate.getUTCDay(); // 0 = Sunday

    if (dayOfWeek !== 0) {
      const isToday = offset === 0;
      const availableTimes = TIME_SLOTS.filter((slot) => {
        if (!isToday) return true;
        const slotHour = Number(slot.split(':')[0]);
        return slotHour > wat.hour;
      });

      if (availableTimes.length > 0) {
        const value = candidate.toISOString().split('T')[0];
        const label = candidate.toLocaleDateString('en-NG', {
          timeZone: 'UTC',
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });
        days.push({ value, label, isToday, availableTimes });
      }
    }
    offset += 1;
  }
  return days;
}

export const BookingForm: React.FC<BookingFormProps> = ({ defaultInterest }) => {
  const { projects } = useProjects();
  const dayOptions = useMemo(() => getNextSixWatBusinessDays(), []);

  const interestOptions = useMemo(() => {
    const opts: string[] = [];
    projects.forEach((p) => {
      if (p.comingSoon) {
        opts.push(`${p.name} — Early Notice List`);
        return;
      }
      p.types.forEach((t) => {
        opts.push(`${p.name} — ${t.sizeSqm} sqm ${t.name} (${formatNaira(t.price)})`);
      });
    });
    opts.push('General guided inspection at Hutu Crest Estate');
    opts.push('5% Referral Partner Enquiry');
    return opts;
  }, [projects]);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interestedIn, setInterestedIn] = useState(
    defaultInterest || interestOptions[0] || 'Hutu Crest Estate'
  );
  const [preferredDayValue, setPreferredDayValue] = useState(dayOptions[0]?.value || '');
  const [preferredTime, setPreferredTime] = useState<string>(
    dayOptions[0]?.availableTimes[0] || TIME_SLOTS[0]
  );
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string; email?: string }>({});
  const [submittedRecord, setSubmittedRecord] = useState<LeadRecord | null>(null);

  const selectedDay =
    dayOptions.find((d) => d.value === preferredDayValue) || dayOptions[0];

  useEffect(() => {
    if (defaultInterest) {
      setInterestedIn(defaultInterest);
    }
  }, [defaultInterest]);

  useEffect(() => {
    if (selectedDay && !selectedDay.availableTimes.includes(preferredTime)) {
      setPreferredTime(selectedDay.availableTimes[0] || TIME_SLOTS[0]);
    }
  }, [selectedDay, preferredTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { name?: string; phone?: string; email?: string } = {};

    const cleanName = fullName.trim();
    const cleanDigits = phone.replace(/\D/g, '');
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      errs.name = 'Enter your full name (at least 2 characters).';
    }
    if (cleanDigits.length < 7) {
      errs.phone = 'Enter a valid Nigerian or international phone / WhatsApp number.';
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errs.email = 'Enter a valid email address or leave this field blank.';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    trackEvent('StartBooking', { interestedIn });
    const saved = await submitLead({
      fullName: cleanName,
      phone: phone.trim(),
      interestedIn,
      preferredDay: selectedDay?.label || '',
      preferredTime: `${preferredTime} WAT`,
      source: 'booking',
      notes: cleanEmail ? `Email: ${cleanEmail}` : undefined,
    });
    setSubmittedRecord(saved);
  };

  if (submittedRecord) {
    const waMessage = `Hello BH Properties Ltd, I booked a guided site visit:\nName: ${submittedRecord.fullName}\nPhone: ${submittedRecord.phone}${
      submittedRecord.notes ? `\n${submittedRecord.notes}` : ''
    }\nInterested in: ${submittedRecord.interestedIn}\nPreferred slot: ${submittedRecord.preferredDay} at ${submittedRecord.preferredTime}`;

    return (
      <div
        data-hide-floating-wa="true"
        className="rounded-[14px] border border-[#1F8A5B]/40 bg-white dark:bg-[#111D36] p-6 sm:p-8 space-y-5 shadow-[0_8px_30px_rgba(14,26,51,0.08)]"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-7 h-7 text-[#1F8A5B] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
              Site visit booking recorded
            </h3>
            <p className="text-sm sm:text-base text-[#4A5568] dark:text-slate-300 mt-1">
              Review your booking summary below and confirm straight on WhatsApp with our Mabushi
              office.
            </p>
          </div>
        </div>

        <dl className="rounded-[14px] bg-[#F7F3EC] dark:bg-[#0B1427] border border-[#E6DFD2] dark:border-[#223254] p-4 sm:p-5 text-sm sm:text-base space-y-2.5">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-[#4A5568] dark:text-slate-400">Visitor</dt>
            <dd className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
              {submittedRecord.fullName}
            </dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-[#4A5568] dark:text-slate-400">Phone / WhatsApp</dt>
            <dd className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
              {submittedRecord.phone}
            </dd>
          </div>
          {submittedRecord.notes && (
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-[#4A5568] dark:text-slate-400">Email</dt>
              <dd className="font-medium text-[#0E1A33] dark:text-[#F7F3EC]">
                {submittedRecord.notes.replace('Email: ', '')}
              </dd>
            </div>
          )}
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-[#4A5568] dark:text-slate-400">Interest</dt>
            <dd className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC] text-right">
              {submittedRecord.interestedIn}
            </dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-[#4A5568] dark:text-slate-400">Visit slot</dt>
            <dd className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
              {submittedRecord.preferredDay} · {submittedRecord.preferredTime}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3">
          <a
            href={buildWhatsAppLink(waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('WhatsAppClick', { source: 'booking_confirmation' })}
            className="min-h-[48px] px-6 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            <span>Confirm on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setSubmittedRecord(null)}
            className="min-h-[48px] px-5 rounded-[14px] border border-[#0E1A33] dark:border-[#E6DFD2] text-[#0E1A33] dark:text-[#F7F3EC] font-semibold text-sm sm:text-base hover:bg-[#F7F3EC] dark:hover:bg-[#0B1427] cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2"
          >
            Edit details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-hide-floating-wa="true"
      className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] p-5 sm:p-8 space-y-6 shadow-[0_8px_30px_rgba(14,26,51,0.08)]"
    >
      {/* (a) Your details */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-bold uppercase tracking-wide text-[#4A5568] dark:text-slate-300">
          1. Your details
        </legend>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="booking-name"
              className="block text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-1.5"
            >
              Full name
            </label>
            <input
              id="booking-name"
              type="text"
              required
              autoComplete="name"
              placeholder="e.g. Amina Mohammed"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              className="w-full min-h-[48px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/50 dark:bg-[#0B1427] text-[#0E1A33] dark:text-[#F7F3EC] text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] dark:focus-visible:ring-[#B8893B] focus-visible:ring-offset-2"
            />
            {fieldErrors.name && (
              <p className="mt-1.5 text-sm text-red-700 dark:text-red-400" role="alert">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="booking-phone"
              className="block text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-1.5"
            >
              Phone or WhatsApp number
            </label>
            <input
              id="booking-phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="+234 800 000 0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={Boolean(fieldErrors.phone)}
              className="w-full min-h-[48px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/50 dark:bg-[#0B1427] text-[#0E1A33] dark:text-[#F7F3EC] text-base tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] dark:focus-visible:ring-[#B8893B] focus-visible:ring-offset-2"
            />
            {fieldErrors.phone && (
              <p className="mt-1.5 text-sm text-red-700 dark:text-red-400" role="alert">
                {fieldErrors.phone}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="booking-email"
            className="block text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-1.5"
          >
            Email (optional)
          </label>
          <input
            id="booking-email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            className="w-full min-h-[48px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/50 dark:bg-[#0B1427] text-[#0E1A33] dark:text-[#F7F3EC] text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] dark:focus-visible:ring-[#B8893B] focus-visible:ring-offset-2"
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-sm text-red-700 dark:text-red-400" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </fieldset>

      {/* (b) Property of interest */}
      <div className="space-y-1.5 pt-2 border-t border-[#E6DFD2] dark:border-[#223254]">
        <label
          htmlFor="booking-interest"
          className="block text-sm font-bold uppercase tracking-wide text-[#4A5568] dark:text-slate-300"
        >
          2. Property of interest
        </label>
        <select
          id="booking-interest"
          value={interestedIn}
          onChange={(e) => setInterestedIn(e.target.value)}
          className="w-full min-h-[48px] px-4 pr-8 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/50 dark:bg-[#0B1427] text-[#0E1A33] dark:text-[#F7F3EC] text-base truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] dark:focus-visible:ring-[#B8893B] focus-visible:ring-offset-2"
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

      {/* (c) Visit slot */}
      <div className="space-y-4 pt-2 border-t border-[#E6DFD2] dark:border-[#223254]">
        <p className="text-sm font-bold uppercase tracking-wide text-[#4A5568] dark:text-slate-300">
          3. Visit slot (Monday – Saturday, WAT)
        </p>

        <div>
          <span className="flex items-center gap-1.5 text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-2">
            <Calendar className="w-4 h-4 text-[#B8893B]" aria-hidden="true" />
            <span>Select day</span>
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {dayOptions.map((d) => {
              const active = selectedDay?.value === d.value;
              return (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setPreferredDayValue(d.value)}
                  aria-pressed={active}
                  className={`min-h-[44px] px-3 rounded-full text-sm font-semibold border transition cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2 ${
                    active
                      ? 'bg-[#B8893B] border-[#B8893B] text-[#0E1A33]'
                      : 'bg-white dark:bg-[#0B1427] border-[#E6DFD2] dark:border-[#223254] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B]'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="flex items-center gap-1.5 text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-2">
            <Clock className="w-4 h-4 text-[#B8893B]" aria-hidden="true" />
            <span>Select time (WAT)</span>
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {TIME_SLOTS.map((slot) => {
              const available = selectedDay?.availableTimes.includes(slot) ?? true;
              const active = preferredTime === slot && available;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={!available}
                  onClick={() => setPreferredTime(slot)}
                  aria-pressed={active}
                  className={`min-h-[44px] px-3 rounded-full text-sm font-semibold border transition tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2 ${
                    !available
                      ? 'opacity-40 cursor-not-allowed bg-[#F7F3EC] dark:bg-[#0B1427] border-[#E6DFD2] dark:border-[#223254] text-[#4A5568]'
                      : active
                      ? 'bg-[#B8893B] border-[#B8893B] text-[#0E1A33] cursor-pointer'
                      : 'bg-white dark:bg-[#0B1427] border-[#E6DFD2] dark:border-[#223254] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B] cursor-pointer'
                  }`}
                >
                  {slot} WAT
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="w-full min-h-[48px] px-6 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2"
      >
        Book guided site visit
      </button>
    </form>
  );
};
