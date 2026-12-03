// client/src/pages/ContactPage.jsx
// Spam-protected Contact & Feedback page powered by EmailJS (0 bytes MongoDB storage).
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import emailjs from '@emailjs/browser';
import toast from 'react-hot-toast';
import { Send, Mail, MessageSquare, CheckCircle2, HelpCircle, BookOpen, Clock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Seo } from '../components/Seo';

const TOPICS = [
  'Feedback',
  'Bug Report',
  'Feature Request',
  'Campus Moderator Application',
  'Copyright Takedown',
  'General Contact',
];

const COOLDOWN_MS = 60 * 1000; // 60s between messages to protect EmailJS monthly quota
const COOLDOWN_KEY = 'campushub_contact_last_sent';
const MAX_MESSAGE_CHARS = 2000;

export const ContactPage = () => {
  const { firebaseUser, dbUser } = useAuth();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(() => {
    try {
      const last = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
      const left = Math.ceil((COOLDOWN_MS - (Date.now() - last)) / 1000);
      return left > 0 ? left : 0;
    } catch {
      return 0;
    }
  });

  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'Feedback',
    message: '',
    website: '', // hidden honeypot field to catch bots
  });

  // Auto-fill name and email when signed in
  useEffect(() => {
    if (firebaseUser || dbUser) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || dbUser?.fullName || firebaseUser?.displayName || '',
        email: prev.email || firebaseUser?.email || '',
      }));
    }
  }, [firebaseUser, dbUser]);

  // Countdown timer for spam cooldown
  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = setInterval(() => setCooldownSec((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldownSec]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Silently drop bot submissions that fill the hidden honeypot
    if (form.website) {
      setSent(true);
      return;
    }

    if (cooldownSec > 0) {
      return toast.error(`Please wait ${cooldownSec}s before sending another message.`);
    }

    const cleanName = form.name.trim();
    const cleanEmail = form.email.trim();
    const cleanMessage = form.message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      return toast.error('Please fill in all required fields.');
    }
    if (cleanMessage.length < 10) {
      return toast.error('Please write at least 10 characters so we can help you properly.');
    }

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      return toast.error('Contact form is temporarily unavailable. Please try again later.');
    }

    setSending(true);
    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          name: cleanName,
          email: cleanEmail,
          topic: form.topic,
          message: cleanMessage,
        },
        publicKey
      );

      try {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }
      setCooldownSec(Math.ceil(COOLDOWN_MS / 1000));
      setSent(true);
      setForm((prev) => ({ ...prev, message: '' }));
      toast.success('Message sent! Thanks for reaching out.');
    } catch (error) {
      console.error('EmailJS error:', error);
      toast.error('Failed to send message. Please try again in a moment.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative overflow-hidden">
      <Seo
        title="Contact Us"
        description="Send feedback, report a bug, apply as a Campus Moderator, or submit a copyright takedown request to the Campus Hub team."
        path="/contact"
      />

      {/* Hero */}
      <section className="relative border-b border-slate-200/70 bg-gradient-to-b from-white via-white to-indigo-50/40">
        <div className="bg-dots absolute inset-0" aria-hidden="true" />
        <div
          className="animate-float-slow absolute -top-24 left-1/2 w-[36rem] h-[18rem] rounded-full bg-gradient-to-r from-indigo-200/40 via-violet-200/35 to-sky-200/35 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-12 text-center">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
              <MessageSquare size={13} /> Contact &amp; Feedback
            </span>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              Get in touch with <span className="text-indigo-600">Campus Hub</span>
            </h1>
            <p className="mt-3 text-base text-slate-500 max-w-2xl mx-auto leading-relaxed">
              Found a bug, have a feature idea, want to become a Campus Moderator, or need a copyright takedown? Drop us a message below.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 lg:gap-8 items-start">
        {/* Main Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="card p-6 sm:p-8"
        >
          {sent ? (
            <div className="py-8 text-center space-y-4">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 grid place-items-center">
                <CheckCircle2 size={28} />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-extrabold text-slate-900">Message sent successfully!</h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Thanks for reaching out, <span className="font-semibold text-slate-700">{form.name}</span>. We will get back to you at{' '}
                  <span className="font-semibold text-slate-700">{form.email}</span> as soon as possible.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => setSent(false)} className="btn-secondary">
                  Send another message
                </button>
                <Link to="/" className="btn-primary">
                  Back to Campus Hub
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Hidden honeypot against spam bots */}
              <input
                type="text"
                name="website"
                value={form.website}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                    Your Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    maxLength={80}
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Angkon Kar"
                    className="input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    maxLength={120}
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="input"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="topic" className="block text-sm font-medium text-slate-700">
                  Topic
                </label>
                <select
                  id="topic"
                  name="topic"
                  value={form.topic}
                  onChange={handleChange}
                  className="input cursor-pointer"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="message" className="block text-sm font-medium text-slate-700">
                    Message
                  </label>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {form.message.length} / {MAX_MESSAGE_CHARS}
                  </span>
                </div>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  maxLength={MAX_MESSAGE_CHARS}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your feedback, bug details, or message here..."
                  className="input resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  disabled={sending || cooldownSec > 0}
                  className="btn-primary w-full sm:w-auto !px-6"
                >
                  {sending ? (
                    'Sending...'
                  ) : cooldownSec > 0 ? (
                    <>
                      <Clock size={15} /> Wait {cooldownSec}s
                    </>
                  ) : (
                    <>
                      <Send size={15} /> Send Message
                    </>
                  )}
                </button>
                <p className="text-xs text-slate-400">Usually replied within 24–48 hours.</p>
              </div>
            </form>
          )}
        </motion.div>

        {/* Side Info Column */}
        <aside className="space-y-4">
          <div className="card p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="grid place-items-center w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                <Mail size={17} />
              </span>
              <h2 className="font-bold text-slate-900 text-sm">Fast Support</h2>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Messages sent here go straight to the Campus Hub team inbox. Include your college, department, or post link for faster help.
            </p>
          </div>

          <div className="card p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="grid place-items-center w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                <ShieldCheck size={17} />
              </span>
              <h2 className="font-bold text-slate-900 text-sm">Copyright Takedown</h2>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Choose <span className="font-semibold text-slate-700">Copyright Takedown</span> as the topic and include the post URL — we prioritize removal requests first.
            </p>
          </div>

          <div className="card p-5 space-y-2.5">
            <h2 className="font-bold text-slate-900 text-sm">Quick Help Links</h2>
            <div className="flex flex-col gap-2 text-sm">
              <Link to="/how-to-use" className="inline-flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition">
                <BookOpen size={15} /> How to use Campus Hub
              </Link>
              <Link to="/faq" className="inline-flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition">
                <HelpCircle size={15} /> Frequently Asked Questions
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};