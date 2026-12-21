import { useState } from "react";
import { useNavigate } from "react-router";
import { inputClass } from "@/components/form/FormField";
import usePageTitle from "@/hooks/usePageTitle";
import { api, saveTokens } from "@/services/api";
import { readError } from "@/utils/apiErrors";

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  usePageTitle("Login");

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const tokens = await api.auth.login(username, password);
      saveTokens({ access: tokens.access, refresh: tokens.refresh });
      navigate("/dashboard", { replace: true });
    } catch (loginError) {
      const { message } = readError(loginError);
      setError(message.startsWith("Session") ? "Wrong username or password." : message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0E0E10] px-4">
      <form
        onSubmit={submit}
        className="flex w-full max-w-[400px] flex-col gap-5 rounded-2xl bg-white p-8 shadow-xl"
      >
        <div className="flex flex-col gap-1">
          <p className="font-(family-name:--font-cormorant) text-3xl font-medium text-[#3B0A1E]">
            d’Aamour
          </p>
          <h1 className="text-lg font-semibold text-[#18181B]">Dashboard Login</h1>
          <p className="text-sm text-[#71717A]">Use a staff account to manage the website.</p>
        </div>

        {error && (
          <p className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm text-[#B91C1C]">
            {error}
          </p>
        )}

        <label className="flex flex-col gap-1.5 text-sm font-medium text-[#3F3F46]">
          Username
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            required
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-[#3F3F46]">
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
            className={inputClass}
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#3B0A1E] py-2.5 text-sm font-medium text-white hover:bg-[#2A0715] disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
    </div>
  );
}
