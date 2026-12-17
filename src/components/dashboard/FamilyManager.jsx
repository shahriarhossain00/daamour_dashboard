"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { RecordForm } from "@/components/dashboard/SectionEditor";
import {
  Card,
  Loading,
  Notice,
  PageHeader,
  SmallButton,
  readError,
} from "@/components/dashboard/DashboardUI";
import { api, mediaUrl, toArray } from "@/lib/api";

const familyFields = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "title", label: "Title (e.g. Deep & Grounded)", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "picture", label: "Picture", type: "image" },
];

export default function FamilyManager({ section }) {
  const [families, setFamilies] = useState(null);
  const [notice, setNotice] = useState(null);
  const [selected, setSelected] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    api.families
      .list()
      .then((data) => active && setFamilies(toArray(data)))
      .catch((error) => {
        if (!active) return;
        setFamilies([]);
        setNotice({ type: "error", text: readError(error).message });
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const reload = (nextSelected) => {
    setSelected(nextSelected);
    setReloadKey((key) => key + 1);
  };

  const current = families?.find((family) => family.id === selected);

  return (
    <>
      <PageHeader section={section} />

      <div className="flex flex-col gap-6 px-4 py-6 md:px-8">
        <Notice notice={notice} />

        {!families && <Loading />}

        {families && (
          <Card
            title={`All Families (${families.length})`}
            action={<SmallButton onClick={() => setSelected("new")}>+ Add Family</SmallButton>}
          >
            {families.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#A1A1AA]">No families yet.</p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {families.map((family) => (
                  <li key={family.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(family.id)}
                      className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left ${selected === family.id ? "border-[#3B0A1E] bg-[#3B0A1E]/4" : "border-[#E4E4E7] hover:bg-[#FAFAFA]"}`}
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-md bg-[#F4F4F5]">
                        {family.picture && (
                          <Image
                            src={mediaUrl(family.picture)}
                            alt=""
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        )}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium text-[#18181B]">
                          {family.name}
                        </span>
                        <span className="truncate text-xs text-[#71717A]">
                          {family.title || "-"}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {selected === "new" && (
          <Card title="New Family">
            <RecordForm
              key="new"
              fields={familyFields}
              record={null}
              createLabel="Create family"
              onCreate={(body) => api.families.create(body)}
              onDone={(created) => reload(created?.id ?? null)}
            />
          </Card>
        )}

        {current && (
          <Card title={`Edit: ${current.name}`}>
            <RecordForm
              key={current.id}
              fields={familyFields}
              record={current}
              onUpdate={(body) => api.families.update(current.id, body)}
              onDelete={() => api.families.remove(current.id)}
              onDone={(result) => reload(result === null ? null : current.id)}
            />
          </Card>
        )}
      </div>
    </>
  );
}
