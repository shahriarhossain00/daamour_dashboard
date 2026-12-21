export default function Highlight({ text, query }) {
  const value = String(text ?? "");
  if (!query) return value;

  const lower = value.toLowerCase();
  const parts = [];
  let start = 0;
  let index = lower.indexOf(query);

  while (index !== -1) {
    if (index > start) parts.push(value.slice(start, index));
    parts.push(
      <mark key={index} className="rounded-sm bg-[#F3E3C3] text-inherit">
        {value.slice(index, index + query.length)}
      </mark>,
    );
    start = index + query.length;
    index = lower.indexOf(query, start);
  }

  if (start < value.length) parts.push(value.slice(start));
  return parts;
}
