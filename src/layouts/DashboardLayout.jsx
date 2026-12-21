import { useEffect, useSyncExternalStore } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import { Toaster } from "@/components/ui";
import { AUTH_EVENT, TOKEN_KEY } from "@/services/api";

const subscribe = (callback) => {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_EVENT, callback);
  };
};

const getToken = () => localStorage.getItem(TOKEN_KEY) ?? "";

export default function DashboardLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const token = useSyncExternalStore(subscribe, getToken);
  const isLogin = pathname === "/dashboard/login";

  useEffect(() => {
    if (token === "" && !isLogin) navigate("/dashboard/login", { replace: true });
    if (token && isLogin) navigate("/dashboard", { replace: true });
  }, [token, isLogin, navigate]);

  if (isLogin) return <Outlet />;

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F5F7] text-sm text-[#71717A]">
        Checking login...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#18181B] lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <TopBar />
        <Outlet />
      </main>
      <Toaster />
    </div>
  );
}
