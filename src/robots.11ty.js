import { absoluteUrl } from "../lib/markup.js";

export const data = {
  permalink: "/robots.txt",
  eleventyExcludeFromCollections: true,
};

export function render(data) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl(data.site.url, "/sitemap.xml")}\n`;
}
