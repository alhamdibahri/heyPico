const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { config } = require("./config");
const { apiLimiter } = require("./middlewares/rateLimit");
const { placesRouter } = require("./routes/places");
const { directionsRouter } = require("./routes/directions");
const { mapViewRouter } = require("./routes/mapView");

const app = express();

// Security headers
app.use(helmet({
  // Map viewer loads Google scripts; allow them via CSP customization if you want stricter CSP.
  contentSecurityPolicy: false,
}));

// Logging
app.use(morgan("combined"));

// JSON body
app.use(express.json({ limit: "256kb" }));

// CORS (API only). Map viewer is a normal page (no CORS needed).
const corsOrigins = config.corsOrigins.length ? config.corsOrigins : undefined;
app.use("/api", cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // allow curl / server-to-server
    if (!corsOrigins) return cb(null, true); // allow all if not configured
    if (corsOrigins.includes(origin)) return cb(null, true);
    return cb(new Error("CORS blocked for origin: " + origin));
  },
  credentials: true,
}));

// Rate limiting for API endpoints
app.use("/api", apiLimiter);

// Health
app.get("/healthz", (_req, res) => res.json({ ok: true }));

// API routes
app.use("/api/places", placesRouter);
app.use("/api/directions", directionsRouter);

// Embedded map viewer
app.use("/m", mapViewRouter);

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status = err.statusCode || 500;
  const msg = status >= 500 ? "Internal server error" : err.message;
  if (config.nodeEnv !== "production") {
    // helpful in dev
    // eslint-disable-next-line no-console
    console.error(err);
  }
  res.status(status).json({ error: msg });
});

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${config.port}`);
  // eslint-disable-next-line no-console
  console.log(`Map viewer: http://localhost:${config.port}/m/<id>`);
});
