/**
 * FreeMemory — Configuration example
 * Stage 8: Real AI analysis support
 *
 * Copy this file to config.js and fill in your values.
 * config.js is git-ignored and should NEVER be committed.
 *
 * DO NOT commit real API keys to version control.
 */

var FREEMEMORY_CONFIG = {
  // Analysis mode: "mock" (default) or "real"
  AI_MODE: "mock",

  // Real AI proxy settings (only used when AI_MODE is "real")
  // The proxy runs locally and keeps the API key on the server side.
  PROXY_URL: "http://localhost:3001",

  // The model to use for analysis (sent via the proxy)
  AI_MODEL: "claude-sonnet-4-6"
};

// This file won't be loaded in index.html.
// In real mode, the proxy server reads its own config from server/config.json.
