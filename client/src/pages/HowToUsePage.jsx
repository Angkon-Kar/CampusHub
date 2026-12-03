// client/src/pages/HowToUsePage.jsx
// Clean, step-by-step visual guide on how to use Campus Hub (/how-to-use).
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Search,
  LockOpen,
  UploadCloud,
  CheckCircle2,
  Calculator,
  ListChecks,
  FileText,
  ScanSearch,
  Smartphone,
  Bell,
  ArrowRight,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { Seo } from '../components/Seo';

const STEPS = [
  {
    step: '01',
    title: 'Find notes, slides & past questions',
    subtitle: 'Filter by College, Department, Semester, Subject & Tags',
    Icon: Search,
    accent: 'from-indigo-500 to-violet-500',
    softBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    points: [
      'Open the home Resource Hub and pick a category tab (Notes & slides, Article, Free course, or Project).',
      'Use the cascading filters: select your Department first, then Semester, then the exact Subject code.',
      'Click one or more #tags (up to 5) or type a topic/course code in the search bar for instant results.',
    ],
  },
  {
    step: '02',
    title: 'Create a free account to unlock downloads & previews',
    subtitle: 'Browsing is open to everyone — downloads & previews need a free login',
    Icon: LockOpen,
    accent: 'from-emerald-500 to-teal-500',
    softBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    points: [
      'Sign up with Google or Email/Password and complete your college, department, and username.',
      'If you register with Email/Password, click the verification link sent to your inbox (check Spam if needed).',
      'Once signed in, open any post to preview Drive PDFs directly on the post page or click "Download or open".',
    ],
  },
  {
    step: '03',
    title: 'Share your own notes or projects (Google Drive guide)',
    subtitle: 'Every link is scanned automatically and reviewed by a moderator',
    Icon: UploadCloud,
    accent: 'from-amber-500 to-orange-500',
    softBg: 'bg-amber-50 text-amber-600 border-amber-100',
    points: [
      'Upload your PDF/slides/folder to Google Drive → Right-click → Share → set General access to "Anyone with the link" (Viewer) → Copy link.',
      'Go to "Share a resource" (/create-post), pick your Department, Semester & Subject (for notes/slides), add up to 5 tags, and paste the link.',
      'Wait for the green "Verified" check, then submit. Track approval or moderator feedback anytime under Profile → My post status.',
    ],
  },
  {
    step: '04',
    title: 'Install Campus Hub as an app & enable alerts',
    subtitle: 'Works offline for CGPA & Syllabus Tracker + instant approval notifications',
    Icon: Smartphone,
    accent: 'from-sky-500 to-indigo-500',
    softBg: 'bg-sky-50 text-sky-600 border-sky-100',
    points: [
      'On Android Chrome or Desktop Chrome/Edge, tap "Install App" in the footer (or Chrome 3-dot menu → Install app) to add it to your home screen.',
      'Go to your Profile → Security and email → Enable Browser Notifications to get alerted the moment your post is approved.',
      'Use the 3-dot menu on any post card to share the link with classmates or report a broken link.',
    ],
  },
];

const TOOLS = [
  {
    title: 'Syllabus Tracker',
    desc: 'Browse department-wise semester syllabi and track completed topics offline.',
    to: '/syllabus',
    Icon: ListChecks,
    color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
  },
  {
    title: 'CGPA Calculator',
    desc: 'Calculate semester GPA, cumulative CGPA, and target grades using DU grading.',
    to: '/cgpa',
    Icon: Calculator,
    color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  },
  {
    title: 'CV Guide & 22 Templates',
    desc: 'Fresh-graduate ATS-friendly and two-column CV templates ready to preview and download.',
    to: '/cv-guide',
    Icon: FileText,
    color: 'text-violet-600 bg-violet-50 border-violet-100',
  },
  {
    title: 'Resume ATS Checker',
    desc: 'Upload your CV PDF in the browser to get an instant ATS score and improvement tips.',
    to: '/resume-checker',
    Icon: ScanSearch,
    color: 'text-amber-600 bg-amber-50 border-amber-100',
  },
];

export const HowToUsePage = () => (
  <div className="relative overflow-hidden">
    <Seo
      title="How to Use Campus Hub"
      description="Step-by-step guide to finding notes, unlocking downloads, sharing public Google Drive links, using free student tools, and installing Campus Hub."
      path="/how-to-use"
    />

    {/* Hero */}
    <section className="relative border-b border-slate-200/70 bg-gradient-to-b from-white via-white to-indigo-50/40">
      <div className="bg-dots absolute inset-0" aria-hidden="true" />
      <div
        className="animate-float-slow absolute -top-24 left-1/2 w-[36rem] h-[18rem] rounded-full bg-gradient-to-r from-indigo-200/40 via-violet-200/35 to-sky-200/35 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-12 sm:pt-16 sm:pb-14 text-center">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
            <BookOpen size={13} /> Quick Start Guide
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
            How to Use <span className="text-indigo-600">Campus Hub</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Everything you need to find verified notes, share Google Drive resources safely, and get the most out of every free student tool in 4 simple steps.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary">
              Explore resources <ArrowRight size={15} />
            </Link>
            <Link to="/create-post" className="btn-secondary">
              <UploadCloud size={15} /> Share a resource
            </Link>
            <Link to="/faq" className="btn-secondary">
              <HelpCircle size={15} /> Read FAQ
            </Link>
          </div>
        </motion.div>
      </div>
    </section>

    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      {/* 4 Step Cards */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Step-by-step workflow</h2>
          <p className="text-sm text-slate-500">Follow these four steps to browse, download, and contribute smoothly.</p>
        </div>

        <div className="space-y-5">
          {STEPS.map(({ step, title, subtitle, Icon, accent, softBg, points }, idx) => (
            <motion.article
              key={step}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="card card-hover relative overflow-hidden p-6 sm:p-7"
            >
              <span className={`pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${accent}`} />
              <div className="flex flex-col sm:flex-row sm:items-start gap-5 pl-2">
                <div className="flex items-center gap-3 sm:flex-col sm:items-center shrink-0">
                  <span className={`grid place-items-center w-12 h-12 rounded-2xl border ${softBg}`}>
                    <Icon size={22} />
                  </span>
                  <span className="font-mono text-xs font-extrabold tracking-wider text-slate-400">STEP {step}</span>
                </div>

                <div className="space-y-3 min-w-0 flex-1">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900">{title}</h3>
                    <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
                  </div>
                  <ul className="space-y-2.5 pt-1">
                    {points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed">
                        <CheckCircle2 size={16} className="text-indigo-500 mt-0.5 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Free Tools Grid */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Built-in free student tools</h2>
          <p className="text-sm text-slate-500">All tools are 100% free and run right in your browser.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TOOLS.map(({ title, desc, to, Icon, color }) => (
            <Link key={to} to={to} className="group card card-hover p-5 flex items-start gap-4">
              <span className={`grid place-items-center w-11 h-11 rounded-xl border shrink-0 ${color}`}>
                <Icon size={20} />
              </span>
              <div className="space-y-1 min-w-0">
                <h3 className="font-bold text-slate-900 group-hover:text-indigo-700 transition-colors inline-flex items-center gap-1.5">
                  {title} <ExternalLink size={13} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom Help Banner */}
      <section className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/60 p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
            <Bell size={13} /> Still stuck on something?
          </p>
          <h2 className="text-xl font-extrabold text-slate-900">Check our Frequently Asked Questions</h2>
          <p className="text-sm text-slate-600">
            Answers for link verification errors, moderation timing, email verification, and copyright takedowns.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to="/faq" className="btn-primary">
            Open FAQ <ArrowRight size={15} />
          </Link>
          <Link to="/terms" className="btn-secondary">
            Terms &amp; rules
          </Link>
        </div>
      </section>
    </div>
  </div>
);