export default function Card({ title, action, children }) {
  return (
    <section className="rounded-xl border border-[#E4E4E7] bg-white">
      {title && (
        <div className="flex items-center justify-between gap-4 border-b border-[#F4F4F5] px-5 py-4">
          <h2 className="text-base font-semibold text-[#18181B]">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}
