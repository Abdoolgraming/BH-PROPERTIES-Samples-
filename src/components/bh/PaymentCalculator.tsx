import React, { useEffect, useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { Project, Unit } from '../../types/bh';
import { buildWhatsAppLink, formatNaira, trackEvent } from '../../utils/whatsapp';

interface PaymentCalculatorProps {
  project: Project;
  selectedUnit?: Unit | null;
  controlledTypeId?: string;
  onTypeChange?: (typeId: string) => void;
}

export const PaymentCalculator: React.FC<PaymentCalculatorProps> = ({
  project,
  selectedUnit,
  controlledTypeId,
  onTypeChange,
}) => {
  const defaultType = project.types[0];
  const [chosenTypeId, setChosenTypeId] = useState<string>(controlledTypeId || defaultType?.id || '');
  const [months, setMonths] = useState<number>(
    project.paymentTerms.balanceMonthsOptions[1] ||
      project.paymentTerms.balanceMonthsOptions[0] ||
      6
  );

  useEffect(() => {
    if (controlledTypeId) {
      setChosenTypeId(controlledTypeId);
    }
  }, [controlledTypeId]);

  const activeType = useMemo(() => {
    if (selectedUnit) {
      return project.types.find((t) => t.id === selectedUnit.typeId) || defaultType;
    }
    return project.types.find((t) => t.id === chosenTypeId) || defaultType;
  }, [selectedUnit, project.types, chosenTypeId, defaultType]);

  const depositPercent = project.paymentTerms.depositPercent || 50;
  const totalPrice = selectedUnit?.price ?? activeType?.price ?? 0;
  const depositAmount = Math.round(totalPrice * (depositPercent / 100));
  const balanceAmount = Math.max(0, totalPrice - depositAmount);
  const monthlyAmount = months > 0 ? Math.round(balanceAmount / months) : balanceAmount;

  const subjectLabel = selectedUnit
    ? `${project.name} · Plot ${selectedUnit.id} (${activeType?.sizeSqm || ''} sqm ${activeType?.name || ''})`
    : `${project.name} · ${activeType?.sizeSqm || ''} sqm ${activeType?.name || 'Plot'}`;

  const whatsappMsg = `Hello BH Properties Ltd, I would like to discuss this payment plan for ${subjectLabel}:\nPlot price: ${formatNaira(
    totalPrice
  )}\nInitial deposit (${depositPercent}%): ${formatNaira(
    depositAmount
  )}\nRemaining balance (${months} months, 0% interest): ${formatNaira(
    balanceAmount
  )}\nMonthly payment: ${formatNaira(monthlyAmount)}`;

  const handleSelectType = (typeId: string) => {
    setChosenTypeId(typeId);
    onTypeChange?.(typeId);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Controls Column */}
      <div className="lg:col-span-6 space-y-7">
        {/* Plot selector */}
        {project.types.length > 0 && (
          <div>
            <label
              htmlFor="calc-plot-select"
              className="block text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-2.5"
            >
              {selectedUnit
                ? `Selected plot: ${selectedUnit.id} (${activeType?.sizeSqm} sqm)`
                : 'Choose plot size & type'}
            </label>

            {selectedUnit ? (
              <div className="px-4 py-3.5 rounded-[14px] bg-[#F7F3EC] dark:bg-[#0B1427] border border-[#E6DFD2] dark:border-[#223254] flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-base text-[#0E1A33] dark:text-[#F7F3EC]">
                  Plot {selectedUnit.id} — {activeType?.sizeSqm} sqm {activeType?.name}
                </span>
                <span className="font-bold text-base text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
                  {formatNaira(totalPrice)}
                </span>
              </div>
            ) : (
              <>
                <select
                  id="calc-plot-select"
                  value={activeType?.id || ''}
                  onChange={(e) => handleSelectType(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/60 dark:bg-[#0B1427] text-[#0E1A33] dark:text-[#F7F3EC] text-base font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2 sm:hidden"
                >
                  {project.types.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.sizeSqm} sqm — {t.name} ({formatNaira(t.price)})
                    </option>
                  ))}
                </select>

                <div className="hidden sm:grid grid-cols-3 gap-2.5" role="group" aria-label="Plot size options">
                  {project.types.map((t) => {
                    const isActive = activeType?.id === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleSelectType(t.id)}
                        aria-pressed={isActive}
                        className={`min-h-[64px] p-3.5 rounded-[14px] border text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2 ${
                          isActive
                            ? 'bg-[#B8893B] border-[#B8893B] text-[#0E1A33]'
                            : 'bg-[#F7F3EC]/60 dark:bg-[#0B1427] border-[#E6DFD2] dark:border-[#223254] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B]'
                        }`}
                      >
                        <p className="text-sm font-bold tabular-nums">{t.sizeSqm} sqm</p>
                        <p className="text-xs font-medium opacity-85 truncate mt-0.5">{t.name}</p>
                        <p className="text-sm font-bold tabular-nums mt-1">{formatNaira(t.price)}</p>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Fixed Deposit Display */}
        <div className="flex items-center justify-between py-4 border-y border-[#E6DFD2] dark:border-[#223254]">
          <div>
            <p className="text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
              Initial deposit requirement
            </p>
            <p className="text-sm text-[#4A5568] dark:text-slate-300">
              Standard allocation deposit · 0% interest on remaining balance
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#F7F3EC] dark:bg-[#0B1427] border border-[#E6DFD2] dark:border-[#223254] px-4 py-1.5 text-sm font-bold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
            {depositPercent}% fixed
          </span>
        </div>

        {/* Duration Segmented Buttons */}
        <div>
          <p className="text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-2.5">
            Balance payment duration (0% interest)
          </p>
          <div
            className="grid grid-cols-3 gap-2.5"
            role="group"
            aria-label="Payment duration in months"
          >
            {project.paymentTerms.balanceMonthsOptions.map((m) => {
              const active = months === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonths(m)}
                  aria-pressed={active}
                  className={`min-h-[48px] rounded-[14px] font-bold text-sm sm:text-base border transition cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2 ${
                    active
                      ? 'bg-[#B8893B] border-[#B8893B] text-[#0E1A33]'
                      : 'bg-[#F7F3EC]/60 dark:bg-[#0B1427] border-[#E6DFD2] dark:border-[#223254] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B]'
                  }`}
                >
                  {m} months
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Output Summary Column (Clean editorial breakdown, no heavy dark widget card) */}
      <div className="lg:col-span-6 space-y-6 lg:border-l lg:border-[#E6DFD2] dark:lg:border-[#223254] lg:pl-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-[#E6DFD2] dark:border-[#223254]">
          <div>
            <p className="text-sm font-medium text-[#4A5568] dark:text-slate-300">Initial deposit</p>
            <p className="mt-1 font-display text-2xl sm:text-[1.75rem] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
              {formatNaira(depositAmount)}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-[#4A5568] dark:text-slate-300">
              Remaining balance
            </p>
            <p className="mt-1 font-display text-2xl sm:text-[1.75rem] font-semibold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
              {formatNaira(balanceAmount)}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-[#4A5568] dark:text-slate-300">
              Monthly payment
            </p>
            <p className="mt-1 font-display text-2xl sm:text-[1.75rem] font-semibold text-[#1F8A5B] dark:text-emerald-400 tabular-nums">
              {formatNaira(monthlyAmount)}
            </p>
          </div>
        </div>

        <p className="text-sm text-[#4A5568] dark:text-slate-300">
          Based on {formatNaira(totalPrice)} over {months} months with 0% interest. Final schedule is
          confirmed in writing with BH Properties Ltd.
        </p>

        <a
          href={buildWhatsAppLink(whatsappMsg)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent('WhatsAppClick', { source: 'payment_calculator', project: project.slug })
          }
          className="w-full sm:w-auto min-h-[48px] px-7 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base inline-flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33] focus-visible:ring-offset-2"
        >
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
          <span>Send this plan on WhatsApp</span>
        </a>
      </div>
    </div>
  );
};
