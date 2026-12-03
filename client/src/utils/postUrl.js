// client/src/utils/postUrl.js
// Medium-style SEO URLs: /post/cse-question-2022-67a3f1b2c8d9e01234567890
// Works for every post type (resource, article, course, project) with ZERO database changes,
// and stays 100% backwards-compatible with old /post/<24-hex-id> links.

const OBJECT_ID_RE = /([a-f0-9]{24})$/i;

export const slugifyTitle = (title = '') =>
  String(title)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);

export const getPostPath = (post) => {
  if (!post) return '/';
  const id = typeof post === 'string' ? post : post._id;
  if (!id) return '/';
  const slug = typeof post === 'object' ? slugifyTitle(post.title) : '';
  return slug ? `/post/${slug}-${id}` : `/post/${id}`;
};

// Extracts the 24-char MongoDB ObjectId from either "title-slug-<id>" or plain "<id>"
export const extractPostId = (param = '') => {
  const match = String(param).trim().match(OBJECT_ID_RE);
  return match ? match[1] : String(param).trim();
};