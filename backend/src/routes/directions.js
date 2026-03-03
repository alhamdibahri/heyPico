const express = require("express");
const { z } = require("zod");
const { validateBody } = require("../middlewares/validate");
const { directions } = require("../services/googleMaps");
const { put } = require("../store/sessionStore");
const { mapsDirectionsLink } = require("../utils/url");
const { config } = require("../config");

const router = express.Router();

const schema = z.object({
  origin: z.string().min(2).max(200),
  destination: z.string().min(2).max(200),
  mode: z.enum(["driving", "walking", "bicycling", "transit"]).optional(),
});

router.post("/", validateBody(schema), async (req, res) => {
  const { origin, destination, mode } = req.validated;

  const data = await directions({ origin, destination, mode: mode || "driving" });
  const route = data.routes?.[0];
  const leg = route?.legs?.[0];

  if (!route || !leg) {
    return res.status(404).json({ error: "No route found" });
  }

  const overviewPolyline = route?.overview_polyline?.points || null;

  const summary = {
    mode: mode || "driving",
    distance_text: leg?.distance?.text ?? null,
    duration_text: leg?.duration?.text ?? null,
    start_address: leg?.start_address ?? null,
    end_address: leg?.end_address ?? null,
    google_maps_directions_link: mapsDirectionsLink({
      origin,
      destination,
      mode: mode || "driving",
    }),
  };

  const sessionId = put({
    type: "directions",
    title: `Route: ${origin} → ${destination}`,
    origin,
    destination,
    mode: mode || "driving",
    polyline: overviewPolyline,
    markers: [
      {
        name: "Origin",
        address: summary.start_address || origin,
        lat: leg?.start_location?.lat,
        lng: leg?.start_location?.lng,
      },
      {
        name: "Destination",
        address: summary.end_address || destination,
        lat: leg?.end_location?.lat,
        lng: leg?.end_location?.lng,
      },
    ].filter((m) => typeof m.lat === "number" && typeof m.lng === "number"),
  });

  const map_view_url = `${config.publicBaseUrl.replace(/\/$/, "")}/m/${sessionId}`;

  res.json({
    origin,
    destination,
    summary,
    polyline: overviewPolyline,
    map_view_url,
  });
});

module.exports = { directionsRouter: router };
