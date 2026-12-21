// client/src/components/CertificateCard.jsx
import { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { toPng } from 'html-to-image';
import { Download, Award, ShieldCheck, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const LinkedinIcon = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const PUBLIC_SITE = 'https://thecampushub.vercel.app';

export const CertificateCard = ({ cert }) => {
  const certRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const issuedDate = new Date(cert.issuedAt);
  const verifyUrl = `${PUBLIC_SITE}/verify/${cert.certificateId}`;
  const formattedDate = issuedDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    `${cert.roleTitle} — ${cert.department}`
  )}&organizationName=${encodeURIComponent('Campus Hub')}&issueYear=${issuedDate.getFullYear()}&issueMonth=${
    issuedDate.getMonth() + 1
  }&certUrl=${encodeURIComponent(verifyUrl)}&certId=${encodeURIComponent(cert.certificateId)}`;

  const handleDownload = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(certRef.current, {
        cacheBust: true,
        pixelRatio: 3, // Crisp 3x resolution for LinkedIn & print
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `${cert.certificateId}-${cert.username}.png`;
      link.href = dataUrl;
      link.click();
      toast.success('Certificate PNG downloaded!');
    } catch {
      toast.error('Could not generate image. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      toast.success('Verification link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy link.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Scrollable wrapper keeps layout intact on mobile screens */}
      <div className="overflow-x-auto pb-2">
        <div
          ref={certRef}
          className="relative w-[900px] h-[620px] mx-auto bg-white border-[10px] border-[#132544] p-7 flex flex-col justify-between select-none text-[#132544] shadow-xl"
        >
          {/* Inner gold frame */}
          <div className="w-full h-full border-2 border-[#d4a024] px-12 py-8 flex flex-col justify-between relative">
            {/* Corner brackets */}
            <div className="absolute top-0 left-0 w-10 h-10 border-t-8 border-l-8 border-[#132544]" />
            <div className="absolute top-0 right-0 w-10 h-10 border-t-8 border-r-8 border-[#132544]" />
            <div className="absolute bottom-0 left-0 w-10 h-10 border-b-8 border-l-8 border-[#132544]" />
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-8 border-r-8 border-[#132544]" />

            {/* Top Brand & Heading */}
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 text-lg font-extrabold tracking-widest uppercase text-[#132544]">
                <Award className="text-[#d4a024]" size={24} />
                <span>Campus Hub</span>
              </div>
              <h2 className="text-4xl font-black tracking-wide uppercase text-[#132544]">
                Certificate of Leadership
              </h2>
              <div className="w-80 h-[3px] bg-[#d4a024] mx-auto rounded-full" />
            </div>

            {/* Recipient Block */}
            <div className="text-center space-y-3 my-auto">
              <p className="text-xs font-semibold tracking-[0.22em] text-slate-500 uppercase">
                This certificate is proudly presented to
              </p>

              <p className="text-4xl font-bold text-[#132544] border-b-2 border-slate-300 inline-block px-10 pb-2">
                {cert.recipientName}
              </p>

              <div className="pt-1 space-y-1">
                <p className="text-xl font-bold text-[#1e3a6d]">
                  {cert.roleTitle} &mdash; {cert.department}
                </p>
                <p className="text-sm font-medium text-slate-600">
                  {cert.college} &bull; {cert.tenureText}
                </p>
              </div>

              <p className="max-w-2xl mx-auto text-xs leading-relaxed text-slate-600 pt-2">
                In recognition of dedicated voluntary leadership and successfully curating &amp; moderating{' '}
                <span className="font-bold text-[#132544]">{cert.resourcesCount}+ verified academic resources</span>{' '}
                for engineering students across the 6 DU Technology Unit affiliated colleges.
              </p>
            </div>

            {/* Signatures & Seal */}
            <div className="grid grid-cols-3 items-end pt-2">
              <div className="text-center">
                <p
                  className="text-4xl text-[#132544] leading-none mb-1.5 pr-1"
                  style={{ fontFamily: "'Dancing Script', cursive" }}
                >
                  Angkon Kar
                </p>
                <div className="border-t border-slate-400 pt-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider">Founder</p>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="w-24 h-24 rounded-full border-4 border-[#d4a024] bg-amber-50/70 flex flex-col items-center justify-center text-center shadow-inner">
                  <ShieldCheck className="text-[#d4a024]" size={26} />
                  <span className="text-[9px] font-extrabold tracking-wider uppercase text-[#132544] mt-0.5">
                    VERIFIED
                  </span>
                  <span className="text-[9px] font-bold text-[#b8860b]">{issuedDate.getFullYear()}</span>
                </div>
              </div>

              <div className="text-center">
                <p className="text-sm font-semibold text-[#132544] mb-2.5">{formattedDate}</p>
                <div className="border-t border-slate-400 pt-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider">Date of Issuance</p>
                </div>
              </div>
            </div>


            {/* Footer Verification Strip + Real QR */}
            <div className="flex items-center justify-center gap-4 pt-3 text-xs text-slate-700">
              <span className="font-mono font-semibold">ID: {cert.certificateId}</span>
              <QRCodeSVG value={verifyUrl} size={42} bgColor="#ffffff" fgColor="#132544" />
              <span>
                Verify at{' '}
                <strong className="text-[#132544]">
                  thecampushub.vercel.app/verify/{cert.certificateId}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleCopyLink}
          className="btn-secondary !py-2.5 text-sm"
        >
          {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
          {copied ? 'Copied' : 'Copy verify link'}
        </button>

        <a
          href={linkedInUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2] text-white text-sm font-semibold hover:bg-[#004182] transition shadow-xs"
        >
          <LinkedinIcon size={16} /> Add to LinkedIn
        </a>

        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="btn-primary !py-2.5 text-sm"
        >
          <Download size={16} />
          {downloading ? 'Generating PNG...' : 'Download PNG'}
        </button>
      </div>
    </div>
  );
};