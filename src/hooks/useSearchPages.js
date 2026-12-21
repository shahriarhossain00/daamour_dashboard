import { useState } from "react";

export default function useSearchPages(items, size = 15) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const text = query.trim().toLowerCase();
  const matches = text
    ? items.filter((item) =>
        String(item.name ?? "")
          .toLowerCase()
          .includes(text),
      )
    : items;
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const current = Math.min(page, pages);

  return {
    query,
    setQuery: (value) => {
      setQuery(value);
      setPage(1);
    },
    page: current,
    pages,
    setPage,
    total: matches.length,
    visible: matches.slice((current - 1) * size, current * size),
  };
}
