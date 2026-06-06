/**
 * FreeMemory — Configuration
 *
 * AI_MODE: "mock" (default) or "real"
 * PROXY_URL: URL of the local AI proxy server (only used in real mode)
 *
 * To use real AI:
 *   1. Copy server/config.example.json to server/config.json and fill in your API key
 *   2. Start the proxy: node server/proxy.js
 *   3. Change AI_MODE to "real" below
 *
 * API key lives ONLY on the proxy server side. Never paste it here.
 */
var FREEMEMORY_CONFIG = {
  AI_MODE: "mock",
  PROXY_URL: "http://localhost:3001"
};
