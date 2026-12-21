import { useEffect, useState } from "react";
import FormField from "@/components/form/FormField";
import {
  Card,
  ConfirmDialog,
  Loading,
  ModalFooter,
  Notice,
  PageHeader,
  PrimaryButton,
  SmallButton,
  toast,
} from "@/components/ui";
import { isNotFound, readError } from "@/utils/apiErrors";
import { api, toArray, toFormData } from "@/services/api";

const fileTypes = ["image", "video", "files"];
const idOf = (item) => (item && typeof item === "object" ? item.id : item);

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function fieldValue(field, raw) {
  if (field.type === "files") return [];
  if (field.type === "products") return toArray(raw).map(idOf);
  if (field.type === "product") return idOf(raw) ?? "";
  if (field.type === "tags") return toArray(typeof raw === "string" ? safeJson(raw) : raw);
  if (field.type === "checkbox") return Boolean(raw);
  return raw ?? "";
}

const toValues = (fields, record) =>
  Object.fromEntries(
    fields.map((field) => [
      field.name,
      fieldValue(
        field,
        record?.[field.name] ?? record?.[field.readFrom] ?? record?.[field.name + "_details"],
      ),
    ]),
  );

const isEmpty = (value) =>
  value === "" ||
  value === null ||
  value === undefined ||
  (Array.isArray(value) && value.length === 0);

function buildBody(fields, values, initial, { create, json, extra = {} }) {
  const body = {};

  fields.forEach((field) => {
    const value = values[field.name];

    if (fileTypes.includes(field.type)) {
      if (value instanceof File || (Array.isArray(value) && value.length > 0)) {
        body[field.name] = value;
      }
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

  const merged = create ? { ...body, ...extra } : body;
  const repeatKeys = fields.filter((field) => field.repeat).map((field) => field.name);
  return json ? merged : toFormData(merged, repeatKeys);
}

const hasChanges = (body) =>
  body instanceof FormData ? [...body.keys()].length > 0 : Object.keys(body).length > 0;

const optionsFor = (options, field) =>
  Array.isArray(options) ? options : (options?.[field.name] ?? []);

function FieldGrid({ fields, values, onChange, errors = {}, options }) {
  const regular = fields.filter((field) => !fileTypes.includes(field.type));
  const files = fields.filter((field) => fileTypes.includes(field.type));

  const render = (field) => (
    <FormField
      key={field.name}
      field={field}
      value={values[field.name]}
      error={errors[field.name]}
      options={optionsFor(options, field)}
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

export function RecordForm({
  fields,
  record = null,
  options = [],
  json = false,
  createLabel = "Create",
  createExtra,
  onCreate,
  onUpdate,
  onDelete,
  onDone,
  onCancel,
}) {
  const [values, setValues] = useState(() => toValues(fields, record));
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [errors, setErrors] = useState({});

  const initial = toValues(fields, record);
  const create = !record;

  const save = async () => {
    const body = buildBody(fields, values, initial, { create, json, extra: createExtra });

    if (!create && !hasChanges(body)) {
      setNotice({ type: "info", text: "Nothing changed yet." });
      return;
    }

    setSaving(true);
    setErrors({});
    setNotice(null);

    try {
      const result = create ? await onCreate(body) : await onUpdate(body);
      toast(create ? "Created successfully." : "Changes saved.");
      onDone?.(result);
    } catch (error) {
      const { message, fields: fieldErrors } = readError(error);
      setErrors(fieldErrors);
      setNotice({ type: "error", text: message });
      toast(message, "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setConfirming(false);
    setSaving(true);
    setNotice(null);

    try {
      await onDelete();
      toast("Deleted successfully.");
      onDone?.(null);
    } catch (error) {
      const { message } = readError(error);
      setNotice({ type: "error", text: message });
      toast(message, "error");
    } finally {
      setSaving(false);
    }
  };

  const buttons = (
    <>
      {!create && onDelete && (
        <SmallButton tone="danger" onClick={() => setConfirming(true)} disabled={saving}>
          Delete
        </SmallButton>
      )}
      {onCancel && (
        <SmallButton onClick={onCancel} disabled={saving}>
          Cancel
        </SmallButton>
      )}
      <PrimaryButton onClick={save} disabled={saving}>
        {saving ? "Saving..." : create ? createLabel : "Save changes"}
      </PrimaryButton>
    </>
  );

  return (
    <div className="flex flex-col gap-4">
      <Notice notice={notice} />

      <FieldGrid
        fields={fields}
        values={values}
        errors={errors}
        options={options}
        onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
      />

      {onCancel ? (
        <ModalFooter>{buttons}</ModalFooter>
      ) : (
        <div className="flex justify-end gap-2">{buttons}</div>
      )}

      {confirming && (
        <ConfirmDialog
          text="Delete this record? This cannot be undone."
          onConfirm={remove}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}

async function loadSection(section) {
  const pickers = section.fields.filter((field) => field.type.startsWith("product"));
  const needsProducts = pickers.some((field) => field.source !== "families");
  const needsFamilies = pickers.some((field) => field.source === "families");

  const [record, products, families] = await Promise.all([
    api[section.resource].get().catch((error) => {
      if (isNotFound(error)) return null;
      throw error;
    }),
    needsProducts ? api.products.list() : [],
    needsFamilies ? api.families.list() : [],
  ]);

  const options = Object.fromEntries(
    pickers.map((field) => [
      field.name,
      toArray(field.source === "families" ? families : products),
    ]),
  );

  return { record, options };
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
        setData({ record: null, options: {}, failed: true });
        setNotice({ type: "error", text: readError(error).message });
      });

    return () => {
      active = false;
    };
  }, [section, reloadKey]);

  const initial = toValues(section.fields, data?.record);
  const create = !data?.record;

  const save = async () => {
    const body = buildBody(section.fields, values, initial, {
      create,
      json: section.body === "json",
    });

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
      toast("Saved. The website now shows this content.");
      setReloadKey((key) => key + 1);
    } catch (error) {
      const { message, fields } = readError(error);
      setErrors(fields);
      setNotice({ type: "error", text: message });
      toast(message, "error");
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
              options={data.options}
              onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
            />
          </Card>
        )}
      </div>
    </>
  );
}
