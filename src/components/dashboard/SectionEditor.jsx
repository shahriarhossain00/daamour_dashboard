"use client";

import { useEffect, useState } from "react";
import FormField from "@/components/dashboard/FormField";
import {
  Card,
  Loading,
  Notice,
  PageHeader,
  PrimaryButton,
  SmallButton,
  isNotFound,
  readError,
} from "@/components/dashboard/DashboardUI";
import { api, toArray, toFormData } from "@/lib/api";

const fileTypes = ["image", "video"];
const idOf = (item) => (item && typeof item === "object" ? item.id : item);

function fieldValue(field, raw) {
  if (field.type === "products") return toArray(raw).map(idOf);
  if (field.type === "product") return idOf(raw) ?? "";
  if (field.type === "tags") return toArray(typeof raw === "string" ? safeJson(raw) : raw);
  if (field.type === "links") return (typeof raw === "string" ? safeJson(raw) : raw) ?? {};
  if (field.type === "checkbox") return Boolean(raw);
  return raw ?? "";
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const toValues = (fields, record) =>
  Object.fromEntries(fields.map((field) => [field.name, fieldValue(field, record?.[field.name])]));

const isEmpty = (value) =>
  value === "" ||
  value === null ||
  value === undefined ||
  (Array.isArray(value) && value.length === 0);

function buildBody(fields, values, initial, { create, json }) {
  const body = {};

  fields.forEach((field) => {
    const value = values[field.name];

    if (fileTypes.includes(field.type)) {
      if (value instanceof File) body[field.name] = value;
      return;
    }

    if (create) {
      if (!isEmpty(value)) body[field.name] = field.type === "number" ? Number(value) : value;
      return;
    }

    if (JSON.stringify(value) !== JSON.stringify(initial[field.name])) {
      body[field.name] = field.type === "number" ? Number(value) : value;
    }
  });

  return json ? body : toFormData(body);
}

const hasChanges = (body) =>
  body instanceof FormData ? [...body.keys()].length > 0 : Object.keys(body).length > 0;

function FieldGrid({ fields, values, onChange, errors = {}, options }) {
  const regular = fields.filter((field) => !fileTypes.includes(field.type));
  const files = fields.filter((field) => fileTypes.includes(field.type));

  const render = (field) => (
    <FormField
      key={field.name}
      field={field}
      value={values[field.name]}
      error={errors[field.name]}
      options={options}
      onChange={(value) => onChange(field.name, value)}
    />
  );

  return (
    <div className="flex flex-col gap-6">
      {regular.length > 0 && <div className="grid gap-4 md:grid-cols-2">{regular.map(render)}</div>}
      {files.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{files.map(render)}</div>
      )}
    </div>
  );
}

async function loadSection(section) {
  const needsProducts = section.fields.some((field) => field.type.startsWith("product"));

  const [record, products] = await Promise.all([
    api[section.resource].get().catch((error) => {
      if (isNotFound(error)) return null;
      throw error;
    }),
    needsProducts ? api.products.list() : [],
  ]);

  return { record, products: toArray(products) };
}

export default function SectionEditor({ section }) {
  const [data, setData] = useState(null);
  const [values, setValues] = useState({});
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let active = true;

    loadSection(section)
      .then((result) => {
        if (!active) return;
        setData(result);
        setValues(toValues(section.fields, result.record));
      })
      .catch((error) => {
        if (!active) return;
        setData({ record: null, products: [], failed: true });
        setNotice({ type: "error", text: readError(error).message });
      });

    return () => {
      active = false;
    };
  }, [section, reloadKey]);

  const initial = toValues(section.fields, data?.record);
  const create = !data?.record;

  const save = async () => {
    const body = buildBody(section.fields, values, initial, { create, json: section.body === "json" });

    if (!create && !hasChanges(body)) {
      setNotice({ type: "info", text: "Nothing changed yet." });
      return;
    }

    setSaving(true);
    setErrors({});
    setNotice(null);

    try {
      if (create) await api[section.resource].create(body);
      else await api[section.resource].update(body);
      setNotice({ type: "success", text: "Saved. The website now shows this content." });
      setReloadKey((key) => key + 1);
    } catch (error) {
      const { message, fields } = readError(error);
      setErrors(fields);
      setNotice({ type: "error", text: message });
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setValues(initial);
    setErrors({});
    setNotice(null);
  };

  return (
    <>
      <PageHeader
        section={section}
        actions={
          data && !data.failed ? (
            <div className="flex gap-2">
              <SmallButton onClick={reset}>Reset</SmallButton>
              <PrimaryButton onClick={save} disabled={saving}>
                {saving ? "Saving..." : create ? "Create section" : "Save changes"}
              </PrimaryButton>
            </div>
          ) : null
        }
      />

      <div className="flex flex-col gap-4 px-4 py-6 md:px-8">
        <Notice notice={notice} />

        {!data && <Loading />}

        {data && !data.failed && create && (
          <Notice
            notice={{
              type: "info",
              text: "This section has not been created yet. Fill every required field and press Create section.",
            }}
          />
        )}

        {data && !data.failed && (
          <Card title="Content">
            <FieldGrid
              fields={section.fields}
              values={values}
              errors={errors}
              options={data.products}
              onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
            />
          </Card>
        )}
      </div>
    </>
  );
}
