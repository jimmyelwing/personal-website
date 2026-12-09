export default {
  pagination: {
    data: "locales",
    size: 1,
    alias: "lang",
  },
  routeKey: "cv",
  permalink: (data) => data.routes[data.routeKey][data.lang],
  eleventyComputed: {
    title: (data) => data.copy[data.lang].about.documentTitle,
    description: (data) => data.copy[data.lang].about.description,
  },
};
