export default function SearchInput({ value, onChange, placeholder = "Search by name..." }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-[#E4E4E7] px-3 py-2 text-sm outline-none focus:border-[#3B0A1E] md:max-w-xs"
    />
  );
}
