export default {
  pagination: {
    data: "locales",
    size: 1,
    alias: "lang",
  },
  permalink: (data) => (data.lang === "en" ? "/en/thoughts/" : "/thoughts/"),
  eleventyComputed: {
    title: (data) => data.copy[data.lang].thoughts.documentTitle,
    description: (data) => data.copy[data.lang].thoughts.description,
  },
};
