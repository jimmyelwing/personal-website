export default {
  pagination: {
    data: "locales",
    size: 1,
    alias: "lang",
  },
  routeKey: "thoughts",
  permalink: (data) => data.routes[data.routeKey][data.lang],
  eleventyComputed: {
    title: (data) => data.copy[data.lang].thoughts.documentTitle,
    description: (data) => data.copy[data.lang].thoughts.description,
  },
};
