const NodeCache = require("node-cache");
const { Client } = require("@googlemaps/google-maps-services-js");
const { config } = require("../config");

const client = new Client({});
const cache = new NodeCache({ stdTTL: config.limits.cacheTtlSeconds });

function cacheKey(prefix, obj) {
  return `${prefix}:${JSON.stringify(obj)}`;
}

async function placesTextSearch({ query, location, radius }) {
  if (!config.googleMaps.serverKey) {
    throw new Error("GOOGLE_MAPS_SERVER_KEY is not set");
  }
  const key = config.googleMaps.serverKey;
  const params = {
    query,
    key,
  };
  if (location) params.location = location;
  if (radius) params.radius = radius;

  const ck = cacheKey("placesTextSearch", params);
  const cached = cache.get(ck);
  if (cached) return cached;

  const resp = await client.textSearch({ params, timeout: 10_000 });
  cache.set(ck, resp.data);
  return resp.data;
}

async function directions({ origin, destination, mode }) {
  if (!config.googleMaps.serverKey) {
    throw new Error("GOOGLE_MAPS_SERVER_KEY is not set");
  }
  const key = config.googleMaps.serverKey;
  const params = { origin, destination, mode: mode || "driving", key };

  const ck = cacheKey("directions", params);
  const cached = cache.get(ck);
  if (cached) return cached;

  const resp = await client.directions({ params, timeout: 10_000 });
  cache.set(ck, resp.data);
  return resp.data;
}

module.exports = { placesTextSearch, directions };
