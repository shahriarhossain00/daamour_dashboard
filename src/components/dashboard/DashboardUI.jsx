"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ApiError, clearTokens } from "@/lib/api";

export function readError(error) {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      clearTokens();
      return { message: "Session expired. Please log in again.", fields: {} };
    }

    const data = error.data && typeof error.data === "object" ? error.data : {};
    const fields = Object.fromEntries(
      Object.entries(data)
        .filter(([key]) => key !== "detail" && key !== "non_field_errors")
        .map(([key, value]) => [key, [].concat(value).join(" ")]),
    );
    const general = data.detail ?? [].concat(data.non_field_errors ?? []).join(" ");
    const message =
      general ||
      (Object.keys(fields).length ? "Please fix the highlighted fields." : error.message);

    return { message, fields };
  }

  return { message: "Could not reach the server. Is the backend running?", fields: {} };
}

export const isNotFound = (error) => error instanceof ApiError && error.status === 404;

export function PageHeader({ section, actions }) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#E4E4E7] bg-white px-4 py-5 md:flex-row md:items-end md:justify-between md:px-8">
      <div className="flex flex-col gap-2">
        <nav className="flex items-center gap-2 text-xs text-[#71717A]">
          <Link href="/dashboard" className="hover:text-[#3B0A1E]">
            Dashboard
          </Link>
          <span>/</span>
          <span>{section.group}</span>
        </nav>
        <h1 className="text-2xl font-semibold text-[#18181B]">{section.title}</h1>
        <p className="text-sm text-[#71717A]">{section.description}</p>
      </div>
      {actions}
    </div>
  );
}

export function Card({ title, action, children }) {
  return (
    <section className="rounded-xl border border-[#E4E4E7] bg-white">
      {title && (
        <div className="flex items-center justify-between gap-4 border-b border-[#F4F4F5] px-5 py-4">
          <h2 className="text-base font-semibold text-[#18181B]">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Notice({ notice }) {
  if (!notice) return null;

  const styles = {
    success: "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]",
    error: "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
    info: "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]",
  };

  return (
    <div className={"rounded-xl border px-4 py-3 text-sm " + styles[notice.type]}>
      {notice.text}
    </div>
  );
}

export function Loading() {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-sm text-[#71717A]">
      <span className="size-5 animate-spin rounded-full border-2 border-[#E4E4E7] border-t-[#3B0A1E]" />
      Loading...
    </div>
  );
}

export function PrimaryButton({ children, onClick, disabled, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="rounded-lg bg-[#3B0A1E] px-4 py-2 text-sm font-medium text-white hover:bg-[#2A0715] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function SmallButton({ children, onClick, tone = "default", disabled }) {
  const tones = {
    default: "border-[#E4E4E7] text-[#3F3F46] hover:bg-[#F4F4F5]",
    danger: "border-[#FECACA] text-[#DC2626] hover:bg-[#FEF2F2]",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={
        "rounded-lg border bg-white px-3 py-1.5 text-xs font-medium disabled:opacity-50 " +
        tones[tone]
      }
    >
      {children}
    </button>
  );
}

export function Modal({ title, onClose, wide = false, children }) {
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") closeRef.current();
    };
    const previous = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 md:p-10"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={"w-full rounded-xl bg-white shadow-xl " + (wide ? "max-w-4xl" : "max-w-lg")}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#F4F4F5] px-5 py-4">
          <h2 className="text-base font-semibold text-[#18181B]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ text, onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Are you sure?" onClose={onCancel}>
      <p className="text-sm text-[#52525B]">{text}</p>
      <div className="mt-6 flex justify-end gap-2">
        <SmallButton onClick={onCancel} disabled={busy}>
          Cancel
        </SmallButton>
        <button
          type="button"
          onClick={confirm}
          disabled={busy}
          className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#B91C1C] disabled:opacity-60"
        >
          {busy ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Modal>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search by name..." }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-[#E4E4E7] px-3 py-2 text-sm outline-none focus:border-[#3B0A1E] md:max-w-xs"
    />
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  return (
    <div className="mt-5 flex items-center justify-between gap-3 text-sm text-[#71717A]">
      <span>
        Page {page} of {pages}
      </span>
      <div className="flex gap-2">
        <SmallButton disabled={page === 1} onClick={() => onChange(page - 1)}>
          Previous
        </SmallButton>
        <SmallButton disabled={page === pages} onClick={() => onChange(page + 1)}>
          Next
        </SmallButton>
      </div>
    </div>
  );
}

export function useSearchPages(items, size = 15) {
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
