import { absoluteUrl, isoDateTime, xmlEscape } from "../lib/markup.js";

export const data = {
  permalink: "/sitemap.xml",
  eleventyExcludeFromCollections: true,
};

export function render(data) {
  const entries = [];
  const routes = data.routes || {};

  for (const page of Object.values(routes)) {
    for (const url of Object.values(page)) {
      if (url.endsWith(".xml")) continue;
      entries.push({ url });
    }
  }

  for (const post of data.collections.posts || []) {
    if (!post.url) continue;
    if (post.data.draft && process.env.ELEVENTY_RUN_MODE === "build") continue;
    entries.push({ url: post.url, date: post.date });
  }

  const urls = entries
    .map((entry) => {
      const loc = xmlEscape(absoluteUrl(data.site.url, entry.url));
      const lastmod = entry.date ? `<lastmod>${isoDateTime(entry.date).slice(0, 10)}</lastmod>` : "";
      return `  <url><loc>${loc}</loc>${lastmod}</url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
