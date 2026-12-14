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
    document.title = `Admin Console | ${COMPANY_INFO.name}`;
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
      setAuthError('Incorrect demo passcode.');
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
        <div className="max-w-md mx-auto px-4 py-16">
          <form
            onSubmit={handleUnlock}
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-4"
          >
            <div className="w-11 h-11 rounded-xl bg-[#E6F0F8] dark:bg-slate-800 flex items-center justify-center text-[#2E3192] dark:text-sky-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#16183D] dark:text-white">
                BH Admin Demo Console
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Client-side demo gate for editing unit statuses, prices, and viewing browser-saved
                inquiries. Passcode configured in <code className="font-mono">siteConfig.ts</code>{' '}
                (default: <code className="font-mono">BH2026</code>).
              </p>
            </div>

            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
              >
                Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Enter passcode..."
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            {authError && <p className="text-sm text-red-600">{authError}</p>}

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#2E3192] hover:bg-[#232675] text-white font-semibold text-sm cursor-pointer"
            >
              Unlock Demo Console
            </button>
          </form>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0369A8] dark:text-sky-400">
              Local Inventory &amp; Lead Manager
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16183D] dark:text-white">
              BH Properties Ltd Console
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Changes save to your browser localStorage. Export JSON to update source code files.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportProjectsJson}
              className="min-h-[42px] px-3.5 rounded-lg bg-[#2E3192] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </button>

            <label className="min-h-[42px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800">
              <Upload className="w-4 h-4" />
              <span>Import JSON</span>
              <input type="file" accept="application/json" onChange={handleImportJson} className="sr-only" />
            </label>

            <button
              type="button"
              onClick={resetProjectsToDefault}
              className="min-h-[42px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        {importFeedback && (
          <p className="text-sm font-medium text-[#0369A8] dark:text-sky-300">{importFeedback}</p>
        )}

        {/* Project Switcher */}
        <div className="flex flex-wrap gap-2">
          {projects.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setActiveSlug(p.slug)}
              className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold transition cursor-pointer ${
                activeSlug === p.slug
                  ? 'bg-[#2E3192] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {p.name} ({p.units.length})
            </button>
          ))}
        </div>

        {/* Unit / Plot Editor Table */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display font-bold text-lg text-[#16183D] dark:text-white">
              {activeProject.name} — Units &amp; Pricing
            </h2>
          </div>

          {activeProject.units.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No units configured for this coming-soon project yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Unit / Plot</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Price (NGN)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {activeProject.units.map((u) => {
                    const tName =
                      activeProject.types.find((t) => t.id === u.typeId)?.name || u.typeId;
                    return (
                      <tr key={u.id}>
                        <td className="px-4 py-2.5 font-mono font-bold">{u.id}</td>
                        <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{tName}</td>
                        <td className="px-4 py-2.5">
                          <select
                            value={u.status}
                            onChange={(e) =>
                              updateUnit(activeProject.slug, u.id, {
                                status: e.target.value as Status,
                              })
                            }
                            style={{ borderLeftColor: STATUS_COLORS[u.status], borderLeftWidth: 4 }}
                            className="min-h-[38px] px-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
                          >
                            <option value="available">Available</option>
                            <option value="reserved">Reserved</option>
                            <option value="sold">Sold</option>
                          </select>
                        </td>
                        <td className="px-4 py-2.5">
                          <input
                            type="number"
                            step={50000}
                            value={u.price}
                            onChange={(e) =>
                              updateUnit(activeProject.slug, u.id, {
                                price: Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-40 min-h-[38px] px-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs tabular-nums"
                          />
                          <span className="ml-2 text-xs text-slate-400 font-mono hidden sm:inline">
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
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-lg text-[#16183D] dark:text-white">
              Saved Site Visit &amp; Referral Leads ({leads.length})
            </h2>
            <button
              type="button"
              onClick={handleExportLeadsCsv}
              disabled={leads.length === 0}
              className="min-h-[38px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Export CSV
            </button>
          </div>
          {leads.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No inquiries submitted in this browser session yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Visitor</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Interest</th>
                    <th className="px-4 py-3">Visit Slot</th>
                    <th className="px-4 py-3">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="px-4 py-2.5 font-medium">{lead.fullName}</td>
                      <td className="px-4 py-2.5 font-mono text-xs">{lead.phone}</td>
                      <td className="px-4 py-2.5 text-xs">{lead.interestedIn}</td>
                      <td className="px-4 py-2.5 text-xs">
                        {lead.preferredDay} · {lead.preferredTime}
                      </td>
                      <td className="px-4 py-2.5 text-xs uppercase font-mono">{lead.source}</td>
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
