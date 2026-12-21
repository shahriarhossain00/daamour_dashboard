import { useEffect, useState } from "react";
import { filterProductIds } from "@/services/api";
import { readError } from "@/utils/apiErrors";

const emptyFilters = { search: "", gender: "", families: [], sort: "" };

export default function useProductFilter(products) {
  const [filters, setFilters] = useState(emptyFilters);
  const [result, setResult] = useState({ key: "", ids: null, error: null });

  const key = JSON.stringify({ ...filters, search: filters.search.trim() });
  const active = key !== JSON.stringify(emptyFilters);

  useEffect(() => {
    if (!active) return;
    let alive = true;
    const timer = setTimeout(() => {
      filterProductIds({ ...filters, search: filters.search.trim() })
        .then((ids) => alive && setResult({ key, ids, error: null }))
        .catch((error) => alive && setResult({ key, ids: [], error: readError(error).message }));
    }, 400);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [key, active, filters]);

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
    key,
    active,
    loading: active && !ready,
    error: ready ? result.error : null,
    filtered,
  };
}
