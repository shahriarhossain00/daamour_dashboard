"use client";

import Link from "next/link";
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
      general || (Object.keys(fields).length ? "Please fix the highlighted fields." : error.message);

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
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-[#F4F4F5] px-2.5 py-1 text-xs font-medium text-[#52525B]">
            App: {section.app}
          </span>
          <span className="rounded-full bg-[#3B0A1E]/8 px-2.5 py-1 text-xs font-medium text-[#3B0A1E]">
            {section.mode}
          </span>
        </div>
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
    <div className={`rounded-xl border px-4 py-3 text-sm ${styles[notice.type]}`}>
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
      className={`rounded-lg border bg-white px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${tones[tone]}`}
    >
      {children}
    </button>
  );
}
