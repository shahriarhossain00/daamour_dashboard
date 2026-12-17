"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { dashboardGroups } from "@/data/dashboardSections";
import { clearTokens } from "@/lib/api";

function SidebarLinks({ pathname, onNavigate }) {
  const [closed, setClosed] = useState([]);

  const toggle = (title) =>
    setClosed((current) =>
      current.includes(title) ? current.filter((item) => item !== title) : [...current, title],
    );

  const linkClass = (active) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
      active
        ? "bg-[linear-gradient(90deg,#3B0A1E_0%,rgba(59,10,30,0.35)_100%)] font-medium text-white shadow-[inset_2px_0_0_#C9A27E]"
        : "text-[#D4D4D8] hover:bg-white/5 hover:text-white"
    }`;

  return (
    <nav className="flex flex-col gap-6 px-3 py-5">
      <Link href="/dashboard" onClick={onNavigate} className={linkClass(pathname === "/dashboard")}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="1.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" />
          <rect x="9.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" />
          <rect x="1.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" />
          <rect x="9.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" />
        </svg>
        Overview
      </Link>

      {dashboardGroups.map((group) => {
        const open = !closed.includes(group.title);

        return (
          <div key={group.title} className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => toggle(group.title)}
              className="flex items-center justify-between px-3 pb-2 text-xs font-medium tracking-[0.12em] text-[#A1A1AA] uppercase hover:text-white"
            >
              {group.title}
              <span className={`transition-transform ${open ? "" : "-rotate-90"}`}>▾</span>
            </button>

            {open &&
              group.sections.map((section, index) => {
                const href = `/dashboard/${section.slug}`;

                return (
                  <Link
                    key={section.slug}
                    href={href}
                    onClick={onNavigate}
                    className={linkClass(pathname === href)}
                  >
                    <span className="w-5 font-mono text-xs text-[#71717A]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {section.title}
                  </Link>
                );
              })}
          </div>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/dashboard" className="flex items-baseline gap-2">
      <span className="font-(family-name:--font-cormorant) text-2xl font-medium text-white">
        d’Aamour
      </span>
      <span className="text-xs tracking-[0.15em] text-[#A1A1AA] uppercase">Dashboard</span>
    </Link>
  );
}

export default function DashboardSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#0E0E10] px-4 py-4 lg:hidden">
        <Brand />
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className="flex size-10 items-center justify-center rounded-lg text-white hover:bg-white/10"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M3 5h14M3 10h14M3 15h14"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </header>

      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#0E0E10] transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <Brand />
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="text-xl text-[#A1A1AA] hover:text-white lg:hidden"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <SidebarLinks pathname={pathname} onNavigate={() => setOpen(false)} />
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
          <Link href="/" className="text-sm text-[#A1A1AA] hover:text-white">
            ← View website
          </Link>
          <button
            type="button"
            onClick={clearTokens}
            className="text-sm text-[#A1A1AA] hover:text-white"
          >
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
