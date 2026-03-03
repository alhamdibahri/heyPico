function mapsPlaceLink({ query, placeId }) {
  // Prefer place_id if present; otherwise fallback to query.
  const base = "https://www.google.com/maps/search/?api=1";
  const params = new URLSearchParams();
  if (query) params.set("query", query);
  if (placeId) params.set("query_place_id", placeId);
  return `${base}&${params.toString()}`;
}

function mapsDirectionsLink({ origin, destination, originPlaceId, destinationPlaceId, mode }) {
  const base = "https://www.google.com/maps/dir/?api=1";
  const params = new URLSearchParams();
  if (origin) params.set("origin", origin);
  if (destination) params.set("destination", destination);
  if (originPlaceId) params.set("origin_place_id", originPlaceId);
  if (destinationPlaceId) params.set("destination_place_id", destinationPlaceId);
  if (mode) params.set("travelmode", mode);
  return `${base}&${params.toString()}`;
}

module.exports = { mapsPlaceLink, mapsDirectionsLink };
