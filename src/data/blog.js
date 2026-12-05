// Blog posts arrive from the Flaux Surface publisher as one JSON file each in content/blog/ (see its README).
// Eager glob = bundled at build time, so the same data serves the browser and the Vite SSR prerender.
// shortcut: every post ships in the main JS bundle; switch to a lazy glob if posts grow past a few dozen.
const files = import.meta.glob(['/content/blog/*.json', '!/content/blog/_*.json'], {
  eager: true,
  import: 'default',
});

const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isTextList = (v) => Array.isArray(v) && v.every(isText);

// A bad post throws with its file name, so the build fails and nothing broken goes live.
const check = (file, p) => {
  const fail = (why) => {
    throw new Error(`content/blog/${file}: ${why}`);
  };
  for (const key of ['slug', 'title', 'heroTitle', 'description', 'datePublished', 'image', 'imageAlt']) {
    if (!isText(p?.[key])) fail(`"${key}" is missing or empty`);
  }
  if (`${p.slug}.json` !== file) fail('slug must match the file name');
  // The slug becomes a folder and a URL, so keep it to plain lowercase words.
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) fail('slug must be lowercase letters, digits and dashes');
  const d = p.datePublished;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(Date.parse(d)) || new Date(d).toISOString().slice(0, 10) !== d) {
    fail('datePublished must be a real date as YYYY-MM-DD');
  }
  if (!p.image.startsWith('/')) fail('image must be a path under public/, starting with /');
  if (!isTextList(p.keywords)) fail('keywords must be a list of phrases');
  if (!Array.isArray(p.sections) || !p.sections.length) fail('sections must be a non-empty list');
  for (const s of p.sections) {
    // Same rule as the publisher (Surface checkContent): a section may be a list with no paragraphs.
    if (!isText(s?.heading) || !isTextList(s.paragraphs) || (!s.paragraphs.length && !s.list?.length)) {
      fail('every section needs a heading and at least one paragraph or list item');
    }
    if (s.list !== undefined && !isTextList(s.list)) fail(`section "${s.heading}": list must be a list of text`);
  }
  return p;
};

// Newest first; same-day posts by title.
export const blogPosts = Object.entries(files)
  .map(([path, post]) => check(path.split('/').pop(), post))
  .sort((a, b) => b.datePublished.localeCompare(a.datePublished) || a.title.localeCompare(b.title));

export const getBlogPost = (slug) => blogPosts.find((p) => p.slug === slug);

// No trailing slash: the site redirects /x/ to /x (public/.htaccess).
export const postPath = (post) => `/blog/${post.slug}`;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// WHY manual: toLocaleDateString can differ between Node (prerender) and the browser and break hydration.
export const formatPostDate = (iso) => {
  const [y, m, d] = iso.split('-');
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
};
