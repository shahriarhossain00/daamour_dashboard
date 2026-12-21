import { useEffect, useState } from "react";
import { filterProductIds } from "@/services/api";
import { readError } from "@/utils/apiErrors";

const emptyFilters = { search: "", gender: "", families: [], sort: "" };

export default function useProductFilter(products) {
  const [filters, setFilters] = useState(emptyFilters);
  const [result, setResult] = useState({ key: "", ids: null, error: null });

  const search = filters.search.trim();
  const key = JSON.stringify({ ...filters, search });
  const active = key !== JSON.stringify(emptyFilters);

  useEffect(() => {
    if (!active) return;
    let alive = true;
    const timer = setTimeout(() => {
      filterProductIds(JSON.parse(key))
        .then((ids) => alive && setResult({ key, ids, error: null }))
        .catch((error) => alive && setResult({ key, ids: [], error: readError(error).message }));
    }, 400);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [key, active]);

  const ready = active && result.key === key;
  const byId = new Map(products.map((product) => [product.id, product]));
  const filtered = !active
    ? products
    : ready
      ? result.ids.map((id) => byId.get(id)).filter(Boolean)
      : [];

  return {
    filters,
    setFilters,
    clear: () => setFilters(emptyFilters),
    search: search.toLowerCase(),
    key,
    active,
    loading: active && !ready,
    error: ready ? result.error : null,
    filtered,
  };
}
