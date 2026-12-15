import Link from "next/link";
import { dashboardGroups } from "@/data/dashboardSections";

export default function DashboardOverview() {
  const total = dashboardGroups.reduce((sum, group) => sum + group.sections.length, 0);

  return (
    <div className="flex flex-col gap-6 px-4 py-6 md:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-[#71717A]">
          Manage the text and images of the d’Aamour website from one place.
        </p>
      </div>

      <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm text-[#166534]">
        Every change you save here goes to the backend and shows on the website right away.
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-5">
          <p className="text-sm text-[#71717A]">Total Sections</p>
          <p className="mt-2 text-3xl font-semibold">{total}</p>
        </div>
        {dashboardGroups.map((group) => (
          <div key={group.title} className="rounded-xl border border-[#E4E4E7] bg-white p-5">
            <p className="text-sm text-[#71717A]">{group.title}</p>
            <p className="mt-2 text-3xl font-semibold">{group.sections.length}</p>
            <p className="mt-1 text-xs text-[#A1A1AA]">App: {group.app}</p>
          </div>
        ))}
      </div>

      {dashboardGroups.map((group) => (
        <section key={group.title} className="flex flex-col gap-3">
          <h2 className="text-xs font-medium tracking-[0.12em] text-[#71717A] uppercase">
            {group.title}
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {group.sections.map((section, index) => (
              <Link
                key={section.slug}
                href={`/dashboard/${section.slug}`}
                className="group flex flex-col gap-2 rounded-xl border border-[#E4E4E7] bg-white p-5 transition hover:border-[#3B0A1E]/40 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#A1A1AA]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="rounded-full bg-[#F4F4F5] px-2 py-0.5 text-xs text-[#52525B]">
                    {section.mode}
                  </span>
                </div>
                <h3 className="font-semibold group-hover:text-[#3B0A1E]">{section.title}</h3>
                <p className="text-sm text-[#71717A]">{section.description}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
