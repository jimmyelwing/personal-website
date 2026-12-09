# Project structure

```
personal-website/
  .cursorRules                 # Agent/project rules
  CODING_STYLE.md              # Naming and conventions
  PROJECT_STRUCTURE.md         # This file
  README.md                    # Build, preview, GitHub Pages + domain
  package.json
  eleventy.config.js
  lib/
    markup.js                  # XML escape, absolute URLs, ISO dates
  .github/
    workflows/
      deploy.yml               # Build + deploy to GitHub Pages
  src/
    _data/
      site.json                # Shared identity (name, links)
      locales.js               # ["sv", "en"]
      copy.js                  # UI + page copy per language
    _includes/
      layouts/
        base.njk               # HTML shell, page links, language/theme controls, footer
        post.njk               # Post layout
      post-list-item.njk
    css/
      site.css                 # Responsive reading layout, light/dark accent palette, self-hosted Source Serif 4
    favicon.svg
    CNAME                        # Custom domain, copied to dist/CNAME
    feed.11ty.js               # /feed.xml and /en/feed.xml
    sitemap.11ty.js            # /sitemap.xml
    robots.11ty.js             # /robots.txt
    404.njk / 404.11tydata.js  # Bilingual 404, noindex
    index.njk / index.11tydata.js    # Current work first, past team leadership, editorial note, CV/email and nonempty writing list
    about.njk / about.11tydata.js    # CV, grouped roles, editorial work and contact links
    blog/
      index.njk / index.11tydata.js   # Public URL: /thoughts/
      posts/
        posts.json             # Layout for every post
        *.md                   # lang, i18nKey, optional draft (the author’s writing only)
  dist/                        # Build output (Pages artifact)
```

## Languages
- Swedish at `/`, `/about/`, `/thoughts/`
- English at `/en/`, `/en/about/`, `/en/thoughts/`
- Pair translated posts with the same `i18nKey` in front matter
- `draft: true` is included in `npm run serve` and omitted from `npm run build`
- Source Serif 4 is copied from `@fontsource-variable/source-serif-4` into `dist/fonts/` at build time

## Build flow
Source in `src/` → `npm run build` → static files in `dist/` → GitHub Pages via Actions.
