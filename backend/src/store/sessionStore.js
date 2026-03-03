const NodeCache = require("node-cache");
const crypto = require("crypto");
const { config } = require("../config");

// In-memory session store for map viewer data.
// For a code test, this is sufficient. If you deploy, swap to Redis.
const store = new NodeCache({
  stdTTL: config.limits.cacheTtlSeconds,
  checkperiod: Math.max(60, Math.floor(config.limits.cacheTtlSeconds / 2)),
});

function genId(len = 10) {
  // base64url output, safe for URLs
  return crypto
    .randomBytes(Math.ceil((len * 3) / 4))
    .toString("base64url")
    .slice(0, len);
}

function put(data) {
  const id = genId(10);
  store.set(id, data);
  return id;
}

function get(id) {
  return store.get(id);
}

module.exports = { put, get };