// app.json holds the settings; GitHub Pages serves the site from /segniamo, so its build sets BASE_URL.
module.exports = ({ config }) =>
  process.env.BASE_URL ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.BASE_URL } } : config;
