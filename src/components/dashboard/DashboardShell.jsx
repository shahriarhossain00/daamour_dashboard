"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { Toaster } from "@/components/dashboard/DashboardUI";
import { AUTH_EVENT, TOKEN_KEY } from "@/lib/api";

const subscribe = (callback) => {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_EVENT, callback);
  };
};

const getToken = () => localStorage.getItem(TOKEN_KEY) ?? "";
const getServerToken = () => null;

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const token = useSyncExternalStore(subscribe, getToken, getServerToken);
  const isLogin = pathname === "/dashboard/login";

  useEffect(() => {
    if (token === "" && !isLogin) router.replace("/dashboard/login");
    if (token && isLogin) router.replace("/dashboard");
  }, [token, isLogin, router]);

  if (isLogin) return children;

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-[#71717A]">
        Checking login...
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:flex">
      <DashboardSidebar />
      <main className="min-w-0 flex-1">{children}</main>
      <Toaster />
    </div>
  );
}
