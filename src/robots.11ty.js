import { absoluteUrl } from "../lib/markup.js";

export const data = {
  permalink: "/robots.txt",
  eleventyExcludeFromCollections: true,
};

export function render(data) {
  const origin = data.site.url;
  return `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl(origin, "/sitemap.xml")}\n# LLM context: ${absoluteUrl(origin, "/llms.txt")}\n`;
}
