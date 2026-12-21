import { Link } from "react-router";
import usePageTitle from "@/hooks/usePageTitle";

export default function NotFoundPage() {
  usePageTitle("Not Found");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F5F5F7] px-4 text-center">
      <h1 className="text-2xl font-semibold text-[#18181B]">404 | Page not found</h1>
      <p className="text-sm text-[#71717A]">This page does not exist.</p>
      <Link to="/dashboard" className="text-sm font-medium text-[#3B0A1E] hover:underline">
        ← Back to dashboard
      </Link>
    </div>
  );
}
