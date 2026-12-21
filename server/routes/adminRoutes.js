// server/routes/adminRoutes.js
import express from 'express';
import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { Review } from '../models/Review.js';
import { verifyFirebaseToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import { inspectLink, linkErrorResponse } from '../middlewares/linkValidator.js';
import { sendServerError } from '../utils/httpError.js';
import { Notification } from '../models/Notification.js';
import { notifyUser } from '../utils/notify.js';
import { normalizeLinkKey } from '../utils/linkKey.js';
import { sendPushToUser } from '../utils/pushService.js';

const router = express.Router();

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const QUEUE_STATUSES = ['pending', 'reported', 'declined', 'approved'];
const resolveScopedCollege = (req, requestedCollege) =>
  req.adminUser?.role === 'moderator' ? req.adminUser.college : requestedCollege;
const DAYS_BY_TIMEFRAME = { weekly: 7, monthly: 30, yearly: 365 };

// College + search filter shared by the analytics and the moderation queue
const buildPostMatch = (college, search) => {
  const match = {};
  if (college && college !== 'All') match.college = String(college);

  const cleanSearch = String(search || '').trim().slice(0, 50);
  if (cleanSearch) {
    const pattern = new RegExp(escapeRegex(cleanSearch), 'i');
    match.$or = [{ title: pattern }, { department: pattern }, { college: pattern }];
  }
  return match;
};

// Dates are grouped in the admin's own timezone (the browser sends it). Bad values fall back to UTC.
const safeTimezone = (tz) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: String(tz) });
    return String(tz);
  } catch {
    return 'UTC';
  }
};

// Tell the author what happened to their post (in-app notification)
const notifyAuthor = async (post, previousStatus, previousComment) => {
  const note = post.adminComment ? ` Moderator note: ${post.adminComment}` : '';
  const base = { user: post.author?._id || post.author, post: post._id, title: post.title };

  if (post.status === 'approved' && previousStatus !== 'approved') {
    return notifyUser({ ...base, type: 'approved', message: `Your post was approved and is now live.${note}` });
  }
  if (post.status === 'declined' && previousStatus !== 'declined') {
    return notifyUser({ ...base, type: 'declined', message: `Your post was declined.${note}` });
  }
  if (post.status === 'pending' && post.adminComment && post.adminComment !== previousComment) {
    return notifyUser({ ...base, type: 'feedback', message: `A moderator left feedback.${note}` });
  }
  return undefined;
};

// ১. Analytics (GET /api/admin/analytics?timeframe=monthly&college=All&search=&tz=Asia/Dhaka)
// Everything is calculated inside MongoDB: no posts are sent to the browser here.
router.get('/analytics', verifyFirebaseToken, requireRole(['admin', 'moderator']), async (req, res) => {
  const { timeframe = 'monthly', college = 'All', search = '', tz = 'UTC' } = req.query;

  try {
    const days = DAYS_BY_TIMEFRAME[timeframe] || 30;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const timezone = safeTimezone(tz);
    const dateFormat = timeframe === 'yearly' ? '%Y-%m' : '%Y-%m-%d';

    const periodMatch = { createdAt: { $gte: startDate } };
    const countIf = (status) => ({ $sum: { $cond: [{ $eq: ['$status', status] }, 1, 0] } });
    const scopedCollege = resolveScopedCollege(req, college);
    const userFilter = scopedCollege && scopedCollege !== 'All' ? { college: String(scopedCollege) } : {};

    const [[facets], activeMembersCount, staffMembers, pendingReviews, [bookmarkAgg], signupTimeline, contentGapRows, collegeUsersRows, [activationAgg], distinctAuthors, topPosts] = await Promise.all([
    const [[facets], activeMembersCount, staffMembers, pendingReviews, [bookmarkAgg], signupTimeline, contentGapRows, collegeUsersRows, [activationAgg], topPosts] = await Promise.all([
      Post.aggregate([
        { $match: buildPostMatch(scopedCollege, search) },
        { $addFields: { loveCount: { $size: { $ifNull: ['$lovedBy', []] } } } },
        {
          $facet: {
            period: [
              { $match: periodMatch },
              {
                $group: {
                  _id: null,
                  totalPosts: { $sum: 1 },
                  approvedCount: countIf('approved'),
                  declinedCount: countIf('declined'),
                  pendingCount: countIf('pending'),
                  reportedCount: countIf('reported'),
                  totalViews: { $sum: '$views' },
                  totalLoves: { $sum: '$loveCount' },
                },
              },
            ],
            byType: [{ $match: periodMatch }, { $group: { _id: '$type', count: { $sum: 1 } } }],
            queue: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
            colleges: [
              {
                $group: {
                  _id: '$college',
                  posts: { $sum: 1 },
                  views: { $sum: '$views' },
                  loves: { $sum: '$loveCount' },
                },
              },
            ],
            contributors: [
              {
                $group: {
                  _id: '$author',
                  totalUploads: { $sum: 1 },
                  approvedUploads: countIf('approved'),
                  totalViews: { $sum: '$views' },
                  totalLoves: { $sum: '$loveCount' },
                },
              },
              { $sort: { approvedUploads: -1, totalLoves: -1 } },
              { $limit: 10 },
              { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
              { $unwind: '$user' },
              {
                $project: {
                  _id: { $toString: '$_id' },
                  fullName: '$user.fullName',
                  username: '$user.username',
                  college: '$user.college',
                  department: '$user.department',
                  totalUploads: 1,
                  approvedUploads: 1,
                  totalViews: 1,
                  totalLoves: 1,
                },
              },
            ],
            timeline: [
              { $match: periodMatch },
              {
                $group: {
                  _id: { $dateToString: { format: dateFormat, date: '$createdAt', timezone } },
                  uploads: { $sum: 1 },
                  approved: countIf('approved'),
                  declined: countIf('declined'),
                },
              },
            ],
          },
        },
      ]),
      User.countDocuments(userFilter),
      User.find({ ...userFilter, role: { $in: ['admin', 'moderator'] } })
        .select('fullName username email college role')
        .lean(),
      Review.countDocuments({ status: 'pending' }),
      User.aggregate([
        { $match: userFilter },
        { $group: { _id: null, totalBookmarks: { $sum: { $size: { $ifNull: ['$bookmarks', []] } } } } },
      ]),
      User.aggregate([
        { $match: { ...userFilter, createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$createdAt', timezone } },
            signups: { $sum: 1 },
          },
        },
      ]),
      Post.aggregate([
        {
          $match: {
            ...buildPostMatch(scopedCollege, ''),
            status: 'approved',
            department: { $in: ['CSE', 'EEE', 'CE', 'ME'] },
            semester: { $gte: 1, $lte: 8 },
          },
        },
        { $group: { _id: { department: '$department', semester: '$semester' }, count: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $match: userFilter },
        { $group: { _id: '$college', students: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $match: userFilter },
        {
          $group: {
            _id: null,
            totalStudents: { $sum: 1 },
            bookmarkers: { $sum: { $cond: [{ $gt: [{ $size: { $ifNull: ['$bookmarks', []] } }, 0] }, 1, 0] } },
            contributors: {
              $sum: {
                $cond: [
                  {
                    $gt: [
                      {
                        $add: [
                          { $ifNull: ['$stats.articlesCount', 0] },
                          { $ifNull: ['$stats.resourcesCount', 0] },
                          { $ifNull: ['$stats.projectsCount', 0] },
                        ],
                      },
                      0,
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
      Post.distinct('author', { ...buildPostMatch(scopedCollege, ''), status: 'approved' }),
      Post.find({ ...buildPostMatch(scopedCollege, ''), status: 'approved' })
        .sort({ views: -1 })
        .limit(5)
        .select('title department semester subjectCode views lovedBy college')
        .lean(),
    ]);

    const [period = {}] = facets.period;
    const { _id: ignoredId, ...periodCounts } = period;

    const summaryMetrics = {
      totalPosts: 0,
      approvedCount: 0,
      declinedCount: 0,
      pendingCount: 0,
      reportedCount: 0,
      totalViews: 0,
      totalLoves: 0,
      totalBookmarks: bookmarkAgg?.totalBookmarks || 0,
      ...periodCounts,
      byType: facets.byType.reduce((acc, { _id, count }) => ({ ...acc, [_id]: count }), {
        resource: 0,
        article: 0,
        course: 0,
        project: 0,
      }),
    };

    // All-time numbers for the moderation badges (they do not depend on the timeframe)
    const queueCounts = facets.queue.reduce(
      (acc, { _id, count }) => ({ ...acc, [_id]: count, all: acc.all + count }),
      { pending: 0, reported: 0, declined: 0, approved: 0, all: 0 }
    );

    res.status(200).json({
      success: true,
      timeframe,
      activeMembersCount,
      pendingReviews,
      summaryMetrics,
      queueCounts,
      timeline: (() => {
        const byKey = new Map();
        facets.timeline.forEach(({ _id, uploads, approved, declined }) => {
          byKey.set(_id, { key: _id, uploads, approved, declined, signups: 0 });
        });
        signupTimeline.forEach(({ _id, signups }) => {
          const existing = byKey.get(_id) || { key: _id, uploads: 0, approved: 0, declined: 0, signups: 0 };
          byKey.set(_id, { ...existing, signups });
        });
        return Array.from(byKey.values());
      })(),
      collegeBreakdown: facets.colleges.map(({ _id, posts, views, loves }) => ({ college: _id, posts, views, loves })),
      topContributors: facets.contributors,
      staffMembers,
      contentGap: contentGapRows.map(({ _id, count }) => ({
        department: _id.department,
        semester: _id.semester,
        count,
      })),
      collegeStudents: collegeUsersRows.map(({ _id, students }) => ({ college: _id, students })),
      activationFunnel: {
        totalStudents: activationAgg?.totalStudents || 0,
        bookmarkers: activationAgg?.bookmarkers || 0,
        contributors: distinctAuthors.length,
        contributors: activationAgg?.contributors || 0,
      },
      topPosts: topPosts.map(({ _id, title, department, semester, subjectCode, views, lovedBy = [], college: postCollege }) => ({
        _id,
        title,
        department,
        semester,
        subjectCode,
        college: postCollege,
        views: views || 0,
        loves: lovedBy.length,
      })),
    });
  } catch (error) {
    sendServerError(res, error);
  }
});

// ২. Moderation queue, one page at a time (GET /api/admin/posts?status=pending&page=1)
router.get('/posts', verifyFirebaseToken, requireRole(['admin', 'moderator']), async (req, res) => {
  const { status = 'pending', college = 'All', search = '', page = '1', limit = '15' } = req.query;

  try {
    const scopedCollege = resolveScopedCollege(req, college);
    const match = buildPostMatch(scopedCollege, search);
    if (QUEUE_STATUSES.includes(status)) match.status = status; // "all" = no status filter

    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (safePage - 1) * safeLimit;

    const [posts, total] = await Promise.all([
      Post.find(match)
        .select('-viewedBy')
        .populate('author', 'fullName username college department role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      Post.countDocuments(match),
    ]);

    res.status(200).json({
      success: true,
      posts: posts.map(({ lovedBy = [], ...rest }) => ({ ...rest, likesCount: lovedBy.length })),
      total,
      page: safePage,
      hasMore: skip + posts.length < total,
    });
  } catch (error) {
    sendServerError(res, error);
  }
});

// ৩. Review Post: Approve / Decline / Add Comment (PATCH /api/admin/posts/:id/review)
router.patch('/posts/:id/review', verifyFirebaseToken, requireRole(['admin', 'moderator']), async (req, res) => {
  const { id } = req.params;
  const { status, adminComment = '', updatedLink = '' } = req.body;

  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Invalid post id!' });

  if (!['approved', 'declined', 'pending'].includes(status)) {
    return res.status(400).json({ message: 'Invalid moderation status!' });
  }

  try {
    const post = await Post.findById(id).populate('author', 'username');
    if (!post) return res.status(404).json({ message: 'Post not found!' });

    if (req.adminUser.role === 'moderator' && post.college !== req.adminUser.college) {
      return res.status(403).json({
        success: false,
        message: `Moderators can only review posts from their own college (${req.adminUser.college}).`,
      });
    }

    const previousStatus = post.status;
    const previousComment = post.adminComment || '';

    post.status = status;
    post.adminComment = String(adminComment).trim().slice(0, 500);

    // If a moderator fixes a reported link, it goes through the same checks as a student's upload
    if (String(updatedLink).trim()) {
      try {
        const meta = await inspectLink(String(updatedLink).trim(), { title: post.title, type: post.type });
        post.externalLink = meta.originalLink;
        post.unmaskedLink = meta.unmaskedLink;
        post.linkKey = normalizeLinkKey(meta.unmaskedLink || meta.originalLink);
        post.aiSafetyNote = meta.aiSafetyNote;
      } catch (linkError) {
        const { status: code, body } = linkErrorResponse(linkError);
        return res.status(code).json(body);
      }
    }

    // Approving again clears the old reports
    if (status === 'approved') post.reports = [];

    // Record who approved/declined (keep last 5 actions to stay lightweight)
    post.moderationHistory = [
      ...(post.moderationHistory || []),
      {
        by: req.adminUser._id,
        byUsername: req.adminUser.username,
        byCollege: req.adminUser.college,
        action: status,
        note: post.adminComment,
        at: new Date(),
      },
    ].slice(-5);

    await post.save();
    await notifyAuthor(post, previousStatus, previousComment);

    // Phone notification for the author (fire and forget: a push problem must never block moderation)
    if (previousStatus !== status && ['approved', 'declined'].includes(status) && post.author?._id) {
      const isApproved = status === 'approved';
      sendPushToUser(post.author._id, {
        title: isApproved ? 'Your post is live! 🎉' : 'Your post needs changes',
        body: isApproved
          ? `"${post.title}" was approved and is now visible to everyone.`
          : post.adminComment
          ? `"${post.title}": ${post.adminComment}`
          : `"${post.title}" was declined. Open your profile to see why.`,
        url: isApproved ? `/post/${post._id}` : `/${post.author.username}?tab=status`,
        tag: `post-${post._id}`,
      });
    }

    // Notify students in the same department when a new resource/post goes live
    if (previousStatus !== 'approved' && status === 'approved' && ['CSE', 'EEE', 'CE', 'ME'].includes(post.department)) {
      const deptUsers = await User.find({
        department: post.department,
        isBanned: { $ne: true },
        ...(post.author?._id ? { _id: { $ne: post.author._id } } : {}),
      })
        .select('_id')
        .limit(300)
        .lean();

      if (deptUsers.length > 0) {
        const semLabel = post.semester ? ` (Sem ${post.semester})` : '';
        const notifTitle = `New ${post.department}${semLabel} ${post.type || 'resource'}`.slice(0, 150);
        const notifMsg = `"${post.title}" was just shared.`.slice(0, 300);

        Notification.insertMany(
          deptUsers.map(({ _id }) => ({
            user: _id,
            type: 'new_resource',
            post: post._id,
            title: notifTitle,
            message: notifMsg,
          })),
          { ordered: false }
        ).catch((err) => console.warn('Dept notification insert failed:', err.message));

        // Kept in-app under the secondary Department tab so phone push stays spam-free
      }
    }

    res.status(200).json({
      success: true,
      message: `Post marked as ${status.toUpperCase()}!`,
      post,
    });
  } catch (error) {
    sendServerError(res, error);
  }
});

// ৪. Permanently Delete Malicious or Expired Post (DELETE /api/admin/posts/:id)
router.delete('/posts/:id', verifyFirebaseToken, requireRole(['admin']), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid post id!' });
    const deleted = await Post.findByIdAndDelete(req.params.id);
    await User.updateMany({ bookmarks: req.params.id }, { $pull: { bookmarks: req.params.id } });
    if (!deleted) return res.status(404).json({ message: 'Post not found!' });
    res.status(200).json({ success: true, message: 'Post permanently deleted!' });
  } catch (error) {
    sendServerError(res, error);
  }
});

// ৫. Reviews: list, approve/decline, delete (the public Reviews page only shows approved ones)
router.get('/reviews', verifyFirebaseToken, requireRole(['admin', 'moderator']), async (req, res) => {
  const { status = 'pending', page = '1', limit = '15' } = req.query;

  try {
    const filter = ['pending', 'approved', 'declined'].includes(status) ? { status } : {};
    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

    const [reviews, total, counts] = await Promise.all([
      Review.find(filter)
        .populate('user', 'fullName username college department')
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),
      Review.countDocuments(filter),
      Review.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    res.status(200).json({
      success: true,
      reviews,
      total,
      hasMore: safePage * safeLimit < total,
      counts: counts.reduce((acc, { _id, count }) => ({ ...acc, [_id]: count }), { pending: 0, approved: 0, declined: 0 }),
    });
  } catch (error) {
    sendServerError(res, error);
  }
});

router.patch('/reviews/:id/review', verifyFirebaseToken, requireRole(['admin', 'moderator']), async (req, res) => {
  const { id } = req.params;
  const { status, adminComment = '' } = req.body;

  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Invalid review id!' });
  if (!['approved', 'declined', 'pending'].includes(status)) {
    return res.status(400).json({ message: 'Invalid moderation status!' });
  }

  try {
    const review = await Review.findById(id);
    if (!review) return res.status(404).json({ message: 'Review not found!' });

    const previousStatus = review.status;
    const previousComment = review.adminComment || '';
    review.status = status;
    review.adminComment = String(adminComment).trim().slice(0, 500);
    await review.save();

    const statusChanged = status !== previousStatus && (status === 'approved' || status === 'declined');
    const replyChanged = Boolean(review.adminComment) && review.adminComment !== previousComment && status === 'approved';

    if (statusChanged) {
      const note = review.adminComment ? ` Reply: ${review.adminComment}` : '';
      const msg =
        status === 'approved'
          ? `Your review was approved and is now on the Reviews page. Thank you!${note}`
          : `Your review was not approved.${note}`;
      await notifyUser({
        user: review.user,
        type: status === 'approved' ? 'review_approved' : 'review_declined',
        title: status === 'approved' ? 'Your review is live!' : 'Review update',
        message: msg,
      });
      sendPushToUser(review.user, {
        title: status === 'approved' ? 'Your review is live! ⭐' : 'Update on your review',
        body: msg,
        url: '/reviews',
        tag: `review-${review._id}`,
      });
    } else if (replyChanged) {
      const msg = `Campus Hub Team replied: "${review.adminComment}"`;
      await notifyUser({
        user: review.user,
        type: 'review_reply',
        title: 'Team replied to your review',
        message: msg,
      });
      sendPushToUser(review.user, {
        title: 'Campus Hub Team replied to your review',
        body: review.adminComment,
        url: '/reviews',
        tag: `review-reply-${review._id}`,
      });
    }

    res.status(200).json({ success: true, message: `Review marked as ${status.toUpperCase()}!`, review });
  } catch (error) {
    sendServerError(res, error);
  }
});

router.delete('/reviews/:id', verifyFirebaseToken, requireRole(['admin']), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid review id!' });
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Review not found!' });
    res.status(200).json({ success: true, message: 'Review deleted.' });
  } catch (error) {
    sendServerError(res, error);
  }
});

// ৬. Promote/Demote Future Moderators (PUT /api/admin/users/role) - Strictly Super Admin Only
router.put('/users/role', verifyFirebaseToken, requireRole(['admin']), async (req, res) => {
  const { username = '', newRole } = req.body;
  const cleanUsername = String(username).toLowerCase().trim();

  if (!['student', 'moderator', 'admin'].includes(newRole)) {
    return res.status(400).json({ message: 'Invalid role specified!' });
  }

  if (cleanUsername === req.adminUser.username && newRole !== 'admin') {
    return res.status(400).json({ message: 'You cannot remove your own admin role!' });
  }

  try {
    const targetUser = await User.findOneAndUpdate({ username: cleanUsername }, { role: newRole }, { new: true });

    if (!targetUser) {
      return res.status(404).json({ message: `User @${username} not found!` });
    }

    res.status(200).json({
      success: true,
      message: `@${targetUser.username} is now assigned as ${newRole.toUpperCase()}!`,
      user: targetUser,
    });
  } catch (error) {
    sendServerError(res, error);
  }
});


// ৭. Ban or Unban a User (PUT /api/admin/users/ban) - Strictly Super Admin Only
router.put('/users/ban', verifyFirebaseToken, requireRole(['admin']), async (req, res) => {
  const { username = '', isBanned = true, reason = '' } = req.body;
  const cleanUsername = String(username).toLowerCase().trim();
  const cleanReason = String(reason).trim().slice(0, 200);

  if (!cleanUsername) {
    return res.status(400).json({ message: 'Username is required!' });
  }

  if (cleanUsername === req.adminUser.username) {
    return res.status(400).json({ message: 'You cannot suspend your own account!' });
  }

  try {
    const targetUser = await User.findOne({ username: cleanUsername });
    if (!targetUser) {
      return res.status(404).json({ message: `User @${username} not found!` });
    }
    if (targetUser.role === 'admin') {
      return res.status(403).json({ message: 'Admin accounts cannot be suspended.' });
    }

    targetUser.isBanned = Boolean(isBanned);
    targetUser.banReason = targetUser.isBanned ? cleanReason : '';
    await targetUser.save();

    res.status(200).json({
      success: true,
      message: targetUser.isBanned
        ? `@${targetUser.username} has been suspended.`
        : `@${targetUser.username} has been reinstated.`,
      user: {
        _id: targetUser._id,
        username: targetUser.username,
        isBanned: targetUser.isBanned,
        banReason: targetUser.banReason,
      },
    });
  } catch (error) {
    sendServerError(res, error);
  }
});



export default router;