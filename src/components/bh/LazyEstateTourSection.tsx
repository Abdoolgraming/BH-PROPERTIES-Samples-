import React from 'react';
import { BedDouble, Bath, Compass, Film, Layers, Map } from 'lucide-react';
import { Project, Unit } from '../../types/bh';
import { formatNaira } from '../../utils/whatsapp';
import { Estate3DExplorer } from '../three/Estate3DExplorer';
import { EstateVideoTour } from '../three/EstateVideoTour';
import { Panorama360Viewer } from '../three/Panorama360Viewer';

export type EstateTourTab = 'tour' | 'map' | 'plans' | 'panorama';

interface LazyEstateTourSectionProps {
  project: Project;
  activeTab: EstateTourTab;
  onTabChange: (tab: EstateTourTab) => void;
  preferredTypeId?: string;
  onBookUnit: (unit: Unit) => void;
}

const LazyEstateTourSection: React.FC<LazyEstateTourSectionProps> = ({
  project,
  activeTab,
  onTabChange,
  preferredTypeId,
  onBookUnit,
}) => {
  const tabs: Array<{ id: EstateTourTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'tour', label: 'Guided Tour', icon: Film },
    { id: 'map', label: 'Interactive 3D Map', icon: Map },
    { id: 'plans', label: 'Floor Plans', icon: Layers },
    { id: 'panorama', label: '360° Interior View', icon: Compass },
  ];

  return (
    <div className="space-y-6" data-hide-floating-wa="true">
      {/* Mode selector tabs */}
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Hutu Crest Estate virtual tour modes"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(tab.id)}
              className={`min-h-[44px] px-4 py-2 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8893B] ${
                active
                  ? 'bg-[#B8893B] text-[#0E1A33]'
                  : 'bg-[#16284D] text-[#F7F3EC] border border-[#223254] hover:border-[#B8893B]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panel body */}
      {activeTab === 'tour' && <EstateVideoTour project={project} />}

      {activeTab === 'map' && (
        <Estate3DExplorer
          project={project}
          preferredTypeId={preferredTypeId}
          onBookUnit={onBookUnit}
        />
      )}

      {activeTab === 'plans' && (
        <div
          role="region"
          aria-label="Floor plans and duplex specifications"
          className="grid md:grid-cols-3 gap-6"
        >
          {project.types.map((t) => (
            <div
              key={t.id}
              className="rounded-[14px] overflow-hidden bg-white dark:bg-[#111D36] border border-[#E6DFD2] dark:border-[#223254] text-[#0E1A33] dark:text-[#F7F3EC] flex flex-col"
            >
              {t.planSvg && (
                <div className="bg-[#F7F3EC] p-4 border-b border-[#E6DFD2]">
                  <img
                    src={t.planSvg}
                    alt={`${t.name} conceptual floor plan`}
                    className="w-full h-auto rounded-[10px]"
                  />
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9E7430] dark:text-[#B8893B] tabular-nums">
                    {t.sizeSqm} sqm plot
                  </p>
                  <h3 className="font-display text-xl font-semibold mt-1">{t.name}</h3>
                  <p className="text-sm text-[#4A5568] dark:text-slate-300 mt-1.5">
                    {t.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E6DFD2] dark:border-[#223254] flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4 text-[#4A5568] dark:text-slate-300">
                    {t.bedrooms ? (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <BedDouble className="w-4 h-4 text-[#B8893B]" aria-hidden="true" />
                        {t.bedrooms} Bed
                      </span>
                    ) : null}
                    {t.bathrooms ? (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Bath className="w-4 h-4 text-[#B8893B]" aria-hidden="true" />
                        {t.bathrooms} Bath
                      </span>
                    ) : null}
                  </div>
                  <span className="font-bold tabular-nums">{formatNaira(t.price)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'panorama' && (
        <Panorama360Viewer rooms={project.panoramas} projectName={project.name} />
      )}
    </div>
  );
};

export default LazyEstateTourSection;
