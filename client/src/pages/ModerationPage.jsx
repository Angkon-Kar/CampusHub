// client/src/pages/ModerationPage.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Award,
  Clock,
  Users,
  BadgeCheck,
  Network,
  ClipboardCheck,
  Link2Off,
  Layers,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Calendar,
  HeartHandshake,
  Quote,
  Search,
} from 'lucide-react';
import { Seo } from '../components/Seo';
import { COLLEGES } from '../constants/campus';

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


const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] },
  }),
};

const BENEFITS = [
  {
    Icon: Award,
    accent: 'bg-amber-50 text-amber-600 border-amber-200/80',
    title: 'Verifiable Digital Certificate',
    desc: 'Issued upon completing your tenure with a unique Certificate ID (e.g. CH-MOD-2026-004) linked to your Campus Hub profile so anyone can verify it.',
  },
  {
    Icon: LinkedinIcon,
    accent: 'bg-sky-50 text-sky-600 border-sky-200/80',
    title: 'LinkedIn Recommendation',
    desc: 'Active Campus Leads who complete one full semester receive a personalized LinkedIn recommendation highlighting the posts and students they supported.',
  },
  {
    Icon: BadgeCheck,
    accent: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
    title: 'Public Profile Badge & Credit',
    desc: 'Get an official Moderator / Campus Lead badge on your public profile (/<username>) so classmates and recruiters immediately see your contribution.',
  },
  {
    Icon: ShieldCheck,
    accent: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
    title: 'CV-Ready Leadership Title',
    desc: 'Serve as a Campus Lead or Department Moderator for your college (e.g. SIMT, MEC, FEC, BEC, NITER, or SHEC)—real ownership you can talk about in interviews.',
  },
  {
    Icon: Network,
    accent: 'bg-violet-50 text-violet-600 border-violet-200/80',
    title: 'Cross-Campus Network',
    desc: 'Work closely with seniors and juniors across all 6 DU Tech Unit affiliated engineering colleges while organizing shared academic resources.',
  },
  {
    Icon: Sparkles,
    accent: 'bg-rose-50 text-rose-600 border-rose-200/80',
    title: 'Direct Product Input',
    desc: 'Tell us what your campus needs before midterms and finals. Your feedback directly shapes new Campus Hub features and study tools.',
  },
];

const RESPONSIBILITIES = [
  {
    step: '01',
    Icon: ClipboardCheck,
    title: 'Review Pending Posts',
    time: '10–15 min/day',
    desc: 'Verify that submitted Google Drive links are public, titles and subject codes match the syllabus, and there are no duplicates or spam before approving or declining.',
  },
  {
    step: '02',
    Icon: Link2Off,
    title: 'Handle Reported Links',
    time: 'As needed',
    desc: 'Check student reports for broken, expired, or restricted links. Flag issues for removal or replace them with working mirrors when available.',
  },
  {
    step: '03',
    Icon: Layers,
    title: 'Fill Content Gaps',
    time: 'Weekly / Exam season',
    desc: 'Use our public Community & Gaps matrix to spot empty semesters (0 posts) in your department and encourage classmates or seniors to share notes and past questions.',
  },
  {
    step: '04',
    Icon: MessageSquare,
    title: 'Share Campus Feedback',
    time: 'Monthly',
    desc: 'Let the core team know which subjects, lab manuals, or tools students at your college are actively searching for.',
  },
];

const RULES = [
  {
    label: 'Unpaid & Voluntary',
    text: 'Campus Hub is 100% free and student-run with zero ad revenue. This is strictly an unpaid volunteer leadership role—no monetary compensation is offered.',
  },
  {
    label: 'Fixed 1-Semester Tenure',
    text: 'Each moderation term runs for 3 months / 1 semester. You can renew if you enjoy it or step back cleanly with your certificate and recommendation.',
  },
  {
    label: 'Certificate Eligibility',
    text: 'To keep certificates meaningful and fair, you need at least 3 months of active tenure and 15+ posts moderated or contributed.',
  },
  {
    label: '14-Day Inactivity Policy',
    text: 'If you have exams or personal commitments, just let us know. Otherwise, after 14 days without activity, we send a gentle reminder before pausing the role.',
  },
];

export const ModerationPage = () => {
  const navigate = useNavigate();
  const [certQuery, setCertQuery] = useState('');

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    const cleaned = certQuery.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-14">
    <Seo
      title="Become a Moderator & Campus Lead"
      description="Join the volunteer Campus Hub moderation team across 6 DU Tech Unit engineering colleges. Transparent unpaid student-led role with verifiable certificates and LinkedIn recommendations."
      path="/moderators"
    />

    {/* Hero Section */}
    <motion.section
      initial="hidden"
      animate="visible"
      variants={fadeUp}
      className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/90 via-white to-sky-50/70 p-6 sm:p-10 lg:p-12"
    >
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-200/30 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-200/30 blur-3xl pointer-events-none" />

      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-semibold shadow-xs">
              <ShieldCheck size={13} /> Campus Lead &amp; Moderator Program
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
              <HeartHandshake size={13} /> Voluntary &middot; Unpaid Role
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
            Help keep engineering resources clean &amp; verified
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Campus Hub runs on trust across all six DU Tech Unit affiliated colleges ({COLLEGES.join(', ')}). We&apos;re
            inviting responsible juniors and seniors to join as{' '}
            <span className="font-semibold text-slate-900">Campus Leads &amp; Content Moderators</span>—with clear
            expectations, zero hidden pressure, and recognition that actually counts on your CV.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to="/contact" className="btn-primary !px-5 !py-2.5 text-sm">
              Apply to join <ArrowRight size={15} />
            </Link>
            <Link to="/community" className="btn-secondary !px-5 !py-2.5 text-sm">
              View live content gaps
            </Link>
          </div>
        </div>

        {/* Quick Specs */}
        <div className="grid grid-cols-3 lg:grid-cols-1 gap-3 shrink-0 lg:w-64">
          <div className="rounded-2xl bg-white/90 border border-slate-200/80 p-4 shadow-xs">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Clock size={13} className="text-indigo-500" /> Time
            </p>
            <p className="mt-1 text-base sm:text-lg font-extrabold text-slate-900">15–20 min/day</p>
            <p className="text-xs text-slate-500">~2 hours per week</p>
          </div>
          <div className="rounded-2xl bg-white/90 border border-slate-200/80 p-4 shadow-xs">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Calendar size={13} className="text-emerald-500" /> Tenure
            </p>
            <p className="mt-1 text-base sm:text-lg font-extrabold text-slate-900">1 Semester</p>
            <p className="text-xs text-slate-500">3 months renewable</p>
          </div>
          <div className="rounded-2xl bg-white/90 border border-slate-200/80 p-4 shadow-xs">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Users size={13} className="text-amber-500" /> Scope
            </p>
            <p className="mt-1 text-base sm:text-lg font-extrabold text-slate-900">6 Campuses</p>
            <p className="text-xs text-slate-500">4 engineering depts</p>
          </div>
        </div>
      </div>
    </motion.section>

    {/* Transparent Unpaid Notice */}
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={fadeUp}
      className="flex items-start gap-3.5 rounded-2xl border border-amber-200/90 bg-amber-50/70 px-5 py-4 text-sm text-amber-950"
    >
      <AlertCircle size={20} className="text-amber-600 shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <span className="font-bold">Transparency upfront:</span> This is a{' '}
        <span className="font-semibold">100% voluntary, unpaid</span> student-led position—we do not offer financial
        payment or stipends. Campus Hub is a free, non-commercial platform built by students, for students. Instead, we
        reward active moderators with verifiable certificates, personalized LinkedIn recommendations, and public campus
        leadership credit.
      </p>
    </motion.div>

    {/* Demo Certificate Showcase */}
    <section className="grid lg:grid-cols-12 gap-8 items-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-7"
      >
        <div className="relative group rounded-3xl p-2 bg-gradient-to-br from-indigo-100 via-white to-amber-100/70 border border-slate-200/80 shadow-xl shadow-indigo-900/5">
          <div className="overflow-hidden rounded-2xl bg-white border border-slate-100">
            <img
              src="/public/moderator-certificate-demo.png"
              alt="Sample Campus Hub Certificate of Leadership for Campus Leads and Content Moderators"
              loading="lazy"
              className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.015]"
            />
          </div>
          <span className="absolute top-4 right-4 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-semibold">
            Sample preview
          </span>
        </div>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={fadeUp}
        className="lg:col-span-5 space-y-4"
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
          <Award size={14} /> Verifiable Recognition
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          A certificate you can actually put on LinkedIn
        </h2>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Generic certificates don&apos;t impress anyone. Every Campus Hub leadership certificate is earned through real
          contributions and includes verification details that recruiters can check:
        </p>

        <ul className="space-y-2.5 text-sm text-slate-700 pt-1">
          {[
            'Unique Certificate ID (e.g. CH-MOD-2026-004)',
            'Role, College & Department (e.g. Campus Lead – CSE)',
            'Exact tenure dates and active contribution summary',
            'Direct link back to your verified Campus Hub profile',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2 size={17} className="text-emerald-500 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <form onSubmit={handleVerifySubmit} className="pt-3 flex items-center gap-2 max-w-sm">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={certQuery}
              onChange={(e) => setCertQuery(e.target.value)}
              placeholder="Verify ID (e.g. CH-MOD-2026-001)"
              className="input !pl-9 !py-2 text-xs sm:text-sm font-mono uppercase"
            />
          </div>
          <button type="submit" className="btn-secondary !py-2 !px-3.5 text-xs sm:text-sm shrink-0">
            Verify
          </button>
        </form>
      </motion.div>
    </section>

    {/* Benefits Grid */}
    <section className="space-y-6">
      <div className="max-w-2xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          What active moderators receive
        </h2>
        <p className="text-sm sm:text-base text-slate-500 mt-1">
          Zero cash pay—instead, tangible credibility, visibility, and leadership experience across your engineering
          community.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {BENEFITS.map(({ Icon, accent, title, desc }, i) => (
          <motion.div
            key={title}
            custom={i}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="card p-5 hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <span className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border ${accent}`}>
              <Icon size={19} />
            </span>
            <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{desc}</p>
          </motion.div>
        ))}
      </div>
    </section>

    {/* Sample LinkedIn Recommendation Preview */}
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={fadeUp}
      className="card p-6 sm:p-8 bg-gradient-to-br from-sky-50/70 via-white to-indigo-50/50 border-sky-100"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-100 text-sky-700 text-xs font-semibold">
            <LinkedinIcon size={13} /> Sample LinkedIn Recommendation
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Real endorsements for real impact
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            After completing your 1-semester tenure cleanly, we write a personalized LinkedIn recommendation tailored to
            what you actually helped build—perfect for internships and fresh-grad roles.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="relative rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm">
            <Quote size={28} className="text-sky-100 absolute top-4 right-5 pointer-events-none" />
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-sky-500 text-white grid place-items-center text-sm font-bold shrink-0">
                CH
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Founder &amp; Admin Team &middot; Campus Hub</p>
                <p className="text-xs text-slate-500">Sample recommendation preview</p>
              </div>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed italic">
              &ldquo;During their semester as a Campus Lead &amp; Content Moderator at Campus Hub, [Student Name]
              consistently reviewed submitted study resources, verified Google Drive accessibility, and coordinated with
              classmates to fill missing notes for [Department] students. Reliable, detail-oriented, and genuinely
              committed to helping fellow engineering students.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </motion.section>

    {/* Responsibilities */}
    <section className="space-y-6">
      <div className="max-w-2xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          What moderators actually do
        </h2>
        <p className="text-sm sm:text-base text-slate-500 mt-1">
          Simple, clear, and respectful of your class schedule—designed to take around 15–20 minutes a day.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
        {RESPONSIBILITIES.map(({ step, Icon, title, time, desc }, i) => (
          <motion.div
            key={step}
            custom={i}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="card p-5 sm:p-6 flex gap-4"
          >
            <div className="shrink-0 flex flex-col items-center gap-2">
              <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                {step}
              </span>
              <span className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/80 grid place-items-center text-slate-600">
                <Icon size={17} />
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">{title}</h3>
                <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  {time}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>

    {/* Junior vs Senior + Program Rules */}
    <section className="grid lg:grid-cols-12 gap-6">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={fadeUp}
        className="lg:col-span-5 card p-6 space-y-4"
      >
        <h2 className="text-xl font-bold text-slate-900">Who should apply?</h2>
        <div className="space-y-3.5 text-sm">
          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 space-y-1">
            <p className="font-bold text-indigo-900">Students Building Their Profile</p>
            <p className="text-slate-600 leading-relaxed">
              Great for anyone looking to gain real, verifiable leadership experience, connect with peers across all six
              campuses, and stand out on their CV &amp; LinkedIn.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100 space-y-1">
            <p className="font-bold text-emerald-900">Experienced Students &amp; Alumni</p>
            <p className="text-slate-600 leading-relaxed">
              A light quality-check &amp; advisory role—leave a lasting, well-organized archive of notes and past
              questions for incoming batches.
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={fadeUp}
        className="lg:col-span-7 card p-6 space-y-4"
      >
        <h2 className="text-xl font-bold text-slate-900">Clear guidelines &amp; expectations</h2>
        <div className="grid sm:grid-cols-2 gap-3.5">
          {RULES.map(({ label, text }) => (
            <div key={label} className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
              <p className="text-sm font-bold text-slate-900">{label}</p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>

    {/* Bottom CTA */}
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={fadeUp}
      className="rounded-3xl bg-gradient-to-r from-indigo-600 to-blue-600 p-7 sm:p-10 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-lg shadow-indigo-900/10"
    >
      <div className="max-w-xl space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Ready to represent your college?
        </h2>
        <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
          Send us your name, Campus Hub username, college, department, and semester via the Contact page. Mention that
          you&apos;re applying for the unpaid Moderator / Campus Lead role.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition shadow-sm"
        >
          Send application <ArrowRight size={16} />
        </Link>
        <Link
          to="/community"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-500/30 border border-white/25 text-white font-semibold text-sm hover:bg-indigo-500/45 transition"
        >
          Explore Community
        </Link>
      </div>
    </motion.section>
  </div>
  );
};