import { useEffect } from "react";

/** Sets the page title, meta description and canonical-style OG tags for a route. */
export function useDocumentMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title;
    if (description) {
      let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "description";
        document.head.appendChild(meta);
      }
      meta.content = description;
      const og = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
      if (og) og.content = description;
    }
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = title;
  }, [title, description]);
}
