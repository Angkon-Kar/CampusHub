// client/src/pages/FaqPage.jsx
// Dedicated, searchable & categorized FAQ page (/faq), separated cleanly from AboutPage.
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, Search, ChevronDown, Mail, BookOpen, X } from 'lucide-react';
import { Seo } from '../components/Seo';
import { EmptyState } from '../components/EmptyState';

const FAQ_CATEGORIES = ['All', 'General', 'Uploading & Links', 'Moderation & Account', 'Copyright & Safety'];

const FAQS = [
  {
    category: 'General',
    q: 'Is Campus Hub really 100% free?',
    a: 'Yes. Every note, slide, question paper, article, course, and tool on Campus Hub is completely free for all students. Paid promotions or selling materials are strictly prohibited.',
  },
  {
    category: 'General',
    q: 'Why do I need to sign in to download or preview files?',
    a: 'Anyone can browse and search the hub, but opening shared Drive links and PDF previews requires a free account. This protects shared links from abuse and keeps view counts accurate.',
  },
  {
    category: 'General',
    q: 'Can I install Campus Hub on my phone?',
    a: 'Yes. Open Campus Hub in Chrome on Android (or Chrome/Edge on Desktop) and tap "Install App" in the footer or browser menu. Tools like the CGPA Calculator and Syllabus Tracker even work offline after your first visit.',
  },
  {
    category: 'Uploading & Links',
    q: 'Who can share a resource?',
    a: 'Any signed-in student can share resources, articles, free courses, or projects. If you signed up with Email/Password, verify your email address once before submitting.',
  },
  {
    category: 'Uploading & Links',
    q: 'Why is my Google Drive link failing verification?',
    a: 'Make sure the link starts with https:// and its Google Drive sharing setting is changed to "Anyone with the link" (Viewer). Shortened/masked links or links already posted by someone else will be flagged automatically.',
  },
  {
    category: 'Uploading & Links',
    q: 'Why is there a daily upload limit?',
    a: 'To prevent spam and help moderators review posts quickly, students can submit up to a set number of posts every 24 hours. Your remaining uploads appear on the Create Post page.',
  },
  {
    category: 'Moderation & Account',
    q: 'How long does moderator approval take, and where do I check status?',
    a: 'Every new or edited post is checked by a college moderator before going live. Open your Profile → "My post status" tab to track pending, approved, or declined posts. Enable browser notifications under Security & email to get alerted instantly.',
  },
  {
    category: 'Moderation & Account',
    q: 'My post was declined. What should I do?',
    a: 'Open the "My post status" tab on your profile to read the moderator feedback. Click "Edit and resubmit", fix the issue, and submit again — it will return to the review queue.',
  },
  {
    category: 'Moderation & Account',
    q: 'I did not receive the email verification link.',
    a: 'Check your Spam or Promotions folder first. You can also click "Send verification email" again from the top banner or Profile → Security and email, then click "I have verified" once confirmed.',
  },
  {
    category: 'Copyright & Safety',
    q: 'A link is broken, expired, or unsafe. How do I report it?',
    a: 'Click the three-dot menu on any post card (or the Report button on the post detail page) and choose a reason. Moderators review reported posts and notify the author.',
  },
  {
    category: 'Copyright & Safety',
    q: 'Can I upload a teacher\'s slides or a textbook?',
    a: 'You may only share lecture slides or notes with the respective teacher\'s permission for open academic sharing. Never upload pirated textbooks or paid course materials.',
  },
  {
    category: 'Copyright & Safety',
    q: 'How do I request removal of copyrighted material?',
    a: null,
  },
];

export const FaqPage = () => {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [openKey, setOpenKey] = useState(FAQS[0].q);

  const visibleFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return item.q.toLowerCase().includes(q) || (item.a && item.a.toLowerCase().includes(q));
    });
  }, [category, search]);

  return (
    <div className="relative overflow-hidden">
      <Seo
        title="Frequently Asked Questions (FAQ)"
        description="Answers to common questions about Campus Hub: downloads, Google Drive links, moderation, accounts, offline app, and copyright takedowns."
        path="/faq"
      />

      {/* Hero */}
      <section className="relative border-b border-slate-200/70 bg-gradient-to-b from-white via-white to-indigo-50/40">
        <div className="bg-dots absolute inset-0" aria-hidden="true" />
        <div
          className="animate-float-slow absolute -top-24 left-1/2 w-[36rem] h-[18rem] rounded-full bg-gradient-to-r from-indigo-200/40 via-violet-200/35 to-sky-200/35 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-12 sm:pt-16 sm:pb-14 text-center">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
              <HelpCircle size={13} /> Help Center
            </span>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              Frequently Asked Questions
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
              Quick answers about browsing, uploading, moderation, and keeping Campus Hub safe and free.
            </p>

            {/* Search bar */}
            <div className="mt-7 relative max-w-xl mx-auto">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search a question (e.g. Drive link, declined, email, copyright)..."
                aria-label="Search FAQs"
                className="input glass-surface !pl-11 !py-3.5 !rounded-2xl focus:!bg-white"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {FAQ_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`relative px-4 py-2 rounded-full text-sm font-medium border transition cursor-pointer ${
                  active
                    ? 'border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="faq-category-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-slate-900 shadow-sm -z-10"
                  />
                )}
                {cat}
              </button>
            );
          })}
          {(category !== 'All' || search.trim()) && (
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearch('');
              }}
              className="sm:ml-auto inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              <X size={14} /> Reset
            </button>
          )}
        </div>

        {/* Accordion List */}
        {visibleFaqs.length > 0 ? (
          <div className="space-y-3">
            {visibleFaqs.map(({ q, a, category: itemCat }) => {
              const isOpen = openKey === q;
              return (
                <div
                  key={q}
                  className={`card overflow-hidden transition-all duration-200 ${
                    isOpen ? 'border-indigo-200 shadow-md shadow-indigo-500/5' : 'hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenKey(isOpen ? null : q)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-1 min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                        {itemCat}
                      </span>
                      <p className="font-bold text-slate-900 text-sm sm:text-base leading-snug">{q}</p>
                    </div>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-slate-400 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-indigo-600' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 pt-1 border-t border-slate-100 text-sm leading-relaxed text-slate-600">
                          {a ?? (
                            <>
                              Submit a request via our{' '}
                              <Link
                                to="/contact"
                                className="font-semibold text-indigo-600 hover:text-indigo-700 underline underline-offset-2"
                              >
                                Contact page
                              </Link>{' '}
                              (select &ldquo;Copyright Takedown&rdquo;) with the post link and a brief explanation. Removal requests are prioritized and handled first.
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            variant="search"
            title="No matching question found"
            text="Try another keyword, or reach out to us directly by email."
          >
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearch('');
              }}
              className="btn-secondary"
            >
              Show all questions
            </button>
          </EmptyState>
        )}

        {/* Support Card */}
        <section className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/50 p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">Still have a question?</h2>
            <p className="text-sm text-slate-600">
              Need help using the site or want to send feedback or a takedown request?
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/how-to-use" className="btn-secondary">
              <BookOpen size={15} /> How to use
            </Link>
            <Link to="/contact" className="btn-primary">
              <Mail size={15} /> Contact us
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};