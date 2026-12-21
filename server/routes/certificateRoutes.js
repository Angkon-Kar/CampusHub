// server/routes/certificateRoutes.js
import express from 'express';
import mongoose from 'mongoose';
import { Certificate } from '../models/Certificate.js';
import { User } from '../models/User.js';
import { Post } from '../models/Post.js';
import { verifyFirebaseToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import { sendServerError } from '../utils/httpError.js';

const router = express.Router();

const MIN_REQUIRED_POSTS = 15;
const CERT_PREFIX = 'CH-MOD';
const USER_PUBLIC_FIELDS = 'fullName username college department role avatarColor avatarUrl';

// Collision-safe next serial for the current year (CH-MOD-2026-001, 002, ...)
const generateNextCertId = async (year) => {
  const prefix = `${CERT_PREFIX}-${year}-`;
  const lastCert = await Certificate.findOne({
    certificateId: { $regex: `^${prefix}\\d+$` },
  })
    .sort({ certificateId: -1 })
    .select('certificateId')
    .lean();

  let nextNum = 1;
  if (lastCert?.certificateId) {
    const tail = Number(lastCert.certificateId.split('-').pop());
    if (Number.isFinite(tail) && tail >= 1) nextNum = tail + 1;
  }
  return `${prefix}${String(nextNum).padStart(3, '0')}`;
};

// 1. Public verification endpoint (QR scan & LinkedIn credential link target)
router.get('/verify/:certId', async (req, res) => {
  const certId = String(req.params.certId || '').trim().toUpperCase();
  if (!certId || certId.length > 40) {
    return res.status(400).json({ success: false, valid: false, message: 'Invalid certificate ID.' });
  }

  try {
    const cert = await Certificate.findOne({ certificateId: certId })
      .populate('user', USER_PUBLIC_FIELDS)
      .lean();

    if (!cert) {
      return res.status(404).json({ success: false, valid: false, message: 'Certificate not found.' });
    }

    res.status(200).json({
      success: true,
      valid: !cert.revoked,
      certificate: cert,
    });
  } catch (err) {
    sendServerError(res, err);
  }
});

// 2. Public certificates list for a user's profile page
router.get('/user/:username', async (req, res) => {
  const username = String(req.params.username || '').trim().toLowerCase();
  if (!username) return res.status(400).json({ success: false, message: 'Username is required.' });

  try {
    const certificates = await Certificate.find({ username, revoked: false })
      .sort({ issuedAt: -1 })
      .lean();

    res.status(200).json({ success: true, certificates });
  } catch (err) {
    sendServerError(res, err);
  }
});

// 3. Admin: list all issued & revoked certificates
router.get('/', verifyFirebaseToken, requireRole(['admin']), async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .populate('user', USER_PUBLIC_FIELDS)
      .sort({ issuedAt: -1 })
      .limit(200)
      .lean();

    res.status(200).json({ success: true, certificates });
  } catch (err) {
    sendServerError(res, err);
  }
});

// 3b. Admin: issue certificate by username (easier from Admin UI) or userId
router.post('/issue', verifyFirebaseToken, requireRole(['admin']), async (req, res) => {
  const {
    username,
    userId,
    roleTitle = 'Campus Lead & Content Moderator',
    tenureText = '1 Semester (3+ Months)',
    allowRenewal = false,
    forceOverride = false,
  } = req.body || {};

  try {
    let targetUser = null;
    if (userId && mongoose.isValidObjectId(userId)) {
      targetUser = await User.findById(userId).select('fullName username college department role').lean();
    } else if (username) {
      targetUser = await User.findOne({ username: String(username).trim().replace(/^@/, '').toLowerCase() })
        .select('fullName username college department role')
        .lean();
    }
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found with that username.' });
    }

    const adminUser = await User.findOne({ firebaseUid: req.firebaseUser.uid }).select('_id').lean();

    if (!allowRenewal) {
      const existing = await Certificate.findOne({ user: targetUser._id, revoked: false })
        .select('certificateId')
        .lean();
      if (existing) {
        return res.status(409).json({
          success: false,
          message: `This user already has an active certificate (${existing.certificateId}). Check "Allow renewal" to issue a new one.`,
          certificateId: existing.certificateId,
        });
      }
    }

    const [moderatedCount, authoredCount] = await Promise.all([
      Post.countDocuments({
        moderationHistory: { $elemMatch: { by: targetUser._id, action: 'approved' } },
      }),
      Post.countDocuments({ author: targetUser._id, status: 'approved' }),
    ]);

    const totalCount = moderatedCount + authoredCount;
    if (!forceOverride && totalCount < MIN_REQUIRED_POSTS) {
      return res.status(400).json({
        success: false,
        message: `Minimum ${MIN_REQUIRED_POSTS} moderated/approved posts required (Moderated: ${moderatedCount}, Authored: ${authoredCount}, Total: ${totalCount}). Check "Override 15-post limit" to issue anyway.`,
        stats: { moderatedCount, authoredCount, totalCount },
      });
    }

    const year = new Date().getFullYear();
    let certificate = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const certificateId = await generateNextCertId(year);
      try {
        certificate = await Certificate.create({
          certificateId,
          user: targetUser._id,
          recipientName: targetUser.fullName,
          username: targetUser.username,
          college: targetUser.college || 'DU Technology Unit',
          department: targetUser.department || 'Engineering',
          roleTitle: String(roleTitle).trim().slice(0, 100) || 'Campus Lead & Content Moderator',
          tenureText: String(tenureText).trim().slice(0, 80) || '1 Semester (3+ Months)',
          resourcesCount: totalCount,
          moderatedCount,
          authoredCount,
          issuedBy: adminUser?._id || null,
        });
        break;
      } catch (err) {
        if (err.code === 11000 && attempt === 0) continue;
        throw err;
      }
    }

    res.status(201).json({
      success: true,
      message: `Certificate ${certificate.certificateId} issued successfully.`,
      certificate,
    });
  } catch (err) {
    sendServerError(res, err);
  }
});

// 4. Admin: auto-generate & issue a certificate for a user
router.post('/issue/:userId', verifyFirebaseToken, requireRole(['admin']), async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.isValidObjectId(userId)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID.' });
  }

  const {
    roleTitle = 'Campus Lead & Content Moderator',
    tenureText = '1 Semester (3+ Months)',
    allowRenewal = false,
    forceOverride = false,
  } = req.body || {};

  try {
    const [targetUser, adminUser] = await Promise.all([
      User.findById(userId).select('fullName username college department role').lean(),
      User.findOne({ firebaseUid: req.firebaseUser.uid }).select('_id').lean(),
    ]);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Guard against accidentally issuing duplicate active certificates to the same person
    if (!allowRenewal) {
      const existing = await Certificate.findOne({ user: targetUser._id, revoked: false })
        .select('certificateId')
        .lean();
      if (existing) {
        return res.status(409).json({
          success: false,
          message: `This user already has an active certificate (${existing.certificateId}). Pass allowRenewal: true to issue a new one.`,
          certificateId: existing.certificateId,
        });
      }
    }

    // Count real moderation approvals (from Post.moderationHistory) + authored approved posts
    const [moderatedCount, authoredCount] = await Promise.all([
      Post.countDocuments({
        moderationHistory: {
          $elemMatch: { by: targetUser._id, action: 'approved' },
        },
      }),
      Post.countDocuments({
        author: targetUser._id,
        status: 'approved',
      }),
    ]);

    const totalCount = moderatedCount + authoredCount;

    if (!forceOverride && totalCount < MIN_REQUIRED_POSTS) {
      return res.status(400).json({
        success: false,
        message: `Minimum ${MIN_REQUIRED_POSTS} moderated/approved posts required (Moderated: ${moderatedCount}, Authored: ${authoredCount}, Total: ${totalCount}).`,
        stats: { moderatedCount, authoredCount, totalCount },
      });
    }

    const year = new Date().getFullYear();
    let certificate = null;

    // Retry once on rare concurrent E11000 serial collision
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const certificateId = await generateNextCertId(year);
      try {
        certificate = await Certificate.create({
          certificateId,
          user: targetUser._id,
          recipientName: targetUser.fullName,
          username: targetUser.username,
          college: targetUser.college || 'DU Technology Unit',
          department: targetUser.department || 'Engineering',
          roleTitle: String(roleTitle).trim().slice(0, 100) || 'Campus Lead & Content Moderator',
          tenureText: String(tenureText).trim().slice(0, 80) || '1 Semester (3+ Months)',
          resourcesCount: totalCount,
          moderatedCount,
          authoredCount,
          issuedBy: adminUser?._id || null,
        });
        break;
      } catch (err) {
        if (err.code === 11000 && attempt === 0) continue;
        throw err;
      }
    }

    res.status(201).json({
      success: true,
      message: `Certificate ${certificate.certificateId} issued successfully.`,
      certificate,
    });
  } catch (err) {
    sendServerError(res, err);
  }
});

// 5. Admin: revoke or reinstate an issued certificate
router.patch('/:certId/revoke', verifyFirebaseToken, requireRole(['admin']), async (req, res) => {
  const certId = String(req.params.certId || '').trim().toUpperCase();
  const { revoked = true, reason = '' } = req.body || {};

  try {
    const cert = await Certificate.findOneAndUpdate(
      { certificateId: certId },
      {
        $set: {
          revoked: Boolean(revoked),
          revokedReason: Boolean(revoked) ? String(reason).trim().slice(0, 200) : '',
          revokedAt: Boolean(revoked) ? new Date() : null,
        },
      },
      { new: true }
    ).lean();

    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found.' });
    }

    res.status(200).json({
      success: true,
      message: cert.revoked ? 'Certificate revoked.' : 'Certificate reinstated.',
      certificate: cert,
    });
  } catch (err) {
    sendServerError(res, err);
  }
});

export default router;