import React, { useMemo, useState } from 'react';
import { Calculator, MessageCircle } from 'lucide-react';
import { Project, Unit } from '../../types/bh';
import { buildWhatsAppLink, formatNaira, trackEvent } from '../../utils/whatsapp';

interface PaymentCalculatorProps {
  project: Project;
  selectedUnit?: Unit | null;
}

export const PaymentCalculator: React.FC<PaymentCalculatorProps> = ({
  project,
  selectedUnit,
}) => {
  const defaultType = project.types[0];
  const [chosenTypeId, setChosenTypeId] = useState<string>(defaultType?.id || '');
  const [depositPercent, setDepositPercent] = useState<number>(
    project.paymentTerms.depositPercent || 50
  );
  const [months, setMonths] = useState<number>(
    project.paymentTerms.balanceMonthsOptions[1] ||
      project.paymentTerms.balanceMonthsOptions[0] ||
      6
  );

  const activeType = useMemo(() => {
    if (selectedUnit) {
      return project.types.find((t) => t.id === selectedUnit.typeId) || defaultType;
    }
    return project.types.find((t) => t.id === chosenTypeId) || defaultType;
  }, [selectedUnit, project.types, chosenTypeId, defaultType]);

  const totalPrice = selectedUnit?.price ?? activeType?.price ?? 0;
  const depositAmount = Math.round((totalPrice * depositPercent) / 100);
  const balanceAmount = Math.max(0, totalPrice - depositAmount);
  const monthlyAmount = months > 0 ? Math.round(balanceAmount / months) : balanceAmount;

  const subjectLabel = selectedUnit
    ? `${project.name} · ${selectedUnit.id} (${activeType?.name || ''})`
    : `${project.name} · ${activeType?.name || 'Plot'}`;

  const whatsappMsg = `Hello BH Properties Ltd, I would like to discuss a payment plan for ${subjectLabel} priced at ${formatNaira(
    totalPrice
  )}: ${depositPercent}% initial deposit (${formatNaira(
    depositAmount
  )}) and ${months} monthly non-interest balance payments of ~${formatNaira(monthlyAmount)}.`;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Calculator className="w-4 h-4" />
            <span>Non-Interest Payment Calculator · 0% Interest</span>
          </span>
          <h3 className="font-display text-xl sm:text-2xl font-bold mt-1 text-[#16183D] dark:text-white">
            Plan your deposit &amp; monthly balance
          </h3>
        </div>
      </div>

      {/* Type selector when no specific plot is locked */}
      {project.types.length > 0 && (
        <div className="mb-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            {selectedUnit ? `Calculating for selected ${selectedUnit.id}` : 'Select property option'}
          </label>
          {selectedUnit ? (
            <div className="px-4 py-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-sm text-[#16183D] dark:text-white">
                {selectedUnit.id} — {activeType?.name} ({activeType?.sizeSqm} sqm)
              </span>
              <span className="font-mono font-bold text-[#16183D] dark:text-white tabular-nums">
                {formatNaira(totalPrice)}
              </span>
            </div>
          ) : (
            <div className="grid sm:grid-cols-3 gap-2.5">
              {project.types.map((t) => {
                const isActive = activeType?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setChosenTypeId(t.id)}
                    className={`min-h-[44px] p-3 rounded-lg border text-left transition cursor-pointer ${
                      isActive
                        ? 'border-[#16183D] bg-slate-50 dark:bg-slate-800 dark:border-white'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#16183D] dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                      {t.sizeSqm} sqm · {formatNaira(t.price)}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6 items-start">
        <div className="space-y-5">
          {/* Deposit Slider */}
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="deposit-slider" className="font-medium text-slate-700 dark:text-slate-200">
                Initial deposit percentage
              </label>
              <span className="font-mono font-bold text-[#16183D] dark:text-white tabular-nums">
                {depositPercent}% {depositPercent === 50 ? '(Standard)' : ''}
              </span>
            </div>
            <input
              id="deposit-slider"
              type="range"
              min={30}
              max={70}
              step={5}
              value={depositPercent}
              onChange={(e) => setDepositPercent(Number(e.target.value))}
              className="w-full accent-[#16183D] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
              <span>30%</span>
              <span>50% standard</span>
              <span>70%</span>
            </div>
          </div>

          {/* Months buttons */}
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
              Balance spread (non-interest)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {project.paymentTerms.balanceMonthsOptions.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonths(m)}
                  className={`min-h-[44px] rounded-lg font-semibold text-sm transition cursor-pointer ${
                    months === m
                      ? 'bg-[#16183D] dark:bg-white dark:text-[#16183D] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {m} months
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Output Card */}
        <div className="rounded-xl bg-[#16183D] text-white p-5 space-y-3.5">
          <div className="flex items-center justify-between text-sm border-b border-white/10 pb-2.5">
            <span className="text-slate-300">Total property price</span>
            <span className="font-mono font-bold tabular-nums">{formatNaira(totalPrice)}</span>
          </div>
          <div className="flex items-center justify-between text-sm border-b border-white/10 pb-2.5">
            <span className="text-slate-300">Initial deposit ({depositPercent}%)</span>
            <span className="font-mono font-bold text-white tabular-nums">
              {formatNaira(depositAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm border-b border-white/10 pb-2.5">
            <span className="text-slate-300">Remaining balance</span>
            <span className="font-mono font-semibold tabular-nums">{formatNaira(balanceAmount)}</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div>
              <p className="text-xs text-slate-300 uppercase tracking-wider font-semibold">
                Estimated monthly ({months} mos)
              </p>
              <p className="text-[11px] text-slate-400">No interest added</p>
            </div>
            <span className="font-mono text-xl sm:text-2xl font-bold tabular-nums">
              {formatNaira(monthlyAmount)}
            </span>
          </div>

          <a
            href={buildWhatsAppLink(whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent('WhatsAppClick', { source: 'payment_calculator', project: project.slug })
            }
            className="w-full min-h-[46px] mt-2 rounded-lg bg-white text-[#16183D] hover:bg-slate-100 font-semibold text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send this plan on WhatsApp</span>
          </a>

          <p className="text-[11px] text-slate-400 text-center">
            Illustration only. Final plan is agreed with BH in writing.
          </p>
        </div>
      </div>
    </div>
  );
};
