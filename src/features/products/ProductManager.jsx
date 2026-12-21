import { useCallback, useEffect, useState } from "react";
import { RecordForm } from "@/features/section-editor/SectionEditor";
import ProductFilters from "@/features/products/ProductFilters";
import useProductFilter from "@/features/products/useProductFilter";
import {
  Card,
  ConfirmDialog,
  Highlight,
  Loading,
  Modal,
  Notice,
  PageHeader,
  Pagination,
  SmallButton,
  toast,
} from "@/components/ui";
import { isNotFound, readError } from "@/utils/apiErrors";
import useSearchPages from "@/hooks/useSearchPages";
import {
  api,
  capitalize,
  formatPrice,
  layerOrder,
  productFamilies,
  productIngredients,
  productPictures,
  toArray,
  toFormData,
} from "@/services/api";

const tabs = ["Basic Info", "Pictures", "Fragrance Layers", "Discover Layer", "Impression"];

const basicFields = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "price", label: "Price (৳)", type: "number", required: true },
  { name: "size", label: "Size (ML)", type: "number", required: true },
  {
    name: "gender",
    label: "Gender",
    type: "select",
    options: ["unisex", "women", "men"],
    required: true,
  },
  { name: "mood", label: "Mood", type: "select", options: ["light", "soft", "deep"] },
  { name: "description", label: "Description", type: "textarea", required: true },
  { name: "fragrance_families", label: "Fragrance Families", type: "products", required: true },
  { name: "ingredients", label: "Ingredients", type: "products", required: true },
  { name: "signature_notes", label: "Signature Notes", type: "tags" },
  { name: "benefits", label: "Benefits", type: "textarea" },
  { name: "how_to_use", label: "How to Use", type: "textarea" },
  { name: "best_selling", label: "Best Selling", type: "checkbox", hint: "Mark as best selling" },
  { name: "new_arrival", label: "New Arrival", type: "checkbox", hint: "Show New Arrival badge" },
];

const createFields = [
  ...basicFields,
  { name: "images", label: "Pictures (at least one)", type: "files", required: true },
];

const layerFields = [
  { name: "title", label: "Title (e.g. The Opening)", type: "text", required: true },
  { name: "description", label: "Description", type: "textarea", required: true },
  {
    name: "product_ingredients",
    label: "Ingredients (e.g. Bergamot)",
    type: "tags",
    required: true,
  },
  { name: "small_pic", label: "Small Icon", type: "image" },
];

const discoverFields = [
  { name: "image", label: "Discover Layer Picture", type: "image", required: true },
];

const impressionFields = [
  { name: "impression_title", label: "Title", type: "text", required: true },
  { name: "impression_button_text", label: "Button Text", type: "text", required: true },
  { name: "impression_description", label: "Description", type: "textarea", required: true },
  { name: "impression_keywords", label: "Keywords", type: "tags", required: true },
  {
    name: "signature_notes_count",
    label: "Signature Notes Count",
    type: "number",
    required: true,
  },
  {
    name: "fragrance_layers_count",
    label: "Fragrance Layers Count",
    type: "number",
    required: true,
  },
  { name: "impression_pic", label: "Picture", type: "image", required: true },
];

function toIds(values, options) {
  return toArray(values)
    .map((value) => {
      if (value && typeof value === "object") return value.id;
      const match = options.find(
        (option) =>
          String(option.id) === String(value) ||
          String(option.name).toLowerCase() === String(value).toLowerCase(),
      );
      return match ? match.id : null;
    })
    .filter((id) => id != null);
}

function toEditable(product, families, ingredients) {
  return {
    ...product,
    fragrance_families: toIds(
      product.all_fragrance_families ?? product.fragrance_families,
      families,
    ),
    ingredients: toIds(product.all_ingredients ?? product.ingredients, ingredients),
  };
}

function useLoad(loader) {
  const [state, setState] = useState({ data: undefined, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    loader()
      .then((data) => active && setState({ data, error: null }))
      .catch((error) => active && setState({ data: null, error: readError(error).message }));
    return () => {
      active = false;
    };
  }, [loader, version]);

  return { ...state, reload: () => setVersion((value) => value + 1) };
}

const unless404 = (promise) =>
  promise.catch((error) => {
    if (isNotFound(error)) return null;
    throw error;
  });

function PicturesTab({ product, onChanged }) {
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const pictures = productPictures(product);

  const run = async (action, text) => {
    setBusy(true);
    setNotice(null);
    try {
      await action();
      toast(text);
      onChanged();
    } catch (error) {
      const { message } = readError(error);
      setNotice({ type: "error", text: message });
      toast(message, "error");
    } finally {
      setBusy(false);
    }
  };

  const pickFiles = (multiple, onPick) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = multiple;
    input.onchange = () => input.files.length && onPick([...input.files]);
    input.click();
  };

  return (
    <div className="flex flex-col gap-4">
      <Notice notice={notice} />
      <p className="text-sm text-[#71717A]">
        The first picture is the main image. A product must keep at least one picture.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {pictures.map((picture, index) => (
          <li
            key={picture.id ?? index}
            className="flex flex-col gap-3 rounded-lg border border-[#E4E4E7] p-3"
          >
            <div className="relative aspect-square overflow-hidden rounded-md bg-[#F4F4F5]">
              <img
                src={picture.image}
                alt=""
                className="absolute inset-0 size-full object-contain"
              />
            </div>
            <div className="flex gap-2">
              <SmallButton
                tone="edit"
                disabled={busy || !picture.id}
                onClick={() =>
                  pickFiles(false, ([file]) =>
                    run(
                      () => api.pictures.update(picture.id, toFormData({ image: file })),
                      "Picture replaced.",
                    ),
                  )
                }
              >
                Replace
              </SmallButton>
              <SmallButton
                tone="danger"
                disabled={busy || !picture.id}
                onClick={() => setDeleting(picture)}
              >
                Delete
              </SmallButton>
            </div>
          </li>
        ))}
      </ul>
      <div>
        <SmallButton
          tone="primary"
          disabled={busy}
          onClick={() =>
            pickFiles(true, (files) =>
              run(
                () => api.products.update(product.id, toFormData({ images: files })),
                "Pictures added.",
              ),
            )
          }
        >
          + Add Pictures
        </SmallButton>
      </div>

      {deleting && (
        <ConfirmDialog
          text="Delete this picture? This cannot be undone."
          onConfirm={() => {
            const id = deleting.id;
            setDeleting(null);
            return run(() => api.pictures.remove(id), "Picture deleted.");
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

function LayersTab({ productId }) {
  const { data, error, reload } = useLoad(
    useCallback(() => api.layers.ofProduct(productId), [productId]),
  );

  if (error) return <Notice notice={{ type: "error", text: error }} />;
  if (data === undefined) return <Loading />;

  const layers = toArray(data);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[#71717A]">One top, one heart and one base layer per product.</p>
      {layerOrder.map((type) => {
        const layer = layers.find((item) => item.layer_type === type);
        return (
          <div key={type} className="rounded-lg border border-[#E4E4E7] p-4">
            <h3 className="mb-4 text-sm font-semibold text-[#3B0A1E]">
              {capitalize(type)} Layer {layer ? "" : "(not created)"}
            </h3>
            <RecordForm
              key={layer?.id ?? "new-" + type}
              fields={layerFields}
              record={layer ?? null}
              createLabel={"Create " + type + " layer"}
              createExtra={{ layer_type: type }}
              onCreate={(body) => api.layers.create(productId, body)}
              onUpdate={(body) => api.layers.update(layer.id, body)}
              onDelete={() => api.layers.remove(layer.id)}
              onDone={reload}
            />
          </div>
        );
      })}
    </div>
  );
}

function DiscoverTab({ productId }) {
  const { data, error, reload } = useLoad(
    useCallback(() => unless404(api.discover.get(productId)), [productId]),
  );

  if (error) return <Notice notice={{ type: "error", text: error }} />;
  if (data === undefined) return <Loading />;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[#71717A]">
        Picture beside the layers in the Discover Every Layers section. Only one per product.
      </p>
      <RecordForm
        key={data?.id ?? data?.image ?? "new"}
        fields={discoverFields}
        record={data}
        createLabel="Upload picture"
        onCreate={(body) => api.discover.create(productId, body)}
        onUpdate={(body) => api.discover.update(productId, body)}
        onDelete={() => api.discover.remove(productId)}
        onDone={reload}
      />
    </div>
  );
}

function ImpressionTab({ productId }) {
  const { data, error, reload } = useLoad(useCallback(() => api.impressions.list(), []));

  if (error) return <Notice notice={{ type: "error", text: error }} />;
  if (data === undefined) return <Loading />;

  const impression = toArray(data).find(
    (item) => String(item.product?.id ?? item.product) === String(productId),
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[#71717A]">
        The Created to leave an impression section. Only one per product.
      </p>
      <RecordForm
        key={impression?.id ?? "new"}
        fields={impressionFields}
        record={impression ?? null}
        createLabel="Create impression"
        createExtra={{ product: productId }}
        onCreate={(body) => api.impressions.create(body)}
        onUpdate={(body) => api.impressions.update(impression.id, body)}
        onDelete={() => api.impressions.remove(impression.id)}
        onDone={reload}
      />
    </div>
  );
}

export default function ProductManager({ section }) {
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState(tabs[0]);
  const [notice, setNotice] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const { data, error, reload } = useLoad(
    useCallback(
      () => Promise.all([api.products.list(), api.families.list(), api.ingredients.list()]),
      [],
    ),
  );

  const products = toArray(data?.[0]);
  const families = toArray(data?.[1]);
  const ingredients = toArray(data?.[2]);
  const product = products.find((item) => item.id === selected);
  const options = { fragrance_families: families, ingredients };
  const filter = useProductFilter(products);
  const list = useSearchPages(filter.filtered);
  const { setPage } = list;

  useEffect(() => {
    setPage(1);
  }, [filter.key, setPage]);

  const open = (id) => {
    setSelected(id);
    setTab(tabs[0]);
    setNotice(null);
  };

  const removeProduct = async () => {
    const item = deleting;
    try {
      await api.products.remove(item.id);
      toast(item.name + " deleted.");
      if (selected === item.id) setSelected(null);
      reload();
    } catch (deleteError) {
      toast(readError(deleteError).message, "error");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <PageHeader section={section} />

      <div className="flex flex-col gap-6 px-4 py-6 md:px-8">
        <Notice notice={notice ?? (error ? { type: "error", text: error } : null)} />

        {data === undefined && <Loading />}

        {data && (
          <Card
            title={"All Products (" + products.length + ")"}
            action={
              <SmallButton tone="primary" onClick={() => open("new")}>
                + Add Product
              </SmallButton>
            }
          >
            <ProductFilters filter={filter} families={families} />

            <Notice notice={filter.error ? { type: "error", text: filter.error } : null} />

            {filter.loading ? (
              <Loading />
            ) : list.total === 0 ? (
              <p className="py-6 text-center text-sm text-[#A1A1AA]">
                {filter.active
                  ? "No product matches these filters."
                  : "No products yet. Create fragrance families and ingredients first, then add a product."}
              </p>
            ) : (
              <div className="-mx-5 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="bg-[#FAFAFA] text-xs text-[#71717A] uppercase">
                    <tr>
                      <th className="w-16 px-5 py-3 font-medium">ID</th>
                      <th className="px-5 py-3 font-medium">Product</th>
                      <th className="px-5 py-3 font-medium">Price</th>
                      <th className="px-5 py-3 font-medium">Families</th>
                      <th className="px-5 py-3 font-medium">Ingredients</th>
                      <th className="px-5 py-3 font-medium">Badges</th>
                      <th className="px-5 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {list.visible.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t border-[#F4F4F5] transition-colors hover:bg-[#FDFAFB]"
                      >
                        <td className="px-5 py-3 font-mono text-xs text-[#71717A]">#{item.id}</td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-[#F4F4F5]">
                              {productPictures(item)[0] && (
                                <img
                                  src={productPictures(item)[0].image}
                                  alt=""
                                  className="absolute inset-0 size-full object-contain"
                                />
                              )}
                            </div>
                            <span className="font-medium text-[#18181B]">
                              <Highlight text={item.name} query={filter.search} />
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-[#3F3F46]">{formatPrice(item.price)}</td>
                        <td className="px-5 py-3 text-[#71717A]">
                          <td className="px-5 py-3 text-[#71717A]">
                            <Highlight
                              text={
                                productFamilies(item, families)
                                  .map((family) => family.name)
                                  .join(", ") || "-"
                              }
                              query={filter.search}
                            />
                          </td>
                          <td className="max-w-56 px-5 py-3 text-[#71717A]">
                            <Highlight
                              text={
                                productIngredients(item, ingredients)
                                  .map((ingredient) => ingredient.name)
                                  .join(", ") || "-"
                              }
                              query={filter.search}
                            />
                          </td>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex flex-wrap gap-1">
                            {item.best_selling && (
                              <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-xs text-[#166534]">
                                Best Selling
                              </span>
                            )}
                            {item.new_arrival && (
                              <span className="rounded-full bg-[#DBEAFE] px-2 py-0.5 text-xs text-[#1E40AF]">
                                New Arrival
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <SmallButton tone="edit" onClick={() => open(item.id)}>
                              Edit
                            </SmallButton>
                            <SmallButton tone="danger" onClick={() => setDeleting(item)}>
                              Delete
                            </SmallButton>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <Pagination
              page={list.page}
              pages={list.pages}
              total={list.total}
              onChange={list.setPage}
            />
          </Card>
        )}
      </div>

      {selected === "new" && (
        <Modal title="New Product" wide onClose={() => setSelected(null)}>
          <RecordForm
            key="new"
            fields={createFields}
            record={null}
            options={options}
            createLabel="Create product"
            onCreate={(body) => api.products.create(body)}
            onDone={(created) => {
              reload();
              open(created?.id ?? null);
            }}
            onCancel={() => setSelected(null)}
          />
        </Modal>
      )}

      {product && (
        <Modal
          title={"Edit: " + product.name}
          wide
          onClose={() => setSelected(null)}
          tabs={
            <div className="flex gap-1 overflow-x-auto">
              {tabs.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setTab(name)}
                  className={
                    "shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition-colors " +
                    (tab === name
                      ? "border-[#3B0A1E] text-[#3B0A1E]"
                      : "border-transparent text-[#71717A] hover:text-[#18181B]")
                  }
                >
                  {name}
                </button>
              ))}
            </div>
          }
        >
          {tab === "Basic Info" && (
            <RecordForm
              key={product.id}
              fields={basicFields}
              record={toEditable(product, families, ingredients)}
              options={options}
              onUpdate={(body) => api.products.update(product.id, body)}
              onDelete={() => api.products.remove(product.id)}
              onDone={(result) => {
                if (result === null) setSelected(null);
                reload();
              }}
              onCancel={() => setSelected(null)}
            />
          )}

          {tab === "Pictures" && <PicturesTab product={product} onChanged={reload} />}
          {tab === "Fragrance Layers" && <LayersTab productId={product.id} />}
          {tab === "Discover Layer" && <DiscoverTab productId={product.id} />}
          {tab === "Impression" && <ImpressionTab productId={product.id} />}
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          text={"Delete " + deleting.name + "? This cannot be undone."}
          onConfirm={removeProduct}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
