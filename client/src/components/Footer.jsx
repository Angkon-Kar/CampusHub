// client/src/components/Footer.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { COLLEGES, POST_TYPES } from '../constants/campus';
import { scrollToTop } from '../utils/scrollToTop';
import { Brand } from './Brand';
import { InstallAppButton } from './InstallAppButton';

// Drop optional PNG logos into client/public/colleges/ (simt.png, mec.png, fec.png, bec.png, niter.png, shec.png).
// If a PNG is missing, a clean college monogram badge is shown automatically.
const COLLEGE_BADGES = [
  { code: 'SIMT', logo: '/colleges/simt.png', accent: 'from-indigo-500 to-violet-500' },
  { code: 'MEC', logo: '/colleges/mec.png', accent: 'from-sky-500 to-indigo-500' },
  { code: 'FEC', logo: '/colleges/fec.png', accent: 'from-emerald-500 to-teal-500' },
  { code: 'BEC', logo: '/colleges/bec.png', accent: 'from-amber-500 to-orange-500' },
  { code: 'NITER', logo: '/colleges/niter.png', accent: 'from-rose-500 to-pink-500' },
  { code: 'SHEC', logo: '/colleges/shec.png', accent: 'from-violet-500 to-fuchsia-500' },
].filter(({ code }) => COLLEGES.includes(code));

const CollegeLogoChip = ({ code, logo, accent }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Link
      to={`/?college=${encodeURIComponent(code)}`}
      onClick={scrollToTop}
      title={`Browse ${code} resources`}
      className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50/90 border border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/60 transition shrink-0"
    >
      {!imgFailed ? (
        <img
          src={logo}
          alt={`${code} logo`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-6 h-6 rounded-md object-contain bg-white p-0.5 border border-slate-100"
        />
      ) : (
        <span
          className={`grid place-items-center w-6 h-6 rounded-md bg-gradient-to-br ${accent} text-white text-[10px] font-extrabold tracking-tight`}
        >
          {code.slice(0, 2)}
        </span>
      )}
      <span className="text-xs font-bold text-slate-700 group-hover:text-indigo-700 transition-colors">
        {code}
      </span>
    </Link>
  );
};

const FooterHeading = ({ children }) => (
  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3.5">{children}</h4>
);

const FooterLink = ({ to, state, children }) => (
  <Link
    to={to}
    state={state}
    onClick={() => {
      if (!to.includes('#')) scrollToTop();
    }}
    className="inline-block py-1 text-sm text-slate-500 hover:text-indigo-600 hover:translate-x-0.5 transition"
  >
    {children}
  </Link>
);

export const Footer = () => {
  const { dbUser } = useAuth();
  // Duplicate once for seamless infinite CSS marquee loop
  const marqueeItems = [...COLLEGE_BADGES, ...COLLEGE_BADGES];

  return (
    <footer className="mt-20 border-t border-slate-200/80 bg-gradient-to-b from-white to-slate-50/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-12">
        {/* Brand + Infinite 6-College Logo Carousel */}
        <div className="col-span-2 lg:col-span-4 space-y-4 lg:pr-6">
          <Brand />
          <p className="text-sm leading-relaxed text-slate-500 max-w-sm">
            One free place for suggestions, previous questions, slides, articles, courses and projects from
            six affiliated engineering colleges.
          </p>
          <p className="text-xs font-medium text-slate-400">100% free. Built by students, for students.</p>

          {/* 6-College Infinite Logo Carousel */}
          <div className="pt-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Connected campuses
            </p>
            <div className="footer-marquee-mask overflow-hidden w-full max-w-sm">
              <div className="footer-marquee-track flex items-center gap-2.5 w-max">
                {marqueeItems.map((item, idx) => (
                  <CollegeLogoChip key={`${item.code}-${idx}`} {...item} />
                ))}
              </div>
            </div>
          </div>

          <div className="pt-1">
            <InstallAppButton variant="footer" />
          </div>
        </div>

        {/* Column 1: Explore */}
        <div className="lg:col-span-2">
          <FooterHeading>Explore</FooterHeading>
          <ul className="space-y-1">
            <li>
              <FooterLink to="/">All resources</FooterLink>
            </li>
            {POST_TYPES.map(({ id, label }) => (
              <li key={id}>
                <FooterLink to={`/?type=${id}`}>{label}</FooterLink>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 2: Student Tools */}
        <div className="lg:col-span-2">
          <FooterHeading>Tools</FooterHeading>
          <ul className="space-y-1">
            <li>
              <FooterLink to="/syllabus">Syllabus tracker</FooterLink>
            </li>
            <li>
              <FooterLink to="/cgpa">CGPA calculator</FooterLink>
            </li>
            <li>
              <FooterLink to="/cv-guide">CV guide &amp; templates</FooterLink>
            </li>
            <li>
              <FooterLink to="/resume-checker">Resume ATS checker</FooterLink>
            </li>
            <li>
              <FooterLink to="/community">Community &amp; gaps</FooterLink>
            </li>
            <li>
              <FooterLink to="/reviews">Student reviews</FooterLink>
            </li>
          </ul>
        </div>

        {/* Column 3: Account (no Admin panel link) */}
        <div className="lg:col-span-2">
          <FooterHeading>Account</FooterHeading>
          <ul className="space-y-1">
            {dbUser ? (
              <>
                <li>
                  <FooterLink to={`/${dbUser.username}`}>My profile</FooterLink>
                </li>
                <li>
                  <FooterLink to={`/${dbUser.username}`} state={{ tab: 'status' }}>
                    My post status
                  </FooterLink>
                </li>
                <li>
                  <FooterLink to={`/${dbUser.username}`} state={{ tab: 'security' }}>
                    Login security
                  </FooterLink>
                </li>
              </>
            ) : (
              <>
                <li>
                  <FooterLink to="/login">Sign in</FooterLink>
                </li>
                <li>
                  <FooterLink to="/register">Create an account</FooterLink>
                </li>
              </>
            )}
            <li>
              <FooterLink to="/create-post">Share a resource</FooterLink>
            </li>
          </ul>
        </div>

        {/* Column 4: Help & Legal (clean, zero duplicates) */}
        <div className="lg:col-span-2">
          <FooterHeading>Help &amp; Legal</FooterHeading>
          <ul className="space-y-1">
            <li>
              <FooterLink to="/how-to-use">How to use</FooterLink>
            </li>
            <li>
              <FooterLink to="/faq">FAQ</FooterLink>
            </li>
            <li>
              <FooterLink to="/about">About us</FooterLink>
            </li>
            <li>
              <FooterLink to="/moderators">Become a moderator</FooterLink>
            </li>
            <li>
              <FooterLink to="/terms">Terms &amp; conditions</FooterLink>
            </li>
            <li>
              <FooterLink to="/privacy">Privacy policy</FooterLink>
            </li>
            <li>
              <FooterLink to="/contact">Contact us</FooterLink>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} Campus Hub. Built for engineering students.</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 bg-white text-slate-600 font-medium hover:border-indigo-300 hover:text-indigo-600 transition cursor-pointer"
          >
            <ArrowUp size={13} /> Back to top
          </button>
        </div>
      </div>
    </footer>
  );
};