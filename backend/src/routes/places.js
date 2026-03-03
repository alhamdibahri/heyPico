const express = require("express");
const { z } = require("zod");
const { validateBody } = require("../middlewares/validate");
const { placesTextSearch } = require("../services/googleMaps");
const { put } = require("../store/sessionStore");
const { mapsPlaceLink } = require("../utils/url");
const { config } = require("../config");

const router = express.Router();

const schema = z.object({
  query: z.string().min(2).max(200),
  near: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
  radius_m: z.number().int().positive().optional(),
  limit: z.number().int().positive().optional(),
});

router.post("/search", validateBody(schema), async (req, res) => {
  const { query, near, radius_m, limit } = req.validated;

  const radius = Math.min(
    radius_m ?? config.limits.defaultRadiusMeters,
    config.limits.maxRadiusMeters
  );

  const lim = Math.min(limit ?? config.limits.defaultLimit, config.limits.maxLimit);

  const location = near ? { lat: near.lat, lng: near.lng } : undefined;

  const data = await placesTextSearch({ query, location, radius });
  const results = (data.results || []).slice(0, lim).map((p) => {
    const lat = p?.geometry?.location?.lat;
    const lng = p?.geometry?.location?.lng;
    const placeId = p?.place_id;

    return {
      name: p?.name ?? null,
      address: p?.formatted_address ?? null,
      rating: typeof p?.rating === "number" ? p.rating : null,
      user_ratings_total: typeof p?.user_ratings_total === "number" ? p.user_ratings_total : null,
      place_id: placeId ?? null,
      location: lat != null && lng != null ? { lat, lng } : null,
      google_maps_link: mapsPlaceLink({ query: p?.name ?? query, placeId }),
    };
  });

  const sessionId = put({
    type: "places",
    title: `Results for: ${query}`,
    query,
    markers: results
      .filter((r) => r.location)
      .map((r) => ({
        name: r.name,
        address: r.address,
        lat: r.location.lat,
        lng: r.location.lng,
        link: r.google_maps_link,
      })),
  });

  const map_view_url = `${config.publicBaseUrl.replace(/\/$/, "")}/m/${sessionId}`;

  res.json({
    query,
    count: results.length,
    results,
    map_view_url,
  });
});

module.exports = { placesRouter: router };
