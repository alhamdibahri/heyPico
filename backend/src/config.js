const dotenv = require("dotenv");
dotenv.config();

function requireEnv(name) {
  const v = process.env[name];
  if (!v || !String(v).trim()) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return v;
}

const asInt = (v, d) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

const config = {
  port: asInt(process.env.PORT, 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  corsOrigins: (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),

  publicBaseUrl: process.env.PUBLIC_BASE_URL || `http://localhost:${asInt(process.env.PORT, 3000)}`,

  googleMaps: {
    serverKey: process.env.GOOGLE_MAPS_SERVER_KEY || "",
    browserKey: process.env.GOOGLE_MAPS_BROWSER_KEY || "",
  },

  limits: {
    rateWindowMs: asInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    rateMax: asInt(process.env.RATE_LIMIT_MAX, 60),

    cacheTtlSeconds: asInt(process.env.CACHE_TTL_SECONDS, 10 * 60),

    defaultRadiusMeters: asInt(process.env.DEFAULT_RADIUS_METERS, 5000),
    maxRadiusMeters: asInt(process.env.MAX_RADIUS_METERS, 50000),

    defaultLimit: asInt(process.env.DEFAULT_LIMIT, 5),
    maxLimit: asInt(process.env.MAX_LIMIT, 10),
  },
};

module.exports = { config, requireEnv };
