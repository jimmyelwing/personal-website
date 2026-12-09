export default {
  pagination: {
    data: "locales",
    size: 1,
    alias: "lang",
  },
  permalink: (data) => (data.lang === "en" ? "/en/" : "/"),
  eleventyComputed: {
    description: (data) => data.copy[data.lang].site.description,
  },
};
