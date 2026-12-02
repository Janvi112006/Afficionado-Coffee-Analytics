/**
 * Simple API helper for communicating with the Flask backend.
 * Converts the active filter state into clean URL query parameters.
 */

export async function fetchApi(endpoint, filters = {}) {
  const params = new URLSearchParams();

  if (filters.category && filters.category !== "All") {
    params.set("category", filters.category);
  }
  if (filters.productType && filters.productType !== "All") {
    params.set("product_type", filters.productType);
  }
  if (filters.location && filters.location !== "All") {
    params.set("store_location", filters.location);
  }
  if (filters.search && filters.search.trim()) {
    params.set("search", filters.search.trim());
  }
  if (filters.topN) {
    params.set("top_n", String(filters.topN));
  }

  const query = params.toString();
  const url = query ? `/api/${endpoint}?${query}` : `/api/${endpoint}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`API error (${response.status}) while loading ${endpoint}`);
  }
  return response.json();
}
