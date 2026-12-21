import { useEffect, useState } from "react";
import { RecordForm } from "@/features/section-editor/SectionEditor";
import {
  Card,
  ConfirmDialog,
  Loading,
  Modal,
  Notice,
  PageHeader,
  Pagination,
  SearchInput,
  SmallButton,
  toast,
} from "@/components/ui";
import { readError } from "@/utils/apiErrors";
import useSearchPages from "@/hooks/useSearchPages";
import { api } from "@/services/api";

const ingredientFields = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "description", label: "Description", type: "textarea" },
];

export default function IngredientManager({ section }) {
  const [ingredients, setIngredients] = useState(null);
  const [notice, setNotice] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const list = useSearchPages(ingredients ?? [], 5);

  useEffect(() => {
    let active = true;

    api.ingredients
      .list()
      .then((data) => active && setIngredients(data))
      .catch((error) => {
        if (!active) return;
        setIngredients([]);
        setNotice({ type: "error", text: readError(error).message });
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const reload = (text) => {
    setEditing(null);
    setDeleting(null);
    if (text) toast(text);
    setReloadKey((key) => key + 1);
  };

  const remove = async () => {
    try {
      await api.ingredients.remove(deleting.id);
      reload(deleting.name + " deleted.");
    } catch (error) {
      setDeleting(null);
      toast(readError(error).message, "error");
    }
  };

  return (
    <>
      <PageHeader section={section} />

      <div className="flex flex-col gap-6 px-4 py-6 md:px-8">
        <Notice notice={notice} />

        {!ingredients && <Loading />}

        {ingredients && (
          <Card
            title={"All Ingredients (" + ingredients.length + ")"}
            action={
              <SmallButton tone="primary" onClick={() => setEditing("new")}>
                + Add Ingredient
              </SmallButton>
            }
          >
            <div className="mb-5">
              <SearchInput value={list.query} onChange={list.setQuery} />
            </div>

            {list.total === 0 ? (
              <p className="py-6 text-center text-sm text-[#A1A1AA]">
                {list.query ? "No ingredient matches this name." : "No ingredients yet."}
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {list.visible.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-4 rounded-lg border border-[#E4E4E7] px-4 py-3 transition-colors hover:border-[#E9C6D0] hover:bg-[#FDFAFB]"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium text-[#18181B]">
                        {item.name}
                      </span>
                      <span className="truncate text-xs text-[#71717A]">
                        {item.description || "-"}
                      </span>
                    </span>
                    <div className="flex shrink-0 gap-2">
                      <SmallButton tone="edit" onClick={() => setEditing(item)}>
                        Edit
                      </SmallButton>
                      <SmallButton tone="danger" onClick={() => setDeleting(item)}>
                        Delete
                      </SmallButton>
                    </div>
                  </li>
                ))}
              </ul>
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

      {editing && (
        <Modal
          title={editing === "new" ? "New Ingredient" : "Edit: " + editing.name}
          onClose={() => setEditing(null)}
        >
          <RecordForm
            key={editing === "new" ? "new" : editing.id}
            json
            fields={ingredientFields}
            record={editing === "new" ? null : editing}
            createLabel="Create ingredient"
            onCreate={(body) => api.ingredients.create(body)}
            onUpdate={(body) => api.ingredients.update(editing.id, body)}
            onDone={() => reload(editing === "new" ? "Ingredient created." : "Ingredient saved.")}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          text={"Delete " + deleting.name + "? This cannot be undone."}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
