import fs from "node:fs";
import { absoluteUrl, isoDateTime } from "./lib/markup.js";

function localePath(path, lang) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (lang === "en") {
    return normalized === "/" ? "/en/" : `/en${normalized}`;
  }
  return normalized;
}

function swapLocalePath(url, targetLang) {
  const path = url || "/";
  const withoutEn = path.replace(/^\/en(?=\/|$)/, "") || "/";
  return localePath(withoutEn, targetLang);
}

const fontFiles = [
  "source-serif-4-latin-wght-normal.woff2",
  "source-serif-4-latin-wght-italic.woff2",
  "source-serif-4-latin-ext-wght-normal.woff2",
  "source-serif-4-latin-ext-wght-italic.woff2",
];

export default function (eleventyConfig) {
  const fontSource = "node_modules/@fontsource-variable/source-serif-4";
  const fontCopy = {
    [`${fontSource}/LICENSE`]: "fonts/LICENSE",
  };
  for (const file of fontFiles) {
    fontCopy[`${fontSource}/files/${file}`] = `fonts/${file}`;
  }

  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({ "src/favicon.svg": "favicon.svg" });
  eleventyConfig.addPassthroughCopy(fontCopy);

  if (fs.existsSync("src/CNAME")) {
    eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  }

  const site = JSON.parse(fs.readFileSync(new URL("./src/_data/site.json", import.meta.url), "utf8"));
  if (String(site.url).includes("example.com")) {
    console.warn(
      "src/_data/site.json: url är fortfarande example.com. Kanoniska länkar, flöde och sitemap pekar fel tills den publika adressen är satt."
    );
  }

  eleventyConfig.addPreprocessor("drafts", "md", (data) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") return false;
  });

  eleventyConfig.amendLibrary("md", (mdLib) => {
    mdLib.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      const level = Number(token.tag.slice(1));
      if (level >= 2 && level <= 4 && !token.attrGet("id")) {
        const inline = tokens[idx + 1];
        const text = inline?.children?.length
          ? inline.children.map((child) => child.content || "").join("")
          : inline?.content || "";
        const base =
          text
            .trim()
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, "-")
            .replace(/^-|-$/g, "") || "avsnitt";
        env.headingIds ??= Object.create(null);
        const seen = env.headingIds[base] || 0;
        env.headingIds[base] = seen + 1;
        token.attrSet("id", seen === 0 ? base : `${base}-${seen + 1}`);
      }
      return self.renderToken(tokens, idx, options);
    };

    mdLib.renderer.rules.image = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      token.attrSet("loading", "lazy");
      token.attrSet("decoding", "async");
      return self.renderToken(tokens, idx, options);
    };

    const defaultLinkOpen =
      mdLib.renderer.rules.link_open ||
      ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));

    mdLib.renderer.rules.link_open = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      const href = token.attrGet("href") || "";
      if (/^https?:\/\//i.test(href) && !token.attrGet("rel")) {
        token.attrSet("rel", "external noopener");
      }
      return defaultLinkOpen(tokens, idx, options, env, self);
    };
  });

  eleventyConfig.addTransform("responsive-tables", (content, outputPath) => {
    if (!outputPath?.endsWith(".html") || !content.includes("<table")) return content;
    return content.replaceAll("<table", '<div class="table-wrap"><table').replaceAll("</table>", "</table></div>");
  });

  eleventyConfig.addFilter("groupByOrg", (items) => {
    const months = {
      jan: 1, feb: 2, mar: 3, apr: 4, maj: 5, may: 5, jun: 6,
      jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dec: 12,
    };

    function pointValue(text, isEnd) {
      const value = text.trim().toLowerCase();
      if (value === "nu" || value === "present") return { key: 9999 * 12 + 12, label: text.trim() };
      const monthYear = value.match(/^([a-zåäö]+)\s+(\d{4})$/);
      if (monthYear && months[monthYear[1]]) {
        return { key: Number(monthYear[2]) * 12 + months[monthYear[1]], label: text.trim() };
      }
      const yearOnly = value.match(/^(\d{4})$/);
      if (yearOnly) {
        const month = isEnd ? 12 : 1;
        return { key: Number(yearOnly[1]) * 12 + month, label: text.trim() };
      }
      return null;
    }

    function periodEdges(period) {
      const parts = String(period || "").split(/\s*[–—]\s*/);
      if (parts.length < 2) return null;
      const start = pointValue(parts[0], false);
      const end = pointValue(parts[1], true);
      if (!start || !end) return null;
      return { start, end };
    }

    const groups = [];
    for (const item of items || []) {
      const current = groups.at(-1);
      if (current && current.org === item.org) current.roles.push(item);
      else groups.push({ org: item.org, url: item.url || "", roles: [item] });
    }

    return groups.map((group) => {
      const roles = [...group.roles].sort((a, b) => {
        const aStart = periodEdges(a.period)?.start.key ?? -1;
        const bStart = periodEdges(b.period)?.start.key ?? -1;
        return bStart - aStart;
      });
      let span = "";
      if (roles.length > 1) {
        const edges = roles.map((role) => periodEdges(role.period)).filter(Boolean);
        if (edges.length === roles.length) {
          const earliest = edges.reduce((min, edge) => (edge.start.key < min.start.key ? edge : min));
          const latest = edges.reduce((max, edge) => (edge.end.key > max.end.key ? edge : max));
          span = `${earliest.start.label} – ${latest.end.label}`;
        }
      }
      return { ...group, roles, span };
    });
  });

  eleventyConfig.addCollection("posts", (collectionApi) =>
    collectionApi.getFilteredByGlob("src/blog/posts/**/*.md").sort((a, b) => b.date - a.date)
  );

  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  eleventyConfig.addShortcode("structuredData", function () {
    const data = this.ctx || {};
    const site = data.site;
    const copy = data.copy;
    const page = data.page || this.page;
    if (!site || !copy || page?.url === "/404.html") return "";

    const lang = data.lang === "en" ? "en" : "sv";
    const t = copy[lang];
    const homePath = lang === "en" ? "/en/" : "/";
    const pageUrl = absoluteUrl(site.url, page?.url || homePath);
    const personId = `${absoluteUrl(site.url, "/")}#person`;
    const sameAs = [site.links.linkedin];
    if (site.links.github && site.links.github !== "https://github.com/") {
      sameAs.push(site.links.github);
    }

    const person = {
      "@type": "Person",
      "@id": personId,
      name: site.name,
      jobTitle: t.site.title,
      email: site.email,
      url: absoluteUrl(site.url, homePath),
      homeLocation: { "@type": "Place", name: t.site.location },
      knowsLanguage: ["sv", "en"],
      sameAs,
    };

    const graph = [person];
    if (data.layout === "layouts/post.njk") {
      graph.push({
        "@type": "BlogPosting",
        headline: data.title,
        description: data.description || t.site.description,
        datePublished: page?.date ? isoDateTime(page.date) : undefined,
        inLanguage: lang,
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        author: { "@id": personId },
      });
    } else {
      graph.push({
        "@type": "WebSite",
        name: site.name,
        description: data.description || t.site.description,
        url: absoluteUrl(site.url, homePath),
        inLanguage: ["sv", "en"],
        author: { "@id": personId },
      });
    }

    const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll("<", "\\u003c");
    return `<script type="application/ld+json">${json}</script>`;
  });

  eleventyConfig.addFilter("localePath", localePath);
  eleventyConfig.addFilter("swapLocalePath", swapLocalePath);

  eleventyConfig.addFilter("readableDate", (dateObj, lang = "sv") => {
    if (!dateObj) return "";
    const locale = lang === "en" ? "en-GB" : "sv-SE";
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(dateObj);
  });

  eleventyConfig.addFilter("isoDate", (dateObj) => {
    if (!dateObj) return "";
    return isoDateTime(dateObj).slice(0, 10);
  });

  eleventyConfig.addFilter("isoDateTime", (dateObj) => (dateObj ? isoDateTime(dateObj) : ""));

  eleventyConfig.addFilter("postsForLang", (posts, lang) =>
    (posts || []).filter((post) => (post.data.lang || "sv") === lang)
  );

  eleventyConfig.addFilter("adjacentInLang", (posts, url, lang) => {
    const list = (posts || []).filter((post) => (post.data.lang || "sv") === lang);
    const index = list.findIndex((post) => post.url === url);
    if (index < 0) return { newer: null, older: null };
    return {
      newer: list[index - 1] || null,
      older: list[index + 1] || null,
    };
  });

  eleventyConfig.addFilter("alternatePostUrl", (posts, i18nKey, targetLang, fallback) => {
    if (!i18nKey) return fallback;
    const match = (posts || []).find(
      (post) => post.data.i18nKey === i18nKey && (post.data.lang || "sv") === targetLang
    );
    return match ? match.url : fallback;
  });

  return {
    pathPrefix: process.env.ELEVENTY_PATH_PREFIX || "/",
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "dist",
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
