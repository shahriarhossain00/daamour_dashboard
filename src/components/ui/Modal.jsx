import { useEffect, useRef, useState } from "react";
import { SmallButton } from "@/components/ui/Buttons";

export function Modal({ title, onClose, wide = false, tabs, children }) {
  const closeRef = useRef(onClose);
  const panelRef = useRef(null);

  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      const dialogs = document.querySelectorAll("[data-modal]");
      if (dialogs[dialogs.length - 1] === panelRef.current) closeRef.current();
    };
    const previous = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        data-modal=""
        role="dialog"
        aria-modal="true"
        className={
          "flex max-h-[90vh] w-full flex-col overflow-hidden rounded-xl bg-white shadow-2xl " +
          (wide ? "max-w-4xl" : "max-w-lg")
        }
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#F4F4F5] px-5 py-4">
          <h2 className="text-base font-semibold text-[#18181B]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        {tabs && <div className="shrink-0 border-b border-[#F4F4F5] px-5">{tabs}</div>}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-5">{children}</div>
      </div>
    </div>
  );
}

export function ModalFooter({ children }) {
  return (
    <div className="sticky -bottom-5 z-10 -mx-5 -mb-5 mt-2 flex flex-wrap justify-end gap-2 border-t border-[#F4F4F5] bg-white px-5 py-4">
      {children}
    </div>
  );
}

export function ConfirmDialog({ text, onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Are you sure?" onClose={onCancel}>
      <p className="text-sm text-[#52525B]">{text}</p>
      <div className="mt-6 flex justify-end gap-2">
        <SmallButton onClick={onCancel} disabled={busy}>
          Cancel
        </SmallButton>
        <button
          type="button"
          onClick={confirm}
          disabled={busy}
          className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#B91C1C] disabled:opacity-60"
        >
          {busy ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Modal>
  );
}
