import { useState } from "react";
import { Link, useLocation } from "react-router";
import { dashboardGroups } from "@/config/sections";
import { clearTokens } from "@/services/api";

const COLLAPSE_KEY = "daamour_sidebar_collapsed";

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    return false;
  }
}

function saveCollapsed(value) {
  try {
    localStorage.setItem(COLLAPSE_KEY, value ? "1" : "0");
  } catch {
    return;
  }
}

const number = (index) => String(index + 1).padStart(2, "0");

const linkClass = (active, size = "text-sm") =>
  "flex items-center gap-3 rounded-lg px-3 py-2.5 transition " +
  size +
  " " +
  (active
    ? "bg-[linear-gradient(90deg,#3B0A1E_0%,rgba(59,10,30,0.35)_100%)] font-medium text-white shadow-[inset_2px_0_0_#C9A27E]"
    : "text-[#F4F4F5] hover:bg-white/10 hover:text-white");

const railClass = (active) =>
  "flex size-10 items-center justify-center rounded-lg font-mono text-xs transition " +
  (active
    ? "bg-[#3B0A1E] text-white shadow-[inset_2px_0_0_#C9A27E]"
    : "text-[#E4E4E7] hover:bg-white/10 hover:text-white");

function OverviewIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" />
      <rect x="9.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" />
      <rect x="1.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" />
    </svg>
  );
}

function CollapseIcon({ collapsed }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect x="2" y="2.5" width="14" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M6.5 2.5v13" stroke="currentColor" strokeWidth="1.3" />
      <path
        d={collapsed ? "M10 7l2 2-2 2" : "M12 7l-2 2 2 2"}
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6 2.5H3.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1H6M10.5 11l3-3-3-3M13.5 8H6"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SidebarLinks({ pathname, onNavigate }) {
  const [closed, setClosed] = useState([]);

  const toggle = (title) =>
    setClosed((current) =>
      current.includes(title) ? current.filter((item) => item !== title) : [...current, title],
    );

  return (
    <nav className="flex flex-col gap-6 px-3 py-5">
      <Link
        to="/dashboard"
        onClick={onNavigate}
        className={linkClass(pathname === "/dashboard", "text-xl font-semibold")}
      >
        <OverviewIcon />
        Overview
      </Link>

      {dashboardGroups.map((group) => {
        const open = !closed.includes(group.title);

        return (
          <div key={group.title} className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => toggle(group.title)}
              className="flex items-center justify-between px-3 pb-2 text-xs font-bold tracking-[0.12em] text-[#F4F4F5] uppercase hover:text-white"
            >
              {group.title}
              <span className={"transition-transform " + (open ? "" : "-rotate-90")}>▾</span>
            </button>

            {open &&
              group.sections.map((section, index) => {
                const href = "/dashboard/" + section.slug;

                return (
                  <Link
                    key={section.slug}
                    to={href}
                    onClick={onNavigate}
                    className={linkClass(pathname === href)}
                  >
                    <span className="w-5 font-mono text-xs text-[#D6CBBE]">{number(index)}</span>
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

function RailLinks({ pathname }) {
  return (
    <nav className="flex flex-col items-center gap-1 py-5">
      <Link to="/dashboard" title="Overview" className={railClass(pathname === "/dashboard")}>
        <OverviewIcon />
      </Link>

      {dashboardGroups.map((group) => (
        <div key={group.title} className="flex flex-col items-center gap-1">
          <span className="my-3 h-px w-8 bg-white/10" />
          {group.sections.map((section, index) => {
            const href = "/dashboard/" + section.slug;

            return (
              <Link
                key={section.slug}
                to={href}
                title={group.title + " · " + section.title}
                className={railClass(pathname === href)}
              >
                {number(index)}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <Link to="/dashboard" className="flex items-baseline gap-2">
      <span className="font-(family-name:--font-cormorant) text-2xl font-medium text-white">
        d’Aamour
      </span>
      <span className="text-xs tracking-[0.15em] text-[#E4E4E7] uppercase">Dashboard</span>
    </Link>
  );
}

export default function Sidebar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const toggleCollapsed = () => {
    setCollapsed((value) => {
      saveCollapsed(!value);
      return !value;
    });
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#000000] px-4 py-4 lg:hidden">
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
        className={
          "fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col bg-[#8f7d69] transition-[transform,width] duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 " +
          (collapsed ? "lg:w-20 " : "lg:w-72 ") +
          (open ? "translate-x-0" : "-translate-x-full")
        }
      >
        <div
          className={
            "flex items-center border-b border-white/10 py-5 " +
            (collapsed ? "justify-between px-6 lg:justify-center lg:px-0" : "justify-between px-6")
          }
        >
          <div className={collapsed ? "lg:hidden" : ""}>
            <Brand />
          </div>
          <button
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={toggleCollapsed}
            className="hidden size-9 items-center justify-center rounded-lg text-[#E4E4E7] hover:bg-white/10 hover:text-white lg:flex"
          >
            <CollapseIcon collapsed={collapsed} />
          </button>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="text-xl text-[#E4E4E7] hover:text-white lg:hidden"
          >
            ×
          </button>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto">
          <div className={collapsed ? "lg:hidden" : ""}>
            <SidebarLinks pathname={pathname} onNavigate={() => setOpen(false)} />
          </div>
          {collapsed && (
            <div className="hidden lg:block">
              <RailLinks pathname={pathname} />
            </div>
          )}
        </div>

        <div
          className={
            "border-t border-white/10 py-4 " +
            (collapsed ? "px-6 lg:flex lg:justify-center lg:px-0" : "px-6")
          }
        >
          <button
            type="button"
            onClick={clearTokens}
            title="Log out"
            className="flex items-center gap-2 text-sm text-[#E4E4E7] hover:text-white"
          >
            <LogoutIcon />
            <span className={collapsed ? "lg:hidden" : ""}>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
