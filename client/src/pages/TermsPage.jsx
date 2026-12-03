// client/src/pages/TermsPage.jsx
// Clean, strictly Terms & Conditions page (how-to/usage content moved to /how-to-use and /faq).
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Scale, Copyright, ShieldAlert, HeartHandshake, UserCheck, Mail, ArrowRight } from 'lucide-react';
import { Seo } from '../components/Seo';

const TERMS_SECTIONS = [
  {
    id: 'acceptance',
    number: '01',
    title: 'Acceptance of Terms',
    Icon: Scale,
    points: [
      'By accessing or creating an account on Campus Hub, you agree to comply with these Terms and Conditions and our Privacy Policy.',
      'If you do not agree with any part of these terms, you must stop using the platform.',
    ],
  },
  {
    id: 'copyright',
    number: '02',
    title: 'Intellectual Property & Teacher Permission',
    Icon: Copyright,
    points: [
      'You represent and warrant that any lecture slides, class notes, or PDFs you link to are shared with the permission of the respective faculty member or copyright owner.',
      'Sharing pirated textbooks, paid course materials, or unauthorized copyrighted files is strictly prohibited.',
      'Upon a valid takedown request from a teacher or rights holder, moderators will promptly remove the content and may suspend repeat offenders.',
    ],
  },
  {
    id: 'links',
    number: '03',
    title: 'Prohibited Content & Link Safety',
    Icon: ShieldAlert,
    points: [
      'All submitted links must be public HTTPS URLs pointing directly to legitimate educational or technical material.',
      'Malware, phishing links, IP loggers, adult content, misleading redirects, and harmful shortened links are strictly forbidden.',
      'Submitting malicious or deceptive links results in immediate post removal and permanent account termination.',
    ],
  },
  {
    id: 'free',
    number: '04',
    title: 'Non-Commercial & Free Education Policy',
    Icon: HeartHandshake,
    points: [
      'All resources, courses, and materials shared on Campus Hub must remain 100% free for every student.',
      'Commercial advertising, paid course promotion, paywalled links, or selling study materials are not permitted and will result in account termination.',
    ],
  },
  {
    id: 'accountability',
    number: '05',
    title: 'User Accounts, Moderation & Enforcement',
    Icon: UserCheck,
    points: [
      'You are solely responsible for the accuracy, legality, and safety of the content linked from your account, as well as safeguarding your login credentials.',
      'Campus Hub moderators reserve the right to approve, decline, remove, or suspend any submission or account that violates these terms.',
      'These terms may be updated as the platform evolves; continued use of Campus Hub constitutes acceptance of the updated terms.',
    ],
  },
];

export const TermsPage = () => (
  <div className="relative overflow-hidden">
    <Seo
      title="Terms and Conditions"
      description="Campus Hub Terms and Conditions: copyright and teacher permission, link safety policy, non-commercial free education policy, and account accountability."
      path="/terms"
    />

    {/* Hero */}
    <section className="relative border-b border-slate-200/70 bg-gradient-to-b from-white via-white to-slate-50/70">
      <div className="bg-dots absolute inset-0" aria-hidden="true" />
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-12">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <Scale size={13} /> Legal &amp; Platform Rules
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Terms and Conditions
          </h1>
          <p className="mt-3 text-base text-slate-500 max-w-2xl leading-relaxed">
            Clear rules that keep Campus Hub free, safe, and respectful of teachers, authors, and students.
          </p>

          {/* Quick section jump pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            {TERMS_SECTIONS.map(({ id, number, title }) => (
              <a
                key={id}
                href={`#${id}`}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 transition"
              >
                {number}. {title}
              </a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>

    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-6">
      {TERMS_SECTIONS.map(({ id, number, title, Icon, points }, idx) => (
        <motion.section
          key={id}
          id={id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: idx * 0.05 }}
          className="card p-6 sm:p-7 scroll-mt-24 space-y-4"
        >
          <div className="flex items-center gap-3">
            <span className="grid place-items-center w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0">
              <Icon size={18} />
            </span>
            <div>
              <span className="font-mono text-[11px] font-bold text-slate-400">SECTION {number}</span>
              <h2 className="text-lg font-bold text-slate-900 leading-snug">{title}</h2>
            </div>
          </div>

          <ul className="space-y-2.5 list-disc pl-5 text-sm leading-relaxed text-slate-600 marker:text-indigo-400">
            {points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </motion.section>
      ))}

      {/* Takedown & Contact Box */}
      <section className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900">Copyright Takedown or Legal Inquiries</h2>
          <p className="text-sm text-slate-600">
            Rights holders can submit a removal request via our{' '}
            <Link to="/contact" className="font-semibold text-indigo-600 underline underline-offset-2">
              Contact page
            </Link>{' '}
            with the post URL. Takedown requests are reviewed first.
          </p>
        </div>
        <Link to="/contact" className="btn-secondary shrink-0">
          <Mail size={15} /> Contact us
        </Link>
      </section>

      <div className="pt-2 flex flex-wrap gap-3">
        <Link to="/register" className="btn-primary">
          Create an account <ArrowRight size={15} />
        </Link>
        <Link to="/privacy" className="btn-secondary">
          Privacy Policy
        </Link>
        <Link to="/how-to-use" className="btn-secondary">
          How to use
        </Link>
      </div>
    </div>
  </div>
);