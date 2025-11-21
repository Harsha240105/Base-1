/* Configuration (contains API key) - kept in one file per project rules */
window.ENV = {
  COINGECKO_BASE_URL: "https://api.coingecko.com/api/v3",
  API_KEY: "CG-oeacZESd629W4NHFyvqfKdx6"
};

// Backwards compatibility: small window.CONFIG object (optional)
window.CONFIG = {
  COINGECKO_BASE_URL: window.ENV.COINGECKO_BASE_URL
};
