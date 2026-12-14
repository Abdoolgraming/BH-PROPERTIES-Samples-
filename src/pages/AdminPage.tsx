import React, { useEffect, useState } from 'react';
import { Download, Lock, RotateCcw, Upload } from 'lucide-react';
import { Layout } from '../components/bh/Layout';
import { ADMIN_PASSCODE, COMPANY_INFO, STATUS_COLORS } from '../config/siteConfig';
import { useProjects } from '../context/ProjectsContext';
import { LeadRecord, Project, Status } from '../types/bh';
import { formatNaira, getLeads } from '../utils/whatsapp';

export const AdminPage: React.FC = () => {
  const { projects, updateUnit, replaceAllProjects, resetProjectsToDefault } = useProjects();
  const [passInput, setPassInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeSlug, setActiveSlug] = useState<string>(projects[0]?.slug || 'hutu-crest-estate');
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [importFeedback, setImportFeedback] = useState('');

  useEffect(() => {
    document.title = `Inventory Manager | ${COMPANY_INFO.name}`;
  }, []);

  useEffect(() => {
    if (unlocked) {
      setLeads(getLeads());
    }
  }, [unlocked]);

  const activeProject = projects.find((p) => p.slug === activeSlug) || projects[0];

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput.trim() === ADMIN_PASSCODE) {
      setUnlocked(true);
      setAuthError('');
    } else {
      setAuthError('Incorrect passcode.');
    }
  };

  const handleExportProjectsJson = () => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bh-properties-projects-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportLeadsCsv = () => {
    const headers = ['Date', 'Full Name', 'Phone', 'Interested In', 'Day', 'Time', 'Source'];
    const rows = leads.map((l) => [
      l.createdAt,
      `"${l.fullName.replace(/"/g, '""')}"`,
      `"${l.phone.replace(/"/g, '""')}"`,
      `"${l.interestedIn.replace(/"/g, '""')}"`,
      `"${l.preferredDay}"`,
      `"${l.preferredTime}"`,
      l.source,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bh-properties-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Project[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setImportFeedback('Invalid JSON format: expected an array of projects.');
        return;
      }
      replaceAllProjects(parsed);
      setImportFeedback('Imported project inventory to local browser storage.');
    } catch {
      setImportFeedback('Could not read JSON file. Please check file formatting.');
    }
  };

  if (!unlocked) {
    return (
      <Layout>
        <div className="max-w-md mx-auto px-5 py-16">
          <form
            onSubmit={handleUnlock}
            className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] p-6 sm:p-8 space-y-5 shadow-[0_8px_30px_rgba(14,26,51,0.08)]"
          >
            <div className="w-11 h-11 rounded-[14px] bg-[#F7F3EC] dark:bg-[#0B1427] flex items-center justify-center text-[#9E7430] dark:text-[#B8893B]">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                BH Inventory &amp; Leads Console
              </h1>
              <p className="text-sm text-[#4A5568] dark:text-slate-300 mt-1.5 leading-relaxed">
                Local inventory editor for updating plot availability, prices, and reviewing
                inquiries saved on this browser. Default passcode in siteConfig.ts: BH2026.
              </p>
            </div>

            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] mb-1.5"
              >
                Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Enter passcode..."
                className="w-full min-h-[48px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/60 dark:bg-[#0B1427] text-base text-[#0E1A33] dark:text-[#F7F3EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1A33]"
              />
            </div>

            {authError && (
              <p className="text-sm font-medium text-red-700 dark:text-red-400" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base cursor-pointer transition"
            >
              Unlock Console
            </button>
          </form>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DFD2] dark:border-[#223254] pb-5">
          <div>
            <p className="text-sm font-semibold text-[#9E7430] dark:text-[#B8893B]">
              Local Inventory &amp; Lead Manager
            </p>
            <h1 className="font-display text-[28px] sm:text-[34px] font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
              BH Properties Ltd Console
            </h1>
            <p className="text-sm text-[#4A5568] dark:text-slate-300 mt-1">
              Changes save to local browser storage. Export JSON to update source files.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportProjectsJson}
              className="min-h-[44px] px-4 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export JSON</span>
            </button>

            <label className="min-h-[44px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#B8893B] transition">
              <Upload className="w-4 h-4 text-[#9E7430] dark:text-[#B8893B]" aria-hidden="true" />
              <span>Import JSON</span>
              <input
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={resetProjectsToDefault}
              className="min-h-[44px] px-4 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#B8893B] transition"
            >
              <RotateCcw className="w-4 h-4 text-[#9E7430] dark:text-[#B8893B]" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        {importFeedback && (
          <p className="text-sm font-semibold text-[#166E47] dark:text-emerald-300">
            {importFeedback}
          </p>
        )}

        {/* Project Switcher */}
        <div className="flex flex-wrap gap-2">
          {projects.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setActiveSlug(p.slug)}
              className={`min-h-[44px] px-4 rounded-full text-sm font-semibold transition cursor-pointer ${
                activeSlug === p.slug
                  ? 'bg-[#B8893B] text-[#0E1A33]'
                  : 'bg-white dark:bg-[#111D36] border border-[#E6DFD2] dark:border-[#223254] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B]'
              }`}
            >
              {p.name} ({p.units.length})
            </button>
          ))}
        </div>

        {/* Unit / Plot Editor Table */}
        <div className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] overflow-hidden shadow-[0_8px_30px_rgba(14,26,51,0.08)]">
          <div className="p-5 border-b border-[#E6DFD2] dark:border-[#223254]">
            <h2 className="font-display font-semibold text-xl text-[#0E1A33] dark:text-[#F7F3EC]">
              {activeProject.name} — Units &amp; Pricing
            </h2>
          </div>

          {activeProject.units.length === 0 ? (
            <p className="p-6 text-sm text-[#4A5568] dark:text-slate-300">
              No units configured for this development yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F7F3EC] dark:bg-[#0B1427] text-xs uppercase text-[#9E7430] dark:text-[#B8893B] border-b border-[#E6DFD2] dark:border-[#223254]">
                  <tr>
                    <th className="px-4 py-3">Unit / Plot</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Price (NGN)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DFD2] dark:divide-[#223254]">
                  {activeProject.units.map((u) => {
                    const tName =
                      activeProject.types.find((t) => t.id === u.typeId)?.name || u.typeId;
                    return (
                      <tr key={u.id}>
                        <td className="px-4 py-3 font-bold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
                          {u.id}
                        </td>
                        <td className="px-4 py-3 text-[#4A5568] dark:text-slate-300">{tName}</td>
                        <td className="px-4 py-3">
                          <select
                            value={u.status}
                            aria-label={`Status for ${u.id}`}
                            onChange={(e) =>
                              updateUnit(activeProject.slug, u.id, {
                                status: e.target.value as Status,
                              })
                            }
                            style={{ borderLeftColor: STATUS_COLORS[u.status], borderLeftWidth: 4 }}
                            className="min-h-[42px] px-3 rounded-[10px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/60 dark:bg-[#0B1427] text-sm font-semibold"
                          >
                            <option value="available">Available</option>
                            <option value="reserved">Reserved</option>
                            <option value="sold">Sold</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            aria-label={`Price for ${u.id}`}
                            step={50000}
                            value={u.price}
                            onChange={(e) =>
                              updateUnit(activeProject.slug, u.id, {
                                price: Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-40 min-h-[42px] px-3 rounded-[10px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC]/60 dark:bg-[#0B1427] text-base tabular-nums"
                          />
                          <span className="ml-3 text-xs text-[#4A5568] dark:text-slate-300 tabular-nums hidden sm:inline">
                            {formatNaira(u.price)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Saved Leads Log */}
        <div className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] overflow-hidden shadow-[0_8px_30px_rgba(14,26,51,0.08)]">
          <div className="p-5 border-b border-[#E6DFD2] dark:border-[#223254] flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-semibold text-xl text-[#0E1A33] dark:text-[#F7F3EC]">
              Saved Site Visit &amp; Referral Leads ({leads.length})
            </h2>
            <button
              type="button"
              onClick={handleExportLeadsCsv}
              disabled={leads.length === 0}
              className="min-h-[40px] px-4 rounded-full border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC] dark:bg-[#0B1427] text-xs font-semibold disabled:opacity-40 cursor-pointer hover:border-[#B8893B] transition"
            >
              Export CSV
            </button>
          </div>
          {leads.length === 0 ? (
            <p className="p-6 text-sm text-[#4A5568] dark:text-slate-300">
              No inquiries submitted in this browser session yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F7F3EC] dark:bg-[#0B1427] text-xs uppercase text-[#9E7430] dark:text-[#B8893B] border-b border-[#E6DFD2] dark:border-[#223254]">
                  <tr>
                    <th className="px-4 py-3">Visitor</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Interest</th>
                    <th className="px-4 py-3">Visit Slot</th>
                    <th className="px-4 py-3">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DFD2] dark:divide-[#223254]">
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="px-4 py-3 font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                        {lead.fullName}
                      </td>
                      <td className="px-4 py-3 text-sm tabular-nums">{lead.phone}</td>
                      <td className="px-4 py-3 text-sm">{lead.interestedIn}</td>
                      <td className="px-4 py-3 text-sm">
                        {lead.preferredDay} · {lead.preferredTime}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold uppercase text-[#9E7430] dark:text-[#B8893B]">
                        {lead.source}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
