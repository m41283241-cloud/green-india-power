import type { ReactNode } from "react";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "../lib/firebase";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Uploads an image to Firebase Storage under site/<folder>/ and returns its public URL. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!storage) throw new Error("Firebase Storage is not connected. Add the Firebase settings first.");
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file (JPG, PNG or WebP).");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Image must be under 5 MB.");
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const path = `site/${folder}/${Date.now()}-${safeName}`;
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file, { contentType: file.type });
  return getDownloadURL(fileRef);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function parseNumber(value: string, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-brand-900/60">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600" role="alert">{error}</p>}
    </div>
  );
}

export function Notice({ kind, children }: { kind: "info" | "success" | "error" | "warning"; children: ReactNode }) {
  const styles = {
    info: "bg-brand-50 text-brand-800 border-brand-200",
    success: "bg-green-50 text-green-800 border-green-200",
    error: "bg-red-50 text-red-700 border-red-200",
    warning: "bg-saffron-500/10 text-saffron-600 border-saffron-500/30",
  };
  return <div role={kind === "error" ? "alert" : "status"} className={`rounded-xl border p-4 text-sm ${styles[kind]}`}>{children}</div>;
}

export function PageHeader({ title, action, children }: { title: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-900">{title}</h1>
        {children && <p className="mt-1 text-sm text-brand-900/70">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return <p role="status" className="py-10 text-center text-brand-900/60">{label}</p>;
}
