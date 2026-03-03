const rateLimit = require("express-rate-limit");
const { config } = require("../config");

const apiLimiter = rateLimit({
  windowMs: config.limits.rateWindowMs,
  limit: config.limits.rateMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

module.exports = { apiLimiter };
