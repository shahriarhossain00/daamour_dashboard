"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { RecordForm } from "@/components/dashboard/SectionEditor";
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
  readError,
  toast,
  useSearchPages,
} from "@/components/dashboard/DashboardUI";
import { api, mediaUrl, toArray } from "@/lib/api";

const familyFields = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "keywords", label: "Keywords (e.g. Vibrant, Elegant)", type: "tags", repeat: true },
  { name: "description", label: "Description", type: "textarea" },
  { name: "picture", label: "Picture", type: "image" },
];

export default function FamilyManager({ section }) {
  const [families, setFamilies] = useState(null);
  const [notice, setNotice] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const list = useSearchPages(families ?? [], 5);

  useEffect(() => {
    let active = true;

    api.families
      .list()
      .then((data) => active && setFamilies(data))
      .catch((error) => {
        if (!active) return;
        setFamilies([]);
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
      await api.families.remove(deleting.id);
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

        {!families && <Loading />}

        {families && (
          <Card
            title={"All Families (" + families.length + ")"}
            action={
              <SmallButton tone="primary" onClick={() => setEditing("new")}>
                + Add Family
              </SmallButton>
            }
          >
            <div className="mb-5">
              <SearchInput value={list.query} onChange={list.setQuery} />
            </div>

            {list.total === 0 ? (
              <p className="py-6 text-center text-sm text-[#A1A1AA]">
                {list.query ? "No family matches this name." : "No families yet."}
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {list.visible.map((family) => (
                  <li
                    key={family.id}
                    className="flex items-center gap-4 rounded-lg border border-[#E4E4E7] px-4 py-3 transition-colors hover:border-[#E9C6D0] hover:bg-[#FDFAFB]"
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
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium text-[#18181B]">
                        {family.name}
                      </span>
                      <span className="truncate text-xs text-[#71717A]">
                        {toArray(family.keywords).join(" • ") || "-"}
                      </span>
                    </span>
                    <div className="flex shrink-0 gap-2">
                      <SmallButton tone="edit" onClick={() => setEditing(family)}>
                        Edit
                      </SmallButton>
                      <SmallButton tone="danger" onClick={() => setDeleting(family)}>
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
          title={editing === "new" ? "New Family" : "Edit: " + editing.name}
          onClose={() => setEditing(null)}
        >
          <RecordForm
            key={editing === "new" ? "new" : editing.id}
            fields={familyFields}
            record={editing === "new" ? null : editing}
            createLabel="Create family"
            onCreate={(body) => api.families.create(body)}
            onUpdate={(body) => api.families.update(editing.id, body)}
            onDone={() => reload(editing === "new" ? "Family created." : "Family saved.")}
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
