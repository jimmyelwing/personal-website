import { absoluteUrl, isoDateTime, xmlEscape } from "../lib/markup.js";

export const data = {
  pagination: {
    data: "locales",
    size: 1,
    alias: "lang",
  },
  permalink: (data) => (data.lang === "en" ? "/en/feed.xml" : "/feed.xml"),
  eleventyExcludeFromCollections: true,
};

export function render(data) {
  const lang = data.lang === "en" ? "en" : "sv";
  const t = data.copy[lang];
  const posts = (data.collections.posts || []).filter((post) => (post.data.lang || "sv") === lang);
  const homePath = lang === "en" ? "/en/" : "/";
  const feedPath = lang === "en" ? "/en/feed.xml" : "/feed.xml";
  const updated = posts.length ? isoDateTime(posts[0].date) : isoDateTime(new Date());

  const entries = posts
    .map((post) => {
      const url = absoluteUrl(data.site.url, post.url);
      const summary = post.data.description ? `<summary>${xmlEscape(post.data.description)}</summary>` : "";
      const body = post.templateContent || "";
      return `  <entry>
    <title>${xmlEscape(post.data.title)}</title>
    <link href="${xmlEscape(url)}"/>
    <id>${xmlEscape(url)}</id>
    <updated>${isoDateTime(post.date)}</updated>
    <author><name>${xmlEscape(data.site.name)}</name></author>
    ${summary}
    <content type="html">${xmlEscape(body)}</content>
  </entry>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">
  <title>${xmlEscape(`${data.site.name} — ${t.thoughts.heading}`)}</title>
  <subtitle>${xmlEscape(t.thoughts.lede)}</subtitle>
  <link href="${xmlEscape(absoluteUrl(data.site.url, feedPath))}" rel="self"/>
  <link href="${xmlEscape(absoluteUrl(data.site.url, homePath))}" rel="alternate"/>
  <id>${xmlEscape(absoluteUrl(data.site.url, feedPath))}</id>
  <updated>${updated}</updated>
  <author><name>${xmlEscape(data.site.name)}</name></author>
${entries}
</feed>
`;
}
