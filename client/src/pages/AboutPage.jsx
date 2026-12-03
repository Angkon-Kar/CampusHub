// client/src/pages/AboutPage.jsx
// Clean, dedicated About page (FAQ moved to its own /faq page).
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ShieldCheck,
  UserCircle,
  GraduationCap,
  Building2,
  Mail,
  BookOpen,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';
import { COLLEGES } from '../constants/campus';
import { Seo } from '../components/Seo';

const PILLARS = [
  {
    title: '100% Free Forever',
    text: 'No paywalls, no ads, and no paid course promotions. Every note, question paper, and tool is open to every student.',
    Icon: Sparkles,
    color: 'text-amber-600 bg-amber-50 border-amber-100',
  },
  {
    title: 'Moderated & Safe Links',
    text: 'Every shared link passes automated safety scanning and human moderator review before going live.',
    Icon: ShieldCheck,
    color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  },
  {
    title: 'Built Around Your Syllabus',
    text: 'Resources are organized by college, department, semester, and official subject codes — alongside CGPA and CV tools.',
    Icon: GraduationCap,
    color: 'text-violet-600 bg-violet-50 border-violet-100',
  },
  {
    title: 'Your Student Portfolio',
    text: 'Showcase your articles, projects, and earned contribution badges on your own public /username page.',
    Icon: UserCircle,
    color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
  },
];

export const AboutPage = () => (
  <div className="relative overflow-hidden">
    <Seo
      title="About Campus Hub"
      description={`Campus Hub is a 100% free student-built platform connecting ${COLLEGES.length} affiliated engineering colleges (${COLLEGES.join(', ')}) for notes, questions, projects, and career tools.`}
      path="/about"
    />

    {/* Hero */}
    <section className="relative border-b border-slate-200/70 bg-gradient-to-b from-white via-white to-indigo-50/40">
      <div className="bg-dots absolute inset-0" aria-hidden="true" />
      <div
        className="animate-float-slow absolute -top-24 left-1/2 w-[36rem] h-[18rem] rounded-full bg-gradient-to-r from-indigo-200/40 via-violet-200/35 to-sky-200/35 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-12 sm:pt-18 sm:pb-16 text-center">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
            Built by students, for students
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            One open hub for <span className="text-indigo-600">every engineering campus</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Campus Hub brings together suggestions, previous questions, lecture slides, articles, free courses, and student projects across{' '}
            <span className="font-semibold text-slate-900">{COLLEGES.length} affiliated engineering colleges</span> — without hunting through scattered groups.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/how-to-use" className="btn-primary">
              <BookOpen size={15} /> How to use Campus Hub
            </Link>
            <Link to="/faq" className="btn-secondary">
              <HelpCircle size={15} /> Read FAQ
            </Link>
          </div>
        </motion.div>
      </div>
    </section>

    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-14">
      {/* Core Pillars */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Why we built it</h2>
          <p className="mt-2 text-sm sm:text-base text-slate-500">
            Good study materials disappear fast in chat threads. Campus Hub keeps them structured, searchable, and safe.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {PILLARS.map(({ title, text, Icon, color }, idx) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="card card-hover p-6 flex items-start gap-4"
            >
              <span className={`grid place-items-center w-12 h-12 rounded-2xl border shrink-0 ${color}`}>
                <Icon size={22} />
              </span>
              <div className="space-y-1.5">
                <h3 className="font-bold text-slate-900 text-lg">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Colleges Strip */}
      <section className="card p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Building2 size={18} />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Connected Campuses ({COLLEGES.length})</h2>
            <p className="text-xs sm:text-sm text-slate-500">Click any college to browse resources shared by its students.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          {COLLEGES.map((college) => (
            <Link
              key={college}
              to={`/?college=${encodeURIComponent(college)}`}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-50 text-slate-700 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition"
            >
              {college}
            </Link>
          ))}
        </div>
      </section>

      {/* Contact & Legal Links */}
      <section
        id="contact"
        className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/60 p-8 text-center space-y-4"
      >
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600">
          <Mail size={22} />
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Get in touch</h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
          Have feedback, want to collaborate as a campus moderator, or need to submit a copyright takedown request? Reach out anytime.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/contact" className="btn-primary">
            <Mail size={15} /> Contact Us
          </Link>
          <Link to="/register" className="btn-secondary">
            Create an account <ArrowRight size={15} />
          </Link>
        </div>
        <div className="pt-4 flex flex-wrap justify-center gap-5 text-xs font-medium text-slate-500">
          <Link to="/terms" className="hover:text-indigo-600 underline underline-offset-2">
            Terms &amp; Conditions
          </Link>
          <Link to="/privacy" className="hover:text-indigo-600 underline underline-offset-2">
            Privacy Policy
          </Link>
          <Link to="/faq" className="hover:text-indigo-600 underline underline-offset-2">
            FAQ
          </Link>
        </div>
      </section>
    </div>
  </div>
);