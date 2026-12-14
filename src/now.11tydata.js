export default {
  pagination: {
    data: "locales",
    size: 1,
    alias: "lang",
  },
  routeKey: "now",
  permalink: (data) => data.routes[data.routeKey][data.lang],
  eleventyComputed: {
    title: (data) => data.copy[data.lang].now.documentTitle,
    description: (data) => data.copy[data.lang].now.description,
  },
};
