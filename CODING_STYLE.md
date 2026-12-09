# Coding style

## General
- Keep templates and CSS simple and explicit.
- User-facing copy lives in `src/_data/copy.js` (sv + en); do not hardcode UI strings in layouts.
- No unused files, commented-out experiments, or speculative abstractions.

## Naming
- Files: kebab-case (`base.njk`, `site.css`, `valkommen.md`).
- CSS custom properties: `--color-*`, `--font-*`, `--space-*`, `--radius-*`.
- Data keys in `site.json`: camelCase.

## Templates (Nunjucks / Eleventy)
- One layout responsibility per include.
- Pass content through `{% block %}` / `{{ content | safe }}` rather than duplicating chrome.
- Fixed pages set `routeKey` and read URLs from `src/_data/routes.json`.
- Front matter on posts: `title`, `description`, `date`, `lang` (`sv`|`en`), `i18nKey` (shared across translations), `permalink` (translated slug under `/tankar/` or `/en/thoughts/`). Optional `draft: true` shows the post in `npm run serve` only.

## CSS
- Mobile-first.
- Use custom properties for palette and type; avoid scattered magic values.
- Prefer semantic class names tied to structure (`.hero`, `.post-list`) over utility soup.

## Content edits
- New blog post: add `src/blog/posts/slug.md` (and translation twin) with `lang` + matching `i18nKey`, then `npm run build`. The post layout comes from `src/blog/posts/posts.json`. Write the post yourself — do not publish AI-authored posts.
- UI/page text: edit `src/_data/copy.js`.
- Site-wide name/links: edit `src/_data/site.json` only.
- Custom domain: put the hostname in `src/CNAME` (copied to `dist/` when present).
