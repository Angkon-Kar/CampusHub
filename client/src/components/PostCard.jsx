// client/src/components/PostCard.jsx
// Strict uniform-height card: plain-text 2-line preview, max 3 visible tags (+N chip), bottom-pinned actions.
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Eye, MoreVertical, Flag, Lock, ExternalLink, Clock, Share2, Bookmark } from 'lucide-react';
import toast from 'react-hot-toast';
import { stripHtml } from '../utils/sanitize';
import { estimateReadTime } from '../utils/readTime';
import { getPostPath } from '../utils/postUrl';
import { Avatar } from './Avatar';

const TYPE_STYLES = {
  resource: { label: 'Notes & slides', style: 'bg-indigo-50 text-indigo-700' },
  article: { label: 'Article', style: 'bg-violet-50 text-violet-700' },
  course: { label: 'Free course', style: 'bg-emerald-50 text-emerald-700' },
  project: { label: 'Project', style: 'bg-amber-50 text-amber-700' },
};

const MAX_VISIBLE_TAGS = 3;

export const PostCard = ({
  post,
  index = 0,
  isSignedIn,
  isLoved,
  isBookmarked,
  onOpen,
  onLove,
  onBookmark,
  onReport,
  onTagClick,
  activeTags = [],
}) => {
  const {
    _id,
    title,
    content,
    fontFamily,
    type,
    college,
    department,
    session,
    semester,
    subjectCode,
    subjectName,
    tags = [],
    views,
    likesCount,
    author,
  } = post;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointer = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    menuRef.current?.querySelector('[role="menuitem"]')?.focus();

    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const postPath = getPostPath({ _id, title });

  const handleShare = async () => {
    setMenuOpen(false);
    const shareUrl = `${window.location.origin}${postPath}`;

    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Post link copied!');
    } catch {
      toast.error('Could not copy the link.');
    }
  };

  const { label, style } = TYPE_STYLES[type] || { label: type, style: 'bg-slate-100 text-slate-700' };
  const plainPreview = stripHtml(content).replace(/\s+/g, ' ').trim();
  const { minutes: readMinutes, isTruncated, isLongRead } = estimateReadTime(content);

  const visibleTags = tags.slice(0, MAX_VISIBLE_TAGS);
  const extraTags = tags.slice(MAX_VISIBLE_TAGS);

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: Math.min(index % 12, 8) * 0.035 }}
      className="group card card-hover relative h-full p-5 flex flex-col justify-between gap-4"
    >
      {/* Top hover accent line */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 rounded-t-2xl origin-left scale-x-0 bg-gradient-to-r from-indigo-500 to-violet-500 transition-transform duration-500 group-hover:scale-x-100" />

      <div className="space-y-2.5 min-w-0">
        {/* Badges + 3-dot menu */}
        <div className="flex justify-between items-start gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${style}`}>{label}</span>
            <span className="chip truncate max-w-[11rem]">
              {college} &middot; {department}
              {semester ? <> &middot; Sem {semester}</> : session && session !== 'General' ? <> &middot; {session}</> : null}
            </span>
            {isLongRead && (
              <span className="chip bg-amber-50 text-amber-700">
                <Clock size={11} /> {readMinutes} min
              </span>
            )}
          </div>

          <div ref={menuRef} className="relative shrink-0">
            <button
              ref={menuButtonRef}
              type="button"
              aria-label="More options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="p-2 -mr-2 -mt-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
            >
              <MoreVertical size={16} />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                  role="menu"
                  aria-label="Post options"
                  className="absolute right-0 mt-1 w-48 bg-white/95 backdrop-blur-lg border border-slate-200 rounded-xl shadow-xl shadow-slate-900/10 p-1.5 z-20 origin-top-right"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleShare}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 focus:bg-slate-50 focus:outline-none rounded-lg cursor-pointer"
                  >
                    <Share2 size={14} /> Share post
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onReport({ _id, title });
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 focus:bg-rose-50 focus:outline-none rounded-lg cursor-pointer"
                  >
                    <Flag size={14} /> Report this link
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Title (max 2 lines) */}
        <h3 className="font-bold text-base text-slate-900 leading-snug line-clamp-2 transition-colors group-hover:text-indigo-700">
          <Link to={postPath} className="focus-visible:outline-none focus-visible:underline">
            {title}
          </Link>
        </h3>

        {/* Optional Subject Line */}
        {subjectCode && (
          <p className="text-xs font-medium text-indigo-600/80 line-clamp-1">
            {subjectCode} &middot; {subjectName}
          </p>
        )}

        {/* Strict 2-line plain-text preview for uniform card height */}
        <p
          style={{ fontFamily: `'${fontFamily}', sans-serif` }}
          className="text-sm text-slate-600 line-clamp-2 leading-relaxed min-h-[2.625rem]"
        >
          {plainPreview || 'Open this post to view the full details and attached resource.'}
        </p>

        {/* Compact single-row tags (max 3 + overflow badge) & read-more link */}
        <div className="flex items-center justify-between gap-2 pt-0.5 min-h-[1.75rem]">
          <div className="flex items-center gap-1.5 overflow-hidden">
            {visibleTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick(tag)}
                className={`shrink-0 text-xs px-2 py-0.5 rounded-md transition cursor-pointer ${
                  activeTags.includes(tag)
                    ? 'bg-indigo-600 text-white'
                    : 'text-indigo-600 bg-indigo-50/80 hover:bg-indigo-100'
                }`}
              >
                #{tag}
              </button>
            ))}
            {extraTags.length > 0 && (
              <span
                title={extraTags.map((t) => `#${t}`).join(', ')}
                className="shrink-0 text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md"
              >
                +{extraTags.length}
              </span>
            )}
          </div>

          {isTruncated && (
            <Link
              to={postPath}
              className="shrink-0 text-xs font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
            >
              Read more &rarr;
            </Link>
          )}
        </div>
      </div>

      {/* Bottom-pinned Author + Stats + Action */}
      <div className="mt-auto space-y-3 pt-3.5 border-t border-slate-100">
        <div className="flex justify-between items-center text-sm text-slate-500">
          <Link to={`/${author?.username}`} className="inline-flex items-center gap-2 py-1 -my-1 font-medium hover:text-indigo-600 transition min-w-0">
            <Avatar user={author} className="w-6 h-6" textClass="text-[11px]" />
            <span className="truncate">@{author?.username}</span>
          </Link>
          <div className="flex items-center gap-4 shrink-0">
            <span className="flex items-center gap-1.5" title="Views">
              <Eye size={15} /> {views}
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 1.35 }}
              onClick={() => onLove(_id)}
              aria-label={isLoved ? 'Remove your love react' : 'Love this post'}
              aria-pressed={isLoved}
              className={`flex items-center gap-1.5 p-2 -m-2 transition cursor-pointer ${
                isLoved ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
              }`}
            >
              <Heart size={15} className={isLoved ? 'fill-rose-500' : ''} /> {likesCount}
            </motion.button>
            {onBookmark && (
              <motion.button
                type="button"
                whileTap={{ scale: 1.3 }}
                onClick={() => onBookmark(_id)}
                aria-label={isBookmarked ? 'Remove from bookmarks' : 'Save this post'}
                aria-pressed={Boolean(isBookmarked)}
                title={isBookmarked ? 'Saved' : 'Save post'}
                className={`flex items-center p-2 -m-2 transition cursor-pointer ${
                  isBookmarked ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-600'
                }`}
              >
                <Bookmark size={15} className={isBookmarked ? 'fill-indigo-600' : ''} />
              </motion.button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpen(_id)}
          className={`group/btn w-full ${
            isSignedIn
              ? 'btn-primary'
              : 'btn-secondary !text-amber-700 !border-amber-200 !bg-amber-50 hover:!bg-amber-100'
          }`}
        >
          {isSignedIn ? (
            <>
              <ExternalLink
                size={15}
                className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
              />
              Download or open
            </>
          ) : (
            <>
              <Lock size={15} /> Sign in to download
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
};