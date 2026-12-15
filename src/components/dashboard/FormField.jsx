"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { mediaUrl } from "@/lib/api";

export const inputClass =
  "w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2.5 text-sm text-[#18181B] outline-none transition focus:border-[#3B0A1E] focus:ring-2 focus:ring-[#3B0A1E]/10";

function usePreview(value) {
  const preview = useMemo(
    () => (value instanceof File ? URL.createObjectURL(value) : mediaUrl(value)),
    [value],
  );

  useEffect(
    () => () => {
      if (value instanceof File) URL.revokeObjectURL(preview);
    },
    [value, preview],
  );

  return preview;
}

function TagsInput({ value, onChange }) {
  const [draft, setDraft] = useState("");
  const tags = value ?? [];

  const addTag = () => {
    const tag = draft.trim();
    if (tag && !tags.includes(tag)) onChange([...tags, tag]);
    setDraft("");
  };

  return (
    <div className="flex min-h-[46px] flex-wrap items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-2 py-2 focus-within:border-[#3B0A1E]">
      {tags.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-1 rounded-full bg-[#3B0A1E]/8 py-1 pr-1.5 pl-3 text-xs font-medium text-[#3B0A1E]"
        >
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            onClick={() => onChange(tags.filter((item) => item !== tag))}
            className="flex size-4 items-center justify-center rounded-full hover:bg-[#3B0A1E]/15"
          >
            ×
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            addTag();
          }
        }}
        onBlur={addTag}
        placeholder="Type and press Enter"
        className="min-w-[140px] flex-1 bg-transparent px-1 text-sm outline-none"
      />
    </div>
  );
}

function FileInput({ value, onChange, kind }) {
  const preview = usePreview(value);
  const isVideo = kind === "video";

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#3F3F46]">
        {preview && isVideo && <video src={preview} muted className="size-full object-cover" />}
        {preview && !isVideo && (
          <Image src={preview} alt="" fill unoptimized className="object-contain p-1" />
        )}
        {!preview && <span className="text-xs text-[#D4D4D8]">No {kind}</span>}
      </div>
      <div className="flex flex-col gap-1">
        <label className="w-fit cursor-pointer rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-sm font-medium text-[#18181B] hover:bg-[#F4F4F5]">
          {preview ? `Change ${kind}` : `Upload ${kind}`}
          <input
            type="file"
            accept={isVideo ? "video/*" : "image/*"}
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onChange(file);
              event.target.value = "";
            }}
          />
        </label>
        {value instanceof File && (
          <span className="max-w-[180px] truncate text-xs text-[#71717A]">{value.name}</span>
        )}
      </div>
    </div>
  );
}

function LinksInput({ value, onChange }) {
  const rows = Object.entries(value ?? {});

  const update = (nextRows) =>
    onChange(Object.fromEntries(nextRows.filter(([label]) => label !== undefined)));

  return (
    <div className="flex flex-col gap-2">
      {rows.map(([label, href], index) => (
        <div key={index} className="flex gap-2">
          <input
            value={label}
            placeholder="Label"
            onChange={(event) =>
              update(rows.map((row, i) => (i === index ? [event.target.value, row[1]] : row)))
            }
            className={inputClass}
          />
          <input
            value={href}
            placeholder="/path"
            onChange={(event) =>
              update(rows.map((row, i) => (i === index ? [row[0], event.target.value] : row)))
            }
            className={inputClass}
          />
          <button
            type="button"
            aria-label="Remove link"
            onClick={() => update(rows.filter((_, i) => i !== index))}
            className="shrink-0 rounded-lg border border-[#FECACA] px-3 text-sm text-[#DC2626] hover:bg-[#FEF2F2]"
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => update([...rows, [`link_${rows.length + 1}`, "/"]])}
        className="w-fit rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#3F3F46] hover:bg-[#F4F4F5]"
      >
        + Add link
      </button>
    </div>
  );
}

function ProductChecklist({ value, onChange, options }) {
  const selected = value ?? [];

  if (!options.length) return <p className="text-sm text-[#A1A1AA]">Nothing to select yet.</p>;

  return (
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {options.map((option) => {
        const checked = selected.includes(option.id);
        return (
          <label
            key={option.id}
            className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm ${checked ? "border-[#3B0A1E] bg-[#3B0A1E]/4" : "border-[#E4E4E7] bg-white"}`}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() =>
                onChange(
                  checked ? selected.filter((id) => id !== option.id) : [...selected, option.id],
                )
              }
              className="size-4 accent-[#3B0A1E]"
            />
            {option.name}
          </label>
        );
      })}
    </div>
  );
}

function FilesInput({ value, onChange }) {
  const files = value ?? [];

  return (
    <div className="flex flex-col gap-2">
      <label className="w-fit cursor-pointer rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-sm font-medium text-[#18181B] hover:bg-[#F4F4F5]">
        {files.length ? "Change pictures" : "Upload pictures"}
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => {
            const picked = [...event.target.files];
            if (picked.length) onChange(picked);
            event.target.value = "";
          }}
        />
      </label>
      {files.length > 0 && (
        <ul className="flex flex-col gap-1 text-xs text-[#71717A]">
          {files.map((file) => (
            <li key={`${file.name}-${file.size}`} className="max-w-[240px] truncate">
              {file.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const wideTypes = ["textarea", "links", "products"];

export default function FormField({ field, value, onChange, error, options = [] }) {
  const wide = wideTypes.includes(field.type);

  return (
    <div className={`flex flex-col gap-1.5 ${wide ? "md:col-span-2" : ""}`}>
      <span className="text-sm font-medium text-[#3F3F46]">
        {field.label}
        {field.required && <span className="text-[#DC2626]"> *</span>}
      </span>

      {field.type === "textarea" && (
        <textarea
          rows={4}
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} resize-y`}
        />
      )}

      {["text", "email", "url", "number"].includes(field.type) && (
        <input
          type={field.type}
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        />
      )}

      {field.type === "select" && (
        <select
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        >
          <option value="">Select...</option>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}

      {field.type === "product" && (
        <select
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value ? Number(event.target.value) : "")}
          className={inputClass}
        >
          <option value="">Select a product...</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      )}

      {field.type === "checkbox" && (
        <label className="flex w-fit items-center gap-3 text-sm text-[#3F3F46]">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) => onChange(event.target.checked)}
            className="size-4 accent-[#3B0A1E]"
          />
          {field.hint ?? "Yes"}
        </label>
      )}

      {field.type === "products" && (
        <ProductChecklist value={value} onChange={onChange} options={options} />
      )}

      {field.type === "tags" && <TagsInput value={value} onChange={onChange} />}

      {field.type === "files" && <FilesInput value={value} onChange={onChange} />}

      {field.type === "links" && <LinksInput value={value} onChange={onChange} />}

      {(field.type === "image" || field.type === "video") && (
        <FileInput value={value} onChange={onChange} kind={field.type} />
      )}

      {error && <span className="text-xs text-[#DC2626]">{error}</span>}
    </div>
  );
}
