// client/src/components/reviews/ReviewCard.jsx
// Premium frosted-glass testimonial card with subtle quote watermark, crisp hover lift, and clickable campus badge.
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgeCheck, Award, Quote, ShieldCheck } from 'lucide-react';
import { Avatar } from '../Avatar';
import { StarDisplay } from './StarRating';

export const ReviewCard = ({ review, index = 0 }) => {
  const { user, rating, text, adminComment, verified, contributor, createdAt } = review;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index % 12, 8) * 0.045, ease: [0.22, 1, 0.36, 1] }}
      className="group relative mb-5 break-inside-avoid overflow-hidden rounded-3xl border border-white/80 bg-white/95 md:bg-white/80 md:backdrop-blur-xl shadow-[0_8px_28px_-10px_rgba(79,70,229,0.12)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-indigo-200/90 hover:shadow-[0_18px_40px_-14px_rgba(79,70,229,0.2)] p-5 sm:p-6"
    >
      {/* Subtle top hover accent */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500 transition-transform duration-500 group-hover:scale-x-100" />

      {/* Decorative quote watermark */}
      <Quote
        size={40}
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-5 text-indigo-500/[0.07] transition-colors group-hover:text-indigo-500/[0.12]"
      />

      <header className="relative flex items-start gap-3">
        <Link to={`/${user.username}`} aria-label={`Open ${user.fullName}'s profile`}>
          <Avatar user={user} className="w-11 h-11 ring-2 ring-white shadow-sm" textClass="text-base" alt="" />
        </Link>
        <div className="min-w-0 flex-1 pr-6">
          <Link to={`/${user.username}`} className="block font-bold text-slate-900 hover:text-indigo-700 transition truncate">
            {user.fullName}
          </Link>
          <Link to={`/${user.username}`} className="block text-xs text-slate-500 hover:text-indigo-600 transition truncate">
            @{user.username}
          </Link>
        </div>
      </header>

      {(verified || contributor) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {verified && (
            <span
              title="This person signed in with a verified email address"
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80"
            >
              <BadgeCheck size={12} /> Verified student
            </span>
          )}
          {contributor && (
            <span
              title="Has at least one approved post on Campus Hub"
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/80"
            >
              <Award size={12} /> Contributor
            </span>
          )}
        </div>
      )}

      <div className="mt-3.5 flex items-center justify-between gap-3">
        <StarDisplay value={rating} size={16} />
        <time dateTime={createdAt} className="text-xs text-slate-400">
          {new Date(createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
        </time>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-700 whitespace-pre-line break-words">{text}</p>

      {adminComment && (
        <div className="mt-3.5 rounded-2xl bg-indigo-50/75 border border-indigo-100 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-700">
              <ShieldCheck size={13} />
              <span>Campus Hub Team</span>
            </span>
            <Link to="/contact" className="text-[11px] font-semibold text-indigo-600 hover:underline">
              Contact us &rarr;
            </Link>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-700 whitespace-pre-line break-words">{adminComment}</p>
        </div>
      )}

      <footer className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2 text-xs">
        <Link
          to={`/?college=${encodeURIComponent(user.college)}`}
          className="px-2.5 py-0.5 rounded-full font-semibold bg-indigo-50/80 text-indigo-700 border border-indigo-100 hover:bg-indigo-100 transition"
        >
          {user.college}
        </Link>
        <span className="text-slate-500 truncate">{user.department}</span>
      </footer>
    </motion.article>
  );
};