import DashboardShell from "@/components/dashboard/DashboardShell";

export const metadata = {
  title: "Dashboard | d'Aamour",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#18181B]">
      <DashboardShell>{children}</DashboardShell>
    </div>
  );
}
