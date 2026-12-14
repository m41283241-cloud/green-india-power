import { useEffect, useMemo, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Enquiry, EnquiryStatus, EnquiryType } from "../lib/types";
import { Notice, PageHeader, Spinner } from "./adminShared";
import { useDocumentMeta } from "../lib/useDocumentMeta";

const STATUSES: EnquiryStatus[] = ["new", "contacted", "closed"];
const TYPES: EnquiryType[] = ["product", "dealer", "distributor", "general"];

export function EnquiriesAdmin() {
  useDocumentMeta("Enquiries | Admin");
  const [items, setItems] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"all" | EnquiryStatus>("all");
  const [type, setType] = useState<"all" | EnquiryType>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!db) {
      setItems([]);
      return;
    }
    return onSnapshot(
      query(collection(db, "enquiries"), orderBy("createdAt", "desc")),
      (snap) => setItems(snap.docs.map((d) => ({ ...(d.data() as Omit<Enquiry, "id">), id: d.id }))),
      (err) => setError(err.message),
    );
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (items ?? []).filter((e) => {
      if (status !== "all" && e.status !== status) return false;
      if (type !== "all" && e.type !== type) return false;
      if (q && !`${e.name} ${e.mobile} ${e.email} ${e.productName} ${e.message}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, status, type, search]);

  async function setEnquiryStatus(e: Enquiry, next: EnquiryStatus) {
    if (!db) return;
    await updateDoc(doc(db, "enquiries", e.id), { status: next });
  }

  async function remove(e: Enquiry) {
    if (!db || !window.confirm(`Delete the enquiry from ${e.name || "this customer"}? This cannot be undone.`)) return;
    await deleteDoc(doc(db, "enquiries", e.id));
  }

  function exportCsv() {
    const header = ["Date", "Type", "Status", "Name", "Mobile", "Email", "Product", "Variant", "Message"];
    const rows = filtered.map((e) => [
      formatDate(e),
      e.type,
      e.status,
      e.name,
      e.mobile,
      e.email,
      e.productName,
      e.variant,
      e.message,
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader title="Enquiries" action={<button type="button" className="btn-ghost" onClick={exportCsv} disabled={filtered.length === 0}>Export CSV ({filtered.length})</button>}>
        Customer enquiries from the website. Export downloads what is currently shown.
      </PageHeader>

      {error && <div className="mb-4"><Notice kind="error">Could not load enquiries: {error}</Notice></div>}

      <div className="mb-6 grid gap-3 md:grid-cols-4">
        <input className="input md:col-span-2" placeholder="Search name, mobile, product, message…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search enquiries" />
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
        </select>
        <select className="input" value={type} onChange={(e) => setType(e.target.value as typeof type)} aria-label="Filter by type">
          <option value="all">All types</option>
          {TYPES.map((t) => <option key={t} value={t}>{cap(t)}</option>)}
        </select>
      </div>

      {items === null ? <Spinner /> : filtered.length === 0 ? (
        <div className="card p-10 text-center text-brand-900/60">No enquiries match these filters.</div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((e) => (
            <article key={e.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-bold text-brand-900">{e.name || "Unnamed"}</p>
                  <p className="text-sm text-brand-900/70">
                    <a className="font-semibold text-brand-700" href={`tel:+91${e.mobile}`}>{e.mobile || "no mobile"}</a>
                    {e.email && <> · <a className="text-brand-700" href={`mailto:${e.email}`}>{e.email}</a></>}
                  </p>
                </div>
                <div className="text-right text-xs text-brand-900/60">
                  <p>{formatDate(e)}</p>
                  <p className="mt-1 inline-block rounded-full bg-brand-100 px-2.5 py-0.5 font-semibold text-brand-800">{cap(e.type)}</p>
                </div>
              </div>
              {(e.productName || e.variant) && (
                <p className="mt-3 text-sm"><strong>Product:</strong> {e.productName || "—"}{e.variant && <> · <strong>Variant:</strong> {e.variant}</>}</p>
              )}
              <p className="mt-3 whitespace-pre-line rounded-xl bg-brand-50 p-4 text-sm text-brand-900/85">{e.message}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <label className="text-sm font-semibold" htmlFor={`status-${e.id}`}>Status</label>
                <select id={`status-${e.id}`} className="rounded-full border border-brand-200 px-3 py-1.5 text-sm" value={e.status} onChange={(ev) => setEnquiryStatus(e, ev.target.value as EnquiryStatus)}>
                  {STATUSES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
                </select>
                <a href={`https://wa.me/91${e.mobile}`} target="_blank" rel="noopener noreferrer" className="btn-whatsapp !py-1.5 text-xs" aria-disabled={!e.mobile}>Reply on WhatsApp</a>
                <button type="button" className="ml-auto rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50" onClick={() => remove(e)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatDate(e: Enquiry) {
  const d = e.createdAt?.toDate?.();
  return d ? d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "just now";
}

function csvCell(value: string): string {
  // Prevent spreadsheet formula injection, then quote.
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
