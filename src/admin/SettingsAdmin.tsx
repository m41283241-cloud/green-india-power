import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { collection, doc, getDocs, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, ADMIN_EMAIL, db } from "../lib/firebase";
import { useSettings } from "../lib/data";
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from "../lib/catalogue";
import type { SiteSettings } from "../lib/types";
import { Field, Notice, PageHeader, uploadImage } from "./adminShared";
import { useDocumentMeta } from "../lib/useDocumentMeta";

type Msg = { kind: "success" | "error" | "info"; text: string } | null;

export function SettingsAdmin() {
  useDocumentMeta("Website Settings | Admin");
  const live = useSettings();
  const [form, setForm] = useState<SiteSettings>(live);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<Msg>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [uploading, setUploading] = useState<"" | "logo" | "hero">("");

  // Follow the saved settings from the database until the owner starts editing.
  useEffect(() => {
    if (!dirty) setForm(live);
  }, [live, dirty]);

  function set<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setDirty(true);
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    const digits = form.whatsappNumber.replace(/\D/g, "");
    if (!/^\d{10,15}$/.test(digits)) e.whatsappNumber = "Enter the WhatsApp number with country code, e.g. 919305745326.";
    if (!form.businessName.trim()) e.businessName = "Business name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email address.";
    if (form.heroHeadline.trim().length < 5) e.heroHeadline = "Headline is required.";
    if (form.seoTitle.length > 70) e.seoTitle = "Keep the SEO title under 70 characters.";
    if (form.seoDescription.length > 170) e.seoDescription = "Keep the SEO description under 170 characters.";
    return e;
  }

  async function save(ev: FormEvent) {
    ev.preventDefault();
    setMsg(null);
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    if (!db) return setMsg({ kind: "error", text: "Firebase is not connected. Nothing was saved." });

    setSaving(true);
    try {
      const clean: SiteSettings = {
        ...form,
        whatsappNumber: form.whatsappNumber.replace(/\D/g, ""),
        businessName: form.businessName.trim().slice(0, 100),
        email: form.email.trim().slice(0, 120),
        phone: form.phone.trim().slice(0, 40),
        heroHeadline: form.heroHeadline.trim().slice(0, 160),
        heroSubheading: form.heroSubheading.trim().slice(0, 240),
        aboutText: form.aboutText.trim().slice(0, 2000),
        dealerNote: form.dealerNote.trim().slice(0, 1000),
        seoTitle: form.seoTitle.trim().slice(0, 70),
        seoDescription: form.seoDescription.trim().slice(0, 170),
      };
      await setDoc(doc(db, "websiteSettings", "main"), { ...clean, updatedAt: serverTimestamp() }, { merge: true });
      setMsg({ kind: "success", text: "Settings saved. The website is updated." });
    } catch {
      setMsg({ kind: "error", text: "Could not save settings. Check that you are signed in as the admin." });
    } finally {
      setSaving(false);
    }
  }

  async function onImage(key: "logoUrl" | "heroImageUrl", folder: "logo" | "hero", file: File | undefined) {
    if (!file) return;
    setUploading(folder);
    try {
      const url = await uploadImage(file, folder);
      set(key, url);
      setMsg({ kind: "info", text: "Image uploaded. Click Save settings to publish it." });
    } catch (err) {
      setMsg({ kind: "error", text: err instanceof Error ? err.message : "Upload failed." });
    } finally {
      setUploading("");
    }
  }

  async function seedCatalogue() {
    setMsg(null);
    if (!db) return setMsg({ kind: "error", text: "Firebase is not connected." });
    const existing = await getDocs(collection(db, "products"));
    if (existing.size > 0) {
      return setMsg({
        kind: "info",
        text: `The database already has ${existing.size} products, so the starting catalogue was not loaded. Edit products on the Products page instead.`,
      });
    }
    if (!window.confirm("Load the 14 starting products and 5 categories into the database?")) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      DEFAULT_CATEGORIES.forEach((c) => batch.set(doc(db!, "categories", c.id), { ...c, createdAt: serverTimestamp() }));
      DEFAULT_PRODUCTS.forEach((p) => batch.set(doc(db!, "products", p.id), { ...p, createdAt: serverTimestamp() }));
      batch.set(doc(db!, "websiteSettings", "main"), { ...DEFAULT_SETTINGS, updatedAt: serverTimestamp() }, { merge: true });
      await batch.commit();
      setMsg({ kind: "success", text: "Starting catalogue loaded. You can now edit any product." });
    } catch {
      setMsg({ kind: "error", text: "Could not load the catalogue. Check your permissions and try again." });
    } finally {
      setSeeding(false);
    }
  }

  async function resetPassword() {
    if (!auth) return setMsg({ kind: "error", text: "Firebase is not connected." });
    try {
      await sendPasswordResetEmail(auth, ADMIN_EMAIL);
      setMsg({ kind: "success", text: `Password reset link sent to ${ADMIN_EMAIL}.` });
    } catch {
      setMsg({ kind: "error", text: "Could not send the reset email. Check the Firebase setup." });
    }
  }

  const waDigits = form.whatsappNumber.replace(/\D/g, "");

  return (
    <>
      <PageHeader title="Website Settings">Contact details, WhatsApp number, homepage text, images and search-engine settings.</PageHeader>

      {msg && <div className="mb-6"><Notice kind={msg.kind === "success" ? "success" : msg.kind === "error" ? "error" : "info"}>{msg.text}</Notice></div>}

      <form onSubmit={save} noValidate className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <Section title="Business and contact">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Business name *" error={errors.businessName}>
                <input className="input" value={form.businessName} onChange={(e) => set("businessName", e.target.value)} />
              </Field>
              <Field label="Tagline">
                <input className="input" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} />
              </Field>
              <Field label="Slogan">
                <input className="input" value={form.slogan} onChange={(e) => set("slogan", e.target.value)} />
              </Field>
              <Field label="Email *" error={errors.email}>
                <input className="input" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
              </Field>
              <Field label="Phone (shown on site)">
                <input className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
              </Field>
              <Field label="WhatsApp number *" error={errors.whatsappNumber} hint={waDigits ? `Links will open wa.me/${waDigits}` : "Country code first, digits only."}>
                <input className="input" inputMode="numeric" value={form.whatsappNumber} onChange={(e) => set("whatsappNumber", e.target.value)} />
              </Field>
            </div>
          </Section>

          <Section title="Homepage">
            <div className="space-y-5">
              <Field label="Headline *" error={errors.heroHeadline}>
                <input className="input" value={form.heroHeadline} onChange={(e) => set("heroHeadline", e.target.value)} />
              </Field>
              <Field label="Subheading">
                <input className="input" value={form.heroSubheading} onChange={(e) => set("heroSubheading", e.target.value)} />
              </Field>
              <Field label="About text (About Us page)">
                <textarea rows={4} className="input" value={form.aboutText} onChange={(e) => set("aboutText", e.target.value)} />
              </Field>
              <Field label="Dealer / distributor page intro">
                <textarea rows={3} className="input" value={form.dealerNote} onChange={(e) => set("dealerNote", e.target.value)} />
              </Field>
            </div>
          </Section>

          <Section title="Search engine (SEO)">
            <div className="space-y-5">
              <Field label="Home page title" error={errors.seoTitle} hint={`${form.seoTitle.length}/70 characters`}>
                <input className="input" value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} />
              </Field>
              <Field label="Home page description" error={errors.seoDescription} hint={`${form.seoDescription.length}/170 characters`}>
                <textarea rows={3} className="input" value={form.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} />
              </Field>
            </div>
          </Section>

          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save settings"}</button>
            <p className="text-sm text-brand-900/60">Saved changes appear on the live site straight away.</p>
          </div>
        </div>

        <aside className="space-y-8">
          <Section title="Logo">
            <img src={form.logoUrl || "/logo.jpeg"} alt="Current logo" className="mb-3 h-28 w-28 rounded-full bg-white object-contain p-2 ring-1 ring-brand-100" />
            <input type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:font-semibold file:text-white" disabled={uploading !== ""} onChange={(e) => onImage("logoUrl", "logo", e.target.files?.[0])} aria-label="Upload logo" />
            {uploading === "logo" && <p className="mt-2 text-xs text-brand-700" role="status">Uploading logo…</p>}
          </Section>

          <Section title="Homepage hero photo">
            {form.heroImageUrl ? (
              <img src={form.heroImageUrl} alt="Current hero" className="mb-3 aspect-[4/3] w-full rounded-xl object-cover" />
            ) : (
              <p className="mb-3 text-sm text-brand-900/60">No photo set. The homepage shows a built-in illustration.</p>
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:font-semibold file:text-white" disabled={uploading !== ""} onChange={(e) => onImage("heroImageUrl", "hero", e.target.files?.[0])} aria-label="Upload hero photo" />
            {form.heroImageUrl && <button type="button" className="mt-2 text-xs font-semibold text-red-700 hover:underline" onClick={() => set("heroImageUrl", "")}>Remove hero photo</button>}
            {uploading === "hero" && <p className="mt-2 text-xs text-brand-700" role="status">Uploading photo…</p>}
          </Section>

          <Section title="Starting catalogue">
            <p className="mb-3 text-sm text-brand-900/70">Loads the 14 products and 5 categories from the supplier price list. Only works while the database has no products.</p>
            <button type="button" className="btn-ghost w-full" onClick={seedCatalogue} disabled={seeding}>{seeding ? "Loading…" : "Seed starting catalogue"}</button>
          </Section>

          <Section title="Admin password">
            <p className="mb-3 text-sm text-brand-900/70">Signed in as {ADMIN_EMAIL}. To change your password, email yourself a reset link.</p>
            <button type="button" className="btn-ghost w-full" onClick={resetPassword}>Email password reset link</button>
          </Section>
        </aside>
      </form>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card p-6">
      <h2 className="mb-5 text-lg font-bold text-brand-900">{title}</h2>
      {children}
    </section>
  );
}
