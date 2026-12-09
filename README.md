# Personal website

Static site with a CV and thoughts. Built with [Eleventy](https://www.11ty.dev/) and published on **GitHub Pages**.

## Getting started

```bash
npm install
npm run serve
```

Open the local URL Eleventy prints (usually `http://localhost:8080`).

```bash
npm run build
```

Writes the finished files to `dist/`.

## Content

| What | Where |
|------|--------|
| Name, email, LinkedIn, GitHub | [`src/_data/site.json`](src/_data/site.json) |
| Copy (sv/en) | [`src/_data/copy.js`](src/_data/copy.js) |
| New blog post | `src/blog/posts/*.md` with `title`, `description`, `date`, `lang`, and a shared `i18nKey`. The layout comes from `posts.json` |
| Draft | `draft: true` in front matter — shown by `npm run serve`, omitted from `npm run build` |
| Feed | `/feed.xml` (Swedish) and `/en/feed.xml` (English) |

Languages: Swedish at `/`, English at `/en/`. Switch with the link in the menu.

## GitHub Pages

1. Create a GitHub repo and push `main`.
2. Under **Settings → Pages**: Source = **GitHub Actions**.
3. The workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds and deploys on every push to `main`.

### Custom domain

1. Create `src/CNAME` with one line, for example `www.example.com`.
2. At the registrar, point DNS as in [GitHub’s guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site):
   - Apex (`example.com`): `A`/`AAAA` records to GitHub’s addresses, or
   - Subdomain (`www…`): `CNAME` → `USERNAME.github.io`
3. In the repo settings under Pages: enter the same domain and turn on **Enforce HTTPS**.

Also set `url` in `src/_data/site.json` to the public address. Until then, canonical links, the feed, and the sitemap point at `https://example.com`, and the build warns about it.

### Project site without a custom domain

If the site is served at `https://USERNAME.github.io/REPO/` (not the user or organisation root), it needs a path prefix:

```bash
# Locally
set ELEVENTY_PATH_PREFIX=/REPO/
npm run build
```

In Actions, add an env var on the build step, for example `ELEVENTY_PATH_PREFIX: /personal-website/`.
With a custom domain the prefix should be `/` (the default).
