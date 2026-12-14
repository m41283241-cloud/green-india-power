import { useState, type FormEvent } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, firebaseConfigured } from "../lib/firebase";
import { cleanText, normaliseMobile, validateEnquiry } from "../lib/validation";
import type { EnquiryType } from "../lib/types";

type Props = {
  type: EnquiryType;
  title: string;
  subtitle?: string;
  productId?: string;
  productName?: string;
  variant?: string;
  defaultMessage?: string;
};

/** Customer enquiry form. Saves to Firestore (admin dashboard) without requiring an account. */
export function EnquiryForm({ type, title, subtitle, productId = "", productName = "", variant = "", defaultMessage = "" }: Props) {
  const [form, setForm] = useState({ name: "", mobile: "", email: "", message: defaultMessage, company: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverError, setServerError] = useState("");

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    // Honeypot: real people leave this hidden field empty; bots often fill it.
    if (form.company) {
      setStatus("done");
      return;
    }
    const found = validateEnquiry(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    if (!db) {
      setStatus("error");
      setServerError("The enquiry service is not connected yet. Please use WhatsApp or email us directly.");
      return;
    }

    setStatus("sending");
    setServerError("");
    try {
      await addDoc(collection(db, "enquiries"), {
        type,
        name: cleanText(form.name, 80),
        mobile: normaliseMobile(form.mobile),
        email: cleanText(form.email, 120),
        message: cleanText(form.message, 1000),
        productId: cleanText(productId, 120),
        productName: cleanText(productName, 200),
        variant: cleanText(variant, 120),
        status: "new",
        createdAt: serverTimestamp(),
      });
      setStatus("done");
      setForm({ name: "", mobile: "", email: "", message: defaultMessage, company: "" });
    } catch {
      setStatus("error");
      setServerError("Your enquiry could not be sent. Please try again or contact us on WhatsApp.");
    }
  }

  if (status === "done") {
    return (
      <div className="card p-8 text-center" role="status">
        <h3 className="font-display text-xl font-bold text-brand-800">Thank you, your enquiry has been received.</h3>
        <p className="mt-2 text-brand-900/70">We will contact you shortly on the mobile number you provided.</p>
        <button type="button" className="btn-ghost mt-6" onClick={() => setStatus("idle")}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card relative p-6 sm:p-8" aria-labelledby={`form-${type}-title`}>
      <h3 id={`form-${type}-title`} className="font-display text-xl font-bold text-brand-900">{title}</h3>
      {subtitle && <p className="mt-1 text-sm text-brand-900/70">{subtitle}</p>}

      {!firebaseConfigured && (
        <p className="mt-4 rounded-xl bg-saffron-500/10 p-3 text-sm text-saffron-600">
          Enquiry saving is not connected yet (Firebase setup pending). Please use WhatsApp for now.
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor={`${type}-name`}>Name *</label>
          <input id={`${type}-name`} className="input" autoComplete="name" value={form.name} onChange={(e) => update("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? `${type}-name-err` : undefined} />
          {errors.name && <p id={`${type}-name-err`} className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor={`${type}-mobile`}>Mobile number *</label>
          <input id={`${type}-mobile`} inputMode="tel" className="input" autoComplete="tel" placeholder="10-digit mobile" value={form.mobile} onChange={(e) => update("mobile", e.target.value)} aria-invalid={!!errors.mobile} aria-describedby={errors.mobile ? `${type}-mobile-err` : undefined} />
          {errors.mobile && <p id={`${type}-mobile-err`} className="mt-1 text-xs text-red-600">{errors.mobile}</p>}
        </div>
        <div>
          <label className="label" htmlFor={`${type}-email`}>Email (optional)</label>
          <input id={`${type}-email`} type="email" className="input" autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)} aria-invalid={!!errors.email} />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>
        <div>
          <label className="label" htmlFor={`${type}-product`}>Product or enquiry type</label>
          <input id={`${type}-product`} className="input" value={productName || typeLabel(type)} readOnly aria-readonly="true" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor={`${type}-message`}>Message *</label>
          <textarea id={`${type}-message`} rows={4} className="input" value={form.message} onChange={(e) => update("message", e.target.value)} aria-invalid={!!errors.message} />
          {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
        </div>
      </div>

      {/* Honeypot field, hidden from people and screen readers */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>Company website<input tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => update("company", e.target.value)} /></label>
      </div>

      {serverError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send enquiry"}
        </button>
        <p className="text-xs text-brand-900/60">We use your details only to answer your enquiry.</p>
      </div>
    </form>
  );
}

function typeLabel(type: EnquiryType) {
  return { product: "Product enquiry", dealer: "Dealer enquiry", distributor: "Distributor enquiry", general: "General enquiry" }[type];
}
