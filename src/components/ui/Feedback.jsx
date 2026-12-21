export function Notice({ notice }) {
  if (!notice) return null;

  const styles = {
    success: "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]",
    error: "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
    info: "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]",
  };

  return (
    <div className={"rounded-xl border px-4 py-3 text-sm " + styles[notice.type]}>
      {notice.text}
    </div>
  );
}

export function Loading() {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-sm text-[#71717A]">
      <span className="size-5 animate-spin rounded-full border-2 border-[#E4E4E7] border-t-[#3B0A1E]" />
      Loading...
    </div>
  );
}
