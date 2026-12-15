"use client";

import { useEffect, useState } from "react";
import { RecordForm } from "@/components/dashboard/SectionEditor";
import {
  Card,
  Loading,
  Notice,
  PageHeader,
  SmallButton,
  readError,
} from "@/components/dashboard/DashboardUI";
import { api, toArray } from "@/lib/api";

const ingredientFields = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "description", label: "Description", type: "textarea" },
];

export default function IngredientManager({ section }) {
  const [ingredients, setIngredients] = useState(null);
  const [notice, setNotice] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    api.ingredients
      .list()
      .then((data) => active && setIngredients(toArray(data)))
      .catch((error) => {
        if (!active) return;
        setIngredients([]);
        setNotice({ type: "error", text: readError(error).message });
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  const remove = async (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;

    try {
      await api.ingredients.remove(item.id);
      setNotice({ type: "success", text: `${item.name} deleted.` });
      reload();
    } catch (error) {
      setNotice({ type: "error", text: readError(error).message });
    }
  };

  return (
    <>
      <PageHeader section={section} />

      <div className="flex flex-col gap-6 px-4 py-6 md:px-8">
        <Notice notice={notice} />

        {!ingredients && <Loading />}

        {ingredients && (
          <Card title={`All Ingredients (${ingredients.length})`}>
            {ingredients.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#A1A1AA]">No ingredients yet.</p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {ingredients.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#E4E4E7] p-3"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium text-[#18181B]">
                        {item.name}
                      </span>
                      <span className="truncate text-xs text-[#71717A]">
                        {item.description || "-"}
                      </span>
                    </span>
                    <SmallButton tone="danger" onClick={() => remove(item)}>
                      Delete
                    </SmallButton>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        <Card title="New Ingredient">
          <RecordForm
            key={reloadKey}
            json
            fields={ingredientFields}
            record={null}
            createLabel="Create ingredient"
            onCreate={(body) => api.ingredients.create(body)}
            onDone={reload}
          />
        </Card>
      </div>
    </>
  );
}
