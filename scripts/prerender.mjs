import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

// Loaded through Vite below (not plain imports): the blog loader uses import.meta.glob.
let renderHeadHtml;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

const applyHead = (template, pathname, appHtml) => {
  const head = renderHeadHtml(pathname);
  let html = template.replace(
    /<!--seo:start-->[\s\S]*?<!--seo:end-->/,
    `<!--seo:start-->\n${head}\n    <!--seo:end-->`,
  );
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${appHtml}</div>`,
  );
  return html;
};

const writeRoute = async (template, render, pathname) => {
  const { appHtml } = await render(pathname);
  const page = applyHead(template, pathname, appHtml);
  const file =
    pathname === '/'
      ? path.join(dist, 'index.html')
      : path.join(dist, pathname.replace(/^\//, ''), 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, page);
  console.log(`prerendered ${pathname}`);
};

const vite = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
  ({ renderHeadHtml } = await vite.ssrLoadModule('/src/config/documentHead.js'));
  const { ROUTES, SITE } = await vite.ssrLoadModule('/src/config/site.js');
  const { blogPosts, postPath } = await vite.ssrLoadModule('/src/data/blog.js');
  const template = await readFile(path.join(dist, 'index.html'), 'utf8');

  if (!template.includes('<!--seo:start-->') || !template.includes('<div id="root"></div>')) {
    throw new Error('Built index.html is missing prerender markers.');
  }

  for (const route of ROUTES) {
    await writeRoute(template, render, route.path);
  }

  // A post whose photo is missing would go live with a broken image: fail instead.
  for (const post of blogPosts) {
    if (!existsSync(path.join(dist, post.image))) {
      throw new Error(`content/blog/${post.slug}.json: image ${post.image} is not in public/`);
    }
  }
  await writeRoute(template, render, '/blog');
  for (const post of blogPosts) {
    await writeRoute(template, render, postPath(post));
  }

  // public/sitemap.xml is hand-kept; add the blog to the built copy only.
  if (blogPosts.length) {
    const url = (loc, lastmod, changefreq, priority) =>
      `  <url>\n    <loc>${SITE.url}${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
    const entries =
      url('/blog', blogPosts[0].datePublished, 'weekly', '0.6') +
      blogPosts.map((p) => url(postPath(p), p.datePublished, 'monthly', '0.6')).join('');
    const file = path.join(dist, 'sitemap.xml');
    const xml = await readFile(file, 'utf8');
    if (!xml.includes('</urlset>')) throw new Error('dist/sitemap.xml has no </urlset>');
    await writeFile(file, xml.replace('</urlset>', `${entries}</urlset>`));
    console.log(`sitemap: added /blog and ${blogPosts.length} post(s)`);
  }

  const { appHtml } = await render('/404');
  await writeFile(
    path.join(dist, '404.html'),
    applyHead(template, '/404', appHtml),
  );
  console.log('prerendered /404');
} finally {
  await vite.close();
}
