"use client";

import { useEffect, useState } from "react";
import { SearchInput, SmallButton, readError } from "@/components/dashboard/DashboardUI";
import { filterProductIds, productSortOptions } from "@/lib/api";

export const emptyFilters = { search: "", gender: "", families: [], sort: "" };

const genders = [
  { value: "", label: "All" },
  { value: "women", label: "For Women" },
  { value: "men", label: "For Men" },
  { value: "unisex", label: "Universal" },
];

const selectClass =
  "rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#3F3F46] outline-none focus:border-[#3B0A1E]";

export function useProductFilter(products) {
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
    key,
    active,
    loading: active && !ready,
    error: ready ? result.error : null,
    filtered,
  };
}

export default function ProductFilters({ filter, families }) {
  const { filters, setFilters, active, loading, filtered } = filter;
  const update = (changes) => setFilters((current) => ({ ...current, ...changes }));

  const toggleFamily = (id) =>
    update({
      families: filters.families.includes(id)
        ? filters.families.filter((item) => item !== id)
        : [...filters.families, id],
    });

  return (
    <div className="mb-5 flex flex-col gap-4 rounded-lg border border-[#F4F4F5] bg-[#FAFAFA] p-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          value={filters.search}
          onChange={(search) => update({ search })}
          placeholder="Search name, ingredient or family..."
        />

        <select
          aria-label="Gender"
          value={filters.gender}
          onChange={(event) => update({ gender: event.target.value })}
          className={selectClass}
        >
          {genders.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort by"
          value={filters.sort}
          onChange={(event) => update({ sort: event.target.value })}
          className={selectClass}
        >
          {productSortOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {active && (
          <SmallButton tone="danger" onClick={() => setFilters(emptyFilters)}>
            Clear filters
          </SmallButton>
        )}
      </div>

      {families.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#71717A] uppercase">Families</span>
          {families.map((family) => {
            const on = filters.families.includes(family.id);
            return (
              <button
                key={family.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleFamily(family.id)}
                className={
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors " +
                  (on
                    ? "border-[#3B0A1E] bg-[#3B0A1E] text-white"
                    : "border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#3B0A1E]")
                }
              >
                {family.name}
              </button>
            );
          })}
        </div>
      )}

      {active && (
        <p className="text-xs text-[#71717A]">
          {loading ? "Filtering..." : filtered.length + " matching products"}
        </p>
      )}
    </div>
  );
}
