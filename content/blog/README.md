# Blog posts (Dr. Sheesha)

One file per post: `content/blog/<slug>.json`. Posts are written by the Flaux Surface publisher. Commit the file to
`main` and the `deploy` workflow builds the site and publishes it (Hostinger serves the `hostinger` branch). No other
file needs changing: the post page, the /blog list, the "Blog" menu link, the sitemap and structured data all pick it up.

Copy an existing post and change:

- `slug` — must equal the file name (without `.json`), lowercase letters, digits and dashes; the page is `/blog/<slug>`
  (no trailing slash).
- `title` (the page heading and browser title), `heroTitle` (a few short words shown above the heading),
  `description` (search snippet, ~155 characters).
- `datePublished` — `YYYY-MM-DD`. Newest posts show first.
- `image` (a path under `public/`, e.g. `/blog/<slug>.webp`, the file must exist) and `imageAlt`.
- `keywords` — a list of phrases.
- `sections` — each `{ "heading": "…", "paragraphs": ["…"], "list": ["…"] }` (`list` optional). Text is shown as
  plain text; HTML is not rendered.
  A section may also have `"buttons": [{ "label": "Book a table", "url": "https://…" }]` (https only), shown side by side under its text.
  Bare web addresses in the text become links.

Files starting with `_` are ignored. A missing field, a bad date, a slug/file-name mismatch or a missing image fails
the build, so a broken post never goes live.
