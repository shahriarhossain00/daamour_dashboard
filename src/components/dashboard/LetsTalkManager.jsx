"use client";

import { useEffect, useState } from "react";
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
import { api } from "@/lib/api";

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const phoneOf = (item) => item.phone || item.phone_number || "-";

const newestFirst = (a, b) =>
  new Date(b.created_at || 0) - new Date(a.created_at || 0) || (b.id ?? 0) - (a.id ?? 0);

function Detail({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-[#71717A] uppercase">{label}</span>
      <div className="text-sm break-words whitespace-pre-line text-[#18181B]">{children}</div>
    </div>
  );
}

export default function LetsTalkManager({ section }) {
  const [messages, setMessages] = useState(null);
  const [notice, setNotice] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const searchable = (messages ?? []).map((item) => ({
    ...item,
    name: [item.full_name, item.email, phoneOf(item), item.subject].join(" "),
  }));
  const list = useSearchPages(searchable, 10);

  useEffect(() => {
    let active = true;

    api.letsTalk
      .list()
      .then((data) => active && setMessages([...data].sort(newestFirst)))
      .catch((error) => {
        if (!active) return;
        setMessages([]);
        setNotice({ type: "error", text: readError(error).message });
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const remove = async () => {
    const item = deleting;
    try {
      await api.letsTalk.remove(item.id);
      toast("Message from " + item.full_name + " deleted.");
      if (viewing?.id === item.id) setViewing(null);
      setReloadKey((key) => key + 1);
    } catch (error) {
      toast(readError(error).message, "error");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <PageHeader section={section} />

      <div className="flex flex-col gap-6 px-4 py-6 md:px-8">
        <Notice notice={notice} />

        {!messages && <Loading />}

        {messages && (
          <Card
            title={"All Messages (" + messages.length + ")"}
            action={
              <SmallButton onClick={() => setReloadKey((key) => key + 1)}>Refresh</SmallButton>
            }
          >
            <div className="mb-5">
              <SearchInput
                value={list.query}
                onChange={list.setQuery}
                placeholder="Search by name, email, phone or subject..."
              />
            </div>

            {list.total === 0 ? (
              <p className="py-6 text-center text-sm text-[#A1A1AA]">
                {list.query ? "No message matches this search." : "No messages yet."}
              </p>
            ) : (
              <div className="-mx-5 overflow-x-auto">
                <table className="w-full min-w-[960px] text-left text-sm">
                  <thead className="bg-[#FAFAFA] text-xs text-[#71717A] uppercase">
                    <tr>
                      <th className="px-5 py-3 font-medium">Full Name</th>
                      <th className="px-5 py-3 font-medium">Email</th>
                      <th className="px-5 py-3 font-medium">Phone</th>
                      <th className="px-5 py-3 font-medium">Subject</th>
                      <th className="px-5 py-3 font-medium">Message</th>
                      <th className="px-5 py-3 font-medium">Received</th>
                      <th className="px-5 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {list.visible.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t border-[#F4F4F5] align-top transition-colors hover:bg-[#FDFAFB]"
                      >
                        <td className="px-5 py-3 font-medium text-[#18181B]">{item.full_name}</td>
                        <td className="px-5 py-3">
                          <a
                            href={"mailto:" + item.email}
                            className="text-[#3B0A1E] underline-offset-2 hover:underline"
                          >
                            {item.email}
                          </a>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-[#3F3F46]">
                          {phoneOf(item)}
                        </td>
                        <td className="max-w-[200px] px-5 py-3 text-[#3F3F46]">
                          <p className="line-clamp-2">{item.subject}</p>
                        </td>
                        <td className="max-w-[280px] px-5 py-3 text-[#71717A]">
                          <p className="line-clamp-2">{item.message}</p>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-[#71717A]">
                          {formatDate(item.created_at)}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <SmallButton tone="edit" onClick={() => setViewing(item)}>
                              View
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

      {viewing && (
        <Modal title={"Message from " + viewing.full_name} onClose={() => setViewing(null)}>
          <div className="flex flex-col gap-4">
            <Detail label="Email">
              <a href={"mailto:" + viewing.email} className="text-[#3B0A1E] hover:underline">
                {viewing.email}
              </a>
            </Detail>
            <Detail label="Phone">{phoneOf(viewing)}</Detail>
            <Detail label="Subject">{viewing.subject}</Detail>
            <Detail label="Message">{viewing.message}</Detail>
            <Detail label="Received">{formatDate(viewing.created_at)}</Detail>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <SmallButton tone="danger" onClick={() => setDeleting(viewing)}>
              Delete
            </SmallButton>
            <SmallButton tone="primary" onClick={() => setViewing(null)}>
              Close
            </SmallButton>
          </div>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          text={"Delete the message from " + deleting.full_name + "? This cannot be undone."}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
