// client/src/pages/VerifyCertificatePage.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, ExternalLink, Loader2 } from 'lucide-react';
import { apiRequest } from '../utils/apiClient';
import { Seo } from '../components/Seo';
import { CertificateCard } from '../components/CertificateCard';

export const VerifyCertificatePage = () => {
  const { certId } = useParams();
  const [state, setState] = useState({ loading: true, valid: false, certificate: null, error: '' });

  useEffect(() => {
    let cancelled = false;
    const verify = async () => {
      try {
        const res = await apiRequest(`/api/certificates/verify/${encodeURIComponent(certId || '')}`);
        if (!cancelled) {
          setState({
            loading: false,
            valid: Boolean(res.valid),
            certificate: res.certificate || null,
            error: '',
          });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            loading: false,
            valid: false,
            certificate: null,
            error: err.message || 'Certificate not found.',
          });
        }
      }
    };
    verify();
    return () => {
      cancelled = true;
    };
  }, [certId]);

  if (state.loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 flex flex-col items-center gap-3 text-slate-500">
        <Loader2 className="animate-spin text-indigo-600" size={28} />
        <p className="text-sm font-medium">Verifying credential...</p>
      </div>
    );
  }

  if (!state.certificate || !state.valid) {
    const isRevoked = Boolean(state.certificate?.revoked);
    return (
      <div className="max-w-xl mx-auto my-16 px-4">
        <Seo title="Verify Certificate" path={`/verify/${certId}`} />
        <div className="card p-8 text-center space-y-3 border-rose-200/80">
          <XCircle className="mx-auto text-rose-500" size={44} />
          <h1 className="text-xl font-bold text-slate-900">
            {isRevoked ? 'Revoked Certificate' : 'Invalid Certificate'}
          </h1>
          <p className="text-sm text-slate-600">
            {isRevoked
              ? `Certificate ${state.certificate.certificateId} has been revoked${
                  state.certificate.revokedReason ? `: ${state.certificate.revokedReason}` : '.'
                }`
              : `We could not verify certificate ID "${certId}".`}
          </p>
          <div className="pt-2">
            <Link to="/moderators" className="btn-secondary !py-2 text-sm">
              Learn about the Moderator Program
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { certificate } = state;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Seo
        title={`Verified Certificate — ${certificate.recipientName}`}
        description={`Official Campus Hub leadership credential (${certificate.certificateId}) issued to ${certificate.recipientName} (${certificate.college}).`}
        path={`/verify/${certificate.certificateId}`}
      />

      {/* Verified Banner */}
      <div className="card p-5 border-emerald-200 bg-emerald-50/70 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="text-emerald-600 shrink-0" size={28} />
          <div>
            <h1 className="text-base font-bold text-emerald-950">Verified Official Credential</h1>
            <p className="text-xs sm:text-sm text-emerald-800">
              Issued to <strong>{certificate.recipientName}</strong> ({certificate.college}) &bull; ID:{' '}
              <span className="font-mono font-semibold">{certificate.certificateId}</span>
            </p>
          </div>
        </div>
        <Link to={`/${certificate.username}`} className="btn-secondary !py-1.5 text-xs sm:text-sm">
          View Contributor Profile <ExternalLink size={14} />
        </Link>
      </div>

      {/* Certificate Preview + Actions */}
      <CertificateCard cert={certificate} />
    </div>
  );
};