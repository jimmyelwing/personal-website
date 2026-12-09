export default {
  pagination: {
    data: "locales",
    size: 1,
    alias: "lang",
  },
  routeKey: "home",
  permalink: (data) => data.routes[data.routeKey][data.lang],
  eleventyComputed: {
    description: (data) => data.copy[data.lang].site.description,
  },
};
