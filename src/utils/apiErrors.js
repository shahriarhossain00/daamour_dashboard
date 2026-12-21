import { ApiError, clearTokens } from "@/services/api";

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
