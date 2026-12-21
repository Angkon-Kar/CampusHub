// client/src/pages/CommunityPage.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Trophy,
  Sparkles,
  BookOpen,
  Eye,
  Heart,
  PlusCircle,
  Layers,
  ArrowUpRight,
  Building2,
} from 'lucide-react';
import { apiRequest } from '../utils/apiClient';
import { Seo } from '../components/Seo';
import { Avatar } from '../components/Avatar';
import { Bone } from '../components/Skeletons';
import { COLLEGES } from '../constants/campus';

const DEPARTMENTS = ['CSE', 'EEE', 'CE', 'ME'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

const RANK_STYLES = [
  {
    ring: 'ring-amber-300/80 border-amber-200 bg-gradient-to-br from-amber-50/80 via-white to-white',
    badge: 'bg-amber-500 text-white shadow-sm shadow-amber-500/30',
    label: '#1 Top Contributor',
  },
  {
    ring: 'ring-slate-300/80 border-slate-200 bg-gradient-to-br from-slate-50/90 via-white to-white',
    badge: 'bg-slate-600 text-white shadow-sm shadow-slate-500/20',
    label: '#2 Contributor',
  },
  {
    ring: 'ring-orange-300/70 border-orange-200 bg-gradient-to-br from-orange-50/70 via-white to-white',
    badge: 'bg-orange-500 text-white shadow-sm shadow-orange-500/25',
    label: '#3 Contributor',
  },
];

const formatCount = (n = 0) => Number(n).toLocaleString();

export const CommunityPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await apiRequest('/api/posts/community-stats');
        if (!cancelled) setStats(res);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load community stats.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const gapMap = new Map(
    (stats?.contentGap || []).map((row) => [`${row.department}-${row.semester}`, row.count])
  );
  const emptySlots = DEPARTMENTS.reduce(
    (acc, d) => acc + SEMESTERS.filter((s) => (gapMap.get(`${d}-${s}`) || 0) === 0).length,
    0
  );

  const contributors = stats?.topContributors || [];
  const podium = contributors.slice(0, 3);
  const restContributors = contributors.slice(3);

  const collegeMap = new Map(
    (stats?.collegeStats || []).map((c) => [c.college, c])
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <Seo
        title="Community & Content Gaps"
        description="Meet top student contributors and see which DU Tech Unit engineering semesters still need study notes, slides, and past questions."
        path="/community"
      />

      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/90 via-white to-sky-50/70 p-6 sm:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100/80 text-indigo-700 text-xs font-semibold">
              <Sparkles size={13} /> Community Impact &amp; Missing Notes
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Built together by engineering students
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              See who&apos;s helping the most classmates across all six campuses, and spot any semester with{' '}
              <span className="font-semibold text-rose-600">0 study notes</span> so you can fill the gap in seconds.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="rounded-2xl bg-white/90 border border-slate-200/80 px-4 py-3 text-center shadow-xs">
              <p className="text-xl sm:text-2xl font-extrabold text-indigo-600">
                {loading ? '—' : formatCount(stats?.totals?.totalApprovedPosts)}
              </p>
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5">Live resources</p>
            </div>
            <div className="rounded-2xl bg-white/90 border border-slate-200/80 px-4 py-3 text-center shadow-xs">
              <p className="text-xl sm:text-2xl font-extrabold text-emerald-600">
                {loading ? '—' : formatCount(stats?.totals?.totalStudentsHelped)}
              </p>
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5">Total reads</p>
            </div>
            <div className="rounded-2xl bg-white/90 border border-slate-200/80 px-4 py-3 text-center shadow-xs">
              <p className="text-xl sm:text-2xl font-extrabold text-rose-600">
                {loading ? '—' : `${emptySlots}/32`}
              </p>
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5">Empty semesters</p>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Top Contributors Leaderboard */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Trophy size={22} className="text-amber-500" /> Best Contributors
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Ranked by approved resources shared, love reacts, and students helped.
            </p>
          </div>
          <Link to="/create-post" className="btn-primary !py-2 !px-4 text-sm">
            <PlusCircle size={15} /> Share a resource
          </Link>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card p-5 space-y-3">
                <Bone className="h-5 w-24" />
                <div className="flex items-center gap-3">
                  <Bone className="w-12 h-12 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Bone className="h-4 w-32" />
                    <Bone className="h-3 w-20" />
                  </div>
                </div>
                <Bone className="h-8 w-full" />
              </div>
            ))}
          </div>
        ) : contributors.length === 0 ? (
          <div className="card p-8 text-center text-sm text-slate-500">
            No approved contributions yet. Be the first to share notes!
          </div>
        ) : (
          <>
            {/* Top 3 Podium */}
            <div className="grid md:grid-cols-3 gap-4">
              {podium.map((user, idx) => {
                const style = RANK_STYLES[idx] || RANK_STYLES[2];
                return (
                  <motion.div
                    key={user._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                  >
                    <Link
                      to={`/${user.username}`}
                      className={`block card p-5 ring-1 transition hover:-translate-y-0.5 hover:shadow-md ${style.ring}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${style.badge}`}>
                          <Trophy size={11} /> {style.label}
                        </span>
                        <ArrowUpRight size={16} className="text-slate-400" />
                      </div>

                      <div className="flex items-center gap-3.5">
                        <Avatar user={user} className="w-12 h-12 shrink-0 ring-2 ring-white shadow-xs" />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{user.fullName}</p>
                          <p className="text-xs text-slate-500 truncate">
                            @{user.username} &middot; {user.college} &middot; {user.department}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-slate-100 text-center">
                        <div>
                          <p className="text-sm font-extrabold text-slate-900 flex items-center justify-center gap-1">
                            <BookOpen size={13} className="text-indigo-500" /> {formatCount(user.approvedPosts)}
                          </p>
                          <p className="text-[11px] text-slate-500">Posts</p>
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-slate-900 flex items-center justify-center gap-1">
                            <Eye size={13} className="text-emerald-500" /> {formatCount(user.studentsHelped)}
                          </p>
                          <p className="text-[11px] text-slate-500">Reads</p>
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-slate-900 flex items-center justify-center gap-1">
                            <Heart size={13} className="text-rose-500" /> {formatCount(user.totalLoves)}
                          </p>
                          <p className="text-[11px] text-slate-500">Loves</p>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Ranks #4 - #12 */}
            {restContributors.length > 0 && (
              <div className="card overflow-hidden">
                <div className="divide-y divide-slate-100">
                  {restContributors.map((user, idx) => (
                    <Link
                      key={user._id}
                      to={`/${user.username}`}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50/80 transition"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="w-7 text-sm font-bold text-slate-400 text-center">#{idx + 4}</span>
                        <Avatar user={user} className="w-9 h-9 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{user.fullName}</p>
                          <p className="text-xs text-slate-500 truncate">
                            @{user.username} &middot; {user.college} &middot; {user.department}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-5 text-xs sm:text-sm text-slate-600">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                          <BookOpen size={14} className="text-indigo-500" /> {formatCount(user.approvedPosts)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Eye size={14} className="text-emerald-500" /> {formatCount(user.studentsHelped)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Heart size={14} className="text-rose-500" /> {formatCount(user.totalLoves)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Interactive Content Gap Matrix */}
      <section className="card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Layers size={20} className="text-indigo-600" /> Semester Content Gap
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Click any <span className="font-semibold text-rose-600">0</span> cell to upload notes directly for that
              department &amp; semester, or click a filled cell to browse existing resources.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> 0 (Needs notes)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> 1&ndash;2
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> 3+
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[540px]">
            <thead>
              <tr className="text-slate-500 border-b border-slate-200">
                <th className="py-2.5 pr-3 text-left font-semibold">Dept</th>
                {SEMESTERS.map((s) => (
                  <th key={s} className="py-2.5 px-2 text-center font-semibold">
                    Sem {s}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DEPARTMENTS.map((dept) => (
                <tr key={dept}>
                  <td className="py-3 pr-3 font-bold text-slate-900">{dept}</td>
                  {SEMESTERS.map((sem) => {
                    const count = gapMap.get(`${dept}-${sem}`) || 0;
                    const isEmpty = count === 0;
                    const cellStyle = isEmpty
                      ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 hover:border-rose-300'
                      : count <= 2
                      ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100';

                    const targetUrl = isEmpty
                      ? `/create-post?department=${dept}&semester=${sem}`
                      : `/?department=${dept}&semester=${sem}`;

                    return (
                      <td key={sem} className="py-2.5 px-1.5 text-center">
                        <Link
                          to={targetUrl}
                          title={
                            isEmpty
                              ? `Share ${dept} Semester ${sem} notes`
                              : `Browse ${count} ${dept} Semester ${sem} resource${count > 1 ? 's' : ''}`
                          }
                          className={`inline-flex items-center justify-center gap-1 min-w-10 px-2.5 py-1.5 rounded-xl border font-semibold transition ${cellStyle}`}
                        >
                          {isEmpty ? (
                            <>
                              <PlusCircle size={12} /> 0
                            </>
                          ) : (
                            count
                          )}
                        </Link>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Campus Contributions Strip */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Building2 size={18} className="text-indigo-600" /> Resources by Campus
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {COLLEGES.map((code) => {
            const info = collegeMap.get(code) || { posts: 0, views: 0 };
            return (
              <Link
                key={code}
                to={`/?college=${encodeURIComponent(code)}`}
                className="card p-4 hover:border-indigo-300 hover:bg-indigo-50/30 transition"
              >
                <p className="text-sm font-extrabold text-slate-900">{code}</p>
                <p className="text-xs text-slate-500 mt-1">
                  <span className="font-semibold text-indigo-600">{formatCount(info.posts)}</span> posts &middot;{' '}
                  {formatCount(info.views)} reads
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};