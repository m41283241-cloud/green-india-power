import { useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useCollection } from "../lib/data";
import type { Category, Product, Variant } from "../lib/types";
import { formatINR } from "../lib/whatsapp";
import { Field, Notice, PageHeader, parseNumber, slugify, Spinner, uploadImage } from "./adminShared";
import { useDocumentMeta } from "../lib/useDocumentMeta";

type Draft = Omit<Product, "id"> & { id?: string };

const emptyDraft = (categoryId: string, order: number): Draft => ({
  name: "",
  slug: "",
  categoryId,
  description: "",
  features: [],
  variants: [{ label: "", price: 0 }],
  imageUrl: "",
  supplierNote: "",
  featured: false,
  published: true,
  order,
});

export function ProductsAdmin() {
  useDocumentMeta("Products | Admin");
  const { items: products, loading } = useCollection<Product>("products");
  const { items: categories } = useCollection<Category>("categories");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const sortedCats = [...categories].sort((a, b) => a.order - b.order);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "Uncategorised";

  function startNew() {
    setNotice(null);
    setDraft(emptyDraft(sortedCats[0]?.id ?? "", products.length + 1));
  }

  async function remove(p: Product) {
    if (!db) return setNotice({ kind: "error", text: "Firebase is not connected." });
    if (!window.confirm(`Delete "${p.name}"? This removes it from the website.`)) return;
    try {
      await deleteDoc(doc(db, "products", p.id));
      setNotice({ kind: "success", text: `Deleted "${p.name}".` });
    } catch {
      setNotice({ kind: "error", text: "Could not delete the product. Check your permissions." });
    }
  }

  async function togglePublished(p: Product) {
    if (!db) return;
    await updateDoc(doc(db, "products", p.id), { published: !p.published, updatedAt: serverTimestamp() });
  }

  return (
    <>
      <PageHeader title="Products" action={<button type="button" className="btn-primary !py-2.5" onClick={startNew}>+ Add product</button>}>
        Add, edit or remove products. Prices and variants changed here update the live website.
      </PageHeader>

      {notice && <div className="mb-4"><Notice kind={notice.kind === "success" ? "success" : "error"}>{notice.text}</Notice></div>}

      {draft && (
        <ProductForm
          key={draft.id ?? "new"}
          initial={draft}
          categories={sortedCats}
          onClose={() => setDraft(null)}
          onSaved={(text) => {
            setDraft(null);
            setNotice({ kind: "success", text });
          }}
          onError={(text) => setNotice({ kind: "error", text })}
        />
      )}

      {loading ? <Spinner /> : products.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-brand-900/70">No products in the database yet.</p>
          <p className="mt-1 text-sm text-brand-900/60">Use "Seed starting catalogue" on the Website Settings page to load the 14 products from your price list, or add one here.</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="min-w-full divide-y divide-brand-100 text-sm">
            <thead className="bg-brand-50 text-left text-xs font-semibold uppercase tracking-wider text-brand-900/70">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Variants & prices</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100 bg-white">
              {[...products].sort((a, b) => a.order - b.order).map((p) => (
                <tr key={p.id} className="align-top">
                  <td className="px-4 py-3 font-semibold text-brand-900">
                    {p.name}
                    <p className="text-xs font-normal text-brand-900/50">/{p.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-brand-900/80">{catName(p.categoryId)}</td>
                  <td className="px-4 py-3 text-brand-900/80">
                    <ul className="space-y-0.5">
                      {p.variants.map((v, i) => (
                        <li key={`${v.label}-${i}`}>{v.label || "—"}: <strong>{formatINR(v.price)}</strong></li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => togglePublished(p)} className={`rounded-full px-3 py-1 text-xs font-semibold ${p.published ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-700"}`} aria-label={`${p.published ? "Unpublish" : "Publish"} ${p.name}`}>
                      {p.published ? "Published" : "Hidden"}
                    </button>
                    {p.featured && <p className="mt-1 text-xs text-saffron-600">Best seller</p>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button type="button" className="btn-ghost !py-1.5 text-xs" onClick={() => { setNotice(null); setDraft({ ...p }); }}>Edit</button>
                    <button type="button" className="ml-2 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function ProductForm({
  initial,
  categories,
  onClose,
  onSaved,
  onError,
}: {
  initial: Draft;
  categories: Category[];
  onClose: () => void;
  onSaved: (text: string) => void;
  onError: (text: string) => void;
}) {
  const [form, setForm] = useState<Draft>(initial);
  const [featuresText, setFeaturesText] = useState(initial.features.join("\n"));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const isEdit = Boolean(initial.id);

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  function setVariant(i: number, patch: Partial<Variant>) {
    set("variants", form.variants.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));
  }

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Product name is required.";
    if (!form.categoryId) e.categoryId = "Choose a category. Add categories first if none exist.";
    if (form.variants.length === 0) e.variants = "Add at least one variant with a price.";
    form.variants.forEach((v, i) => {
      if (!v.label.trim()) e[`variant-${i}`] = "Each variant needs a label, such as 8 Feet.";
      if (!(v.price >= 0)) e[`price-${i}`] = "Enter a valid price.";
    });
    return e;
  }

  async function onImage(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, "products");
      set("imageUrl", url);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    if (!db) return onError("Firebase is not connected. Nothing was saved.");

    const payload = {
      name: form.name.trim().slice(0, 200),
      slug: (form.slug.trim() || slugify(form.name)).slice(0, 120),
      categoryId: form.categoryId,
      description: form.description.trim().slice(0, 2000),
      features: featuresText.split("\n").map((f) => f.trim()).filter(Boolean).slice(0, 30),
      variants: form.variants.map((v) => ({ label: v.label.trim().slice(0, 60), price: parseNumber(String(v.price)) })),
      imageUrl: form.imageUrl,
      supplierNote: form.supplierNote.trim().slice(0, 500),
      featured: form.featured,
      published: form.published,
      order: parseNumber(String(form.order), 999),
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    try {
      if (isEdit && form.id) {
        await updateDoc(doc(db, "products", form.id), payload);
        onSaved(`Saved "${payload.name}". The website is updated.`);
      } else {
        await addDoc(collection(db, "products"), { ...payload, createdAt: serverTimestamp() });
        onSaved(`Added "${payload.name}".`);
      }
    } catch {
      onError("Could not save the product. Check that you are signed in as the admin.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card mb-8 p-6 sm:p-8" role="region" aria-label={isEdit ? "Edit product" : "Add product"}>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold">{isEdit ? "Edit product" : "Add new product"}</h2>
        <button type="button" className="btn-ghost !py-1.5 text-xs" onClick={onClose}>Cancel</button>
      </div>

      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Field label="Product name *" error={errors.name}>
            <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Category *" error={errors.categoryId}>
              <select className="input" value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                <option value="">Choose…</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Web address (slug)" hint="Leave blank to create it from the name.">
              <input className="input" value={form.slug} onChange={(e) => set("slug", slugify(e.target.value))} placeholder={slugify(form.name) || "auto"} />
            </Field>
          </div>
          <Field label="Description">
            <textarea rows={4} className="input" value={form.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
          <Field label="Features (one per line)">
            <textarea rows={5} className="input" value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
          </Field>
          <Field label="Supplier claim or warranty note" hint="Shown as a supplier catalogue note. Use this for warranties that come from the supplier, not from you.">
            <textarea rows={2} className="input" value={form.supplierNote} onChange={(e) => set("supplierNote", e.target.value)} />
          </Field>

          <fieldset className="rounded-2xl border border-brand-100 p-4">
            <legend className="px-2 text-sm font-bold text-brand-900">Variants and prices (₹) *</legend>
            {errors.variants && <p className="mb-2 text-xs text-red-600" role="alert">{errors.variants}</p>}
            <div className="space-y-3">
              {form.variants.map((v, i) => (
                <div key={i} className="grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <Field label={`Variant ${i + 1} label`} error={errors[`variant-${i}`]}>
                    <input className="input" placeholder="e.g. 8 Feet" value={v.label} onChange={(e) => setVariant(i, { label: e.target.value })} />
                  </Field>
                  <Field label="Price (₹)" error={errors[`price-${i}`]}>
                    <input className="input" type="number" min={0} step="1" inputMode="numeric" value={v.price} onChange={(e) => setVariant(i, { price: parseNumber(e.target.value) })} />
                  </Field>
                  <button
                    type="button"
                    className="mt-7 rounded-xl border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40"
                    disabled={form.variants.length === 1}
                    onClick={() => set("variants", form.variants.filter((_, idx) => idx !== i))}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="btn-ghost mt-4 !py-2 text-xs" onClick={() => set("variants", [...form.variants, { label: "", price: 0 }])}>
              + Add variant
            </button>
          </fieldset>
        </div>

        <aside className="space-y-5">
          <div>
            <p className="label">Product photo</p>
            <div className="overflow-hidden rounded-2xl border border-brand-100 bg-brand-50">
              {form.imageUrl ? (
                <img src={form.imageUrl} alt="Current product" className="aspect-square w-full object-cover" />
              ) : (
                <div className="flex aspect-square items-center justify-center text-sm text-brand-900/50">No photo yet</div>
              )}
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="mt-3 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:font-semibold file:text-white"
              onChange={(e) => onImage(e.target.files?.[0])}
              disabled={uploading}
              aria-label="Upload product photo"
            />
            {uploading && <p className="mt-2 text-xs text-brand-700" role="status">Uploading…</p>}
            {form.imageUrl && <button type="button" className="mt-2 text-xs font-semibold text-red-700 hover:underline" onClick={() => set("imageUrl", "")}>Remove photo</button>}
          </div>

          <Field label="Display order" hint="Lower numbers appear first.">
            <input className="input" type="number" min={0} value={form.order} onChange={(e) => set("order", parseNumber(e.target.value, 999))} />
          </Field>
          <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={form.published} onChange={(e) => set("published", e.target.checked)} />Published on website</label>
          <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />Show as best seller on homepage</label>

          <button type="submit" className="btn-primary w-full" disabled={saving || uploading}>
            {saving ? "Saving…" : isEdit ? "Save changes" : "Add product"}
          </button>
        </aside>
      </form>
    </div>
  );
}
