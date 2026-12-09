export default {
  pagination: {
    data: "locales",
    size: 1,
    alias: "lang",
  },
  permalink: (data) => (data.lang === "en" ? "/en/about/" : "/about/"),
  eleventyComputed: {
    title: (data) => data.copy[data.lang].about.documentTitle,
    description: (data) => data.copy[data.lang].about.description,
  },
};
