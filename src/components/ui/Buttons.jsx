export function PrimaryButton({ children, onClick, disabled, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="rounded-lg bg-[#3B0A1E] px-4 py-2 text-sm font-medium text-white hover:bg-[#2A0715] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function SmallButton({ children, onClick, tone = "default", disabled }) {
  const tones = {
    default: "border-[#E4E4E7] bg-white text-[#3F3F46] hover:bg-[#F4F4F5]",
    primary: "border-[#3B0A1E] bg-[#3B0A1E] text-white hover:bg-[#2A0715]",
    edit: "border-[#3B0A1E] bg-white text-[#3B0A1E] hover:bg-[#3B0A1E] hover:text-white",
    danger: "border-[#DC2626] bg-white text-[#DC2626] hover:bg-[#DC2626] hover:text-white",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={
        "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 " +
        tones[tone]
      }
    >
      {children}
    </button>
  );
}
