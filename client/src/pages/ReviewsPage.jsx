// client/src/pages/ReviewsPage.jsx
// Above-the-fold student reviews with a compact summary bar, modal ReviewForm, Seo + AggregateRating JSON-LD, and Masonry wall.
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquareHeart, PenLine, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiRequest } from '../utils/apiClient';
import { getSiteUrl } from '../utils/siteUrl';
import { useAuth } from '../hooks/useAuth';
import { Seo } from '../components/Seo';
import { Modal } from '../components/Modal';
import { ReviewCard } from '../components/reviews/ReviewCard';
import { ReviewForm } from '../components/reviews/ReviewForm';
import { EmptyState } from '../components/EmptyState';
import { Bone } from '../components/Skeletons';

const SORTS = [
  { id: 'newest', label: 'Newest' },
  { id: 'highest', label: 'Highest rated' },
  { id: 'lowest', label: 'Lowest rated' },
];

const EMPTY = {
  key: '',
  reviews: [],
  summary: { average: 0, total: 0, distribution: {} },
  total: 0,
  page: 1,
  hasMore: false,
  myReview: null,
};

const Blobs = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <div className="absolute -top-24 -left-20 w-[24rem] h-[24rem] rounded-full bg-indigo-200/30 blur-2xl md:blur-3xl" />
    <div className="absolute top-36 -right-24 w-[22rem] h-[22rem] rounded-full bg-violet-200/30 blur-2xl md:blur-3xl" />
  </div>
);

const CardSkeleton = () => (
  <div className="mb-5 break-inside-avoid rounded-3xl border border-white/70 bg-white/80 p-6 space-y-3" aria-hidden="true">
    <div className="flex items-center gap-3">
      <Bone className="w-11 h-11 rounded-full" />
      <div className="space-y-2 flex-1">
        <Bone className="h-3.5 w-32 rounded" />
        <Bone className="h-3 w-20 rounded" />
      </div>
    </div>
    <Bone className="h-4 w-28 rounded" />
    <Bone className="h-16 w-full rounded" />
  </div>
);

export const ReviewsPage = () => {
  const { firebaseUser, loading: authLoading } = useAuth();
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState('newest');
  const [state, setState] = useState(EMPTY);
  const [loadingMore, setLoadingMore] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const key = `${rating}|${sort}|${firebaseUser?.uid || 'guest'}`;
  const loading = state.key !== key;

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    const load = async () => {
      try {
        const token = firebaseUser ? await firebaseUser.getIdToken() : undefined;
        const params = new URLSearchParams({ sort, page: '1' });
        if (rating) params.set('rating', String(rating));
        const data = await apiRequest(`/api/reviews?${params}`, { token });
        if (!cancelled) setState({ key, ...data });
      } catch (error) {
        if (cancelled) return;
        setState({ ...EMPTY, key });
        toast.error(error.message);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [key, authLoading, firebaseUser, rating, sort]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const token = firebaseUser ? await firebaseUser.getIdToken() : undefined;
      const params = new URLSearchParams({ sort, page: String(state.page + 1) });
      if (rating) params.set('rating', String(rating));
      const data = await apiRequest(`/api/reviews?${params}`, { token });
      setState((previous) => {
        if (previous.key !== key) return previous;
        const known = new Set(previous.reviews.map(({ _id }) => _id));
        return {
          ...previous,
          ...data,
          reviews: [...previous.reviews, ...data.reviews.filter(({ _id }) => !known.has(_id))],
        };
      });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoadingMore(false);
    }
  };

  const setMyReview = (myReview) => {
    setState((previous) => ({ ...previous, myReview }));
    if (myReview) setFormOpen(false);
  };

  const { average = 0, total: summaryTotal = 0 } = state.summary || {};
  const siteUrl = getSiteUrl();

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-x-clip bg-gradient-to-b from-slate-50 via-indigo-50/35 to-white">
      <Seo
        title="Student reviews"
        description={
          summaryTotal > 0
            ? `${average.toFixed(1)} out of 5 from ${summaryTotal} engineering students using Campus Hub across SIMT, MEC, FEC, BEC, NITER and SHEC.`
            : 'Read what engineering students say about Campus Hub: notes, syllabus tracker, CGPA calculator and CV guide.'
        }
        path="/reviews"
        jsonLd={
          summaryTotal > 0
            ? {
                '@context': 'https://schema.org',
                '@type': 'WebApplication',
                name: 'Campus Hub',
                url: siteUrl,
                applicationCategory: 'EducationalApplication',
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: Number(average.toFixed(1)),
                  reviewCount: summaryTotal,
                  bestRating: 5,
                  worstRating: 1,
                },
              }
            : undefined
        }
      />

      <Blobs />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Compact Top Bar: keeps reviews visible immediately without scrolling */}
        <motion.header
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="rounded-2xl border border-slate-200/80 bg-white/95 md:bg-white/85 md:backdrop-blur-md p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                <MessageSquareHeart size={22} className="text-indigo-600" />
                Student reviews
              </h1>
              {summaryTotal > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200/80">
                  <Star size={12} className="fill-amber-400 text-amber-400" />
                  {average.toFixed(1)} · {summaryTotal} review{summaryTotal === 1 ? '' : 's'}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Verified feedback from students across all six engineering colleges.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Star filter pills */}
            <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setRating(0)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  rating === 0 ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All
              </button>
              {[5, 4, 3, 2, 1].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(rating === star ? 0 : star)}
                  className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    rating === star ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {star}
                  <Star size={11} className="fill-amber-400 text-amber-400" />
                </button>
              ))}
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="input !py-1.5 !px-3 !w-auto !text-xs font-medium cursor-pointer bg-white"
              aria-label="Sort reviews"
            >
              {SORTS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>

            {!authLoading && (
              <button type="button" onClick={() => setFormOpen(true)} className="btn-primary !py-2 !px-3.5 !text-xs sm:!text-sm">
                <PenLine size={15} />
                {state.myReview ? 'Edit my review' : 'Write a review'}
              </button>
            )}
          </div>
        </motion.header>

        {/* My pending/declined notice if applicable */}
        {state.myReview && state.myReview.status !== 'approved' && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-amber-900">
            <span>
              Your review is currently <strong>{state.myReview.status}</strong>.
              {state.myReview.adminComment ? ` Note: ${state.myReview.adminComment}` : ''}
            </span>
            <button type="button" onClick={() => setFormOpen(true)} className="font-semibold text-indigo-700 hover:underline cursor-pointer">
              Update review
            </button>
          </div>
        )}

        {/* Masonry Testimonial Wall (immediately visible above the fold) */}
        {loading ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
            {Array.from({ length: 6 }, (_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : state.reviews.length === 0 ? (
          <EmptyState
            variant="posts"
            title={rating ? 'No reviews with this rating' : 'No reviews yet'}
            text={rating ? 'Try a different rating.' : 'Be the first to share your experience.'}
          />
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
            {state.reviews.map((review, index) => (
              <ReviewCard key={review._id} review={review} index={index} />
            ))}
            {loadingMore && Array.from({ length: 3 }, (_, i) => <CardSkeleton key={`more-${i}`} />)}
          </div>
        )}

        {!loading && state.hasMore && (
          <div className="text-center">
            <button type="button" onClick={loadMore} disabled={loadingMore} className="btn-secondary !px-6">
              {loadingMore ? 'Loading...' : 'Load more reviews'}
            </button>
          </div>
        )}
      </div>

      {/* Write / Edit Review Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={state.myReview ? 'Update your review' : 'Share your experience'}
        size="md"
      >
        <ReviewForm
          key={`${firebaseUser?.uid || 'guest'}-${state.myReview?.updatedAt || 'none'}`}
          myReview={state.myReview}
          onChange={setMyReview}
        />
      </Modal>
    </div>
  );
};