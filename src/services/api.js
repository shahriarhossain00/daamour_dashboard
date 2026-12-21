const API_URL = (import.meta.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

export const TOKEN_KEY = "daamour_tokens";
export const AUTH_EVENT = "daamour-auth";

export class ApiError extends Error {
  constructor(status, data) {
    super(errorMessage(data) || "Request failed (" + status + ")");
    this.status = status;
    this.data = data;
  }
}

function errorMessage(data) {
  if (!data) return "";
  if (typeof data === "string") return data;
  if (data.detail) return String(data.detail);
  return Object.entries(data)
    .map(([field, value]) => field + ": " + [].concat(value).join(" "))
    .join(" | ");
}

function getTokens() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(TOKEN_KEY));
  } catch {
    return null;
  }
}

export function saveTokens(tokens) {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

async function refreshAccess() {
  const refresh = getTokens()?.refresh;
  if (!refresh) return false;
  try {
    const data = await request("/api/token/refresh/", { method: "POST", body: { refresh } });
    saveTokens({ refresh: data.refresh ?? refresh, access: data.access });
    return true;
  } catch {
    clearTokens();
    return false;
  }
}

async function request(path, { method = "GET", body, auth = false, retry = true } = {}) {
  const headers = {};
  let payload = body;

  if (auth) {
    const access = getTokens()?.access;
    if (access) headers.Authorization = "Bearer " + access;
  }

  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), body instanceof FormData ? 60000 : 20000);
  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: payload,
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new ApiError(408, {
        detail: "The server is taking too long to respond. Please try again.",
      });
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 401 && auth && retry && (await refreshAccess())) {
    return request(path, { method, body, auth, retry: false });
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data);
  return data;
}

const post = (path, body) => request(path, { method: "POST", body, auth: true });
const patch = (path, body) => request(path, { method: "PATCH", body, auth: true });
const del = (path) => request(path, { method: "DELETE", auth: true });
const inflight = new Map();

function dedupe(key, run) {
  if (inflight.has(key)) return inflight.get(key);
  const promise = run().finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}

const get = (path) => dedupe("public:" + path, () => request(path));
const authGet = (path) => dedupe("auth:" + path, () => request(path, { auth: true }));

async function readAll(read, base) {
  const items = [];
  for (let page = 1; ; page += 1) {
    const data = await read(base + "?page=" + page);
    items.push(...toArray(data));
    if (Array.isArray(data) || !data?.next) return items;
  }
}

export const productSortOptions = [
  { value: "", label: "Most Relevant" },
  { value: "-best_selling,-created_at,id", label: "Best Selling" },
  { value: "-new_arrival,-created_at,id", label: "New Arrival" },
  { value: "price,id", label: "Price: Low to High" },
  { value: "-price,id", label: "Price: High to Low" },
  { value: "-created_at,id", label: "Newest First" },
];

export async function filterProductIds({ search, gender, families, sort }) {
  const ids = [];
  for (let page = 1; ; page += 1) {
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set("search", search);
    if (gender) params.set("gender", gender);
    families.forEach((id) => params.append("fragrance_families", id));
    if (sort) params.set("ordering", sort);

    const data = await get("/Perfumes/get-products-for-home/?" + params);
    toArray(data).forEach((item) => ids.push(item.id));
    if (Array.isArray(data) || !data?.next) return ids;
  }
}
const collection = (base, { authRead = false } = {}) => {
  const read = authRead ? authGet : get;

  return {
    list: () => readAll(read, base),
    create: (body) => post(base, body),
    update: (id, body) => patch(base + id + "/", body),
    remove: (id) => del(base + id + "/"),
  };
};

const singleton = (base) => ({
  get: () => get(base + "edit/"),
  create: (body) => post(base, body),
  update: (body) => patch(base + "edit/", body),
});

const listSingleton = (base) => ({
  get: () =>
    get(base).then((data) => {
      const record = Array.isArray(data) ? data[0] : (data?.results?.[0] ?? data);
      if (!record?.id) throw new ApiError(404, null);
      return record;
    }),
  create: (body) => post(base, body),
  update: (body) => patch(base + "edit/", body),
});

export const api = {
  auth: {
    login: (username, password) =>
      request("/api/token/", { method: "POST", body: { username, password } }),
  },

  hero: singleton("/Home/hero-page-data/"),
  footer: singleton("/Home/footer/"),
  recommendations: singleton("/Home/our-recommendations/"),
  brandStory: singleton("/Home/brand-story-section/"),
  bestSellers: singleton("/Home/our-best-sellers/"),
  discoverMore: singleton("/Home/discover-more-section/"),

  fragHero: singleton("/fragrances/fragrance-page-hero/"),
  fragImpression: singleton("/fragrances/first-impression/"),
  fragNotes: singleton("/fragrances/notes/"),
  fragFeeling: singleton("/fragrances/every-scent-begins-with-a-feeling/"),
  fragCharacters: {
    ...listSingleton("/fragrances/find-the-characters-that-speak-to-you/"),
    update: (body) => patch("/fragrances/find-the-characters-that-speak-to-you/1/", body),
  },

  storyHero: listSingleton("/story/hero/"),
  storyFeeling: listSingleton("/story/feeling/"),
  storyBoundaries: listSingleton("/story/boundaries/"),
  storyExpression: listSingleton("/story/expression/"),
  storyWorld: listSingleton("/story/world/"),

  contactHero: singleton("/contact/hero/"),
  contactInfo: singleton("/contact/information/"),
  contactLinks: singleton("/contact/links/"),
  letsTalk: collection("/contact/lets-talk/", { authRead: true }),
  letsTalkItem: (id) => authGet("/contact/lets-talk/" + id + "/"),

  families: collection("/Perfumes/fragrance-family/"),
  ingredients: collection("/Perfumes/ingredient/", { authRead: true }),
  products: collection("/Perfumes/product/"),

  pictures: {
    update: (pictureId, body) => patch("/Perfumes/product-pictures/" + pictureId + "/", body),
    remove: (pictureId) => del("/Perfumes/product-pictures/" + pictureId + "/"),
  },

  layers: {
    ofProduct: (productId) => get("/Perfumes/product-fragrance-layers/" + productId + "/"),
    create: (productId, body) =>
      post("/Perfumes/product-fragrance-layers/" + productId + "/", body),
    update: (layerId, body) => patch("/Perfumes/fragrance-layer-detail/" + layerId + "/", body),
    remove: (layerId) => del("/Perfumes/fragrance-layer-detail/" + layerId + "/"),
  },

  discover: {
    get: (productId) => get("/Perfumes/discover-layer-pic-detail/" + productId + "/"),
    create: (productId, body) => post("/Perfumes/discover-layer_pic/" + productId + "/", body),
    update: (productId, body) =>
      patch("/Perfumes/discover-layer-pic-detail/" + productId + "/", body),
    remove: (productId) => del("/Perfumes/discover-layer-pic-detail/" + productId + "/"),
  },

  impressions: {
    list: () => readAll(get, "/Perfumes/product-impression-section/"),
    create: (body) => post("/Perfumes/product-impression-section/", body),
    update: (id, body) => patch("/Perfumes/product-impression-section-detail/" + id + "/", body),
    remove: (id) => del("/Perfumes/product-impression-section-detail/" + id + "/"),
  },
};

export const toArray = (data) => (Array.isArray(data) ? data : (data?.results ?? []));

export function toFormData(values, repeatKeys = []) {
  const form = new FormData();

  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      const repeat =
        repeatKeys.includes(key) ||
        value.every((item) => item instanceof File || typeof item === "number");
      if (repeat) value.forEach((item) => form.append(key, item));
      else form.append(key, JSON.stringify(value));
      return;
    }

    if (value instanceof File) form.append(key, value);
    else if (typeof value === "object") form.append(key, JSON.stringify(value));
    else form.append(key, String(value));
  });

  return form;
}

export function mediaUrl(path) {
  if (!path) return "";
  if (typeof path !== "string") return path.image ? mediaUrl(path.image) : "";
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return path.startsWith("/media") ? API_URL + path : path;
}

export function formatPrice(price) {
  const value = Number(price);
  if (Number.isNaN(value)) return price ?? "";
  return (
    "৳" + value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}

export function productPictures(product) {
  const list = product?.pictures ?? product?.pics;
  return toArray(Array.isArray(list) ? list : list ? [list] : [])
    .map((picture) =>
      typeof picture === "string"
        ? { id: null, image: mediaUrl(picture) }
        : { id: picture.id, image: mediaUrl(picture.image) },
    )
    .filter((picture) => picture.image);
}

export const capitalize = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

export const layerOrder = ["top", "heart", "base"];

export function productIngredients(product, ingredients = []) {
  return toArray(product?.all_ingredients ?? product?.ingredients)
    .map((item) =>
      item && typeof item === "object" ? item : ingredients.find((option) => option.id === item),
    )
    .filter(Boolean);
}

export function productFamilies(product, families = []) {
  const details = toArray(product?.all_fragrance_families);
  if (details.length) return details;
  const ids = toArray(product?.fragrance_families);
  return families.filter((family) => ids.includes(family.id));
}
