import { SmallButton } from "@/components/ui/Buttons";

export default function Pagination({ page, pages, total, onChange }) {
  if (pages <= 1) return null;

  const numbers = Array.from({ length: pages }, (_, index) => index + 1);

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[#71717A]">
      <span>
        Page {page} of {pages}
        {total !== undefined && " · " + total + " items"}
      </span>
      <div className="flex flex-wrap gap-1">
        <SmallButton disabled={page === 1} onClick={() => onChange(page - 1)}>
          Previous
        </SmallButton>
        {pages <= 7 &&
          numbers.map((number) => (
            <SmallButton
              key={number}
              tone={number === page ? "primary" : "default"}
              onClick={() => onChange(number)}
            >
              {number}
            </SmallButton>
          ))}
        <SmallButton disabled={page === pages} onClick={() => onChange(page + 1)}>
          Next
        </SmallButton>
      </div>
    </div>
  );
}
