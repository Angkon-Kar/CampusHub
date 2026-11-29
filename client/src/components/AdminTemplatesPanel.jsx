// client/src/components/AdminTemplatesPanel.jsx
import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Eye, Download, Heart, Trophy, RefreshCw, Search, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiRequest } from '../utils/apiClient';
import { useAuth } from '../hooks/useAuth';
import { TEMPLATES } from '../constants/cvGuide';

const pad = (n) => String(n).padStart(2, '0');
const SORT_OPTIONS = [
  { id: 'views', label: 'Most viewed' },
  { id: 'downloads', label: 'Most downloaded' },
  { id: 'loves', label: 'Most loved' },
  { id: 'id', label: 'Template # (1–22)' },
];

export const AdminTemplatesPanel = () => {
  const { firebaseUser } = useAuth();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('views');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const token = await firebaseUser?.getIdToken().catch(() => undefined);
      const { stats: data = {} } = await apiRequest('/api/templates/stats', { token });
      setStats(data);
    } catch (error) {
      toast.error(error.message || 'Could not load CV template stats.');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const rows = useMemo(
    () =>
      TEMPLATES.map((tpl) => {
        const s = stats[tpl.id] || { views: 0, downloads: 0, loves: 0 };
        return { ...tpl, views: s.views || 0, downloads: s.downloads || 0, loves: s.loves || 0 };
      }),
    [stats]
  );

  const totals = useMemo(() => {
    const totalViews = rows.reduce((sum, r) => sum + r.views, 0);
    const totalDownloads = rows.reduce((sum, r) => sum + r.downloads, 0);
    const totalLoves = rows.reduce((sum, r) => sum + r.loves, 0);
    const topTemplate = [...rows].sort((a, b) => b.views - a.views || b.downloads - a.downloads)[0];
    return { totalViews, totalDownloads, totalLoves, topTemplate };
  }, [rows]);

  const topChart = useMemo(() => [...rows].sort((a, b) => b.views - a.views || b.downloads - a.downloads).slice(0, 8), [rows]);
  const maxViews = Math.max(1, ...topChart.map((r) => r.views));

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? rows.filter((r) => pad(r.id).includes(q) || r.role.toLowerCase().includes(q) || r.degree.toLowerCase().includes(q) || r.layout.toLowerCase().includes(q))
      : rows;
    return [...filtered].sort((a, b) => (sortBy === 'id' ? a.id - b.id : b[sortBy] - a[sortBy] || b.views - a.views || a.id - b.id));
  }, [rows, search, sortBy]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900">CV Templates Analytics</h2>
          <p className="text-sm text-slate-500 mt-0.5">Live views, downloads and loves across all {TEMPLATES.length} templates on /cv-guide.</p>
        </div>
        <button type="button" onClick={fetchStats} disabled={loading} className="btn-secondary !py-2 !text-xs">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500"><span className="text-xs font-semibold uppercase tracking-wide">Total Views</span><Eye size={16} className="text-indigo-500" /></div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">{totals.totalViews}</p>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500"><span className="text-xs font-semibold uppercase tracking-wide">Total Downloads</span><Download size={16} className="text-emerald-500" /></div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">{totals.totalDownloads}</p>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500"><span className="text-xs font-semibold uppercase tracking-wide">Total Loves</span><Heart size={16} className="text-rose-500" /></div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">{totals.totalLoves}</p>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500"><span className="text-xs font-semibold uppercase tracking-wide">Top Template</span><Trophy size={16} className="text-amber-500" /></div>
          <p className="mt-2 text-base font-extrabold text-slate-900 truncate">
            {totals.topTemplate && totals.topTemplate.views > 0 ? `#${pad(totals.topTemplate.id)} ${totals.topTemplate.role}` : 'No opens yet'}
          </p>
          {totals.topTemplate && totals.topTemplate.views > 0 && (
            <p className="text-xs text-slate-500 mt-0.5">{totals.topTemplate.views} views &middot; {totals.topTemplate.downloads} downloads</p>
          )}
        </div>
      </div>

      <section className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Top 8 Most Viewed Templates</h3>
          <span className="text-xs text-slate-400">Views / Downloads</span>
        </div>
        <div className="space-y-3">
          {topChart.map((item, idx) => {
            const pct = Math.round((item.views / maxViews) * 100);
            return (
              <div key={item.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-slate-700 truncate pr-3">
                    <span className="font-mono text-xs text-slate-400 mr-1.5">#{pad(item.id)}</span>
                    {item.role}
                    <span className="text-slate-400 font-normal ml-1.5 hidden sm:inline">({item.degree})</span>
                  </span>
                  <span className="shrink-0 font-semibold text-slate-700 tabular-nums">
                    {item.views} <span className="text-slate-400 font-normal">/ {item.downloads} dl</span>
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(pct, item.views > 0 ? 4 : 0)}%` }}
                    transition={{ duration: 0.5, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search template # or role..." className="input !pl-9 !py-2 !text-sm" />
          </div>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort templates" className="input !py-2 !w-auto !text-sm cursor-pointer">
            {SORT_OPTIONS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">Template Role</th>
                <th className="px-4 py-3 font-semibold hidden md:table-cell">Layout</th>
                <th className="px-4 py-3 font-semibold text-right">Views</th>
                <th className="px-4 py-3 font-semibold text-right">Downloads</th>
                <th className="px-4 py-3 font-semibold text-right">Loves</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-slate-500">{pad(item.id)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      {item.role}
                      {item.featured && <Star size={12} className="text-amber-500 fill-amber-400 shrink-0" title="Featured for CSE" />}
                    </div>
                    <p className="text-xs text-slate-500">{item.degree}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${item.ats ? 'bg-lime-50 text-lime-700 border-lime-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                      {item.ats ? 'ATS-friendly' : 'Two-column'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-800 tabular-nums">{item.views}</td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-700 tabular-nums">{item.downloads}</td>
                  <td className="px-4 py-3 text-right font-semibold text-rose-600 tabular-nums">{item.loves}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </motion.div>
  );
};