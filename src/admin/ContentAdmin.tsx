import { useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useCollection } from "../lib/data";
import { Field, Notice, PageHeader, parseNumber, slugify, Spinner, uploadImage } from "./adminShared";
import { useDocumentMeta } from "../lib/useDocumentMeta";

type Row = { id: string; published: boolean; order: number; [key: string]: unknown };

type FieldDef = {
  key: string;
  label: string;
  kind: "text" | "textarea" | "image" | "slug";
  required?: boolean;
  hint?: string;
  /** Used for the "slug" kind: the field it is generated from. */
  from?: string;
};

type Spec = {
  collection: string;
  singular: string;
  plural: string;
  titleKey: string;
  fields: FieldDef[];
  defaults: Record<string, string>;
  hint: string;
};

const SPECS: Record<"categories" | "testimonials" | "projects" | "gallery", Spec> = {
  categories: {
    collection: "categories",
    singular: "category",
    plural: "Categories",
    titleKey: "name",
    hint: "Categories group products on the site. The web address is created from the name.",
    fields: [
      { key: "name", label: "Name", kind: "text", required: true },
      { key: "slug", label: "Web address (slug)", kind: "slug", from: "name", hint: "Used in the link, e.g. /category/solar-chemicals" },
      { key: "description", label: "Short description", kind: "textarea" },
    ],
    defaults: { name: "", slug: "", description: "" },
  },
  testimonials: {
    collection: "testimonials",
    singular: "testimonial",
    plural: "Testimonials",
    titleKey: "name",
    hint: "Only add testimonials from real customers, with their permission. Unpublished items are hidden.",
    fields: [
      { key: "name", label: "Customer name", kind: "text", required: true },
      { key: "location", label: "Location", kind: "text" },
      { key: "text", label: "Testimonial", kind: "textarea", required: true },
    ],
    defaults: { name: "", location: "", text: "" },
  },
  projects: {
    collection: "projects",
    singular: "project",
    plural: "Projects",
    titleKey: "title",
    hint: "Projects appear on the Projects page. Use real project details only.",
    fields: [
      { key: "title", label: "Project title", kind: "text", required: true },
      { key: "location", label: "Location", kind: "text" },
      { key: "description", label: "Description", kind: "textarea" },
      { key: "imageUrl", label: "Photo", kind: "image" },
    ],
    defaults: { title: "", location: "", description: "", imageUrl: "" },
  },
  gallery: {
    collection: "gallery",
    singular: "photo",
    plural: "Gallery",
    titleKey: "caption",
    hint: "Photos for the Product Gallery page.",
    fields: [
      { key: "caption", label: "Caption", kind: "text" },
      { key: "imageUrl", label: "Photo", kind: "image", required: true },
    ],
    defaults: { caption: "", imageUrl: "" },
  },
};

type TabKey = keyof typeof SPECS;

export function ContentAdmin() {
  useDocumentMeta("Categories & Content | Admin");
  const [tab, setTab] = useState<TabKey>("categories");
  const tabs: TabKey[] = ["categories", "testimonials", "projects", "gallery"];

  return (
    <>
      <PageHeader title="Categories & Content">Manage categories, testimonials, projects and gallery photos.</PageHeader>
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Content type">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${tab === t ? "bg-brand-600 text-white" : "border border-brand-200 bg-white text-brand-800 hover:bg-brand-50"}`}
          >
            {SPECS[t].plural}
          </button>
        ))}
      </div>
      <ContentList key={tab} spec={SPECS[tab]} />
    </>
  );
}

function ContentList({ spec }: { spec: Spec }) {
  const { items, loading } = useCollection<Row>(spec.collection);
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const sorted = [...items].sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999));

  async function remove(row: Row) {
    if (!db) return;
    const label = String(row[spec.titleKey] ?? spec.singular);
    if (!window.confirm(`Delete this ${spec.singular} "${label}"?`)) return;
    try {
      await deleteDoc(doc(db, spec.collection, row.id));
      setNotice({ kind: "success", text: `Deleted "${label}".` });
    } catch {
      setNotice({ kind: "error", text: "Could not delete. Check your permissions." });
    }
  }

  async function togglePublished(row: Row) {
    if (!db) return;
    await updateDoc(doc(db, spec.collection, row.id), { published: !row.published, updatedAt: serverTimestamp() });
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-brand-900/70">{spec.hint}</p>
        <button type="button" className="btn-primary !py-2.5" onClick={() => { setNotice(null); setEditing("new"); }}>+ Add {spec.singular}</button>
      </div>
      {notice && <div className="mb-4"><Notice kind={notice.kind === "success" ? "success" : "error"}>{notice.text}</Notice></div>}

      {editing && (
        <RowForm
          key={editing === "new" ? "new" : editing.id}
          spec={spec}
          initial={editing === "new" ? null : editing}
          nextOrder={items.length + 1}
          onClose={() => setEditing(null)}
          onSaved={(text) => { setEditing(null); setNotice({ kind: "success", text }); }}
          onError={(text) => setNotice({ kind: "error", text })}
        />
      )}

      {loading ? <Spinner /> : sorted.length === 0 ? (
        <div className="card p-8 text-center text-brand-900/60">No {spec.plural.toLowerCase()} yet.</div>
      ) : (
        <ul className="grid gap-3">
          {sorted.map((row) => (
            <li key={row.id} className="card flex flex-wrap items-center gap-4 p-4">
              {spec.fields.some((f) => f.kind === "image") && row.imageUrl ? (
                <img src={String(row.imageUrl)} alt="" className="h-16 w-16 rounded-xl object-cover" />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-brand-900">{String(row[spec.titleKey] || "(untitled)")}</p>
                <p className="truncate text-sm text-brand-900/60">
                  {spec.fields.filter((f) => f.kind === "textarea" || (f.kind === "text" && f.key !== spec.titleKey)).map((f) => String(row[f.key] ?? "")).filter(Boolean).join(" · ")}
                </p>
              </div>
              {spec.collection !== "gallery" ? (
                <button type="button" onClick={() => togglePublished(row)} className={`rounded-full px-3 py-1 text-xs font-semibold ${row.published ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-700"}`}>
                  {row.published ? "Published" : "Hidden"}
                </button>
              ) : null}
              <div className="flex gap-2">
                <button type="button" className="btn-ghost !py-1.5 text-xs" onClick={() => { setNotice(null); setEditing(row); }}>Edit</button>
                <button type="button" className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50" onClick={() => remove(row)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function RowForm({
  spec,
  initial,
  nextOrder,
  onClose,
  onSaved,
  onError,
}: {
  spec: Spec;
  initial: Row | null;
  nextOrder: number;
  onClose: () => void;
  onSaved: (text: string) => void;
  onError: (text: string) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const v: Record<string, string> = {};
    for (const key of Object.keys(spec.defaults)) v[key] = String(initial?.[key] ?? spec.defaults[key]);
    return v;
  });
  const [published, setPublished] = useState(initial ? Boolean(initial.published) : true);
  const [order, setOrder] = useState(String(initial?.order ?? nextOrder));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const isEdit = Boolean(initial);

  function set(key: string, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  async function onImage(key: string, file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      set(key, await uploadImage(file, spec.collection));
    } catch (err) {
      onError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    for (const f of spec.fields) {
      if (f.required && !values[f.key]?.trim()) found[f.key] = `${f.label} is required.`;
    }
    setErrors(found);
    if (Object.keys(found).length) return;
    if (!db) return onError("Firebase is not connected. Nothing was saved.");

    const payload: Record<string, unknown> = {};
    for (const f of spec.fields) {
      if (f.kind === "slug") {
        payload[f.key] = slugify(values[f.key] || values[f.from ?? ""] || "");
      } else {
        payload[f.key] = (values[f.key] ?? "").trim().slice(0, f.kind === "textarea" ? 2000 : 300);
      }
    }
    // Gallery photos are always published; the public site only reads published items.
    payload.published = spec.collection === "gallery" ? true : published;
    payload.order = parseNumber(order, 999);
    payload.updatedAt = serverTimestamp();

    setSaving(true);
    try {
      const label = String(payload[spec.titleKey] || spec.singular);
      if (isEdit && initial) {
        await updateDoc(doc(db, spec.collection, initial.id), payload);
        onSaved(`Saved "${label}". The website is updated.`);
      } else {
        await addDoc(collection(db, spec.collection), { ...payload, createdAt: serverTimestamp() });
        onSaved(`Added "${label}".`);
      }
    } catch {
      onError(`Could not save the ${spec.singular}. Check that you are signed in as the admin.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card mb-6 p-6" role="region" aria-label={`${isEdit ? "Edit" : "Add"} ${spec.singular}`}>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold">{isEdit ? `Edit ${spec.singular}` : `Add ${spec.singular}`}</h2>
        <button type="button" className="btn-ghost !py-1.5 text-xs" onClick={onClose}>Cancel</button>
      </div>
      <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
        {spec.fields.map((f) => (
          <div key={f.key} className={f.kind === "textarea" || f.kind === "image" ? "sm:col-span-2" : ""}>
            {f.kind === "image" ? (
              <Field label={`${f.label}${f.required ? " *" : ""}`} error={errors[f.key]} hint="JPG, PNG or WebP, under 5 MB.">
                {values[f.key] && <img src={values[f.key]} alt="" className="mb-2 h-32 w-48 rounded-xl object-cover" />}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:font-semibold file:text-white" disabled={uploading} onChange={(e) => onImage(f.key, e.target.files?.[0])} aria-label={`Upload ${f.label}`} />
                {uploading && <p className="mt-1 text-xs text-brand-700" role="status">Uploading…</p>}
              </Field>
            ) : f.kind === "textarea" ? (
              <Field label={`${f.label}${f.required ? " *" : ""}`} error={errors[f.key]} hint={f.hint}>
                <textarea rows={4} className="input" value={values[f.key]} onChange={(e) => set(f.key, e.target.value)} />
              </Field>
            ) : (
              <Field label={`${f.label}${f.required ? " *" : ""}`} error={errors[f.key]} hint={f.hint}>
                <input
                  className="input"
                  value={values[f.key]}
                  placeholder={f.kind === "slug" ? slugify(values[f.from ?? ""] ?? "") || "auto" : undefined}
                  onChange={(e) => set(f.key, f.kind === "slug" ? slugify(e.target.value) : e.target.value)}
                />
              </Field>
            )}
          </div>
        ))}

        <Field label="Display order" hint="Lower numbers appear first.">
          <input className="input" type="number" min={0} value={order} onChange={(e) => setOrder(e.target.value)} />
        </Field>
        <div className="flex items-end">
          {(spec.collection !== "gallery") && (
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={published} onChange={(e) => setPublished(e.target.checked)} />
              Published on website
            </label>
          )}
        </div>

        <div className="sm:col-span-2">
          <button type="submit" className="btn-primary" disabled={saving || uploading}>{saving ? "Saving…" : isEdit ? "Save changes" : `Add ${spec.singular}`}</button>
        </div>
      </form>
    </div>
  );
}
