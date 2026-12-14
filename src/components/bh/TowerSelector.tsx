import React, { useMemo, useState } from 'react';
import { Building2, MessageCircle } from 'lucide-react';
import { STATUS_COLORS } from '../../config/siteConfig';
import { Project, Status, Unit } from '../../types/bh';
import { buildWhatsAppLink, formatNaira, trackEvent } from '../../utils/whatsapp';
import { Tower3DPreview } from '../three/Tower3DPreview';

interface TowerSelectorProps {
  project: Project;
  onSelectUnit?: (unit: Unit) => void;
  onBookUnit?: (unit: Unit) => void;
}

const STATUS_LABEL: Record<Status, string> = {
  available: 'Available',
  reserved: 'Reserved',
  sold: 'Sold',
};

export const TowerSelector: React.FC<TowerSelectorProps> = ({
  project,
  onSelectUnit,
  onBookUnit,
}) => {
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(
    () => project.units.find((u) => u.status === 'available') || project.units[0] || null
  );

  const floors = useMemo(() => {
    const uniqueFloors = Array.from(
      new Set(project.units.map((u) => u.floor ?? 1))
    ).sort((a, b) => b - a); // Top floor 8 down to 1
    return uniqueFloors;
  }, [project.units]);

  const activeType = useMemo(() => {
    if (!selectedUnit) return project.types[0];
    return project.types.find((t) => t.id === selectedUnit.typeId) || project.types[0];
  }, [selectedUnit, project.types]);

  const handleSelect = (unit: Unit) => {
    setSelectedUnit(unit);
    trackEvent('SelectUnit', { project: project.slug, unitId: unit.id });
    onSelectUnit?.(unit);
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Floor-by-Floor Selector Grid */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#2E3192] dark:text-sky-400" />
              <h3 className="font-display font-bold text-lg text-[#16183D] dark:text-white">
                Floor-by-Floor Stack (Sample)
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs">
              {(['available', 'reserved', 'sold'] as Status[]).map((st) => (
                <span key={st} className="inline-flex items-center gap-1.5 font-medium">
                  <span
                    className="w-3 h-3 rounded-sm inline-block"
                    style={{ backgroundColor: STATUS_COLORS[st] }}
                  />
                  <span>{STATUS_LABEL[st]}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {floors.map((floor) => {
              const rowUnits = project.units
                .filter((u) => (u.floor ?? 1) === floor)
                .sort((a, b) => (a.unitLetter || '').localeCompare(b.unitLetter || ''));

              return (
                <div key={floor} className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-xs font-mono font-semibold text-slate-600 dark:text-slate-400">
                    Floor {floor}
                  </span>
                  <div className="grid grid-cols-4 gap-2 flex-1">
                    {rowUnits.map((unit) => {
                      const isSel = selectedUnit?.id === unit.id;
                      const bg = STATUS_COLORS[unit.status];
                      return (
                        <button
                          key={unit.id}
                          type="button"
                          onClick={() => handleSelect(unit)}
                          style={{ backgroundColor: bg }}
                          className={`min-h-[44px] rounded-lg text-white font-mono text-xs sm:text-sm font-bold transition cursor-pointer ${
                            isSel
                              ? 'ring-2 ring-offset-2 ring-[#16183D] dark:ring-white scale-[1.03]'
                              : 'opacity-90 hover:opacity-100'
                          }`}
                        >
                          {unit.id}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sample pricing rule: +{project.paymentTerms.floorIncrementPercent ?? 2.5}% per floor
            above Floor 1.
          </p>
        </div>

        {/* Right: 3D Building Preview + Selected Unit Details */}
        <div className="lg:col-span-6 space-y-4">
          <Tower3DPreview
            project={project}
            selectedUnitId={selectedUnit?.id || null}
            onSelectUnit={handleSelect}
          />

          {selectedUnit && activeType && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                    Unit {selectedUnit.id} · Floor {selectedUnit.floor} · Wing {selectedUnit.unitLetter}
                  </span>
                  <h4 className="font-display text-xl font-bold text-[#16183D] dark:text-white mt-0.5">
                    {activeType.name}
                  </h4>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16183D] dark:text-slate-200">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[selectedUnit.status] }}
                  />
                  <span>{STATUS_LABEL[selectedUnit.status]}</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-sm bg-slate-50 dark:bg-slate-800 p-3.5 rounded-lg">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Floor area</p>
                  <p className="font-mono font-bold text-[#16183D] dark:text-white">
                    {activeType.sizeSqm} sqm
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">50% deposit</p>
                  <p className="font-mono font-bold text-[#16183D] dark:text-white tabular-nums">
                    {formatNaira(selectedUnit.price * 0.5)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Unit price</p>
                  <p className="font-mono font-bold text-[#16183D] dark:text-white tabular-nums">
                    {formatNaira(selectedUnit.price)}
                  </p>
                </div>
              </div>

              {activeType.planSvg && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-50 p-2">
                  <img
                    src={activeType.planSvg}
                    alt={`${activeType.name} floor plan`}
                    className="w-full h-auto max-h-44 object-contain"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                {onBookUnit && (
                  <button
                    type="button"
                    onClick={() => onBookUnit(selectedUnit)}
                    className="flex-1 min-h-[46px] px-5 rounded-lg bg-[#16183D] hover:bg-[#2E3192] text-white font-semibold text-sm transition cursor-pointer"
                  >
                    Book inspection
                  </button>
                )}

                <a
                  href={buildWhatsAppLink(
                    `Hello BH Properties Ltd, I am enquiring about Sample Tower Unit ${
                      selectedUnit.id
                    } (${activeType.name}, ${activeType.sizeSqm} sqm) listed at ${formatNaira(
                      selectedUnit.price
                    )}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('WhatsAppClick', {
                      source: 'tower_selector',
                      unitId: selectedUnit.id,
                    })
                  }
                  className="min-h-[46px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#16183D] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold text-sm inline-flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Ask on WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
