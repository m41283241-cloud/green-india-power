import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, where, type QueryConstraint } from "firebase/firestore";
import { db } from "./firebase";
import { DEFAULT_SETTINGS } from "./catalogue";
import type { SiteSettings } from "./types";

/**
 * Live subscription to a Firestore collection.
 * - Firebase configured: shows exactly what is in the database (empty means empty).
 * - Firebase not configured: shows the fallback passed in (the starting catalogue).
 * publishedOnly adds where(published == true), which the public rules require.
 */
export function useCollection<T extends { id: string }>(
  name: string,
  options: { publishedOnly?: boolean; fallback?: T[] } = {},
) {
  const publishedOnly = options.publishedOnly ?? false;
  const fallback = options.fallback ?? [];
  const [items, setItems] = useState<T[] | null>(db ? null : fallback);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!db) {
      setItems(fallback);
      return;
    }
    const constraints: QueryConstraint[] = publishedOnly ? [where("published", "==", true)] : [];
    const q = query(collection(db, name), ...constraints);
    return onSnapshot(
      q,
      (snap) => {
        setItems(snap.docs.map((d) => ({ ...(d.data() as Omit<T, "id">), id: d.id }) as T));
        setError(null);
      },
      (err) => setError(err.message),
    );
    // fallback is static data; it is intentionally not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, publishedOnly]);

  return { items: items ?? fallback, loading: items === null && error === null, error };
}

export function useSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  useEffect(() => {
    if (!db) return;
    return onSnapshot(
      doc(db, "websiteSettings", "main"),
      (snap) => {
        if (snap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...(snap.data() as Partial<SiteSettings>) });
        }
      },
      () => setSettings(DEFAULT_SETTINGS),
    );
  }, []);
  return settings;
}
