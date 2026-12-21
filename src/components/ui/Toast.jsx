import { useSyncExternalStore } from "react";
import { emptyToasts, getToasts, subscribeToasts } from "@/utils/toast";

export default function Toaster() {
  const items = useSyncExternalStore(subscribeToasts, getToasts, () => emptyToasts);

  const styles = {
    success: "bg-[#166534]",
    error: "bg-[#B91C1C]",
    info: "bg-[#18181B]",
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4">
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className={
            "animate-toast rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-lg " +
            styles[item.type]
          }
        >
          {item.text}
        </div>
      ))}
    </div>
  );
}
