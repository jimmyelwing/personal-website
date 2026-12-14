import { absoluteUrl } from "../lib/markup.js";

export const data = {
  permalink: "/robots.txt",
  eleventyExcludeFromCollections: true,
};

export function render(data) {
  const origin = data.site.url;
  const sitemap = absoluteUrl(origin, "/sitemap.xml");
  const llms = absoluteUrl(origin, "/llms.txt");

  return `# Search crawlers and AI search: allow.
# OpenAI training crawl (GPTBot): disallow — deliberate preference, not a guarantee.
# OAI-SearchBot / ChatGPT-User: allow for ChatGPT Search and user-triggered fetches.

User-agent: GPTBot
Disallow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: *
Allow: /

Sitemap: ${sitemap}
# LLM context: ${llms}
`;
}
