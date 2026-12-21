// client/src/components/AdminCertificatesPanel.jsx
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Award, ExternalLink, Copy, Check, Ban, RotateCcw, Loader2, PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { apiRequest } from '../utils/apiClient';

const PUBLIC_SITE = 'https://thecampushub.vercel.app';

export const AdminCertificatesPanel = ({ staffMembers = [] }) => {
  const { firebaseUser } = useAuth();
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  const [form, setForm] = useState({
    username: '',
    roleTitle: 'Campus Lead & Content Moderator',
    tenureText: '1 Semester (3+ Months)',
    forceOverride: false,
    allowRenewal: false,
  });

  const loadCerts = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await apiRequest('/api/certificates', { token });
      setCerts(res.certificates || []);
    } catch (err) {
      toast.error(err.message || 'Could not load certificates.');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    loadCerts();
  }, [loadCerts]);

  const handleIssue = async (e) => {
    e.preventDefault();
    const cleanUsername = form.username.trim().replace(/^@/, '').toLowerCase();
    if (!cleanUsername) return toast.error('Enter a username to issue a certificate.');

    setSubmitting(true);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await apiRequest('/api/certificates/issue', {
        method: 'POST',
        token,
        body: {
          username: cleanUsername,
          roleTitle: form.roleTitle.trim(),
          tenureText: form.tenureText.trim(),
          forceOverride: form.forceOverride,
          allowRenewal: form.allowRenewal,
        },
      });
      toast.success(res.message || 'Certificate issued!');
      setForm((prev) => ({ ...prev, username: '', forceOverride: false, allowRenewal: false }));
      await loadCerts();
    } catch (err) {
      toast.error(err.message || 'Failed to issue certificate.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleRevoke = async (cert) => {
    try {
      const token = await firebaseUser.getIdToken();
      const nextRevoked = !cert.revoked;
      const res = await apiRequest(`/api/certificates/${cert.certificateId}/revoke`, {
        method: 'PATCH',
        token,
        body: {
          revoked: nextRevoked,
          reason: nextRevoked ? 'Revoked by administrator' : '',
        },
      });
      toast.success(res.message || 'Updated certificate status.');
      await loadCerts();
    } catch (err) {
      toast.error(err.message || 'Could not update certificate.');
    }
  };

  const handleCopy = async (certId) => {
    try {
      await navigator.clipboard.writeText(`${PUBLIC_SITE}/verify/${certId}`);
      setCopiedId(certId);
      toast.success('Verify link copied!');
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      toast.error('Copy failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Issue Certificate Form */}
      <section className="card p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Award size={18} className="text-amber-500" /> Issue New Certificate
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Automatically counts real moderated approvals &amp; approved posts, generates a unique ID, and publishes the
            QR verification page.
          </p>
        </div>

        <form onSubmit={handleIssue} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Username</label>
              <input
                type="text"
                list="staff-usernames"
                value={form.username}
                onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                placeholder="e.g. tahsin2223"
                className="input"
                required
              />
              <datalist id="staff-usernames">
                {staffMembers.map((m) => (
                  <option key={m.username} value={m.username}>
                    {m.fullName} ({m.college} · {m.role})
                  </option>
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Role Title</label>
              <input
                type="text"
                value={form.roleTitle}
                onChange={(e) => setForm((p) => ({ ...p, roleTitle: e.target.value }))}
                placeholder="Campus Lead & Content Moderator"
                className="input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Tenure Text</label>
              <input
                type="text"
                value={form.tenureText}
                onChange={(e) => setForm((p) => ({ ...p, tenureText: e.target.value }))}
                placeholder="1 Semester (3+ Months)"
                className="input"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-slate-600">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.forceOverride}
                  onChange={(e) => setForm((p) => ({ ...p, forceOverride: e.target.checked }))}
                  className="rounded border-slate-300 text-indigo-600"
                />
                Override 15-post minimum
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.allowRenewal}
                  onChange={(e) => setForm((p) => ({ ...p, allowRenewal: e.target.checked }))}
                  className="rounded border-slate-300 text-indigo-600"
                />
                Allow renewal (if already issued)
              </label>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary !py-2 text-sm">
              {submitting ? <Loader2 size={15} className="animate-spin" /> : <PlusCircle size={15} />}
              {submitting ? 'Issuing...' : 'Issue Certificate'}
            </button>
          </div>
        </form>
      </section>

      {/* Issued Certificates Table */}
      <section className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">
            Issued Certificates ({certs.length})
          </h3>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
            <Loader2 size={16} className="animate-spin" /> Loading certificates...
          </div>
        ) : certs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No certificates issued yet. Use the form above to generate your first one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4 font-semibold">Certificate ID</th>
                  <th className="py-3 px-4 font-semibold">Recipient</th>
                  <th className="py-3 px-4 font-semibold">Posts</th>
                  <th className="py-3 px-4 font-semibold">Issued</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certs.map((cert) => (
                  <tr key={cert.certificateId} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900">
                      {cert.certificateId}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{cert.recipientName}</p>
                      <p className="text-xs text-slate-500">
                        @{cert.username} &middot; {cert.college} &middot; {cert.department}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      <span className="font-bold text-slate-900">{cert.resourcesCount}</span>{' '}
                      <span className="text-slate-400">
                        ({cert.moderatedCount || 0} mod / {cert.authoredCount || 0} post)
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {new Date(cert.issuedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          cert.revoked
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {cert.revoked ? 'Revoked' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/verify/${cert.certificateId}`}
                          target="_blank"
                          title="Open certificate verification page"
                          className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
                        >
                          <ExternalLink size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleCopy(cert.certificateId)}
                          title="Copy verify URL"
                          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                        >
                          {copiedId === cert.certificateId ? (
                            <Check size={15} className="text-emerald-600" />
                          ) : (
                            <Copy size={15} />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleRevoke(cert)}
                          title={cert.revoked ? 'Reinstate certificate' : 'Revoke certificate'}
                          className={`p-2 rounded-lg transition cursor-pointer ${
                            cert.revoked
                              ? 'text-emerald-600 hover:bg-emerald-50'
                              : 'text-rose-600 hover:bg-rose-50'
                          }`}
                        >
                          {cert.revoked ? <RotateCcw size={15} /> : <Ban size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};