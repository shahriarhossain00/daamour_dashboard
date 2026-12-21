import { useEffect, useState } from "react";
import { filterProductIds, productFamilies, toArray } from "@/services/api";
import { readError } from "@/utils/apiErrors";

const emptyFilters = { search: "", gender: "", families: [], sort: "" };

function searchText(product, families, ingredients) {
  const names = [product.name];
  productFamilies(product, families).forEach((family) => names.push(family.name));
  toArray(product.all_ingredients ?? product.ingredients).forEach((item) => {
    const match =
      item && typeof item === "object" ? item : ingredients.find((option) => option.id === item);
    if (match) names.push(match.name);
  });
  return names.filter(Boolean).join(" ").toLowerCase();
}

export default function useProductFilter(products, families = [], ingredients = []) {
  const [filters, setFilters] = useState(emptyFilters);
  const [result, setResult] = useState({ key: "", ids: null, error: null });

  const search = filters.search.trim().toLowerCase();
  const serverFilters = { gender: filters.gender, families: filters.families, sort: filters.sort };
  const serverKey = JSON.stringify(serverFilters);
  const serverActive = Boolean(filters.gender || filters.families.length || filters.sort);
  const key = JSON.stringify({ ...serverFilters, search });
  const active = serverActive || search !== "";

  useEffect(() => {
    if (!serverActive) return;
    let alive = true;
    const timer = setTimeout(() => {
      filterProductIds(JSON.parse(serverKey))
        .then((ids) => alive && setResult({ key: serverKey, ids, error: null }))
        .catch(
          (error) =>
            alive && setResult({ key: serverKey, ids: [], error: readError(error).message }),
        );
    }, 300);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [serverKey, serverActive]);

  const ready = !serverActive || result.key === serverKey;
  const byId = new Map(products.map((product) => [product.id, product]));
  const base = !serverActive
    ? products
    : ready
      ? result.ids.map((id) => byId.get(id)).filter(Boolean)
      : [];
  const filtered = search
    ? base.filter((product) => searchText(product, families, ingredients).includes(search))
    : base;

  return {
    filters,
    setFilters,
    clear: () => setFilters(emptyFilters),
    key,
    active,
    loading: serverActive && !ready,
    error: serverActive && ready ? result.error : null,
    filtered,
  };
}
